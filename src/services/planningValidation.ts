import { PRIORITY } from '../types/knowledge'
import { FORM, RATING, STAGES, type PlanningConfig, type ReviewRecord, type ReviewState, type RouteRequest, type ScheduleSettings } from '../types/planning'
import { isCalendarDate } from '../utils/studyDates'
import { validSchedule } from '../engines/scheduleEngine'

export const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
export const integer = (value: unknown, low: number, high: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= low && value <= high
export const keyOf = <T extends object>(values: T, value: unknown): value is Extract<keyof T, string> =>
  typeof value === 'string' && Object.hasOwn(values, value)
export const timestamp = (value: unknown): value is string => typeof value === 'string' && Number.isFinite(Date.parse(value))
export function knownIds(value: unknown, known: ReadonlySet<string>): value is string[] {
  return Array.isArray(value) && value.every(id => typeof id === 'string' && known.has(id))
}

function parseRequest(value: unknown, known: ReadonlySet<string>): RouteRequest | undefined {
  if (!object(value) || typeof value.label !== 'string' || !value.label.trim() || !knownIds(value.targetIds, known) ||
    !value.targetIds.length || !knownIds(value.excludedIds, known) || !object(value.priorities) || !Array.isArray(value.stages) ||
    !value.stages.length || !value.stages.every(stage => keyOf(STAGES, stage)) ||
    (value.practiceMode !== 'balanced' && value.practiceMode !== 'project' && value.practiceMode !== 'interview') ||
    (value.preferredOrder !== undefined && !knownIds(value.preferredOrder, known))) return
  const priorities: RouteRequest['priorities'] = {}
  for (const [id, priority] of Object.entries(value.priorities)) {
    if (!known.has(id) || !keyOf(PRIORITY, priority)) return
    priorities[id] = priority
  }
  const minutesByStep: Record<string, number> = {}
  if (value.minutesByStep !== undefined) {
    if (!object(value.minutesByStep)) return
    for (const [step, minutes] of Object.entries(value.minutesByStep)) {
      if (!known.has(step.split(':')[0]) || !integer(minutes, 1, 1440)) return
      minutesByStep[step] = minutes
    }
  }
  return { label: value.label, targetIds: [...new Set(value.targetIds)], excludedIds: [...new Set(value.excludedIds)],
    stages: [...new Set(value.stages)], priorities, practiceMode: value.practiceMode, minutesByStep,
    preferredOrder: value.preferredOrder }
}

export function parsePlanning(value: unknown, known: ReadonlySet<string>): PlanningConfig | undefined {
  if (!object(value) || !knownIds(value.orderedIds, known) || !object(value.schedule)) return
  const request = parseRequest(value.request, known)
  const settings = value.schedule
  if (!request || !Array.isArray(settings.weekdays) || !object(settings.overrides)) return
  const schedule = settings as unknown as ScheduleSettings
  if (!validSchedule(schedule)) return
  return { request, schedule: { ...schedule, weekdays: [...new Set(schedule.weekdays)] }, orderedIds: [...new Set(value.orderedIds)],
    estimatedFinish: isCalendarDate(value.estimatedFinish) ? value.estimatedFinish : undefined }
}

export function parseReviews(value: unknown, known: ReadonlySet<string>) {
  const records = new Map<string, ReviewState>()
  let repaired = value !== undefined && !Array.isArray(value)
  for (const row of Array.isArray(value) ? value : []) {
    if (!object(row) || typeof row.topicId !== 'string' || !known.has(row.topicId) || typeof row.planId !== 'string' ||
      !timestamp(row.lastReviewedAt) || !isCalendarDate(row.nextReviewAt) || !integer(row.intervalDays, 0, 3650) ||
      !integer(row.repetitions, 0, Number.MAX_SAFE_INTEGER) || !integer(row.lapses, 0, Number.MAX_SAFE_INTEGER) ||
      !keyOf(RATING, row.lastRating) || !Array.isArray(row.reviewHistory) || records.has(row.topicId)) { repaired = true; continue }
    const history = new Map<string, ReviewRecord>()
    for (const entry of row.reviewHistory) {
      if (!object(entry) || typeof entry.taskId !== 'string' || history.has(entry.taskId) || !timestamp(entry.reviewedAt) ||
        !keyOf(RATING, entry.rating) || !integer(entry.intervalDays, 0, 3650)) { repaired = true; continue }
      history.set(entry.taskId, { taskId: entry.taskId, reviewedAt: entry.reviewedAt, rating: entry.rating, intervalDays: entry.intervalDays })
    }
    records.set(row.topicId, { topicId: row.topicId, planId: row.planId, lastReviewedAt: row.lastReviewedAt, nextReviewAt: row.nextReviewAt,
      intervalDays: row.intervalDays, repetitions: row.repetitions, lapses: row.lapses,
      lastRating: row.lastRating, reviewHistory: [...history.values()] })
  }
  return { reviews: [...records.values()], repaired }
}

export function taskPlanning(row: Record<string, unknown>) {
  return {
    locked: row.locked === true || undefined, routeKey: typeof row.routeKey === 'string' && row.routeKey.trim() ? row.routeKey : undefined,
    stage: keyOf(STAGES, row.stage) ? row.stage : undefined, form: keyOf(FORM, row.form) ? row.form : undefined,
    reviewDue: isCalendarDate(row.reviewDue) ? row.reviewDue : undefined,
    order: integer(row.order, 1, Number.MAX_SAFE_INTEGER) ? row.order : undefined,
    rating: keyOf(RATING, row.rating) ? row.rating : undefined,
  }
}
