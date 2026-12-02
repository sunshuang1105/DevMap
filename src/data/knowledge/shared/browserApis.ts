import { defineTopics } from '../defineTopics'
export const browserApis = defineTopics('be-base', ['P1','基础',30], `
fetch-api|Fetch API|Fetch API|http,promise|Fetch 返回 Response Promise，调用方应检查状态、选择解析方式并按需要取消请求。|读取 JSON 响应并校验状态;用 AbortController 清理无效请求
`)
