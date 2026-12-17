import { ApiError, type AIConfig } from './config'
export interface Message { role:'system'|'user'|'assistant'; content:string }
export interface Tokens { inputTokens:number|null; outputTokens:number|null }
export interface TextResult { content:string; tokens:Tokens }
export interface Provider {
  complete(messages:Message[], maxOutput:number, signal:AbortSignal, options?: { delta?:(text:string)=>void; usage?:(tokens:Tokens)=>void; json?:boolean }):Promise<TextResult>
}
export const unknownUsage = ():Tokens => ({inputTokens:null,outputTokens:null})
async function* serverEvents(body:ReadableStream<Uint8Array>) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let data:string[] = []
  try {
    while (true) {
      const { done, value } = await reader.read()
      buffer += decoder.decode(value, {stream:!done})
      if (buffer.length > 2_000_000) throw new ApiError(502,'provider_data','模型服务返回异常。')
      let newline:number
      while ((newline = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0,newline).replace(/\r$/,'')
        buffer = buffer.slice(newline + 1)
        if (!line && data.length) { yield data.join('\n'); data = [] }
        if (line.startsWith('data:')) data.push(line.slice(5).trimStart())
      }
      if (done) {
        if (buffer.startsWith('data:')) data.push(buffer.slice(5).trimStart())
        if (data.length) yield data.join('\n')
        break
      }
    }
  } finally { await reader.cancel().catch(()=>{}); reader.releaseLock() }
}
function tokenCount(value:unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null
}
export function compatibleProvider(config:AIConfig):Provider {
  return { async complete(messages,maxOutput,signal, options) {
    if (!config.configured) throw new ApiError(503,'unconfigured','尚未配置模型，请在 DevMap 后端设置 API。')
    const timer = AbortSignal.timeout(config.timeout)
    const callSignal = AbortSignal.any([timer,signal])
    const stream = Boolean(config.stream && options?.delta && !options.json)
    try {
      const response = await fetch(config.endpoint!, {
        method:'POST', signal:callSignal, redirect:'error',
        headers:{Authorization:'Bearer ' + config.key,'Content-Type':'application/json'},
        body:JSON.stringify({model:config.model,messages,temperature:config.temperature,stream,
          ...(config.tokenParameter ? {[config.tokenParameter]:maxOutput} : {}),
          enable_thinking:config.thinking,
          ...(stream && config.streamUsage ? {stream_options:{include_usage:true}} : {})}),
      })
      if (!response.ok) {
        const fault = await response.json().catch(()=>null)
        const quota = response.status === 402 || ['insufficient_quota','billing_hard_limit_reached'].includes(fault?.error?.code)
        if (quota) throw new ApiError(402,'quota','模型服务额度不足，请检查供应商账户。')
        if (response.status === 429) throw new ApiError(429,'provider_rate','模型服务限流，请稍后重试。')
        if ([401,403].includes(response.status)) throw new ApiError(502,'provider_auth','模型服务拒绝认证，请检查后端配置。')
        throw new ApiError(502,'provider_error','模型服务返回错误，请检查模型名称、接口地址及参数。')
      }
      let content = '', finish:unknown
      let tokens = unknownUsage()
      const readUsage = (usage:{prompt_tokens?:unknown;completion_tokens?:unknown}|undefined)=>{
        if (!usage) return
        tokens = {inputTokens:tokenCount(usage.prompt_tokens),outputTokens:tokenCount(usage.completion_tokens)}
        options?.usage?.(tokens)
      }
      if (stream && response.body) {
        for await (const event of serverEvents(response.body)) {
          if (event === '[DONE]') break
          const chunk = JSON.parse(event)
          if (chunk.error) throw new ApiError(502,'provider_error','模型服务中断了生成。')
          readUsage(chunk.usage)
          const choice = chunk.choices?.[0]
          finish = choice?.finish_reason ?? finish
          const delta = choice?.delta?.content
          if (typeof delta === 'string' && delta) {
            content += delta
            if (content.length > 120000) throw new ApiError(502,'too_long','模型输出超过保存限制。')
            options?.delta?.(delta)
          }
        }
      } else {
        const result = await response.json()
        readUsage(result.usage)
        const choice = result.choices?.[0]
        content = typeof choice?.message?.content === 'string' ? choice.message.content : ''
        finish = choice?.finish_reason
        if (content.length <= 120000) options?.delta?.(content)
      }
      if (finish !== 'stop' || !content.trim() || content.length > 120000) {
        throw new ApiError(502,'incomplete',finish === 'length' ? '达到模型输出上限，内容未完整生成。' : '模型响应未完整结束。')
      }
      return {content:content.trim(),tokens}
    } catch (error) {
      if (signal.aborted) throw new ApiError(499,'cancelled','已停止生成。')
      if (timer.aborted) throw new ApiError(504,'timeout','模型响应超时，请重试。')
      if (error instanceof ApiError) throw error
      throw new ApiError(502,'network','模型返回中断或无法连接，请重试。')
    }
  } }
}
