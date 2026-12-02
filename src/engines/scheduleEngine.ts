import type { LearningRoute, PracticeForm, ReviewState, RouteStep, ScheduleSettings } from '../types/planning'
import type { StudyTask, StudyTaskDraft } from '../types/studyPlan'
import { addDays, dateValue, isCalendarDate } from '../utils/studyDates'
import { RATING } from '../types/planning'

export interface Placement {
  taskId?: string
  beforeDate?: string
  task: Omit<StudyTaskDraft, 'planId'>
}
export interface SchedulePreview {
  scheduled: Placement[]
  added: Placement[]
  changed: Placement[]
  kept: StudyTask[]
  removed: StudyTask[]
  unplaced: { topicId: string; minutes: number; key?: string }[]
  conflicts: string[]
  estimatedFinish?: string
  availableMinutes: number
  taskMinutes: number
  bufferMinutes: number
  reviewMinutes: number
  gapMinutes: number
}
interface Candidate {
  task: Placement['task']
  existing?: StudyTask
  key: string
  requires: string[]
  due?: string
  notBefore?: string
}

export function validSchedule(settings: ScheduleSettings) {
  const integer = (value: number, min: number, max: number) => Number.isInteger(value) && value >= min && value <= max
  const intervals = settings.reviewIntervals
  const validIntervals = intervals === undefined || Boolean(intervals && (Object.keys(RATING) as (keyof typeof RATING)[]).every(rating => {
    const sequence = intervals[rating]
    return Array.isArray(sequence) && sequence.length > 0 && sequence.length <= 20 &&
      sequence.every((value, i) => integer(value, rating === 'again' ? 0 : 1, 3650) && (i === 0 || value >= sequence[i - 1]))
  }))
  return isCalendarDate(settings.startDate) && isCalendarDate(settings.targetDate) && settings.startDate <= settings.targetDate &&
    settings.weekdays.length > 0 && settings.weekdays.every(day => integer(day, 1, 7)) &&
    integer(settings.dailyMinutes, 1, 1440) && integer(settings.maxNewTopics, 1, 1440) &&
    integer(settings.reviewPercent, 0, 100) && integer(settings.bufferPercent, 0, 100) && validIntervals &&
    Object.entries(settings.overrides).every(([day, minutes]) => isCalendarDate(day) && integer(minutes, 0, 1440))
}

export function dailyStudyBudget(settings: ScheduleSettings, date: string) {
  return settings.overrides[date] ?? (settings.weekdays.includes(dateValue(date).getDay() || 7) ? settings.dailyMinutes : 0)
}

