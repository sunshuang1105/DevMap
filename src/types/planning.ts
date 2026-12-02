import type { Priority } from './knowledge'
export const STAGES = { overview: '全局概览', deep: '逐点深入', apply: '应用与面试' } as const
export const RATING = { again: 'Again · 没有理解', hard: 'Hard · 理解困难', good: 'Good · 能够独立解释', easy: 'Easy · 能够独立应用' } as const
export const FORM = { recall: '概念回忆', trace: '代码输出推导', code: '手写代码', compare: '知识对比', project: '项目应用', interview: '面试问答' } as const
export type LearningStage = keyof typeof STAGES
export type Rating = keyof typeof RATING
export type PracticeForm = keyof typeof FORM

export interface RouteRequest {
  label: string
  targetIds: string[]
  excludedIds: string[]
  priorities: Partial<Record<string, Priority>>
  stages: LearningStage[]
  practiceMode: 'project' | 'interview' | 'balanced'
  minutesByStep?: Record<string, number>
  preferredOrder?: string[]
}
export interface RouteStep {
  key: string
  topicId: string
  stage: LearningStage
  type: 'overview' | 'learn' | 'review' | 'practice' | 'interview'
  minutes: number
  requires: string[]
  form?: PracticeForm
}
export interface LearningRoute {
  request: RouteRequest
  orderedIds: string[]
  prerequisiteIds: string[]
  omittedPrerequisiteIds: string[]
  steps: RouteStep[]
  barriers?: { key: string; members: string[] }[]
}
export interface ScheduleSettings {
  startDate: string
  targetDate: string
  weekdays: number[]
  dailyMinutes: number
  overrides: Record<string, number>
  reviewPercent: number
  bufferPercent: number
  maxNewTopics: number
  reviewIntervals?: Record<Rating, number[]>
}
export interface ReviewRecord {
  reviewedAt: string
  rating: Rating
  intervalDays: number
  taskId: string
}
export interface ReviewState {
  topicId: string
  planId: string
  lastReviewedAt: string
  nextReviewAt: string
  intervalDays: number
  repetitions: number
  lapses: number
  lastRating: Rating
  reviewHistory: ReviewRecord[]
}
export interface PlanningConfig {
  request: RouteRequest
  schedule: ScheduleSettings
  orderedIds: string[]
  estimatedFinish?: string
}
