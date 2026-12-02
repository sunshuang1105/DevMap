import type { KnowledgeModule, Topic } from './knowledge'

export const RELATION = {
  BELONGS_TO: '归属',
  PREREQUISITE: '前置依赖',
  RELATED_TO: '相关知识',
  NEXT_STEP: '推荐后续',
  USED_IN: '用于',
  COMPARE_WITH: '对比',
  PART_OF: '组成',
} as const
export type RelationType = keyof typeof RELATION
export interface KnowledgeEdge {
  id: string
  source: string
  target: string
  type: RelationType
}
export type KnowledgeNode =
  | { id: string; type: 'root'; label: string }
  | { id: string; type: 'module'; label: string; module: KnowledgeModule; parentId?: string }
  | { id: string; type: 'topic'; label: string; module: KnowledgeModule; topic: Topic; routeOrder?: number }
