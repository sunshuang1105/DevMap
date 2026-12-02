import type { Topic } from '../types/knowledge'
import type { KnowledgeEdge } from '../types/graph'
import type { LearningRoute, PracticeForm, RouteRequest, RouteStep } from '../types/planning'
import { dependencyOrder } from './dependencyEngine'

const states = { learning: 0, todo: 1, understood: 2, mastered: 3 }

export function reviewForm(topic: Pick<Topic, 'moduleId'>): PracticeForm {
  if (['js', 'async'].includes(topic.moduleId)) return 'trace'
  if (topic.moduleId === 'algo') return 'code'
  if (topic.moduleId === 'react') return 'compare'
  if (['practice', 'tooling'].includes(topic.moduleId)) return 'project'
  return 'recall'
}

export function buildRoute(request: RouteRequest, topics: readonly Topic[], edges: readonly KnowledgeEdge[]): LearningRoute {
  const byId = new Map(topics.map(topic => [topic.id, topic]))
  const excluded = new Set(request.excludedIds)
  const targets = new Set(request.targetIds.filter(id => !excluded.has(id)))
  if (!targets.size) throw new Error('请至少选择一个目标知识点。')
  if (!request.stages.length) throw new Error('请至少选择一个学习阶段。')
  const rank = new Map((request.preferredOrder ?? []).map((id, index) => [id, index]))
  const compare = (a: string, b: string) => {
    const x = byId.get(a)!, y = byId.get(b)!
    return (rank.get(a) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b) ?? Number.MAX_SAFE_INTEGER)
      || (request.priorities[a] ?? x.priority).localeCompare(request.priorities[b] ?? y.priority)
      || states[x.status] - states[y.status] || Number(targets.has(b)) - Number(targets.has(a))
      || x.estimatedMinutes - y.estimatedMinutes || a.localeCompare(b)
  }
  const { orderedIds: all, parents } = dependencyOrder([...targets], byId, edges, compare)
  const required = new Set(all.flatMap(id => [...(parents.get(id) ?? [])]))
  const orderedIds = all.filter(id => !excluded.has(id))
  if (!orderedIds.length) throw new Error('当前路线没有保留任何知识点。')
  const prerequisiteIds = all.filter(id => required.has(id))
  const omittedPrerequisiteIds = prerequisiteIds.filter(id => excluded.has(id))
  const steps: RouteStep[] = []
  const lastDeep = new Map<string, string>()
  const included = new Set(request.stages)
  const overviewKeys: string[] = []
  const barriers: NonNullable<LearningRoute['barriers']> = []

  if (included.has('overview')) {
    for (const id of orderedIds.filter(id => targets.has(id))) {
      const topic = byId.get(id)!
      if (topic.status === 'mastered') continue
      const key = id + ':overview'
      steps.push({ key, topicId: id, stage: 'overview', type: 'overview', minutes: Math.max(5, Math.ceil(topic.estimatedMinutes / 5)), requires: [] })
      overviewKeys.push(key)
    }
  }
  if (overviewKeys.length) barriers.push({ key: '@overview', members: overviewKeys })
  if (included.has('deep')) {
    for (const id of orderedIds) {
      const topic = byId.get(id)!
      if (topic.status === 'mastered') continue
      const practical = topic.status === 'understood'
      const minutes = practical ? Math.max(10, Math.ceil(topic.estimatedMinutes * .35)) : topic.estimatedMinutes
      const pieces = !practical && topic.difficulty === '进阶' ? Math.ceil(minutes / 30) : 1
      let requires = [...(overviewKeys.length ? ['@overview'] : []), ...[...(parents.get(id) ?? [])].flatMap(parent => {
        const key = lastDeep.get(parent)
        return key ? [key] : []
      })]
      for (let part = 0; part < pieces; part++) {
        const key = id + ':deep:' + (part + 1)
        steps.push({ key, topicId: id, stage: 'deep', type: practical ? 'practice' : 'learn',
          minutes: Math.floor(minutes / pieces) + Number(part < minutes % pieces), requires, form: practical ? reviewForm(topic) : undefined })
        lastDeep.set(id, key)
        requires = [key]
      }
    }
  }
  if (included.has('apply')) {
    const deepKeys = [...lastDeep.values()]
    if (deepKeys.length) barriers.push({ key: '@deep', members: deepKeys })
    for (const id of orderedIds) {
      if (!targets.has(id)) continue
      const topic = byId.get(id)!
      const mastered = topic.status === 'mastered'
      const interview = request.practiceMode === 'interview'
      const type = mastered ? 'review' : interview ? 'interview' : 'practice'
      steps.push({ key: id + ':apply', topicId: id, stage: 'apply', type,
        minutes: Math.max(8, Math.ceil(topic.estimatedMinutes * (mastered ? .2 : .5))),
        requires: deepKeys.length ? ['@deep'] : overviewKeys.length ? ['@overview'] : [],
        form: mastered ? reviewForm(topic) : interview ? 'interview' : request.practiceMode === 'project' ? 'project' : 'code' })
    }
  }
  return { request, orderedIds, prerequisiteIds, omittedPrerequisiteIds, barriers,
    steps: steps.map(step => ({ ...step, minutes: request.minutesByStep?.[step.key] ?? step.minutes })) }
}
