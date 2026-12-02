import type { LearningStage, PlanningConfig, PracticeForm, Rating, ReviewState } from './planning'

export const PLAN_GOAL = {
  fundamentals: '夯实前端基础', interview: '准备前端面试', project: '提升项目实践', custom: '自定义目标',
} as const
export const PLAN_STATUS = { active: '进行中', paused: '已暂停', completed: '已归档' } as const
export const TASK_TYPE = { overview: '概览', learn: '新学', review: '复习', practice: '练习', interview: '面试' } as const
export const TASK_STATUS = { pending: '待开始', inProgress: '进行中', completed: '已完成', skipped: '已跳过' } as const
export const TASK_FEEDBACK = {
  unclear: '没听懂', understood: '基本理解', explain: '能独立解释', apply: '能独立应用',
} as const

export interface StudyPlanDraft {
  name: string
  description: string
  goal: keyof typeof PLAN_GOAL
  startDate: string
  targetDate: string
  dailyMinutes: number
  daysPerWeek: number
  moduleIds: string[]
  topicIds: string[]
}
export interface StudyPlan extends StudyPlanDraft {
  id: string
  status: keyof typeof PLAN_STATUS
  planning?: PlanningConfig
}
export interface StudyTaskDraft {
  planId: string
  topicId: string
  date: string
  estimatedMinutes: number
  actualMinutes?: number
  type: keyof typeof TASK_TYPE
  status: keyof typeof TASK_STATUS
  feedback?: keyof typeof TASK_FEEDBACK
  rating?: Rating
  locked?: boolean
  routeKey?: string
  stage?: LearningStage
  form?: PracticeForm
  reviewDue?: string
  order?: number
}
export interface StudyTask extends StudyTaskDraft {
  id: string
  completedAt?: string
}
export interface StudyPlanData {
  plans: StudyPlan[]
  tasks: StudyTask[]
  selectedPlanId?: string
  reviews?: ReviewState[]
}

