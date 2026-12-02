import { baseTopics } from './knowledge/registry'
import { crossRelations } from './knowledge/relations'
import { knowledgeMaps, moduleNodeId, type MapGroup } from './knowledge/mapDefinitions'
import type { KnowledgeEdge, RelationType } from '../types/graph'

export { moduleNodeId }
export const ROOT_ID = knowledgeMaps.frontend.rootId
const edges = new Map<string, KnowledgeEdge>()

function addRelation(type: RelationType, source: string, target: string) {
  if (source === target) throw new Error('知识关系引用自身：' + source)
  if ((type === 'RELATED_TO' || type === 'COMPARE_WITH') && source > target) [source, target] = [target, source]
  const id = [type, source, target].join('|')
  edges.set(id, { id, source, target, type })
}
function addGroups(groups: MapGroup[], parent: string) {
  for (const group of groups) {
    const id = moduleNodeId(group.id)
    addRelation('BELONGS_TO', id, parent)
    for (const topicId of group.topicIds) addRelation('BELONGS_TO', topicId, id)
    if (group.children) addGroups(group.children, id)
  }
}
for (const map of Object.values(knowledgeMaps)) addGroups(map.groups, map.rootId)
for (const topic of baseTopics) {
  for (const id of topic.prerequisites) addRelation('PREREQUISITE', id, topic.id)
  for (const id of topic.relatedTopics) addRelation('RELATED_TO', topic.id, id)
}
const nextSteps: [string, string][] = [
  ['promise-all','performance'], ['vue-update','performance'], ['responsive','performance'],
  ['git','unit-testing'], ['vdom','react-fn'],
]
for (const [a,b] of nextSteps) addRelation('NEXT_STEP', a, b)
for (const [type, source, target] of crossRelations) addRelation(type, source, target)
export const graphRelations = [...edges.values()]
