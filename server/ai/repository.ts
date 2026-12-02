import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { randomUUID } from 'node:crypto'
import type { AISettings, AIUsage, Attempt, ChatMessage, Conversation, Exercise, ExerciseAnswer, Lesson } from '../../src/types/aiLearning'
import type { Tokens } from './provider'

export type StoredExercise = Exercise & { correctIds:string[]; solution:string; explanation:string }
type CacheEntry = Lesson & { cacheKey:string }
const now = () => new Date().toISOString()

export function openRepository(path:string) {
  if (path !== ':memory:') mkdirSync(dirname(path),{recursive:true})
  const db = new DatabaseSync(path)
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS lessons (cache_key TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY, topic_id TEXT NOT NULL, title TEXT NOT NULL, updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS conversations_topic ON conversations(topic_id, updated_at DESC);
    CREATE TABLE IF NOT EXISTS messages (
      seq INTEGER PRIMARY KEY, id TEXT UNIQUE NOT NULL, conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      role TEXT NOT NULL, content TEXT NOT NULL, selection TEXT, created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS messages_conversation ON messages(conversation_id, seq DESC);
    CREATE TABLE IF NOT EXISTS exercises (id TEXT PRIMARY KEY, topic_id TEXT NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS exercises_topic ON exercises(topic_id, created_at DESC);
    CREATE TABLE IF NOT EXISTS attempts (id TEXT PRIMARY KEY, exercise_id TEXT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE, payload TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS attempts_exercise ON attempts(exercise_id, created_at DESC);
    CREATE TABLE IF NOT EXISTS usage (
      id TEXT PRIMARY KEY, day TEXT NOT NULL, task TEXT NOT NULL, model TEXT NOT NULL, started_at TEXT NOT NULL,
      status TEXT NOT NULL, input_tokens INTEGER, output_tokens INTEGER, reserved INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS usage_day ON usage(day, started_at DESC);
    CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY CHECK (id = 1), payload TEXT NOT NULL);
    UPDATE usage SET status = 'interrupted' WHERE status = 'running';
  `)
  const json = <T>(row?:{payload?:unknown}) => row ? JSON.parse(String(row.payload)) as T : undefined
  function transaction<T>(action:()=>T) {
    db.exec('BEGIN IMMEDIATE')
    try { const result = action(); db.exec('COMMIT'); return result }
    catch(error) { db.exec('ROLLBACK'); throw error }
  }
  const convoColumns = 'id, topic_id AS topicId, title, updated_at AS updatedAt'
  const messageColumns = 'id, role, content, selection, created_at AS createdAt'
  return {
    close:()=>db.close(),
    lesson:(key:string)=>json<Lesson>(db.prepare('SELECT payload FROM lessons WHERE cache_key = ?').get(key)),
    saveLesson({cacheKey,...lesson}:CacheEntry) {
      db.prepare('INSERT OR REPLACE INTO lessons VALUES (?,?)').run(cacheKey,JSON.stringify(lesson))
      return lesson
    },
    deleteLesson(key:string) { db.prepare('DELETE FROM lessons WHERE cache_key = ?').run(key) },
    conversations:(id:string)=>db.prepare('SELECT '+convoColumns+' FROM conversations WHERE topic_id = ? ORDER BY updated_at DESC LIMIT 100').all(id) as unknown as Conversation[],
    conversation:(id:string)=>db.prepare('SELECT '+convoColumns+' FROM conversations WHERE id = ?').get(id) as Conversation|undefined,
    createConversation(topicId:string) {
      const record = {id:randomUUID(),topicId,title:'新对话',updatedAt:now()}
      db.prepare('INSERT INTO conversations VALUES (?,?,?,?)').run(record.id,topicId,record.title,record.updatedAt)
      return record
    },
    deleteConversation(id:string) { db.prepare('DELETE FROM conversations WHERE id = ?').run(id) },
    messages:(id:string,before=Number.MAX_SAFE_INTEGER)=>db.prepare(
      'SELECT '+messageColumns+', seq FROM messages WHERE conversation_id = ? AND seq < ? ORDER BY seq DESC LIMIT 100'
    ).all(id,before).reverse() as unknown as (ChatMessage & {seq:number})[],
    saveTurn(conversation:Conversation,user:string,selection:string|undefined,assistant:string,replace?:string) {
      return transaction(()=>{
        const timestamp = now()
        const insert = db.prepare('INSERT INTO messages(id,conversation_id,role,content,selection,created_at) VALUES (?,?,?,?,?,?)')
        if (!replace) insert.run(randomUUID(),conversation.id,'user',user,selection ?? null,timestamp)
        else db.prepare('DELETE FROM messages WHERE id = ? AND conversation_id = ?').run(replace,conversation.id)
        insert.run(randomUUID(),conversation.id,'assistant',assistant,null,timestamp)
        db.prepare('UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?').run(
          conversation.title === '新对话' ? user.slice(0,70) : conversation.title,timestamp,conversation.id)
      })
    },
    exercises:(topicId:string)=>db.prepare('SELECT payload FROM exercises WHERE topic_id = ? ORDER BY created_at DESC LIMIT 40')
      .all(topicId).map(row=>json<StoredExercise>(row)!),
    exercise:(id:string)=>json<StoredExercise>(db.prepare('SELECT payload FROM exercises WHERE id = ?').get(id)),
    saveExercise(row:StoredExercise) {
      db.prepare('INSERT INTO exercises VALUES (?,?,?,?)').run(row.id,row.topicId,JSON.stringify(row),row.createdAt)
    },
    attempts:(id:string)=>db.prepare('SELECT payload FROM attempts WHERE exercise_id = ? ORDER BY created_at DESC LIMIT 25')
      .all(id).map(row=>json<Attempt>(row)!),
    saveAttempt(id:string,answer:ExerciseAnswer,result:Omit<Attempt,'id'|'answer'|'createdAt'>) {
      const row = {...result,id:randomUUID(),answer,createdAt:now()}
      db.prepare('INSERT INTO attempts VALUES (?,?,?,?)').run(row.id,id,JSON.stringify(row),row.createdAt)
      return row
    },
    settings:()=>json<AISettings>(db.prepare('SELECT payload FROM settings WHERE id = 1').get()),
    saveSettings(settings:AISettings) { db.prepare('INSERT OR REPLACE INTO settings VALUES (1,?)').run(JSON.stringify(settings)) },
    budget(day:string) {
      return db.prepare(`SELECT COUNT(*) AS calls, COALESCE(SUM(CASE WHEN input_tokens IS NULL OR output_tokens IS NULL
        THEN MAX(reserved, COALESCE(input_tokens,0)+COALESCE(output_tokens,0)) ELSE input_tokens+output_tokens END),0) AS charged,
        COALESCE(SUM(input_tokens),0) AS input,COALESCE(SUM(output_tokens),0) AS output,
        COUNT(*)-COUNT(CASE WHEN input_tokens IS NOT NULL AND output_tokens IS NOT NULL THEN 1 END) AS unknown
        FROM usage WHERE day = ?`).get(day) as {calls:number;charged:number;input:number;output:number;unknown:number}
    },
    startUsage(day:string,task:string,model:string,reserved:number) {
      const id = randomUUID()
      db.prepare('INSERT INTO usage VALUES (?,?,?,?,?,?,?,?,?)').run(id,day,task,model,now(),'running',null,null,reserved)
      return id
    },
    finishUsage(id:string,status:string,tokens:Tokens) {
      db.prepare('UPDATE usage SET status = ?,input_tokens = ?,output_tokens = ? WHERE id = ?')
        .run(status,tokens.inputTokens,tokens.outputTokens,id)
    },
    usage:(day:string)=>db.prepare(`SELECT id,task,model,started_at AS startedAt,status,input_tokens AS inputTokens,output_tokens AS outputTokens
      FROM usage WHERE day = ? ORDER BY started_at DESC LIMIT 80`).all(day) as unknown as AIUsage[],
  }
}
export type AIRepository = ReturnType<typeof openRepository>
