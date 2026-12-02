import { frontendModules, modules } from '../modules'
import { DOMAIN, type KnowledgeModule } from '../../types/knowledge'
import { backendModules } from './moduleDefinitions'
import { backendShared, sectorSpecs } from './memberships'
import { idsInModules, knowledgeById } from './registry'

export type MapId = 'frontend' | 'backend' | 'fullstack'
export const MAP_LABELS = { frontend: '前端知识图谱', backend: '后端知识图谱', fullstack: '全栈知识图谱' } as const
export const MAP_ROUTES = { frontend: 'map', backend: 'backend-map', fullstack: 'fullstack-map' } as const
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

export const knowledgeMaps: Record<MapId, KnowledgeMap> = {
  frontend: createMap('frontend','前端开发','从语言、浏览器和框架出发，连接页面开发、测试与工程交付。',
    frontendModules.map(item => group(item.id, item.id === 'html' ? ['formdata'] : item.id === 'browser' ? ['json','fetch-api'] : []))),
  backend: createMap('backend','后端开发','沿 Java / Spring Boot 或 Node.js 路线，理解请求如何经过服务、数据库和部署环境。',
    backendModules.map(item => group(item.id, backendShared[item.id]))),
  fullstack: createMap('fullstack','全栈开发','从系统组成出发，逐层探索不同技术如何协作。',
    sectorSpecs(frontendModules).map(spec => {
      const children = spec.modules.map(id => group(id, spec.domain === 'backend' ? backendShared[id] : undefined))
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
