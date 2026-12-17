import { frontendModules, modules } from '../modules'
import { DOMAIN, type KnowledgeModule } from '../../types/knowledge'
import { backendModules } from './moduleDefinitions'
import { backendShared, sectorSpecs } from './memberships'
import { idsInModules, knowledgeById } from './registry'
import { agentModules, agentShared, clientModules, clientShared } from './expansion'

export type MapId = 'frontend' | 'backend' | 'client' | 'agent' | 'fullstack'
export const MAP_LABELS = { frontend: '前端知识图谱', backend: '后端知识图谱', client: '客户端开发知识图谱',
  agent: 'Agent 开发知识图谱', fullstack: '全栈知识图谱' } as const
export const MAP_ROUTES = { frontend: 'map', backend: 'backend-map', client: 'client-map', agent: 'agent-map', fullstack: 'fullstack-map' } as const
export const MAP_GOALS: Record<MapId, string> = { frontend:'recruitment', backend:'java-intro', client:'client-electron',
  agent:'agent-from-chat', fullstack:'fullstack-intro' }
export const moduleNodeId = (id: string) => 'module:' + id

export interface MapGroup extends KnowledgeModule {
  topicIds: string[]
  children?: MapGroup[]
}
export interface KnowledgeMap {
  id: MapId
  title: string
  rootId: string
  rootLabel: string
  description: string
  groups: MapGroup[]
  topicIds: ReadonlySet<string>
  paths: ReadonlyMap<string, string[][]>
}
const modulesById = new Map(modules.map(item => [item.id, item]))
function group(id: string, shared: string[] = []): MapGroup {
  const item = modulesById.get(id)
  if (!item) throw new Error('地图模块不存在：' + id)
  return { ...item, topicIds: [...new Set([...idsInModules([id]), ...shared])] }
}
function createMap(id: MapId, rootLabel: string, description: string, groups: MapGroup[]): KnowledgeMap {
  const paths = new Map<string, string[][]>()
  function visit(items: MapGroup[], path: string[]) {
    for (const item of items) {
      const next = [...path, item.id]
      for (const topicId of item.topicIds) {
        if (!knowledgeById.has(topicId)) throw new Error('地图引用未知知识点：' + topicId)
        paths.set(topicId, [...(paths.get(topicId) ?? []), next])
      }
      if (item.children) visit(item.children, next)
    }
  }
  visit(groups, [])
  return { id, title: MAP_LABELS[id], rootLabel, rootId: 'root:' + id, description, groups, topicIds: new Set(paths.keys()), paths }
}

