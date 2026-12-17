import type { KnowledgeDomain, KnowledgeModule } from '../../types/knowledge'
import { agentModules, clientModules } from './expansion'

export const backendShared: Record<string, string[]> = {
  'be-base': ['http','https','dns','tcp-udp'],
  spring: ['file-transfer'],
  'data-access': ['db-pool','data-consistency'],
  auth: ['cookie','token','https','xss','csrf','cors','rate-limit'],
  'node-server': ['node','esm','npm','package-json','rest-api','websocket','sse','orm','file-transfer'],
  messaging: ['scheduled-task'],
  'be-architecture': ['rate-limit'],
  operations: ['unit-testing','nginx','docker','ci-cd','db-backup','observability'],
}

export interface SectorSpec {
  domain: KnowledgeDomain
  color: string
  icon: string
  modules: string[]
  shared?: string[]
  groupTitle?: string
}

export function sectorSpecs(frontendModules: readonly KnowledgeModule[]): SectorSpec[] {
  return [
    { domain: 'computer-science', color: '#7355d9', icon: 'Braces', modules: ['cs-fundamentals','algo'], shared: ['process-thread','concurrency','memory-disk'], groupTitle: '执行与并发' },
    { domain: 'frontend', color: '#3e7ec7', icon: 'CodeXml', modules: frontendModules.filter(item => item.id !== 'algo').map(item => item.id), shared: ['e2e-test','formdata','json','fetch-api'], groupTitle: '前端接口与验证' },
    { domain: 'backend', color: '#397b61', icon: 'Layers3', modules: ['be-base','java','java-build','spring','data-access','node-server','operations'], shared: ['authentication','authorization','rbac','express','mybatis'], groupTitle: '身份与访问' },
    { domain: 'network', color: '#287b91', icon: 'Globe', modules: ['system-network'], shared: ['http','https','tcp-udp','dns','ip-port','request-response','tls','websocket','sse','rest-api','rpc','load-balancing','cors','http-status'], groupTitle: '协议与通信模式' },
    { domain: 'database', color: '#3c8194', icon: 'Database', modules: ['mysql','redis','storage-products'], shared: ['data-consistency','orm','jdbc'], groupTitle: '数据访问与一致性' },
    { domain: 'architecture', color: '#956b39', icon: 'Network', modules: ['system-design','be-architecture','messaging'], shared: ['requirements','three-tier','crud'], groupTitle: '业务与分层' },
    { domain: 'devops', color: '#586e99', icon: 'Wrench', modules: ['delivery'], shared: ['git','linux','shell','dns','nginx','docker','docker-compose','ci-cd','health-check','monitoring','alerting','db-backup','rollback','deploy','prometheus','grafana','observability','logging-framework','node-deploy'], groupTitle: '构建、部署与运行' },
    { domain: 'security', color: '#a15777', icon: 'Shield', modules: ['secure-engineering','auth'], shared: ['https','xss','csrf','cors','cookie','sql-injection-defense','permissions'], groupTitle: '传输与应用防护' },
    { domain: 'software-engineering', color: '#507953', icon: 'FolderKanban', modules: ['software-quality'], shared: ['requirements','modular','design-patterns','unit-testing','integration-test','api-testing','api-test-automation','api-docs','junit','mockito','playwright','eslint','prettier'], groupTitle: '规范、协作与测试' },
    { domain: 'ai', color: '#8d5aac', icon: 'Sparkles', modules: ['llm','rag','agent','ai-quality'], shared: ['sse','api-proxy','api-key','object-storage'], groupTitle: '应用基础设施' },
    { domain: 'client', color: '#387d77', icon: 'Layers3', modules: clientModules.map(item => item.id) },
    { domain: 'agent', color: '#7961a7', icon: 'Sparkles', modules: agentModules.map(item => item.id) },
  ]
}
