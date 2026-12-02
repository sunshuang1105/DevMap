import type { Topic } from '../types/knowledge'
import type { ReviewState } from '../types/planning'
import { PLAN_GOAL, type StudyPlan, type StudyTask } from '../types/studyPlan'
import { integer, knownIds, object } from './planningValidation'

export interface AIPlanProposal {
  summary: string
  reasoning: string
  recommendedTopicIds: string[]
  suggestedPriorityChanges: { topicId: string; priority: number; reason: string }[]
  suggestedDurationMinutes?: number
  suggestedStudyDays?: number[]
  warnings: string[]
}
export interface AIPlannerProvider {
  propose(input: { request: string; context: string }, signal?: AbortSignal): Promise<unknown>
}
export const aiPlannerProvider: AIPlannerProvider | null = null

const example: AIPlanProposal = {
  summary: '调整重点', reasoning: '说明依据', recommendedTopicIds: ['reactivity'],
  suggestedPriorityChanges: [{ topicId: 'reactivity', priority: 0, reason: '当前目标' }],
  suggestedDurationMinutes: 60, suggestedStudyDays: [1, 3, 5], warnings: [],
}
const keys = new Set(Object.keys(example))
const text = (value: unknown, max: number): value is string => typeof value === 'string' && value.length <= max
export function parseAIProposal(raw: string, known: ReadonlySet<string>): AIPlanProposal {
  let value: unknown
  try { value = JSON.parse(raw) } catch { throw new Error('建议必须是可解析的 JSON 对象。') }
  if (!object(value) || Object.keys(value).some(key => !keys.has(key)) || !text(value.summary, 2000) || !value.summary.trim() ||
    !text(value.reasoning, 6000) || !Array.isArray(value.warnings) || !value.warnings.every(item => text(item, 2000)) ||
    !Array.isArray(value.suggestedPriorityChanges)) throw new Error('建议字段不符合格式。日期和任务不能由 AI 直接写入。')
  if (!knownIds(value.recommendedTopicIds, known)) throw new Error('建议含有未知知识点 ID。')
  const priorities = new Map<string, AIPlanProposal['suggestedPriorityChanges'][number]>()
  for (const item of value.suggestedPriorityChanges) {
    if (!object(item) || typeof item.topicId !== 'string' || !known.has(item.topicId)) throw new Error('优先级建议含有未知知识点 ID。')
    if (!integer(item.priority, 0, 3) || !text(item.reason, 2000) || priorities.has(item.topicId)) throw new Error('优先级必须是唯一的 0–3 整数。')
    priorities.set(item.topicId, { topicId: item.topicId, priority: item.priority, reason: item.reason })
  }
  const minutes = value.suggestedDurationMinutes
  const days = value.suggestedStudyDays
  if ((minutes !== undefined && !integer(minutes, 1, 1440)) ||
    (days !== undefined && (!Array.isArray(days) || !days.length || !days.every(day => integer(day, 1, 7))))) {
    throw new Error('建议的学习时间或学习日无效。')
  }
  return { summary: value.summary, reasoning: value.reasoning, recommendedTopicIds: [...new Set(value.recommendedTopicIds)],
    suggestedPriorityChanges: [...priorities.values()], warnings: value.warnings,
    suggestedDurationMinutes: minutes, suggestedStudyDays: days === undefined ? undefined : [...new Set(days)] }
}

export function aiPlanningPrompt(input: {
  plan?: StudyPlan; tasks: readonly StudyTask[]; reviews: readonly ReviewState[]; topics: readonly Topic[]; request: string
}) {
  const { plan, tasks, reviews, topics } = input
  const scope = new Set([...(plan?.topicIds ?? []), ...tasks.map(task => task.topicId)])
  const summary = topics.filter(topic => scope.has(topic.id)).map(({ id, title, status, priority }) => ({ id, title, status, priority }))
  const available = plan?.planning?.schedule ?? (plan ? { startDate: plan.startDate, targetDate: plan.targetDate,
    dailyMinutes: plan.dailyMinutes, daysPerWeek: plan.daysPerWeek } : null)
  const info = {
    goal: plan ? { name: plan.name, type: PLAN_GOAL[plan.goal] } : null,
    available, mastery: summary, completedTasks: tasks.filter(task => task.status === 'completed').map(({ topicId, type, completedAt }) => ({ topicId, type, completedAt })),
    difficultTopics: reviews.filter(r => scope.has(r.topicId) && (r.lastRating === 'again' || r.lastRating === 'hard' || r.lapses))
      .map(({ topicId, lastRating, lapses, nextReviewAt }) => ({ topicId, lastRating, lapses, nextReviewAt })),
    pendingTopics: [...new Set(tasks.filter(task => task.status === 'pending' || task.status === 'inProgress').map(task => task.topicId))],
    availableCatalog: topics.map(({ id, title }) => ({ id, title })),
  }
  return '你是前端学习规划助手。根据学习目标、预算和困难点建议调整范围、优先级和每周投入。\n' +
    '只使用目录中的知识点 ID。返回 JSON 对象，仅包含示例字段。由 DevMap 验证前置依赖和排期，避免直接指定任务日期。\n\n我的请求：' +
    (input.request.trim() || '请分析薄弱环节，建议下一步优先学习哪些内容，并指出可能的时间缺口。') +
    '\n\n学习上下文：\n' + JSON.stringify(info, null, 2) + '\n\n输出示例：\n' + JSON.stringify(example, null, 2)
}
