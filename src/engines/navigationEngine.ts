import { dependencyOrder } from './dependencyEngine'
import { goalPriority } from '../data/planningGoals'
import type { KnowledgeEdge } from '../types/graph'
import type { Priority, Topic } from '../types/knowledge'
import type { LearningStage, Rating, ReviewState } from '../types/planning'
import type { StudyPlan, StudyTask } from '../types/studyPlan'
import type { NavigationPick, NavigationRecord, NavigationRoute, RecommendationState } from '../types/learningNavigation'

const completedKnowledge = (topic?: Topic) => topic?.status === 'understood' || topic?.status === 'mastered'
const weak = (rating?: Rating) => rating === 'again' || rating === 'hard'
const open = (task: StudyTask) => task.status === 'pending' || task.status === 'inProgress'
export function taskRound(task: StudyTask): LearningStage {
  return task.stage ?? (task.type === 'overview' ? 'overview' : ['practice','interview'].includes(task.type) ? 'apply' : 'deep')
}
const feedbackRatings = { unclear:'again', understood:'hard', explain:'good', apply:'easy' } as const

export function prepareNavigation(route: NavigationRoute, topics: ReadonlyMap<string, Topic>, edges: readonly KnowledgeEdge[],
  overrides: Partial<Record<string,Priority>> = {}) {
  // Include raw references because the display graph intentionally hides invalid edges.
  const dependencies = [...edges, ...[...topics.values()].flatMap(topic => topic.prerequisites.map(source =>
    ({ id:'raw:' + source + ':' + topic.id, source, target:topic.id, type:'PREREQUISITE' as const })))]
  const groups = route.stages.map(stage => ({ ...stage, targets:[...new Set([
    ...stage.ids, ...[...topics.values()].filter(topic => stage.modules?.includes(topic.moduleId)).map(topic => topic.id),
  ])] }))
  const assigned = new Map<string,string>()
  const focus = new Map<string,string>()
  let error = ''
  let parents = new Map<string, Set<string>>()
  try {
    for (const stage of groups.filter(item => !item.overview)) {
      const order = dependencyOrder(stage.targets, topics, dependencies, (a,b) => a.localeCompare(b))
      parents = order.parents
      const own = new Set(stage.targets)
      const traversed = new Set<string>()
      function rememberFoundation(id: string, target: string) {
        if (traversed.has(id)) return
        traversed.add(id)
        if (!own.has(id) && !focus.has(id)) focus.set(id,target)
        for (const parent of parents.get(id) ?? []) rememberFoundation(parent,target)
      }
      for (const target of stage.targets) rememberFoundation(target,target)
      for (const id of order.orderedIds) {
        if (!assigned.has(id)) assigned.set(id, stage.id)
      }
    }
    parents = dependencyOrder([...topics.keys(), ...groups.flatMap(item=>item.targets)], topics, dependencies, (a,b)=>a.localeCompare(b)).parents
  } catch (cause) { error = cause instanceof Error ? cause.message : '无法读取前置知识关系。' }
  const scope = new Set([...assigned.keys(), ...groups.flatMap(item=>item.targets)])
  const explicit = new Set(groups.flatMap(item=>item.targets))
  const priority = (id: string): Priority => {
    const topic = topics.get(id)
    if (!topic) return 'P3'
    if (overrides[id]) return overrides[id]
    if (!scope.has(id)) return 'P3'
    const profile = goalPriority(route.id === 'java-intro' ? 'java-job' : route.id, topic)
    if (focus.has(id) && !explicit.has(id) && profile > 'P1') return 'P1'
    return profile
  }
  const unlocks = new Map<string,number>()
  for (const id of scope) for (const parent of parents.get(id) ?? []) {
    unlocks.set(parent, (unlocks.get(parent) ?? 0) + (4 - Number(priority(id).slice(1))))
  }
  const stages = groups.map(stage => ({
    ...stage,
    ids: stage.overview ? stage.targets : [...assigned].filter(([,key])=>key === stage.id).map(([id])=>id),
  }))
  return { stages, scope, assigned, parents, priority, focus, unlocks, error }
}

