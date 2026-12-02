import { computed, onScopeDispose, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { configuredRoute, navigationRoutes } from '../data/learningRoutes'
import { graphRelations } from '../data/graphRelations'
import { knowledgeById } from '../data/knowledge/registry'
import { prepareNavigation, recommendNavigation } from '../engines/navigationEngine'
import { dailyStudyBudget } from '../engines/scheduleEngine'
import { localDate } from '../utils/studyDates'
import { STAGES, RATING, type LearningStage, type Rating } from '../types/planning'
import type { NavigationRecord } from '../types/learningNavigation'
import { useLearning } from './learning'
import { useStudyPlan } from './studyPlan'

const KEY = 'devmap.learning-navigation.v1'
export type GraphMode = 'explore' | 'route' | 'focus'
const validId = (value: unknown): value is string => typeof value === 'string'

export const useLearningNavigation = defineStore('learningNavigation', () => {
  const knowledge = useLearning()
  const study = useStudyPlan()
  let saved: Record<string, unknown> = {}
  try { saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {} } catch { /* initial preferences */ }
  const goal = ref(navigationRoutes.some(item=>item.id === saved.goal) ? saved.goal as string : '')
  const branch = ref<'java'|'node'>(saved.branch === 'node' ? 'node' : 'java')
  const round = ref<LearningStage>(typeof saved.round === 'string' && Object.hasOwn(STAGES,saved.round) ? saved.round as LearningStage : 'deep')
  const mode = ref<GraphMode>(saved.mode === 'route' || saved.mode === 'focus' ? saved.mode : 'explore')
  const focusId = ref(validId(saved.focusId) && knowledge.byId.has(saved.focusId) ? saved.focusId : '')
  const custom = ref(Array.isArray(saved.custom) ? [...new Set(saved.custom.filter((id): id is string => validId(id) && knowledge.byId.has(id)))] : [])
  const minutes = ref(typeof saved.minutes === 'number' && Number.isInteger(saved.minutes) && saved.minutes >= 5 && saved.minutes <= 1440 ? saved.minutes : 60)
  const records = ref<NavigationRecord[]>(Array.isArray(saved.records) ? saved.records.filter(item => item &&
    knowledge.byId.has(item.topicId) && Object.hasOwn(STAGES,item.round) && Object.hasOwn(RATING,item.rating) &&
    typeof item.at === 'string' && Number.isFinite(Date.parse(item.at))) : [])
  const error = ref('')
  watch([goal,branch,round,mode,focusId,custom,minutes,records], () => {
    try {
      localStorage.setItem(KEY,JSON.stringify({ goal:goal.value,branch:branch.value,round:round.value,mode:mode.value,
        focusId:focusId.value,custom:custom.value,minutes:minutes.value,records:records.value }))
      error.value = ''
    } catch { error.value = '无法保存学习导航设置或反馈，本次会话仍可使用。' }
  })
  const today = ref(localDate())
  const clock = window.setInterval(()=>{ today.value = localDate() },30000)
  onScopeDispose(()=>window.clearInterval(clock))
  const fallbackGoal = ref('recruitment')
  const plan = computed(()=>study.selectedPlan?.status === 'active' ? study.selectedPlan : study.plans.find(item=>item.status === 'active'))
  const goalId = computed(()=>goal.value || fallbackGoal.value)
  const route = computed(()=>configuredRoute(goalId.value,branch.value,custom.value))
  const prepared = computed(()=>prepareNavigation(route.value,knowledgeById,graphRelations,plan.value?.planning?.request.priorities))
  const available = computed(()=>{
    const settings = plan.value?.planning?.schedule
    if (!plan.value) return minutes.value
    if (settings) {
      const plannedToday = study.tasks.some(task=>task.date === today.value && task.planId === plan.value?.id && ['pending','inProgress'].includes(task.status))
      return settings.overrides[today.value] ?? (dailyStudyBudget(settings,today.value) || (plannedToday ? settings.dailyMinutes : 0))
    }
    return plan.value.dailyMinutes
  })
  const result = computed(()=>recommendNavigation({ route:prepared.value, topics:knowledge.byId, tasks:study.tasks,
    reviews:study.reviews, records:records.value, round:round.value, today:today.value, availableMinutes:available.value, plan:plan.value }))
  const dismissed = ref<string[]>([])
  watch([route,round,plan],()=>{ dismissed.value = [] })
  const alternative = computed(()=>result.value.availableNew.find(item=>!dismissed.value.includes(item.id)) ?? result.value.availableNew[0])
  const primary = computed(()=>result.value.picks[0] ?? alternative.value)
  const items = computed(()=>[...result.value.picks,...(alternative.value ? [alternative.value] : [])])
  const currentStage = computed(()=>{
    const pick = primary.value
    if (!pick?.task) return result.value.stage
    const stages = result.value.stages
    return (pick.round === 'overview' ? stages.find(item=>item.overview && item.ids.includes(pick.id)) : undefined)
      ?? stages.find(item=>item.id === prepared.value.assigned.get(pick.id)) ?? result.value.stage
  })
  function changeRecommendation() {
    if (alternative.value) dismissed.value = [...dismissed.value,alternative.value.id]
    if (dismissed.value.length >= result.value.availableNew.length) dismissed.value = []
  }
  function recommendation(id: string) {
    if (items.value.some(item=>item.id === id && (item.kind === 'review' || item.task?.type === 'review'))) return 'reinforcement'
    if (id === alternative.value?.id || id === primary.value?.id && primary.value.kind === 'new') return 'recommended'
    return result.value.state.get(id) ?? 'optional'
  }
  function record(topicId: string, phase: LearningStage, rating: Rating) {
    const at = new Date().toISOString()
    records.value = [...records.value,{topicId,round:phase,rating,at}]
  }
  function nextFor(id: string) {
    return [...new Set(graphRelations.flatMap(edge =>
      edge.source === id && ['NEXT_STEP','PREREQUISITE'].includes(edge.type) ? [edge.target] : [],
    ))].filter(key=>prepared.value.scope.has(key) && knowledge.byId.get(key)?.status !== 'mastered')
      .sort((a,b)=>Number(result.value.ready(b))-Number(result.value.ready(a)) || prepared.value.priority(a).localeCompare(prepared.value.priority(b))).slice(0,4)
  }
  const displayRound = (id: string) => items.value.find(item=>item.id === id)?.round ??
    (!prepared.value.assigned.has(id) && prepared.value.stages.some(item=>item.overview && item.ids.includes(id)) ? 'overview' : round.value)
  const currentTaskFor = (id: string) => study.tasks.find(task => task.planId === plan.value?.id && task.topicId === id &&
    task.date <= today.value && (task.status === 'inProgress' || task.status === 'pending'))
  return { goal, goalId, branch, round, mode, focusId, custom, minutes, error, fallbackGoal, plan, route, prepared, result,
    primary, alternative, items, today, currentStage, changeRecommendation, recommendation, record, nextFor, displayRound, currentTaskFor }
})
