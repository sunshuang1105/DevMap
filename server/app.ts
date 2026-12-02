import express, { type Request, type Response } from 'express'
import { existsSync } from 'node:fs'
import { z } from 'zod'
import { knowledgeById } from '../src/data/knowledge/registry'
import { localDate } from '../src/utils/studyDates'
import type { StreamEvent } from '../src/types/aiLearning'
import { ApiError, type AIConfig } from './ai/config'
import { compatibleProvider, type Provider } from './ai/provider'
import { openRepository, type AIRepository } from './ai/repository'
import { AnswerSchema, ChatSchema, ExerciseTypeSchema, IdSchema, ModeSchema, StageSchema } from './ai/schemas'
import { createWorkbench, publicExercise } from './ai/workbench'

function topic(value:unknown) {
  const id=IdSchema.parse(value)
  const result=knowledgeById.get(id)
  if (!result) throw new ApiError(404,'unknown_topic','找不到该知识点。')
  return result
}
function fault(error:unknown) {
  if (error instanceof ApiError) return error
  if (error instanceof z.ZodError) return new ApiError(400,'invalid_input','请求参数无效，请核对主题、模式或输入长度。')
  if (error instanceof Error && 'status' in error && error.status===413) return new ApiError(413,'too_large','请求内容过长。')
  if (error instanceof SyntaxError) return new ApiError(400,'bad_json','请求必须包含有效的 JSON。')
  return new ApiError(500,'internal','本地 AI 服务无法完成本次操作，请重试。')
}
async function stopOnClose<T>(response:Response,action:(signal:AbortSignal)=>Promise<T>) {
  const controller=new AbortController()
  const abort=()=>{ if (!response.writableEnded) controller.abort() }
  response.on('close',abort)
  try { return await action(controller.signal) } finally { response.off('close',abort) }
}
async function stream<T>(response:Response,action:(signal:AbortSignal,delta:(text:string)=>void)=>Promise<T>) {
  function send(event:StreamEvent<T>) {
    if (!response.destroyed) response.write(JSON.stringify(event)+'\n')
  }
  response.set({'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store','X-Accel-Buffering':'no'})
  response.flushHeaders()
  try {
    const result = await stopOnClose(response,signal=>action(signal,text=>send({type:'delta',text})))
    send({type:'done',result})
  } catch (error) {
    const {code,message}=fault(error)
    send({type:'error',code,message})
  } finally {
    if (!response.destroyed) response.end()
  }
}
export function createApp(config:AIConfig,options:{repository?:AIRepository;provider?:Provider;frontend?:string}={}) {
  const repo=options.repository ?? openRepository(config.dbPath)
  const workbench=createWorkbench(config,repo,options.provider ?? compatibleProvider(config))
  const app=express()
  app.disable('x-powered-by')
  app.use((req,res,next)=>{
    const host=req.get('host') ?? ''
    const origin=req.get('origin')
    const allowed=/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i.test(host)
    if (!allowed || (origin && !['http://'+host,'https://'+host].includes(origin))) {
      res.status(403).json({code:'local_only',message:'AI 工作台仅接受本机同源请求。'})
      return
    }
    res.set('X-Content-Type-Options','nosniff')
    next()
  })
  const api=express.Router()
  api.use(express.json({limit:'32kb'}))
  api.use((_req,res,next)=>{res.set('Cache-Control','no-store');next()})
  api.get('/ai/config/status',(_req,res)=>{
    res.json({configured:config.configured,model:config.configured?config.model:null,streaming:config.stream,
      maxOutput:config.maxOutput,settings:workbench.settings()})
  })
  api.put('/ai/settings',(req,res)=>res.json(workbench.updateSettings(req.body)))
  api.get('/ai/usage',(_req,res)=>{
    const day=localDate()
    res.json({date:day,summary:repo.budget(day),records:repo.usage(day)})
  })
  api.get('/knowledge/:topicId/lessons',(req,res)=>{
    res.json(workbench.lesson(topic(req.params.topicId),ModeSchema.parse(req.query.mode ?? 'system')))
  })
  api.delete('/knowledge/:topicId/lessons',(req,res)=>{
    workbench.deleteLesson(topic(req.params.topicId),ModeSchema.parse(req.query.mode ?? 'system'))
    res.status(204).end()
  })
  api.post('/knowledge/:topicId/lessons/generate',async (req,res)=>{
    const current=topic(req.params.topicId)
    const {mode,stage,force}=z.object({mode:ModeSchema,stage:StageSchema,force:z.boolean().default(false)}).strict().parse(req.body)
    await stream(res,(signal,delta)=>workbench.generateLesson(current,mode,stage,force,signal,delta))
  })
  api.get('/ai/conversations',(req,res)=>res.json(repo.conversations(topic(req.query.topicId).id)))
  api.post('/ai/conversations',(req,res)=>{
    const id=z.object({topicId:IdSchema}).strict().parse(req.body).topicId
    res.status(201).json(repo.createConversation(topic(id).id))
  })
  api.get('/ai/conversations/:id',(req,res)=>{
    const id=workbench.getConversation(IdSchema.parse(req.params.id)).id
    const before=z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER).parse(req.query.before ?? Number.MAX_SAFE_INTEGER)
    res.json(repo.messages(id,before))
  })
  api.delete('/ai/conversations/:id',(req,res)=>{
    workbench.deleteConversation(IdSchema.parse(req.params.id))
    res.status(204).end()
  })
  api.post('/ai/chat',async (req,res)=>{
    const input=ChatSchema.parse(req.body)
    const current=topic(input.topicId)
    await stream(res,(signal,delta)=>workbench.chat(current,input.conversationId,input,signal,delta))
  })
  api.get('/knowledge/:topicId/exercises',(req,res)=>res.json(repo.exercises(topic(req.params.topicId).id).map(publicExercise)))
  api.post('/knowledge/:topicId/exercises/generate',async (req,res)=>{
    const current=topic(req.params.topicId)
    const {type,stage,previous}=z.object({type:ExerciseTypeSchema,stage:StageSchema,previous:IdSchema.optional()}).strict().parse(req.body)
    const result=await stopOnClose(res,signal=>workbench.generateExercise(current,type,stage,previous,signal))
    res.status(201).json(result)
  })
  api.get('/exercises/:id/attempts',(req,res)=>res.json(repo.attempts(workbench.getExercise(IdSchema.parse(req.params.id)).id)))
  api.post('/exercises/:id/evaluate',async (req,res)=>{
    const exercise=workbench.getExercise(IdSchema.parse(req.params.id))
    const answer=z.object({answer:AnswerSchema}).strict().parse(req.body).answer
    const result=await stopOnClose(res,signal=>workbench.evaluateExercise(topic(exercise.topicId),exercise,answer,signal))
    res.json(result)
  })
  api.use((_req,res)=>res.status(404).json({code:'endpoint_missing',message:'没有找到该 API。'}))
  app.use('/api',api)
  if (options.frontend && existsSync(options.frontend)) app.use(express.static(options.frontend))
  app.use((error:unknown,_req:Request,res:Response,next:express.NextFunction)=>{
    if (res.headersSent) { next(error); return }
    const {status,code,message}=fault(error)
    res.status(status).json({code,message})
  })
  return {app,repo}
}
