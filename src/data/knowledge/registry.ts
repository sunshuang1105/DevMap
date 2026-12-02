import { frontendTopics } from './frontend'
import { fundamentals } from './backend/fundamentals'
import { java } from './backend/java'
import { javaEngineering } from './backend/javaEngineering'
import { spring } from './backend/spring'
import { mysql } from './backend/mysql'
import { dataAccess } from './backend/dataAccess'
import { redis } from './backend/redis'
import { security } from './backend/security'
import { nodejs } from './backend/nodejs'
import { messaging } from './backend/messaging'
import { architecture } from './backend/architecture'
import { operations } from './backend/operations'
import { systems, network, storage } from './shared/systems'
import { browserApis } from './shared/browserApis'
import { systemDesign, delivery, secureEngineering, softwareQuality } from './shared/engineering'
import { agent, aiQuality, llm, rag } from './ai/topics'
import { defineTopics } from './defineTopics'
import { details } from './details'
import { frontendEnglish } from './frontendEnglish'
import { crossRelations } from './relations'
import { backendShared, sectorSpecs } from './memberships'
import { frontendModules } from '../modules'
import { backendModules } from './moduleDefinitions'
import type { KnowledgeDomain, Topic } from '../../types/knowledge'

const extra = defineTopics('be-base', ['P1','基础',30], `
formdata|FormData|FormData|forms,http|FormData 按字段保存表单数据及文件，浏览器可把它编码为 multipart 请求体。|把文件和元数据一起提交;使用浏览器生成带 boundary 的请求头
`)
export const baseTopics = [...frontendTopics, ...fundamentals, ...java, ...javaEngineering, ...spring, ...mysql,
  ...dataAccess, ...redis, ...security, ...nodejs, ...messaging, ...architecture, ...operations,
  ...systems, ...network, ...storage, ...systemDesign, ...delivery, ...secureEngineering, ...softwareQuality, ...llm, ...rag, ...agent, ...aiQuality, ...extra, ...browserApis]
const baseIds = new Set(baseTopics.map(topic => topic.id))
if (baseIds.size !== baseTopics.length) throw new Error('知识库存在重复 ID')

const sectorMembership = new Map<string, KnowledgeDomain[]>()
const topicsGrouped = new Map<string, string[]>()
for (const topic of baseTopics) {
  const group = topicsGrouped.get(topic.moduleId) ?? []
  group.push(topic.id)
  topicsGrouped.set(topic.moduleId, group)
}
export function idsInModules(ids: readonly string[]) {
  return [...new Set(ids.flatMap(id => topicsGrouped.get(id) ?? []))]
}
const backendIds = new Set([...idsInModules(backendModules.map(m => m.id)), ...Object.values(backendShared).flat()])
for (const spec of sectorSpecs(frontendModules)) {
  const ids = [...idsInModules(spec.modules), ...(spec.shared ?? []), ...(spec.domain === 'backend' ? [...backendIds] : [])]
  for (const id of new Set(ids)) sectorMembership.set(id, [...(sectorMembership.get(id) ?? []), spec.domain])
}
const linked = new Map<string, Set<string>>()
for (const [, a, b] of crossRelations) {
  for (const [source, target] of [[a,b],[b,a]]) {
    const set = linked.get(source) ?? new Set<string>()
    set.add(target)
    linked.set(source, set)
  }
}
export const KNOWLEDGE_CATALOG_VERSION = 3
export const topics: Topic[] = baseTopics.map(topic => ({
  ...topic,
  english: topic.english ?? frontendEnglish[topic.id] ?? topic.title,
  ...details[topic.id],
  domains: sectorMembership.get(topic.id) ?? [],
  relatedTopics: [...new Set([...topic.relatedTopics, ...(linked.get(topic.id) ?? [])])],
}))
export const knowledgeById = new Map(topics.map(topic => [topic.id, topic]))

export const TRACKS = { frontend: '前端路线', java: 'Java / Spring Boot', node: 'Node.js 后端', platform: '运维与架构', ai: 'AI 应用' } as const
export type Track = keyof typeof TRACKS
const javaOnly = new Set(['java','java-build','spring','data-access'])
const platform = new Set(['delivery','operations','be-architecture','messaging','system-design'])
const frontendIds = new Set(frontendTopics.map(topic => topic.id))
export function topicTracks(topic: Topic): Track[] {
  const tracks: Track[] = []
  if (frontendIds.has(topic.id)) tracks.push('frontend')
  if (javaOnly.has(topic.moduleId) || backendIds.has(topic.id) && topic.moduleId !== 'node-server') tracks.push('java')
  if (backendShared['node-server'].includes(topic.id) || topic.moduleId === 'node-server' || backendIds.has(topic.id) && !javaOnly.has(topic.moduleId)) tracks.push('node')
  if (topic.domains?.includes('devops') || platform.has(topic.moduleId)) tracks.push('platform')
  if (topic.domains?.includes('ai')) tracks.push('ai')
  return tracks
}
export function searchKnowledge(topic: Topic, query: string) {
  const term = query.trim().toLowerCase()
  const fields = [topic.title, topic.english, ...(topic.aliases ?? []), topic.id]
  return !term || fields.some(text => text?.toLowerCase().includes(term))
}
