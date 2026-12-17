export const STATUS = {
  todo: '未开始', learning: '学习中', understood: '已理解', mastered: '已掌握',
} as const
export const PRIORITY = {
  P0: '校招必须掌握', P1: '重要知识', P2: '进阶知识', P3: '了解即可',
} as const
export type Status = keyof typeof STATUS
export type Priority = keyof typeof PRIORITY
export type Difficulty = '基础' | '中等' | '进阶'
export const DOMAIN = {
  'computer-science': '计算机科学基础', frontend: '前端开发', backend: '后端开发', network: '网络与通信',
  database: '数据库与存储', architecture: '系统设计与软件架构', devops: 'DevOps 与部署运维',
  security: '软件安全', 'software-engineering': '软件工程与质量保障', ai: 'AI 应用开发',
  client: '客户端开发', agent: 'AI Agent 开发',
} as const
export type KnowledgeDomain = keyof typeof DOMAIN
export interface KnowledgeModule {
  id: string
  title: string
  color: string
  icon: string
  description: string
}
export interface Topic {
  id: string
  title: string
  moduleId: string
  description: string
  question: string
  content: string[]
  prerequisites: string[]
  relatedTopics: string[]
  priority: Priority
  difficulty: Difficulty
  estimatedMinutes: number
  status: Status
  notes: string
  english?: string
  aliases?: string[]
  domains?: KnowledgeDomain[]
  why?: string
  examples?: string[]
  pitfalls?: string[]
  systemPosition?: string
}
export type TopicUpdate = Pick<Topic, 'status' | 'notes'>
export interface Activity {
  id: string
  topicId: string
  at: string
  kind: 'status' | 'note'
  status?: Status
}
export interface LearningData {
  topics: Record<string, TopicUpdate>
  activity: Activity[]
  showCrossModuleEdges?: boolean
}
