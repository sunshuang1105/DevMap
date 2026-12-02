import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { AiSettingsSchema, ExerciseDraftSchema, FeedbackSchema } from './schemas'
import { ApiError, type AIConfig } from './config'
import type { AIRepository, StoredExercise } from './repository'
import { type Message, type Provider, unknownUsage } from './provider'
import { evaluationMessages, exerciseMessages, knowledgeContext, lessonMessages, PROMPT_VERSION, tutorMessages } from './teaching'
import { KNOWLEDGE_CATALOG_VERSION } from '../../src/data/knowledge/registry'
import { localDate } from '../../src/utils/studyDates'
import type { AISettings, ExerciseAnswer, ExerciseType, TeachingMode } from '../../src/types/aiLearning'
import type { Topic } from '../../src/types/knowledge'
import type { LearningStage } from '../../src/types/planning'

const jsonModel = <T>(content:string,schema:z.ZodType<T>):T=>{
  try { return schema.parse(JSON.parse(content.replace(/^\s*```(?:json)?\s*|\s*```\s*$/gi,''))) }
  catch { throw new ApiError(502,'invalid_output','模型返回的结构没有通过校验，请重新生成。') }
}
export function publicExercise({correctIds,solution,explanation,...exercise}:StoredExercise) {
  return exercise
}
export const normalizedOutput = (value:string) => value.replace(/\r/g,'').split('\n').map(line=>line.trimEnd()).join('\n').trim()
const timestamp = () => new Date().toISOString()

