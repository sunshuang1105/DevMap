import { modules } from '../data/modules'
import { topics } from '../data/catalog'
import { isCalendarDate } from '../utils/studyDates'
import { PLAN_GOAL, PLAN_STATUS, TASK_FEEDBACK, TASK_STATUS, TASK_TYPE, type StudyPlan, type StudyPlanData, type StudyTask } from '../types/studyPlan'
import { parsePlanning, parseReviews, taskPlanning } from './planningValidation'

export const STUDY_PLAN_KEY = 'devmap.study-plan'
export const STUDY_PLAN_VERSION = 2
export const STUDY_PLAN_MIGRATION_BACKUP = STUDY_PLAN_KEY + '.backup.v1'
const topicIds = new Set(topics.map(topic => topic.id))
const moduleIds = new Set(modules.map(module => module.id))
const empty: StudyPlanData = { plans: [], tasks: [] }

export interface StudyPlanSnapshot {
  data: StudyPlanData
  revision: number
  repaired: boolean
  version: number
}
export interface StudyPlanRepository {
  load(): Promise<StudyPlanSnapshot>
  save(data: StudyPlanData, expectedRevision: number): Promise<number>
}
export class StudyPlanConflict extends Error {}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
function text(value: unknown): value is string {
  return typeof value === 'string' && Boolean(value.trim())
}
function numberIn(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}
function enumKey<T extends object>(choices: T, value: unknown): value is Extract<keyof T, string> {
  return typeof value === 'string' && Object.hasOwn(choices, value)
}
function ids(raw: unknown, valid: ReadonlySet<string>) {
  return Array.isArray(raw) ? [...new Set(raw.filter((id): id is string => typeof id === 'string' && valid.has(id)))] : []
}

export function decodeStudyPlan(raw: string | null): StudyPlanSnapshot {
  if (raw === null) return { data: empty, revision: 0, repaired: false, version: STUDY_PLAN_VERSION }
  const envelope: unknown = JSON.parse(raw)
  if (!record(envelope)) throw new Error('Invalid study plan storage')
  const legacy = envelope.version === undefined || envelope.version === 0
  const payload = legacy ? envelope.data ?? envelope : envelope.data
  const revision = legacy ? 0 : envelope.revision
  if ((!legacy && envelope.version !== 1 && envelope.version !== STUDY_PLAN_VERSION) || !numberIn(revision, 0, Number.MAX_SAFE_INTEGER) ||
    !record(payload) || !Array.isArray(payload.plans) || !Array.isArray(payload.tasks)) {
    throw new Error('Unsupported study plan storage')
  }

  let repaired = false
  const plans = new Map<string, StudyPlan>()
  for (const item of payload.plans) {
    if (!record(item) || !text(item.id) || plans.has(item.id) || !text(item.name) ||
      !enumKey(PLAN_GOAL, item.goal) || !enumKey(PLAN_STATUS, item.status) ||
      !isCalendarDate(item.startDate) || !isCalendarDate(item.targetDate) || item.startDate > item.targetDate ||
      !numberIn(item.dailyMinutes, 1, 1440) || !numberIn(item.daysPerWeek, 1, 7)) {
      repaired = true
      continue
    }
    const selectedModules = ids(item.moduleIds, moduleIds)
    const selectedTopics = ids(item.topicIds, topicIds)
    if ((Array.isArray(item.moduleIds) && selectedModules.length !== item.moduleIds.length) ||
      (Array.isArray(item.topicIds) && selectedTopics.length !== item.topicIds.length)) repaired = true
    const planning = parsePlanning(item.planning, topicIds)
    if (item.planning !== undefined && !planning) repaired = true
    plans.set(item.id, {
      id: item.id, name: item.name, description: typeof item.description === 'string' ? item.description : '',
      goal: item.goal, status: item.status, startDate: item.startDate, targetDate: item.targetDate,
      dailyMinutes: item.dailyMinutes, daysPerWeek: item.daysPerWeek, moduleIds: selectedModules, topicIds: selectedTopics,
      planning,
    })
  }
  const tasks = new Map<string, StudyTask>()
  for (const item of payload.tasks) {
    if (!record(item) || !text(item.id) || tasks.has(item.id) || !text(item.planId) || !plans.has(item.planId) ||
      !text(item.topicId) || !topicIds.has(item.topicId) || !isCalendarDate(item.date) ||
      !numberIn(item.estimatedMinutes, 1, 1440) || !enumKey(TASK_TYPE, item.type) || !enumKey(TASK_STATUS, item.status)) {
      repaired = true
      continue
    }
    const completedAt = item.status === 'completed' && text(item.completedAt) && Number.isFinite(Date.parse(item.completedAt))
      ? item.completedAt : undefined
    const feedback = item.status === 'completed' && enumKey(TASK_FEEDBACK, item.feedback) ? item.feedback : undefined
    const details = taskPlanning(item)
    tasks.set(item.id, {
      id: item.id, planId: item.planId, topicId: item.topicId, date: item.date, estimatedMinutes: item.estimatedMinutes,
      type: item.type, status: item.status, actualMinutes: numberIn(item.actualMinutes, 0, 1440) ? item.actualMinutes : undefined,
      ...details, completedAt, feedback, rating: item.status === 'completed' ? details.rating : undefined,
    })
  }
  const selectedPlanId = text(payload.selectedPlanId) && plans.has(payload.selectedPlanId) ? payload.selectedPlanId : undefined
  const reviews = parseReviews(payload.reviews, topicIds)
  return { data: { plans: [...plans.values()], tasks: [...tasks.values()], selectedPlanId, reviews: reviews.reviews },
    revision, repaired: repaired || reviews.repaired, version: legacy ? 0 : envelope.version as number }
}

export const studyPlanRepository: StudyPlanRepository = {
  async load() { return decodeStudyPlan(localStorage.getItem(STUDY_PLAN_KEY)) },
  async save(data, expectedRevision) {
    const raw = localStorage.getItem(STUDY_PLAN_KEY)
    const current = decodeStudyPlan(raw)
    if (current.revision !== expectedRevision) throw new StudyPlanConflict()
    const revision = expectedRevision + 1
    if (raw !== null && current.version < STUDY_PLAN_VERSION && localStorage.getItem(STUDY_PLAN_MIGRATION_BACKUP) === null) {
      localStorage.setItem(STUDY_PLAN_MIGRATION_BACKUP, raw)
    }
    localStorage.setItem(STUDY_PLAN_KEY, JSON.stringify({ version: STUDY_PLAN_VERSION, revision, data }))
    return revision
  },
}
