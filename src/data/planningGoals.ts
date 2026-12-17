import type { Priority, Topic } from '../types/knowledge'
import type { RouteRequest } from '../types/planning'
import { expansionRoutes } from './expansionRoutes'

type Goal = { id: string; name: string; category: string; moduleIds?: string[]; topicIds?: string[]; mode: RouteRequest['practiceMode'] }
export const PLANNING_GOALS: Goal[] = [
  { id: 'recruitment', name: '前端校招准备', category: '前端路线', moduleIds: ['js','async','html','browser','vue','algo'], mode: 'interview' },
  { id: 'javascript', name: 'JavaScript 基础重建', category: '前端路线', moduleIds: ['js'], mode: 'balanced' },
  { id: 'vue', name: 'Vue3 专项提升', category: '前端路线', moduleIds: ['vue'], mode: 'balanced' },
  { id: 'react', name: 'React / TypeScript 专项提升', category: '前端路线', moduleIds: ['react'], mode: 'balanced' },
  { id: 'browser', name: '浏览器与网络专项', category: '前端路线', moduleIds: ['browser'], mode: 'balanced' },
  { id: 'algo', name: '算法与手写题训练', category: '前端路线', moduleIds: ['algo'], mode: 'interview' },
  { id: 'tooling', name: '前端工程化提升', category: '前端路线', moduleIds: ['tooling'], mode: 'project' },
  { id: 'reactivity', name: 'Vue 响应式原理', category: '单知识点', topicIds: ['reactivity'], mode: 'balanced' },
  { id: 'project', name: '完成一次前端项目交付', category: '前端项目', moduleIds: ['practice'], mode: 'project' },
  { id: 'java-intro', name: 'Java 后端入门', category: '后端路线', topicIds: ['rest-api','java-control-flow','java-encapsulation','java-interface','java-list','java-map','java-exceptions','maven','jar','spring-boot','mysql','sql-select'], mode: 'balanced' },
  { id: 'spring-app', name: 'Spring Boot 业务开发', category: '后端路线', topicIds: ['spring-boot','three-tier','requestbody','spring-validation','spring-errors','spring-pagination','mybatis','response-envelope','spring-transactions','junit'], mode: 'project' },
  { id: 'mysql-sql', name: 'MySQL 与 SQL 专项', category: '后端路线', moduleIds: ['mysql'], mode: 'balanced' },
  { id: 'redis-cache', name: 'Redis 与缓存专项', category: '后端路线', moduleIds: ['redis'], mode: 'project' },
  { id: 'node-api', name: 'Node.js 后端开发', category: '后端路线', moduleIds: ['node-server'], topicIds: ['rest-api','json','http'], mode: 'project' },
  { id: 'backend-debug', name: '后端接口开发与排查', category: '后端路线', topicIds: ['rest-api','postman','network-debugging','spring-errors','mysql','sql-explain','log-analysis'], mode: 'project' },
  { id: 'java-job', name: 'Java 后端校招准备', category: '后端路线', topicIds: ['http','java-encapsulation','java-polymorphism','java-hashmap','java-stream','spring-boot','spring-mvc','spring-transactions','mybatis','sql-multitable','db-index','redis','concurrency','linux','jvm-memory','time-complexity','binary-search'], mode: 'interview' },
  { id: 'frontend-to-backend', name: '前端工程师的后端知识补充', category: '全栈路线', topicIds: ['rest-api','json','spring-mvc','three-tier','mysql','sql-select','redis','authentication','reverse-proxy'], mode: 'balanced' },
  { id: 'fullstack-intro', name: '全栈开发入门', category: '全栈路线', topicIds: ['html-document','variables','vue-base','rest-api','spring-boot','mysql','crud','git','deploy'], mode: 'balanced' },
  { id: 'java-vue', name: 'Java + Vue 全栈开发', category: '全栈路线', topicIds: ['vue-base','pinia','axios','spring-boot','three-tier','mybatis','mysql','authorization','nginx','deploy'], mode: 'project' },
  { id: 'node-react', name: 'Node.js + React 全栈开发', category: '全栈路线', topicIds: ['react-fn','ts-basics','react-state','express-routing','express-errors','node-db','prisma','node-deploy','authorization'], mode: 'project' },
  { id: 'fullstack-project', name: '独立完成一个完整 Web 项目', category: '全栈路线', topicIds: ['requirements','api-design','database-design','vue-base','axios','three-tier','openapi','integration-test','deploy','monitoring'], mode: 'project' },
  { id: 'ai-fullstack', name: 'AI 全栈应用开发', category: '全栈路线', topicIds: ['ts-basics','react-fn','api-proxy','ai-streaming','conversation-history','tool-calling','rag','ai-safety','deploy'], mode: 'project' },
  { id: 'ops', name: '网站部署与运维', category: '全栈路线', topicIds: ['linux','nginx','ssl-certificate','docker','docker-compose','ci-cd','health-check','monitoring','rollback'], mode: 'project' },
  { id: 'system-design', name: '系统设计基础', category: '全栈路线', moduleIds: ['system-design'], topicIds: ['monolith','load-balancing','message-queue'], mode: 'balanced' },
  ...expansionRoutes.map(route => ({ id:route.id, name:route.label, category:route.category,
    topicIds:[...new Set(route.stages.filter(stage => !stage.overview).flatMap(stage => stage.ids))], mode:'project' as const })),
  { id: 'custom', name: '自定义学习目标', category: '自定义知识点集合', mode: 'balanced' },
]
const profiles: Record<string, Partial<Record<Priority, { modules?: string[]; ids?: string[] }>>> = {
  recruitment: {
    P0: { modules: ['js','html'], ids: ['http','vue-base','react-fn','time-complexity','browser-parts'] },
    P1: { modules: ['tooling','react'], ids: ['axios','unit-testing','api-security'] },
    P2: { modules: ['java','spring','mysql'], ids: ['docker'] },
    P3: { modules: ['messaging','be-architecture'], ids: ['kubernetes'] },
  },
  'java-job': {
    P0: { ids: ['http','spring-boot','spring-mvc','mysql','sql-select','sql-multitable','binary-search','time-complexity','java-encapsulation','java-polymorphism'] },
    P1: { ids: ['redis','mybatis','db-transaction','spring-transactions','concurrency','linux','jvm-memory'] },
    P2: { ids: ['message-queue','docker'], modules: ['system-design'] },
    P3: { modules: ['be-architecture'], ids: ['kubernetes'] },
  },
  'ai-fullstack': {
    P0: { ids: ['variables','ts-basics','react-fn','vue-base','api-proxy','http','sse','model-api','ai-streaming','database','conversation-history'] },
    P1: { ids: ['agent','tool-calling','rag','embedding','ai-safety','deploy'] },
    P2: { ids: ['ai-workflow','multi-agent','vector-search','ai-observability'] },
  },
}
export function goalPriority(goalId: string, topic: Topic): Priority {
  const expandedGoal = expansionRoutes.find(route => route.id === goalId)
  if (expandedGoal) {
    if (expandedGoal.stages.some(stage => !stage.overview && stage.ids.includes(topic.id))) return 'P0'
    if (expandedGoal.stages[0].ids.includes(topic.id)) return 'P1'
    return topic.priority === 'P3' ? 'P3' : 'P2'
  }
  const profile = profiles[goalId]
  if (!profile) return topic.priority
  for (const [priority, rule] of Object.entries(profile)) {
    if (rule.ids?.includes(topic.id) || rule.modules?.includes(topic.moduleId)) return priority as Priority
  }
  return topic.priority
}
