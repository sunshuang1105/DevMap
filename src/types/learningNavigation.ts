import type { LearningStage, Rating } from './planning'
import type { StudyTask } from './studyPlan'

export const RECOMMENDATION = {
  recommended: '推荐现在学习', reinforcement: '需要巩固', later: '建议后续学习', optional: '当前目标拓展',
} as const
export type RecommendationState = keyof typeof RECOMMENDATION
export interface NavigationStage {
  id: string
  title: string
  goal: string
  criteria: string
  ids: string[]
  modules?: string[]
  overview?: boolean
  parallel?: boolean
}
export interface NavigationRoute {
  id: string
  label: string
  project?: string
  stages: NavigationStage[]
}
export interface NavigationRecord {
  topicId: string
  round: LearningStage
  rating: Rating
  at: string
}
export interface NavigationPick {
  id: string
  minutes: number
  reason: string
  kind: 'new' | 'review' | 'plan'
  round: LearningStage
  task?: StudyTask
}