export function createWorkbench(config:AIConfig,repo:AIRepository,provider:Provider) {
  const active = new Set<string>()
  let calls:number[] = []
  const settings = ():AISettings=>{
    const saved = repo.settings()
    return saved ? { ...saved,maxOutput:Math.min(saved.maxOutput,config.maxOutput) } : config.defaults
  }
  function updateSettings(input:unknown) {
    const value = AiSettingsSchema.parse(input)
    if (value.maxOutput > config.maxOutput) throw new ApiError(400,'invalid_settings','输出长度超过服务端允许的上限。')
    repo.saveSettings(value)
    return settings()
  }
  const key = (topic:Topic, mode:TeachingMode) => [topic.id,mode,PROMPT_VERSION,KNOWLEDGE_CATALOG_VERSION].join(':')
  const lock = (resource:string) => {
    if (active.has(resource)) throw new ApiError(409,'running','此内容正在生成，请稍后查看。')
  }
  async function request<T>(resource:string,task:string,messages:Message[],signal:AbortSignal,output:number,
    finish:(content:string,tokens:ReturnType<typeof unknownUsage>)=>T,delta?:(text:string)=>void) {
    if (!config.configured) throw new ApiError(503,'unconfigured','尚未配置模型，请先填写后端环境变量。')
    lock(resource)
    if (active.size >= config.concurrency) throw new ApiError(429,'concurrency','正在生成的内容较多，请稍后重试。')
    const time = Date.now()
    calls = calls.filter(start=>time-start<60000)
    if (calls.length >= config.rate) throw new ApiError(429,'rate','操作频率过高，请稍后重试。')
    const budget = repo.budget(localDate())
    const limit = settings()
    const maxOutput = Math.min(output,limit.maxOutput)
    const reserved = Buffer.byteLength(JSON.stringify(messages)) + maxOutput + 96
    if (budget.calls >= limit.dailyCalls) throw new ApiError(429,'daily_calls','已达到今日模型调用次数上限。')
    if (budget.charged + reserved > limit.dailyTokens) throw new ApiError(429,'daily_tokens','剩余 Token 预算不足以启动本次生成。')
    signal.throwIfAborted()
    const id = repo.startUsage(localDate(),task,config.model!,reserved)
    active.add(resource)
    calls.push(time)
    let tokens = unknownUsage()
    try {
      const result = await provider.complete(messages,maxOutput,signal,{delta,json:!delta,usage:value=>{tokens=value}})
      signal.throwIfAborted()
      tokens = result.tokens
      const value = finish(result.content,tokens)
      repo.finishUsage(id,'success',tokens)
      return value
    } catch (error) {
      repo.finishUsage(id,signal.aborted ? 'cancelled' : error instanceof ApiError ? error.code : 'failed',tokens)
      throw error
    } finally { active.delete(resource) }
  }
  const getConversation = (id:string)=>{
    const value=repo.conversation(id)
    if (!value) throw new ApiError(404,'conversation_missing','没有找到该对话。')
    return value
  }
  const getExercise=(id:string)=>{
    const value=repo.exercise(id)
    if (!value) throw new ApiError(404,'exercise_missing','没有找到该练习。')
    return value
  }
  return { settings, updateSettings, getConversation, getExercise,
    lesson(topic:Topic,mode:TeachingMode) {
      const cacheKey=key(topic,mode)
      return { lesson:repo.lesson(cacheKey) ?? null,generating:active.has(cacheKey) }
    },
    deleteLesson(topic:Topic,mode:TeachingMode) {
      const cacheKey=key(topic,mode)
      lock(cacheKey)
      repo.deleteLesson(cacheKey)
    },
    async generateLesson(topic:Topic,mode:TeachingMode,stage:LearningStage|undefined,force:boolean,signal:AbortSignal,delta:(text:string)=>void) {
      const cacheKey=key(topic,mode)
      const existing=repo.lesson(cacheKey)
      if (existing && !force) return existing
      if (mode === 'deep' && !settings().allowDeep) throw new ApiError(403,'deep_disabled','深度教程生成已在用量设置中关闭。')
      return request(cacheKey,'lesson',lessonMessages(topic,mode,stage),signal,mode === 'quick' ? 1000 : 16000,(content,tokens)=>{
        if (content.length < 80 || !/^#{1,6}\s/m.test(content)) throw new ApiError(502,'invalid_lesson','生成内容缺少可阅读的教程结构，已保留原讲解。')
        return repo.saveLesson({cacheKey,topicId:topic.id,mode,content,model:config.model!,generatedAt:timestamp(),...tokens})
      },delta)
    },
    deleteConversation(id:string) {
      lock('chat:'+id)
      getConversation(id)
      repo.deleteConversation(id)
    },
    async chat(topic:Topic,id:string,input:{mode:TeachingMode;stage?:LearningStage;status?:string;question?:string;selection?:string;retry:boolean},signal:AbortSignal,delta:(text:string)=>void) {
      const conversation=getConversation(id)
      if (conversation.topicId!==topic.id) throw new ApiError(400,'topic_mismatch','对话与当前知识点不匹配。')
      const history=repo.messages(id)
      const last=history.at(-1)
      const previous=input.retry && last?.role==='assistant' ? history.at(-2) : undefined
      if (input.retry && previous?.role!=='user') throw new ApiError(400,'retry','没有可以重新回答的问题。')
      const question=(previous?.content ?? input.question)?.trim()
      const selection=previous?.selection ?? input.selection
      if (!question) throw new ApiError(400,'question','请输入问题。')
      const recent=(input.retry ? history.slice(0,-2) : history).slice(-8)
      let remaining=7000
      const contextHistory:Message[]=[]
      for (const item of recent.reverse()) {
        const source=item.selection ? JSON.stringify({question:item.content,selection:item.selection}) : item.content
        const text=source.slice(0,Math.min(2000,remaining))
        if (!text) break
        contextHistory.unshift({role:item.role,content:text})
        remaining-=text.length
      }
      if (contextHistory[0]?.role === 'assistant') contextHistory.shift()
      const lesson = repo.lesson(key(topic,input.mode))
      const messages=tutorMessages(knowledgeContext(topic,input.mode,input.stage,input.status),lesson?.content ?? topic.description,
        contextHistory,question,selection)
      return request('chat:'+id,'chat',messages,signal,2400,content=>{
        repo.saveTurn(conversation,question,selection,content,input.retry ? last?.id : undefined)
        return repo.messages(id).slice(-2)
      },delta)
    },
    async generateExercise(topic:Topic,type:ExerciseType,stage:LearningStage|undefined,previous:string|undefined,signal:AbortSignal) {
      const prior=previous ? getExercise(previous) : undefined
      if (prior && prior.topicId!==topic.id) throw new ApiError(400,'topic_mismatch','练习与当前知识点不匹配。')
      return request('exercise:'+topic.id,'exercise',exerciseMessages(knowledgeContext(topic,'system',stage),type,prior?.question),signal,1900,content=>{
        const draft=jsonModel(content,ExerciseDraftSchema)
        if (draft.type!==type) throw new ApiError(502,'exercise_type','模型返回的题型不符，请重新生成。')
        const row={...draft,id:randomUUID(),topicId:topic.id,createdAt:timestamp()}
        repo.saveExercise(row)
        return publicExercise(row)
      })
    },
    async evaluateExercise(topic:Topic,exercise:StoredExercise,answer:ExerciseAnswer,signal:AbortSignal) {
      const {id,type,question,correctIds,solution,explanation} = exercise
      const choice=type==='single' || type==='multiple'
      if (choice ? !Array.isArray(answer) || !answer.length || new Set(answer).size!==answer.length ||
        answer.some(value=>!exercise.options.some(option=>option.id===value)) || type==='single' && answer.length!==1
        : typeof answer!=='string' || !answer.trim()) throw new ApiError(400,'answer','请选择有效选项或填写答案。')
      const canonical = Array.isArray(answer) ? [...answer].sort() : answer.trim()
      const existing = repo.attempts(id).find(row=>JSON.stringify(row.answer)===JSON.stringify(canonical))
      if (existing) return existing
      if (choice || type==='output') {
        const correct=Array.isArray(canonical) ? JSON.stringify(canonical)===JSON.stringify([...correctIds].sort())
          : normalizedOutput(canonical)===normalizedOutput(solution)
        return repo.saveAttempt(id,canonical,{solution,explanation,correct,
          feedback:correct?'回答正确。':'答案有出入，可对照解析检查推导过程。',
          nextStep:correct?'换一个输入检验你的解法。':'先复盘解析，再试一道类似的题。'})
      }
      return request('evaluate:'+id,'evaluate',evaluationMessages(knowledgeContext(topic,'system'),question,answer as string,solution,explanation),signal,900,content=>{
        return repo.saveAttempt(id,canonical,{...jsonModel(content,FeedbackSchema),solution,explanation,correct:null})
      })
    },
  }
}