export function scheduleRoute(input: {
  route: LearningRoute; settings: ScheduleSettings; existing: readonly StudyTask[]
  reviews?: readonly ReviewState[]; otherPendingReviewIds?: ReadonlySet<string>; reviewMinutes?: (id: string) => number
  blockedDate?: string
  reviewForm?: (id: string) => PracticeForm
}): SchedulePreview {
  const { route, settings, existing } = input
  if (!validSchedule(settings)) throw new Error('请检查计划日期、学习日、分钟数和排期比例。')
  const fixed = existing.filter(task => task.status !== 'pending' || task.locked)
  const pending = existing.filter(task => task.status === 'pending' && !task.locked)
  const covered = new Map<string, { date: string; order: number }>()
  const handled = new Set<string>()
  const candidates: Candidate[] = []
  const removed: StudyTask[] = []
  const conflicts: string[] = []
  const routeKeys = new Set(route.steps.map(step => step.key))
  const barrierByMember = new Map<string, { key: string; remaining: number; last: { date: string; order: number } }[]>()
  for (const barrier of route.barriers ?? []) {
    routeKeys.add(barrier.key)
    const state = { key: barrier.key, remaining: barrier.members.length, last: { date: '', order: 0 } }
    for (const member of barrier.members) {
      const states = barrierByMember.get(member) ?? []
      states.push(state)
      barrierByMember.set(member, states)
    }
  }
  function cover(key: string, position: { date: string; order: number }) {
    if (covered.has(key)) return
    covered.set(key, position)
    for (const state of barrierByMember.get(key) ?? []) {
      if (position.date > state.last.date || position.date === state.last.date && position.order > state.last.order) state.last = position
      if (--state.remaining === 0) covered.set(state.key, state.last)
    }
  }
  const pendingByKey = new Map(pending.filter(task => task.routeKey).map(task => [task.routeKey, task]))
  const reviewDue = new Map((input.reviews ?? []).map(state => [state.topicId, state.nextReviewAt]))

  const taskForStep = (step: RouteStep): Placement['task'] => ({
    topicId: step.topicId, date: '', type: step.type, estimatedMinutes: step.minutes, status: 'pending',
    routeKey: step.key, stage: step.stage, form: step.form,
  })
  for (const step of route.steps) {
    const preserved = fixed.find(task => task.status !== 'skipped' &&
      (task.routeKey === step.key || (!task.routeKey && task.status === 'completed' && task.topicId === step.topicId &&
        task.type === step.type && (step.type === 'learn' || step.type === 'practice' || step.type === 'interview'))))
    if (preserved) {
      cover(step.key, { date: preserved.status === 'completed' ? '' : preserved.date, order: preserved.order ?? 0 })
      continue
    }
    const match = pendingByKey.get(step.key) ?? pending.find(task => !task.routeKey && !handled.has(task.id) &&
      task.topicId === step.topicId && task.type === step.type && step.type !== 'review')
    if (match) handled.add(match.id)
    if (step.type === 'review' && (input.otherPendingReviewIds?.has(step.topicId) ||
      existing.some(task => task.id !== match?.id && task.topicId === step.topicId && task.type === 'review' &&
        (task.status === 'pending' || task.status === 'inProgress')))) {
      if (match) removed.push(match)
      continue
    }
    const draft = taskForStep(step)
    if (match && !route.request.minutesByStep?.[step.key]) draft.estimatedMinutes = match.estimatedMinutes
    const nextReview = step.type === 'review' ? reviewDue.get(step.topicId) : undefined
    const due = nextReview && nextReview <= settings.targetDate ? nextReview : undefined
    candidates.push({ task: draft, existing: match, key: step.key, requires: due ? [] : step.requires, due,
      notBefore: input.blockedDate && match?.date === input.blockedDate ? addDays(input.blockedDate, 1) : undefined })
  }
  for (const task of pending) {
    if (handled.has(task.id)) continue
    if (task.routeKey && !task.reviewDue) {
      removed.push(task)
      continue
    }
    const { id, planId: _, completedAt: _completed, ...draft } = task
    candidates.push({ task: draft, existing: task, key: task.routeKey ?? id, requires: [],
      notBefore: input.blockedDate && task.date === input.blockedDate ? addDays(input.blockedDate, 1) : undefined,
      due: task.type === 'review' ? (reviewDue.get(task.topicId) ?? task.reviewDue ?? task.date) : undefined })
  }
  const occupiedReviews = new Set(input.otherPendingReviewIds)
  for (const task of [...fixed, ...candidates.map(candidate => candidate.task)]) {
    if (task.type === 'review' && (task.status === 'pending' || task.status === 'inProgress')) occupiedReviews.add(task.topicId)
  }
  for (const review of input.reviews ?? []) {
    if (!settings.reviewPercent || review.nextReviewAt > settings.targetDate || occupiedReviews.has(review.topicId)) continue
    occupiedReviews.add(review.topicId)
    const key = review.topicId + ':review:' + review.lastReviewedAt
    candidates.push({ key, requires: [], due: review.nextReviewAt,
      task: { topicId: review.topicId, date: '', type: 'review', estimatedMinutes: input.reviewMinutes?.(review.topicId) ?? 15,
        status: 'pending', routeKey: key, reviewDue: review.nextReviewAt, form: input.reviewForm?.(review.topicId) ?? 'recall' } })
  }

  // A due review comes first. other candidates keep topological route order.
  candidates.sort((a, b) => Number(!a.due) - Number(!b.due) || (a.due ?? '').localeCompare(b.due ?? ''))
  const scheduled: Placement[] = []
  let availableMinutes = 0
  let bufferMinutes = 0
  let reviewMinutes = 0
  let fixedMinutes = 0
  const fixedByDate = new Map<string, StudyTask[]>()
  for (const task of fixed) {
    if (task.status === 'skipped') continue
    const list = fixedByDate.get(task.date) ?? []
    list.push(task)
    fixedByDate.set(task.date, list)
  }
  for (let date = settings.startDate; date <= settings.targetDate; date = addDays(date, 1)) {
    const budget = dailyStudyBudget(settings, date)
    const buffer = Math.floor(budget * settings.bufferPercent / 100)
    const usable = budget - buffer
    availableMinutes += budget
    bufferMinutes += buffer
    const dailyFixed = fixedByDate.get(date) ?? []
    const reserved = dailyFixed.reduce((sum, task) => sum + task.estimatedMinutes, 0)
    const fixedReview = dailyFixed.filter(task => task.type === 'review').reduce((sum, task) => sum + task.estimatedMinutes, 0)
    fixedMinutes += reserved
    reviewMinutes += fixedReview
    if (reserved > usable) conflicts.push(date + ' 的固定任务需要 ' + reserved + ' 分钟，可排时间 ' + usable + ' 分钟。')
    let remaining = usable - reserved
    if (date === input.blockedDate) remaining = 0
    let usedReview = fixedReview
    const quota = Math.floor(usable * settings.reviewPercent / 100)
    const newTopics = new Set(dailyFixed.filter(task => task.type === 'learn').map(task => task.topicId))
    let order = Math.max(0, ...dailyFixed.map(task => task.order ?? 0)) + 1
    for (let index = 0; index < candidates.length && remaining > 0;) {
      const next = candidates[index]
      const { task, due } = next
      const review = task.type === 'review'
      const prerequisiteBlocked = next.requires.some(key => routeKeys.has(key) && (!covered.has(key) || covered.get(key)!.date > date))
      const newLimit = task.type === 'learn' && !newTopics.has(task.topicId) && newTopics.size >= settings.maxNewTopics
      const reviewLimit = review && (usedReview ? usedReview + task.estimatedMinutes > quota : settings.reviewPercent === 0)
      if (task.estimatedMinutes > remaining || (due && due > date) || (next.notBefore && next.notBefore > date) ||
        prerequisiteBlocked || newLimit || reviewLimit) {
        index++
        continue
      }
      scheduled.push({ taskId: next.existing?.id, beforeDate: next.existing?.date, task: { ...task, date, order: order++ } })
      cover(next.key, { date, order: order - 1 })
      remaining -= task.estimatedMinutes
      if (review) { usedReview += task.estimatedMinutes; reviewMinutes += task.estimatedMinutes }
      if (task.type === 'learn') newTopics.add(task.topicId)
      candidates.splice(index, 1)
    }
  }
  for (const step of route.steps) {
    const task = fixed.find(item => item.routeKey === step.key && item.status !== 'completed' && item.status !== 'skipped')
    if (task && step.requires.some(key => {
      if (!routeKeys.has(key)) return false
      const before = covered.get(key)
      return !before || before.date > task.date || (before.date === task.date && before.order >= (task.order ?? 0))
    })) {
      conflicts.push('固定任务「' + task.topicId + '」在 ' + task.date + ' 前缺少已安排的前置环节。')
    }
  }
  for (const task of fixed) {
    if (task.date > settings.targetDate && (task.status === 'pending' || task.status === 'inProgress')) {
      conflicts.push('固定任务「' + task.topicId + '」位于目标日期之后：' + task.date + '。')
    }
  }
  const byId = new Map(existing.map(task => [task.id, task]))
  const kept = [...fixed]
  const added = scheduled.filter(row => !row.taskId)
  const changed = scheduled.filter(row => {
    if (!row.taskId) return false
    const before = byId.get(row.taskId)!
    const after = row.task
    if (before.date !== after.date || before.estimatedMinutes !== after.estimatedMinutes || before.type !== after.type ||
      before.order !== after.order || before.form !== after.form || before.stage !== after.stage) return true
    kept.push(before)
    return false
  })
  const unplaced = candidates.map(({ task, key }) => ({ topicId: task.topicId, minutes: task.estimatedMinutes, key: routeKeys.has(key) ? key : undefined }))
  const last = [...scheduled.map(item => item.task.date),
    ...fixed.filter(task => task.status !== 'skipped').map(task => task.date)].sort().at(-1)
  const taskMinutes = fixedMinutes + scheduled.reduce((sum, row) => sum + row.task.estimatedMinutes, 0) +
    unplaced.reduce((sum, row) => sum + row.minutes, 0)
  return { scheduled, added, changed, kept, removed, unplaced, conflicts, estimatedFinish: unplaced.length || conflicts.length ? undefined : last,
    availableMinutes, taskMinutes, bufferMinutes, reviewMinutes, gapMinutes: Math.max(0, taskMinutes + bufferMinutes - availableMinutes) }
}
