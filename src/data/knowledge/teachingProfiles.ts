import type { Topic } from '../../types/knowledge'
import { agentModules, clientModules } from './expansion'

interface Reference { title: string; url: string }
interface TeachingProfile {
  exampleLanguage: string
  teachingContext: string
  references: Reference[]
}
const docs = (title: string, url: string): Reference => ({title,url})
const electron = docs('Electron 进程模型','https://www.electronjs.org/docs/latest/tutorial/process-model')
const tauri = docs('Tauri 2 应用架构','https://v2.tauri.app/concept/architecture/')
const tauriPermissions = docs('Tauri 2 Capabilities','https://v2.tauri.app/security/capabilities/')
const android = docs('Android 原生 UI','https://developer.android.com/develop/ui')
const androidPublish = docs('Android 应用发布','https://developer.android.com/studio/publish')
const swiftUI = docs('Apple SwiftUI','https://developer.apple.com/documentation/SwiftUI')
const uiKit = docs('Apple UIKit','https://developer.apple.com/documentation/uikit')
const iosPublish = docs('Apple App Store 审核','https://developer.apple.com/app-store/review/')
const reactNative = docs('React Native 新架构','https://reactnative.dev/architecture/landing-page')
const flutter = docs('Flutter 架构概览','https://docs.flutter.dev/resources/architectural-overview')
const toolCalling = docs('OpenAI Function Calling','https://developers.openai.com/api/docs/guides/function-calling')
const mcp = docs('MCP 2025-11-25 规范','https://modelcontextprotocol.io/specification/2025-11-25')
const mcpTransport = docs('MCP 2025-11-25 传输','https://modelcontextprotocol.io/specification/2025-11-25/basic/transports')
const mcpAuthorization = docs('MCP 2025-11-25 授权','https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization')
const skills = docs('Agent Skills 格式规范','https://agentskills.io/specification')
const clientLanguages: Record<string,string> = {
  'client-electron':'JavaScript、TypeScript 或 Vue 代码示例',
  'client-tauri':'Rust 和 TypeScript 的最小示例',
  'client-android':'Kotlin 代码示例。维护旧项目时可使用 Java',
  'client-ios':'Swift 代码示例',
  'client-react-native':'React Native / TypeScript 代码示例',
  'client-flutter':'Dart 代码示例',
}
const clientReferences: Record<string,Reference[]> = {
  'client-electron':[electron], 'client-tauri':[tauri,tauriPermissions], 'client-android':[android,androidPublish],
  'client-ios':[swiftUI,uiKit,iosPublish], 'client-react-native':[reactNative], 'client-flutter':[flutter],
}
const topicReferences: Record<string,Reference[]> = {
  'mcp':[mcp,mcpTransport,mcpAuthorization], 'ai-skills':[skills],
  'tool-calling':[toolCalling], 'function-calling':[toolCalling], 'structured-output':[toolCalling],
  'openai-agents-sdk':[docs('OpenAI Agents SDK（Python）','https://openai.github.io/openai-agents-python/')],
  'langgraph':[docs('LangGraph 概览','https://docs.langchain.com/oss/python/langgraph/overview')],
  'playwright':[docs('Playwright 官方文档','https://playwright.dev/docs/intro')],
}
const clientIds = new Set(clientModules.map(module => module.id))
const agentIds = new Set([...agentModules.map(module => module.id),'llm','rag','agent','ai-quality'])

export function domainTeaching(topic: Topic): TeachingProfile | undefined {
  const { moduleId } = topic
  if (clientIds.has(moduleId)) return {
    exampleLanguage:clientLanguages[moduleId] ?? '适合目标宿主的最小代码或伪代码示例',
    teachingContext:'先标出软件在哪个宿主、线程或进程中运行，再讲界面、应用逻辑、系统能力与服务端的分工。用一个输入→调用→返回→界面更新的例子说明解决的问题，比较 Web 与原生实现，并区分操作系统、权限和发布差异。针对 Android 明确 View/XML 或 Compose，针对 iOS 明确 UIKit 或 SwiftUI；Tauri 的 Capability 示例按 2.x 说明。用单独的小练习检查成功、取消和拒绝。',
    references:clientReferences[moduleId] ?? [],
  }
  if (agentIds.has(moduleId)) return {
    exampleLanguage:'JavaScript、TypeScript、Java 或 Python 的代码示例',
    teachingContext:'从应用服务、模型、存储和前端之间的数据流切入，先说普通聊天何时需要该能力，再按输入→处理→输出解释。明确模型只产生建议，宿主校验参数与权限并执行工具。优先用已授权的模拟文档、只读工具或受控工作区，给出一个最小示例和一次失败或拒绝。讨论任务状态、预算、日志或可验证证据，不要求隐藏推理过程。MCP 示例适用 2025-11-25 规范基线，Skills 区分格式规范与各宿主实现，框架能力说明所用版本。',
    references:topicReferences[topic.id] ?? (moduleId === 'agent-mcp' ? [mcp,mcpTransport,mcpAuthorization] :
      moduleId === 'agent-skills' ? [skills] : moduleId === 'agent-tooling' ? [toolCalling] : []),
  }
}
