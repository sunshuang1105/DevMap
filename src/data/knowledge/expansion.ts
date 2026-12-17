import type { KnowledgeModule } from '../../types/knowledge'
import { clientFoundations, clientSystems, clientUi } from './client/foundations'
import { electronTopics, tauriTopics, desktopAlternatives } from './client/desktop'
import { androidTopics, iosTopics } from './client/mobile'
import { reactNativeTopics, flutterTopics, hybridTopics } from './client/platforms'
import { clientCapabilities, clientData, clientDelivery } from './client/delivery'
import { agentFoundations, modelFoundations, modelApiTopics, contextTopics } from './ai/foundations'
import { toolTopics, executionTopics, ragExtensions, memoryTopics } from './ai/execution'
import { mcpTopics, skillsTopics, workflowTopics, frameworkTopics } from './ai/integrations'
import { codingTopics, browserTopics, multiAgentTopics, productionTopics } from './ai/practice'
import type { Topic } from '../../types/knowledge'

interface ExpansionModule extends KnowledgeModule {
  topics: Topic[]
  shared: string[]
  tracks?: string[]
}
const clientColor = '#387d77'
const agentColor = '#7961a7'
function client(topics: Topic[], title: string, description: string, icon: string, shared = '', tracks = ''): ExpansionModule {
  return { id: topics[0].moduleId, title, description, icon, color: clientColor, topics, shared: shared ? shared.split(',') : [], tracks: tracks ? tracks.split(',') : [] }
}
function ai(topics: Topic[], title: string, description: string, icon: string, shared = ''): ExpansionModule {
  return { id: topics[0].moduleId, title, description, icon, color: agentColor, topics, shared: shared ? shared.split(',') : [], tracks: ['agent'] }
}

