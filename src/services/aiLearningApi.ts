import type { AISettings, AIStatus, AIUsage, Attempt, ChatMessage, Conversation, Exercise, Lesson, StreamEvent } from '../types/aiLearning'

export class LearningApiError extends Error {
  constructor(readonly code:string,message:string) { super(message) }
}
export function readableError(error:unknown) {
  return error instanceof LearningApiError ? error.message : error instanceof DOMException && error.name==='AbortError'
    ? '已停止生成。' : '无法连接 DevMap AI 服务，请确认后端已启动后重试。'
}
const topicPath = (id:string,path:string) => '/knowledge/'+encodeURIComponent(id)+'/'+path
const idPath = (id:string) => encodeURIComponent(id)
const json = (body:unknown,method='POST')=>({method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
async function response(path:string,options?:RequestInit) {
  const result=await fetch('/api'+path,options)
  if (!result.ok) {
    const fault=await result.json().catch(()=>undefined)
    throw new LearningApiError(fault?.code ?? 'offline',fault?.message ?? '无法访问 DevMap AI 服务，请确认后端已启动。')
  }
  return result
}
async function call<T>(path:string,options?:RequestInit):Promise<T> {
  const result=await response(path,options)
  if (result.status===204) return undefined as T
  if (!result.headers.get('content-type')?.includes('application/json')) throw new LearningApiError('offline','请启动 DevMap 后端后再使用 AI。')
  return result.json()
}
async function stream<T>(path:string,body:unknown,signal:AbortSignal,delta:(value:string)=>void) {
  const result=await response(path,{...json(body),signal})
  if (!result.body || !result.headers.get('content-type')?.includes('application/x-ndjson')) {
    throw new LearningApiError('offline','请启动 DevMap 后端后再使用 AI。')
  }
  const reader=result.body.getReader()
  const decode=new TextDecoder()
  let buffer=''
  let complete: {result:T}|undefined
  try {
    while (true) {
      const {done,value}=await reader.read()
      buffer+=decode.decode(value,{stream:!done})
      if (buffer.length>1_000_000) throw new LearningApiError('large','服务返回数据超出预览限制。')
      const lines=buffer.split('\n')
      buffer=lines.pop() ?? ''
      for (const line of lines) {
        if (!line.trim()) continue
        const event:StreamEvent<T>=JSON.parse(line)
        if (event.type==='delta') delta(event.text)
        else if (event.type==='error') throw new LearningApiError(event.code,event.message)
        else if (event.type==='done') complete={result:event.result}
      }
      if (done) break
    }
    if (!complete) throw new LearningApiError('interrupted','流式连接已中断，当前内容未完整保存。')
    return complete.result
  } finally { await reader.cancel().catch(()=>{}); reader.releaseLock() }
}
export type HistoryMessage = ChatMessage & {seq:number}
export const learningAI = {
  config:(signal?:AbortSignal)=>call<AIStatus>('/ai/config/status',{signal}),
  saveSettings:(settings:AISettings)=>call<AISettings>('/ai/settings',json(settings,'PUT')),
  usage:()=>call<{date:string;summary:{calls:number;charged:number;input:number;output:number;unknown:number};records:AIUsage[]}>('/ai/usage'),
  lesson:(id:string,mode:string,signal?:AbortSignal)=>call<{lesson:Lesson|null;generating:boolean}>(topicPath(id,'lessons?mode='+mode),{signal}),
  deleteLesson:(id:string,mode:string)=>call<void>(topicPath(id,'lessons?mode='+mode),{method:'DELETE'}),
  generate:(id:string,body:unknown,signal:AbortSignal,delta:(value:string)=>void)=>stream<Lesson>(topicPath(id,'lessons/generate'),body,signal,delta),
  conversations:(topicId:string,signal?:AbortSignal)=>call<Conversation[]>('/ai/conversations?topicId='+idPath(topicId),{signal}),
  newConversation:(topicId:string,signal?:AbortSignal)=>call<Conversation>('/ai/conversations',{...json({topicId}),signal}),
  messages:(id:string,signal?:AbortSignal,before?:number)=>call<HistoryMessage[]>('/ai/conversations/'+idPath(id)+(before ? '?before='+before:''),{signal}),
  deleteConversation:(id:string,signal?:AbortSignal)=>call<void>('/ai/conversations/'+idPath(id),{method:'DELETE',signal}),
  chat:(body:unknown,signal:AbortSignal,delta:(value:string)=>void)=>stream<HistoryMessage[]>('/ai/chat',body,signal,delta),
  exercises:(id:string,signal?:AbortSignal)=>call<Exercise[]>(topicPath(id,'exercises'),{signal}),
  exercise:(id:string,body:unknown,signal?:AbortSignal)=>call<Exercise>(topicPath(id,'exercises/generate'),{...json(body),signal}),
  attempts:(id:string,signal?:AbortSignal)=>call<Attempt[]>('/exercises/'+idPath(id)+'/attempts',{signal}),
  evaluate:(id:string,answer:string|string[],signal?:AbortSignal)=>call<Attempt>('/exercises/'+idPath(id)+'/evaluate',{...json({answer}),signal}),
}
