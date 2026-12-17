import { resolve } from 'node:path'
import type { AISettings } from '../../src/types/aiLearning'

export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) { super(message) }
}
const flag = (value: string | undefined, fallback: boolean) => value === undefined ? fallback : value === 'true'
function integer(value: string | undefined, fallback: number, min: number, max: number) {
  const result = Number(value)
  return Number.isInteger(result) && result >= min && result <= max ? result : fallback
}
export function readConfig(env: NodeJS.ProcessEnv = process.env) {
  const base = env.AI_BASE_URL?.trim() || 'https://api.openai.com/v1'
  let endpoint: URL | undefined
  try {
    const url = new URL(base.replace(/\/+$/, '') + '/chat/completions')
    if (!url.username && !url.password && !url.search && !url.hash && (url.protocol === 'https:' ||
      url.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname))) endpoint = url
  } catch { /* Invalid base URL makes the provider unavailable. */ }
  const key = env.AI_API_KEY?.trim()
  const model = env.AI_MODEL?.trim()
  const qwenPlusOnModelStudio = endpoint?.hostname.endsWith('.maas.aliyuncs.com') && /^qwen3\.7-plus(?:-|$)/.test(model ?? '')
  const thinking = env.AI_ENABLE_THINKING === 'true' ? true : env.AI_ENABLE_THINKING === 'false' || qwenPlusOnModelStudio ? false : undefined
  const maxOutput = integer(env.AI_MAX_OUTPUT_TOKENS, 2600, 128, 16000)
  const tokenParameter = env.AI_TOKEN_PARAMETER === 'omit' ? undefined :
    env.AI_TOKEN_PARAMETER === 'max_tokens' ? 'max_tokens' : 'max_completion_tokens'
  const temperature = env.AI_TEMPERATURE?.trim() ? Number(env.AI_TEMPERATURE) : undefined
  const defaults:AISettings = {
    maxOutput, dailyCalls:integer(env.AI_DAILY_CALLS, 25, 1, 1000),
    dailyTokens:integer(env.AI_DAILY_TOKENS, 60000, 128, 2000000),
    autoGenerate:flag(env.AI_AUTO_GENERATE,true), allowDeep:flag(env.AI_ALLOW_DEEP,true),
  }
  return { configured:Boolean(endpoint && key && model), key, model, endpoint, maxOutput, defaults,
    port:integer(env.DEVMAP_API_PORT,8787,1024,65535), dbPath:resolve(env.DEVMAP_DB_PATH || '.devmap-data/learning.sqlite'),
    timeout:integer(env.AI_TIMEOUT_MS,90000,1000,300000), stream:flag(env.AI_STREAM,true),
    streamUsage:flag(env.AI_STREAM_USAGE,true), thinking,
    tokenParameter,
    temperature: temperature !== undefined && Number.isFinite(temperature) && temperature >= 0 && temperature <= 2 ? temperature : undefined,
    concurrency: integer(env.AI_CONCURRENCY,2,1,10), rate:integer(env.AI_PER_MINUTE,10,1,100),
  }
}
export type AIConfig = ReturnType<typeof readConfig>