export const clientModules = [
  client(clientFoundations,'客户端开发基础','区分浏览器、安装应用与容器，理解生命周期和离线设计。','Layers3','client-server,runtime-environment,bs-cs'),
  client(clientSystems,'操作系统与计算机基础','了解进程、线程、内存、文件、设备和系统授权。','Braces','os,process-thread,linux,file-system,memory-management,cpu,event-loop,environment-variables,android-platform,ios-platform'),
  client(clientUi,'客户端 UI 与交互','用视图、状态、输入与渲染组织界面并定位卡顿。','Layers3','dom,vue-base,react-fn,responsive,pinia,react-state'),
  client(electronTopics,'Electron 桌面端开发','沿 Vue 页面、渲染进程、主进程和桌面能力学习。','CodeXml','node,node-runtime,node-event-loop,node-fs,sqlite','electron'),
  client(tauriTopics,'Tauri 与 Rust','用系统 WebView、Rust 宿主与 Capability 划分权限。','Shield','vue-base,react-fn,ipc','tauri'),
  client(androidTopics,'Android 原生开发','选择 View/XML 或 Jetpack Compose 学习应用组件与交付。','Layers3','gradle,http,sqlite,client-main-thread','android'),
  client(iosTopics,'iOS 原生开发','选择 UIKit 或 SwiftUI 学习应用状态、存储与发布。','Layers3','http,sqlite,client-main-thread','ios'),
  client(reactNativeTopics,'React Native','复用 React 技能，逐步理解跨平台原生界面和模块。','Atom','react-fn,hooks','react-native'),
  client(flutterTopics,'Flutter','从 Dart、Widget 和渲染到平台通道与打包。','Layers3','client-ui-state','flutter'),
  client(hybridTopics,'混合应用与其他移动技术','了解 Capacitor、PWA、uni-app 与小程序的边界。','Globe','client-hybrid,client-pwa,client-webview','hybrid'),
  client(desktopAlternatives,'其他桌面开发技术','对比 Windows、跨平台和原生桌面 UI 路线。','CodeXml','client-webview','desktop'),
  client(clientCapabilities,'客户端系统能力','按平台和权限接入文件、设备、通知和应用间调用。','Zap','ipc,client-theme,client-background'),
  client(clientData,'客户端数据与网络','从网络请求和安全凭据到本地存储与离线同步。','Database','http,https,rest-api,websocket,sse,socket,file-transfer,sqlite,json,token,authentication,database'),
  client(clientDelivery,'客户端打包、发布与质量保障','验证构建、签名、升级、性能与跨平台兼容。','Wrench','compilation-interpretation,android-apk-aab,ios-release,unit-testing,playwright'),
]
export const agentModules = [
  ai(agentFoundations,'AI 与 Agent 基础认知','从聊天应用出发，理解目标、行动、反馈与人类审批。','Sparkles','llm,agent,ai-workflow,human-confirmation'),
  ai(modelFoundations,'大语言模型基础','理解 Token、上下文、推理成本与模型能力。','Braces','llm,llm-token,context-window,embedding,model-cost'),
  ai(modelApiTopics,'大模型 API 与应用接入','用 DevMap 的代理、流式响应和多轮对话理解接入。','Globe','model-api,openai-compatible,api-key,http,sse,ai-streaming,api-proxy,structured-output,model-routing,multi-turn,rate-limit,json'),
  ai(contextTopics,'Prompt Engineering 与上下文工程','组织任务指令、历史、检索证据和 Token 预算。','CodeXml','prompt,prompt-engineering,conversation-history,prompt-injection'),
  ai(toolTopics,'Tool Calling 与工具系统','校验模型发出的工具请求并由应用执行、授权和回传。','Wrench','tool-calling,function-calling,agent-tools,human-confirmation,json-schema,idempotence'),
  ai(executionTopics,'Agent 核心执行机制','把目标、状态、观察、停止与恢复组织成执行循环。','Network','agent,agent-status,async-jobs'),
  ai(ragExtensions,'RAG 与知识库','从导入、切分和检索到证据、引用与评估。','Database','rag,knowledge-base,document-parsing,embedding,vector-db,vector-search'),
  ai(memoryTopics,'Agent 记忆与状态管理','在应用层提取、存储、维护和恢复记忆与任务。','Database','conversation-history,sqlite,database,agent-status,agent-checkpoint'),
  ai(mcpTopics,'MCP 协议','理解 Host、Client、Server、传输和授权。','Network','mcp,tool-calling'),
  ai(skillsTopics,'Agent Skills 与能力扩展','把指引、参考与任务资源组织成可发现能力。','FolderKanban','ai-skills'),
  ai(workflowTopics,'Workflow 与任务编排','用状态、队列、路由和恢复能力组织长流程。','GitBranch','ai-workflow,message-queue,scheduled-task,human-confirmation'),
  ai(frameworkTopics,'Agent 开发框架与平台','先掌握通用机制，再选一个框架或编排平台。','Layers3','agent,multi-agent'),
  ai(codingTopics,'Coding Agent','贯通代码搜索、授权、编辑、测试与审计。','CodeXml','git,shell,unit-testing,eslint'),
  ai(browserTopics,'Browser Agent 与 Computer Use','用获准的浏览器会话观察页面、执行动作并验证结果。','Globe','dom,playwright,file-transfer,prompt-injection'),
  ai(multiAgentTopics,'多智能体系统','设计角色、委派和交接，并评估协作成本。','Network','multi-agent'),
  ai(productionTopics,'Agent 安全、评估与生产部署','对不可信内容、权限、任务预算和运行质量做端到端校验。','Shield','ai-safety,prompt-injection,least-privilege,data-privacy,secret-protection,ai-evaluation,ai-observability,model-cost,rate-limit,deploy,monitoring,sse'),
]
export const expansionModules = [...clientModules, ...agentModules]
export const expansionTopics = expansionModules.flatMap(item => item.topics)
export const clientShared = Object.fromEntries(clientModules.map(item => [item.id, item.shared]))
export const agentShared = Object.fromEntries(agentModules.map(item => [item.id, item.shared]))
