import type { KnowledgeEdge } from '../types/graph'
import type { Topic } from '../types/knowledge'

export function focusNeighborhood(id: string, depth: number, topics: ReadonlyMap<string,Topic>, edges: readonly KnowledgeEdge[], recommended: string[]) {
  const parents = new Map<string,Set<string>>()
  const related = new Set<string>()
  const next = new Set(recommended)
  for (const edge of edges) {
    const {source,target,type} = edge
    if (type === 'PREREQUISITE') {
      const list = parents.get(target) ?? new Set()
      list.add(source)
      parents.set(target,list)
      if (source === id) next.add(target)
    } else if (type === 'NEXT_STEP' && source === id) next.add(target)
    else if (!['BELONGS_TO','NEXT_STEP'].includes(type) && (source === id || target === id)) related.add(source === id ? target : source)
  }
  const seen = new Set([id])
  function collect(ids: Iterable<string>, kind: 'prerequisite'|'next'|'related') {
    return [...ids].flatMap(key=>{
      const topic = topics.get(key)
      if (!topic || seen.has(key)) return []
      seen.add(key)
      return [{ topic, kind }]
    })
  }
  const direct = collect(parents.get(id) ?? [],'prerequisite')
  const indirect = depth > 1 ? collect(direct.flatMap(item=>[...parents.get(item.topic.id) ?? []]),'prerequisite') : []
  return { direct, indirect, next:collect([...next].slice(0,5),'next'), related:collect([...related].slice(0,4),'related') }
}