const mobileModules = new Set(['client-react-native','client-flutter','client-hybrid-platforms'])
const platformSections: Record<string, [string,string,string[]][]> = {
  'client-electron': [
    ['processes','进程与窗口',['chromium','electron-main','electron-renderer','electron-window']],
    ['bridge','IPC 与权限',['electron-preload','electron-ipc','electron-ipc-main','electron-ipc-renderer','electron-isolation','electron-bridge','electron-file-access','electron-security']],
    ['delivery','桌面能力与交付',['electron-desktop-ui','electron-desktop-events','electron-sqlite','electron-builder','electron-updater','electron-performance']],
  ],
  'client-android': [
    ['platform','工具链与组件',['android-studio','android-adb','android-kotlin','android-java','android-manifest','android-process','android-activity','android-activity-lifecycle','android-intent','android-service','android-receiver','android-provider','android-ipc']],
    ['views','View 与 XML',['android-view','android-fragment','android-recyclerview','android-webview']],
    ['compose','Compose 界面',['android-compose','android-compose-state','android-viewmodel','android-navigation']],
    ['data','数据、权限与发布',['kotlin-coroutines','android-http','android-room','android-datastore','android-permissions','android-workmanager','android-apk-aab','android-release','android-profiler']],
  ],
  'client-ios': [
    ['swift','Swift 与工具链',['ios-xcode','swift','swift-optional','swift-values','swift-protocol','swift-concurrency','swift-arc']],
    ['uikit','UIKit 界面',['ios-uikit','ios-uiview','ios-uiviewcontroller','ios-webview']],
    ['swiftui','SwiftUI 与导航',['ios-swiftui','ios-swiftui-state','ios-navigation']],
    ['platform','数据、权限与发布',['ios-urlsession','ios-preferences','ios-persistence','ios-keychain','ios-lifecycle','ios-sandbox','ios-permissions','ios-background','ios-profile','ios-release']],
  ],
}
function clientGroup(id: string): MapGroup {
  const parent = group(id, clientShared[id])
  const sections = platformSections[id]
  if (!sections) return parent
  const assigned = new Set(sections.flatMap(([, , ids]) => ids))
  return { ...parent, topicIds:parent.topicIds.filter(key => !assigned.has(key)), children:sections.map(([slug,title,topicIds]) =>
    ({ id:id+'-'+slug, title, topicIds, description:parent.title+' · '+title, color:parent.color, icon:parent.icon })) }
}
const clientGroups = clientModules.filter(item => !mobileModules.has(item.id) || item.id === 'client-react-native').map(item =>
  item.id === 'client-react-native' ? {
    id:'client-cross-platform', title:'跨平台移动端开发', description:'分别探索 React Native、Flutter 或混合应用技术。',
    color:'#387d77', icon:'Layers3', topicIds:[], children:[...mobileModules].map(id => group(id, clientShared[id])),
  } : clientGroup(item.id))
const agentGroups = agentModules.map(item => group(item.id, agentShared[item.id]))
const productArchitecture: MapGroup = {
  id:'ai-product-architecture', title:'AI 产品技术架构', color:'#8d5aac', icon:'Network',
  description:'沿 Web 或客户端入口进入认证、存储、模型、执行、知识库和生产监控。',
  topicIds:['vue-base','client-architecture','api-design','database','redis','model-api','agent-loop','agent-tool-registry',
    'mcp','ai-skills','knowledge-base','authorization','agent-trace','agent-production-deploy'],
}

export const knowledgeMaps: Record<MapId, KnowledgeMap> = {
  frontend: createMap('frontend','前端开发','从语言、浏览器和框架出发，连接页面开发、测试与工程交付。',
    frontendModules.map(item => group(item.id, item.id === 'html' ? ['formdata'] : item.id === 'browser' ? ['json','fetch-api'] : []))),
  backend: createMap('backend','后端开发','沿 Java / Spring Boot 或 Node.js 路线，理解请求如何经过服务、数据库和部署环境。',
    backendModules.map(item => group(item.id, backendShared[item.id]))),
  client: createMap('client','客户端开发','探索桌面、移动和跨平台应用，从运行环境到系统能力与发布。',clientGroups),
  agent: createMap('agent','AI Agent 开发','从模型 API 和对话出发，理解工具、执行状态、知识库与安全边界。',agentGroups),
  fullstack: createMap('fullstack','全栈开发','从系统组成出发，逐层探索不同技术如何协作。',
    sectorSpecs(frontendModules).map(spec => {
      const children = spec.domain === 'client' ? [...clientGroups] : spec.domain === 'agent' ? [...agentGroups] :
        spec.modules.map(id => group(id, spec.domain === 'backend' ? backendShared[id] : undefined))
      if (spec.domain === 'ai') children.unshift(productArchitecture)
      if (spec.shared?.length) children.push({
        id: 'shared-' + spec.domain, title: spec.groupTitle!, color: spec.color, icon: spec.icon,
        description: '适用于本领域的共享知识', topicIds: spec.shared,
      })
      return { id: 'domain-' + spec.domain, title: DOMAIN[spec.domain], color: spec.color, icon: spec.icon,
        description: DOMAIN[spec.domain], topicIds: [], children }
    })),
}

export function mapsForTopic(topicId: string) {
  return Object.values(knowledgeMaps).filter(map => map.topicIds.has(topicId))
}