export interface RecommendationInput {
  route: ReturnType<typeof prepareNavigation>
  topics: ReadonlyMap<string, Topic>
  tasks: readonly StudyTask[]
  reviews: readonly ReviewState[]
  records: readonly NavigationRecord[]
  round: LearningStage
  today: string
  availableMinutes: number
  plan?: StudyPlan
}
export function recommendNavigation({ route, topics, tasks, reviews, records, round, today, availableMinutes, plan }: RecommendationInput) {
  const latest = new Map<string,NavigationRecord>()
  const latestSet = (item: NavigationRecord) => {
    const key = item.round + ':' + item.topicId
    if ((latest.get(key)?.at ?? '') <= item.at) latest.set(key,item)
  }
  records.forEach(latestSet)
  const covered = new Set<string>()
  const goodDeep = new Set<string>()
  const lastFeedback = new Map<string, { at:string; rating:Rating }>()
  const saveFeedback = (id:string, at:string, rating:Rating) => {
    if ((lastFeedback.get(id)?.at ?? '') <= at) lastFeedback.set(id,{at,rating})
  }
  for (const task of tasks) {
    if (task.status !== 'completed') continue
    const phase = taskRound(task)
    const at = task.completedAt ?? task.date
    const rating = task.rating ?? (task.feedback ? feedbackRatings[task.feedback] : undefined)
    if (!rating) covered.add(phase + ':' + task.topicId)
    else latestSet({topicId:task.topicId,round:phase,at,rating})
  }
  for (const item of reviews) saveFeedback(item.topicId,item.lastReviewedAt,item.lastRating)
  for (const item of latest.values()) {
    if (item.round !== 'overview') saveFeedback(item.topicId,item.at,item.rating)
    if (item.round === 'deep' && !weak(item.rating)) goodDeep.add(item.topicId)
  }
  const isDone = (id: string, phase: LearningStage) => {
    if (phase !== 'apply' && topics.get(id)?.status === 'mastered') return true
    const record = latest.get(phase + ':' + id)
    if (record && weak(record.rating)) return false
    return Boolean(record || covered.has(phase + ':' + id) || (phase !== 'apply' && completedKnowledge(topics.get(id))))
  }
  const stages = route.stages.map(stage => {
    const phase = stage.overview ? 'overview' : round
    const done = stage.ids.filter(id=>isDone(id,phase)).length
    return { ...stage, done, total:stage.ids.length, percent: stage.ids.length ? Math.round(100 * done / stage.ids.length) : 0 }
  })
  const stage = stages.find(item => !item.parallel && item.total > item.done) ?? stages.find(item => item.total > item.done)
  const missing = new Map<string,string[]>()
  function unmet(id: string): string[] {
    if (route.error) return []
    const cached = missing.get(id)
    if (cached) return cached
    const result = [...new Set([...(route.parents.get(id) ?? [])].flatMap(parent=>[
      ...(completedKnowledge(topics.get(parent)) || goodDeep.has(parent) ? [] : [parent]), ...unmet(parent),
    ]))]
    missing.set(id,result)
    return result
  }
  const ready = (id: string) => !route.error && !unmet(id).length
  const activePlan = plan?.status === 'active' ? plan : undefined
  const todayTasks = activePlan ? tasks.filter(task => task.planId === activePlan.id && task.date === today) : []
  const previousTasks = activePlan ? tasks.filter(task=>task.planId === activePlan.id && open(task) && task.date < today) : []
  const mandatory = (todayTasks.some(open) ? todayTasks.filter(open) : previousTasks).sort((a,b)=>Number(b.status === 'inProgress')-Number(a.status === 'inProgress') ||
    Number(b.type === 'review')-Number(a.type === 'review') || (a.order ?? Infinity) - (b.order ?? Infinity))
  const spent = todayTasks.filter(task=>task.status === 'completed').reduce((sum,task)=>sum+(task.actualMinutes ?? task.estimatedMinutes),0)
  const budget = Math.max(0, availableMinutes - spent)
  let remaining = budget
  const picks: NavigationPick[] = []
  const markedToday = new Set(todayTasks.filter(task=>task.status !== 'skipped').map(task=>task.topicId))
  const openToday = new Set(todayTasks.filter(open).map(task=>task.topicId))
  const pending = new Set(tasks.filter(task=>open(task) && task.planId === activePlan?.id).map(task=>task.topicId))
  const reviewIds = new Set(reviews.filter(review => review.nextReviewAt <= today).map(review => review.topicId))
  const reinforcement = new Set([...reviewIds, ...[...lastFeedback].filter(([,record])=>weak(record.rating)).map(([id])=>id)])
  const state = new Map<string,RecommendationState>()
  for (const id of route.scope) state.set(id, reinforcement.has(id) ? 'reinforcement' : 'later')
  for (const task of mandatory) state.set(task.topicId,reinforcement.has(task.topicId) ? 'reinforcement' : 'recommended')

  if (mandatory.length) {
    for (const task of mandatory) {
      if (picks.length >= 3 || picks.some(pick=>pick.id === task.topicId) || task.estimatedMinutes > remaining) continue
      if (picks.some(pick=>pick.task?.type !== 'review') && task.type !== 'review') continue
      const gaps = unmet(task.topicId)
      const reminder = gaps.length && taskRound(task) === 'deep'
        ? ' 可先概览，深入前建议补齐前置知识 ' + gaps.slice(0,3).map(id=>topics.get(id)?.title ?? id).join('、') + '。' : ''
      picks.push({id:task.topicId, kind:'plan', minutes:task.estimatedMinutes, round:taskRound(task), task,
        reason:'来自进行中的「' + activePlan?.name + '」' + (task.date === today ? '今日安排。' : '前序未完成安排。') + reminder})
      remaining -= task.estimatedMinutes
    }
  } else if (!route.error) {
    const planScope = new Set([...(activePlan?.topicIds ?? []),...pending])
    const scheduledReviews = new Set(tasks.filter(task=>task.type === 'review' && open(task)).map(task=>task.topicId))
    const reviewCandidates = [...reinforcement].filter(id=>(route.scope.has(id) || planScope.has(id)) && !pending.has(id) &&
      !scheduledReviews.has(id) && topics.has(id)).sort((a,b)=>
      Number(reviewIds.has(b))-Number(reviewIds.has(a)) || route.priority(a).localeCompare(route.priority(b)) || a.localeCompare(b))
    for (const id of reviewCandidates) {
      const minutes = Math.min(15, topics.get(id)!.estimatedMinutes)
      if (picks.length >= 2 || minutes > remaining) continue
      picks.push({ id, minutes, kind:'review', round:'deep',
        reason:reviewIds.has(id) ? '复习已到期，先通过回忆或小练习检查记忆。' : '最近一次反馈显示这个知识点仍有困难，先用小练习补齐。' })
      remaining -= minutes
    }
    const phase = stage?.overview ? 'overview' : round
    const visited = new Set<string>()
    function collect(id: string, root: string, options: Map<string,string>) {
      const key = root + ':' + id
      if (visited.has(key) || pending.has(id) || picks.some(pick=>pick.id === id)) return
      visited.add(key)
      if (phase === 'overview' || ready(id)) {
        if (!options.has(id)) options.set(id,root)
      } else for (const parent of unmet(id)) collect(parent,root,options)
    }
    const options = new Map<string,string>()
    for (const id of stage?.ids ?? []) if ((!planScope.size || planScope.has(id)) && !isDone(id,phase) &&
      (phase !== 'deep' || topics.get(id)?.status !== 'mastered')) collect(id,id,options)
    const sorted = [...options].sort(([a],[b]) =>
      Number(topics.get(b)?.status === 'learning')-Number(topics.get(a)?.status === 'learning') ||
      route.priority(a).localeCompare(route.priority(b)) || (route.unlocks.get(b) ?? 0)-(route.unlocks.get(a) ?? 0))
    const availableNew = sorted.flatMap(([id,root]): NavigationPick[] => {
      const item = topics.get(id)
      if (!item) return []
      const recommendationRound = phase === 'apply' && (!isDone(id,'deep') || id !== root) ? 'deep' : phase ?? round
      const minutes = recommendationRound === 'overview' ? Math.min(10,item.estimatedMinutes) :
        recommendationRound === 'apply' ? Math.max(8,Math.ceil(item.estimatedMinutes*.5)) : item.estimatedMinutes
      if (minutes > remaining) return []
      const target = root !== id ? root : route.focus.get(id)
      const title = target ? topics.get(target)?.title : undefined
      let reason = phase === 'overview' ? '先浏览「' + stage?.title + '」，建立系统全貌。' :
        '属于「' + stage?.title + '」，必要前置已具备。'
      if (phase === 'overview' && weak(latest.get('overview:' + id)?.rating)) reason = '上次概览反馈显示仍有困难，建议用关系图重新梳理。'
      else if (phase === 'deep' && title) reason = '先补齐「' + title + '」所需的前置基础。'
      else if (phase === 'apply' && recommendationRound === 'deep') reason = '实践前建议先完成「' + item.title + '」的原理学习。'
      else if (phase !== 'overview' && route.unlocks.get(id)) reason += ' 学完可为后续知识打基础。'
      return [{ id, minutes, kind:'new', round:recommendationRound, reason }]
    })
    return { stages, stage, state, reviewIds, ready, latest, markedToday, openToday, budget, picks, availableNew, error:route.error,
      message: availableNew.length || picks.length ? '' : stage ? '当前预算内没有可安排的新内容，或相关知识已在学习计划中。' : '当前轮次的路线已完成，可切换学习轮次。' }
  }
  return { stages, stage, state, reviewIds, ready, latest, markedToday, openToday, budget, picks, availableNew:[] as NavigationPick[],
    error:route.error, message: picks.length ? '' : '今日任务超过剩余学习时间。可以在学习计划中调整安排。' }
}
