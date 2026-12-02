import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useLearning } from './learning'
import { studyPlanRepository, StudyPlanConflict } from '../services/studyPlanRepository'
import type { StudyPlan, StudyPlanData, StudyPlanDraft, StudyTask, StudyTaskDraft } from '../types/studyPlan'
import { isCalendarDate, localDate } from '../utils/studyDates'
import { recordReview } from '../engines/reviewEngine'
import type { LearningRoute, Rating, ScheduleSettings } from '../types/planning'
import type { SchedulePreview } from '../engines/scheduleEngine'

function createId(prefix: string) {
  return prefix + '-' + Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
}

export const useStudyPlan = defineStore('studyPlan', () => {
  const learning = useLearning()
  const data = ref<StudyPlanData>({ plans: [], tasks: [] })
  const ready = ref(false)
  const writable = ref(false)
  const busy = ref(false)
  const error = ref('')
  const notice = ref('')
  let revision = 0
  const plans = computed(() => data.value.plans)
  const tasks = computed(() => data.value.tasks)
  const reviews = computed(() => data.value.reviews ?? [])
  const selectedPlan = computed(() => plans.value.find(plan => plan.id === data.value.selectedPlanId)
    ?? plans.value.find(plan => plan.status === 'active') ?? plans.value[0])

  async function refresh() {
    if (busy.value) return
    busy.value = true
    try {
      const result = await studyPlanRepository.load()
      revision = result.revision
      data.value = result.data
      writable.value = true
      notice.value = result.repaired ? '已读取有效记录，部分计划或任务因数据无效而未显示。' : ''
      error.value = ''
    } catch {
      writable.value = false
      error.value = '无法读取学习计划，请检查浏览器存储或重试。'
    } finally {
      ready.value = true
      busy.value = false
    }
  }

  async function persist(next: StudyPlanData) {
    if (!ready.value || !writable.value || busy.value) return false
    busy.value = true
    try {
      revision = await studyPlanRepository.save(next, revision)
      data.value = next
      error.value = ''
      return true
    } catch (cause) {
      if (cause instanceof StudyPlanConflict) {
        writable.value = false
        error.value = '另一个页面修改了学习计划，请重新读取后再保存。'
      } else error.value = '保存失败，请检查浏览器存储空间和权限后重试。'
      return false
    } finally {
      busy.value = false
    }
  }

  async function savePlan(draft: StudyPlanDraft, id?: string) {
    const previous = plans.value.find(plan => plan.id === id)
    if ((id && !previous) || !draft.name.trim() || !isCalendarDate(draft.startDate) ||
      !isCalendarDate(draft.targetDate) || draft.targetDate < draft.startDate ||
      !Number.isInteger(draft.dailyMinutes) || draft.dailyMinutes < 1 || draft.dailyMinutes > 1440 ||
      !Number.isInteger(draft.daysPerWeek) || draft.daysPerWeek < 1 || draft.daysPerWeek > 7) return false
    const plan: StudyPlan = {
      ...draft, name: draft.name.trim(), description: draft.description.trim(),
      id: previous?.id ?? createId('plan'), status: previous?.status ?? 'active',
      moduleIds: [...draft.moduleIds], topicIds: [...draft.topicIds],
    }
    return persist({ ...data.value, plans: previous ? plans.value.map(item => item.id === id ? plan : item) : [...plans.value, plan],
      selectedPlanId: plan.id })
  }

  function selectPlan(id: string) {
    if (plans.value.some(plan => plan.id === id)) return persist({ ...data.value, selectedPlanId: id })
    return false
  }

  function setPlanStatus(id: string, status: StudyPlan['status']) {
    return persist({ ...data.value, plans: plans.value.map(item => item.id === id ? { ...item, status } : item) })
  }

  function removePlan(id: string) {
    return persist({ ...data.value, plans: plans.value.filter(item => item.id !== id),
      tasks: tasks.value.filter(item => item.planId !== id),
      selectedPlanId: data.value.selectedPlanId === id ? undefined : data.value.selectedPlanId })
  }

  function saveTask(draft: StudyTaskDraft, id?: string) {
    const previous = tasks.value.find(task => task.id === id)
    if ((id && !previous) || !plans.value.some(plan => plan.id === draft.planId) ||
      !learning.byId.has(draft.topicId) || !isCalendarDate(draft.date) ||
      !Number.isInteger(draft.estimatedMinutes) || draft.estimatedMinutes < 1 || draft.estimatedMinutes > 1440 ||
      (draft.actualMinutes !== undefined && (!Number.isInteger(draft.actualMinutes) || draft.actualMinutes < 0 || draft.actualMinutes > 1440))) return false
    const done = draft.status === 'completed'
    const fallbackRatings = { unclear: 'again', understood: 'hard', explain: 'good', apply: 'easy' } as const
    const rating: Rating | undefined = draft.rating ?? (draft.feedback ? fallbackRatings[draft.feedback] : undefined)
    const task: StudyTask = { ...draft, id: previous?.id ?? createId('task'),
      completedAt: done ? (previous?.completedAt ?? new Date().toISOString()) : undefined,
      feedback: done ? draft.feedback : undefined,
      rating: done ? rating : undefined,
    }
    let nextReviews = reviews.value
    if (task.completedAt && rating && !previous?.completedAt && task.type !== 'overview') {
      const state = recordReview(reviews.value.find(item => item.topicId === task.topicId), {
        taskId: task.id, topicId: task.topicId, planId: task.planId, rating, reviewedAt: task.completedAt,
        date: localDate(new Date(task.completedAt)),
      }, plans.value.find(plan => plan.id === task.planId)?.planning?.schedule.reviewIntervals)
      nextReviews = [...reviews.value.filter(item => item.topicId !== task.topicId), state]
    }
    return persist({ ...data.value, reviews: nextReviews,
      tasks: previous ? tasks.value.map(item => item.id === id ? task : item) : [...tasks.value, task] })
  }

  function applyPlanning(route: LearningRoute, schedule: ScheduleSettings, preview: SchedulePreview, id?: string) {
    if (preview.unplaced.length || preview.conflicts.length) return false
    const previous = plans.value.find(plan => plan.id === id)
    if (id && (!previous || schedule.targetDate < previous.startDate)) return false
    const placementIds = new Set(preview.scheduled.flatMap(item => item.taskId ?? []))
    const removed = new Set(preview.removed.map(task => task.id))
    const modifiable = tasks.value.filter(task => task.planId === id && task.status === 'pending' && !task.locked)
    if ([...placementIds, ...removed].some(taskId => !modifiable.some(task => task.id === taskId))) return false
    const plan: StudyPlan = {
      id: previous?.id ?? createId('plan'), status: previous?.status ?? 'active',
      goal: previous?.goal ?? 'custom', name: previous?.name ?? route.request.label,
      description: previous?.description ?? '', startDate: previous?.startDate ?? schedule.startDate,
      targetDate: schedule.targetDate, dailyMinutes: schedule.dailyMinutes, daysPerWeek: new Set(schedule.weekdays).size,
      moduleIds: [...new Set(route.orderedIds.flatMap(topicId => learning.byId.get(topicId)?.moduleId ?? []))],
      topicIds: route.orderedIds, planning: { request: route.request, schedule, orderedIds: route.orderedIds,
        estimatedFinish: preview.estimatedFinish },
    }
    const newTasks = preview.scheduled.map(({ task, taskId }): StudyTask => ({
      ...task, id: taskId ?? createId('task'), planId: plan.id,
    }))
    return persist({ ...data.value, selectedPlanId: plan.id,
      plans: previous ? plans.value.map(item => item.id === id ? plan : item) : [...plans.value, plan],
      tasks: [...tasks.value.filter(task => !placementIds.has(task.id) && !removed.has(task.id)), ...newTasks],
    })
  }

  function patchTask(id: string, changes: Partial<StudyTaskDraft>) {
    const task = tasks.value.find(item => item.id === id)
    return task ? saveTask({ ...task, ...changes }, id) : false
  }

  function recordTopicReview(topicId: string, rating: Rating, planId?: string) {
    if (!learning.byId.has(topicId)) return false
    const plan = plans.value.find(item => item.id === planId)
    const previous = reviews.value.find(item => item.topicId === topicId)
    const date = new Date()
    const state = recordReview(previous, {
      topicId, rating, taskId: createId('workbench'), planId: plan?.id ?? previous?.planId ?? '',
      date: localDate(date), reviewedAt: date.toISOString(),
    }, plan?.planning?.schedule.reviewIntervals)
    return persist({ ...data.value, reviews: [...reviews.value.filter(item => item.topicId !== topicId), state] })
  }

  function removeTask(id: string) {
    return persist({ ...data.value, tasks: tasks.value.filter(item => item.id !== id) })
  }

  void refresh()
  return { plans, tasks, reviews, selectedPlan, ready, writable, busy, error, notice,
    refresh, savePlan, selectPlan, setPlanStatus, removePlan, saveTask, patchTask, removeTask, applyPlanning, recordTopicReview }
})
