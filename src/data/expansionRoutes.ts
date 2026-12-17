import type { NavigationRoute, NavigationStage } from '../types/learningNavigation'

type Step = [title: string, knowledge: string, mastery: string]
function route(id: string, label: string, category: string, project: string, overview: Step, steps: Step[]): NavigationRoute & { category: string } {
  const stages: NavigationStage[] = [overview, ...steps].map(([title, knowledge, criteria], index) => ({
    id: String(index), title, ids: knowledge.split(','), goal: criteria, criteria, overview: index === 0,
  }))
  return { id, label, category, stages, project }
}
const desktop: Step = ['桌面应用全貌','client-development,client-desktop,client-web-native','画出页面、应用进程、系统服务和数据的边界。']
const mobile: Step = ['移动应用全貌','client-development,client-mobile,client-lifecycle','说明一次登录如何跨越界面、认证服务和安全存储。']
const agent: Step = ['从对话到受控 Agent','llm,agent-chatbot,agent-autonomy','用实例区分直接回复、受控工具调用与多步骤任务。']
const client = '客户端路线'
const ai = 'Agent 路线'

export const expansionRoutes = [
  route('client-electron','Web 前端转桌面 · Electron',client,'将 DevMap 或已有 Vue 应用封装为本机可安装应用，用受控文件选择器完成导入、验证和打包。',desktop,[
    ['客户端运行环境','client-development,os,process-thread,client-web-native','对比浏览器与桌面宿主的权限和交付方式。'],
    ['Node.js 与 Electron','node-runtime,electron','解释 Node.js、Chromium 和 Vue 在应用中的位置。'],
    ['进程与窗口','electron-main,electron-renderer,electron-window','标出打开窗口、释放资源和显示界面的职责。'],
    ['Preload 与 IPC','electron-preload,electron-bridge,electron-ipc','用白名单接口完成一次请求和结果回传。'],
    ['本地能力与存储','electron-file-access,electron-desktop-ui,electron-sqlite','读入用户选定文件并保存少量配置。'],
    ['权限与交付','electron-security,electron-builder,electron-updater','验证禁止未授权文件，并从安装包启动成品。'],
  ]),
  route('client-tauri','Web 前端转桌面 · Tauri',client,'将同一 Vue 页面接入一个只读 Rust Command，验证两类窗口的权限，并完成本机打包。',desktop,[
    ['宿主与系统 WebView','client-development,client-webview,tauri','解释 WebView 与 Rust 宿主的分工。'],
    ['Rust 与 Cargo','rust-basics,rust-borrowing,rust-cargo,tauri-rust','把读配置的结果建模为成功或错误。'],
    ['命令、事件与能力','tauri-command,tauri-event,tauri-capability','验证指定窗口可以调用，其他窗口没有权限。'],
    ['发布验证','tauri-security,tauri-packaging','核对使用版本、构建平台和一次最小安装测试。'],
  ]),
  route('client-android','移动端 · Android + Kotlin',client,'完成一个含登录、离线列表和 Compose 表单的测试应用。传统 View/XML 可作为后续独立对比。',mobile,[
    ['工具与语言','android-studio,android-kotlin,android-manifest','能运行调试应用并说明清单的职责。'],
    ['组件与界面','android-activity-lifecycle,android-compose-state,android-viewmodel,android-navigation','在旋转和返回时保持正确页面状态。'],
    ['网络和数据','kotlin-coroutines,android-http,android-room,client-token','支持取消请求，登录状态和离线数据各有归属。'],
    ['权限和发布','android-permissions,android-workmanager,android-release','测试拒绝权限与升级安装。'],
  ]),
  route('client-ios','移动端 · iOS + Swift',client,'完成一个 SwiftUI 登录和离线笔记原型。UIKit 可作为既有项目维护路线独立学习。',mobile,[
    ['工具与语言','ios-xcode,swift-optional,swift-values,swift-protocol','用 Swift 为接口数据建模并处理缺失字段。'],
    ['状态和导航','ios-swiftui-state,ios-navigation,ios-lifecycle','实现可恢复的表单状态和页面返回行为。'],
    ['网络与数据','swift-concurrency,ios-urlsession,ios-persistence,ios-keychain','安全保存凭据并验证一次本地数据恢复。'],
    ['平台约束与交付','ios-permissions,ios-background,ios-release','验证权限拒绝并核对测试产物的发布要求。'],
  ]),
  route('client-react-native','移动端 · React Native',client,'把原有 React 表单迁移至原生组件，演示导航、网络错误、平台差异和调试构建。',mobile,[
    ['React 与原生界面','react-fn,hooks,react-native,rn-components','说明原生控件与 DOM 的不同，完成原生布局。'],
    ['导航与接口','rn-navigation,rn-data','测试返回、取消请求和失败提示。'],
    ['系统能力与工具链','rn-native-modules,expo','指出哪些功能需要特定开发构建。'],
    ['独立打包','rn-build','区分 Android 与 iOS 产物和署名要求。'],
  ]),
  route('client-flutter','移动端 · Flutter',client,'完成一份带导航与本地偏好的跨平台学习清单，在两个目标环境验证布局及平台调用。',mobile,[
    ['语言与界面树','dart,flutter-widgets,flutter-layout','解释约束传递，完成自适应列表。'],
    ['状态与导航','flutter-state,flutter-context,flutter-navigation','验证异步结果返回时页面仍存活。'],
    ['平台能力和交付','flutter-channel,flutter-build','实现一项可降级的平台能力并检查打包结果。'],
  ]),
  route('agent-from-chat','从普通聊天应用到 Agent',ai,'用模拟资料搭建个人学习助手，完成工具调用、任务状态、人工确认、检索和结果评估。',agent,[
    ['模型与 API','llm,agent-api-config,agent-api-messages','标出应用后端、模型和用户消息的职责。'],
    ['多轮与流式输出','multi-turn,ai-streaming,agent-fetch-stream','正确处理增量、取消与断流。'],
    ['Prompt 与上下文','prompt-engineering,context-engineering,agent-context-selection','给执行与总结阶段装配不同资料。'],
    ['结构化输出与工具','json-schema,structured-output,agent-tool-registry,agent-tool-result','识别模型建议，并让应用验证后决定是否执行。'],
    ['循环与任务状态','agent-loop,agent-task-machine,agent-step-budget,agent-trace','从任务日志验证执行有终止条件。'],
    ['记忆与知识库','agent-memory-write,agent-persistence,rag-citations','区分跨会话状态、记忆和文档检索。'],
    ['MCP 与 Skills','mcp-tools,skill-files,skill-disclosure','区分协议能力和任务指引，给本地示例工具收紧授权。'],
    ['编排、安全与评估','agent-hybrid-workflow,agent-allowlist,agent-eval-datasets','用固定流程约束高影响步骤并验收拒绝路径。'],
  ]),
  route('agent-coding','Coding Agent',ai,'用隔离的练习仓库模拟编码助手，确认范围后修改一个普通缺陷，运行测试并交付可审阅补丁。',agent,[
    ['项目上下文','coding-agent,coding-project-instructions,coding-search','能定位组件入口及对应项目指引。'],
    ['工具、计划和授权','agent-tool-registry,agent-planning,coding-sandbox,coding-terminal','写出最小权限清单并验证越界请求被拒绝。'],
    ['编辑、测试和回滚','coding-edit,coding-verification,coding-audit','验证修改行为并用 Diff 核对范围。'],
    ['能力扩展','mcp-tools,skill-composition,agent-checkpoint','用只读 MCP 查询示例和审查指引演示中断恢复。'],
  ]),
  route('agent-personal','个人自动化助手',ai,'以模拟文档构建每日整理流程，支持定时、可验证的浏览器读取、重启恢复和人工确认。',agent,[
    ['工具、MCP 和 Skills','agent-tool-registry,mcp-tools,skill-disclosure','能区分模型建议、工具协议和宿主执行。'],
    ['读取网页与保护外部数据','browser-agent,browser-sessions,browser-trust','只读取获准的会话与页面并验证结果。'],
    ['记忆与人机协作','agent-memory-write,agent-memory-lifecycle,human-confirmation','演示用户确认、拒绝和删除偏好。'],
    ['调度、恢复与日志','agent-workflow-queue,agent-durable-workflow,agent-trace','重复投递和重启时不会重复提交已处理任务。'],
    ['生产约束与评估','agent-operating-budget,agent-eval-datasets','验证任务超限和资料缺失时明确暂停或结束。'],
  ]),
]
