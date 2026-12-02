import type { KnowledgeEdge } from '../types/graph'

export function dependencyOrder(
  targetIds: readonly string[],
  nodes: ReadonlyMap<string, { title: string }>,
  edges: readonly KnowledgeEdge[],
  compare: (a: string, b: string) => number,
) {
  const parents = new Map<string, Set<string>>()
  for (const { source, target, type } of edges) {
    if (type !== 'PREREQUISITE') continue
    const set = parents.get(target) ?? new Set<string>()
    set.add(source)
    parents.set(target, set)
  }
  const reached = new Set<string>()
  const chain: string[] = []
  const visiting = new Set<string>()
  function visit(id: string) {
    if (!nodes.has(id)) throw new Error('找不到知识点 ' + id + (chain.length ? '，由 ' + chain.at(-1) + ' 引用。' : '。'))
    if (visiting.has(id)) {
      const cycle = [...chain.slice(chain.indexOf(id)), id]
      throw new Error('前置知识存在循环：' + cycle.map(key => nodes.get(key)?.title + '（' + key + '）').join(' → '))
    }
    if (reached.has(id)) return
    chain.push(id)
    visiting.add(id)
    for (const parent of parents.get(id) ?? []) visit(parent)
    chain.pop()
    visiting.delete(id)
    reached.add(id)
  }
  for (const id of targetIds) visit(id)
  const counts = new Map([...reached].map(id => [id, parents.get(id)?.size ?? 0]))
  const children = new Map<string, string[]>()
  for (const id of reached) {
    for (const parent of parents.get(id) ?? []) {
      const list = children.get(parent) ?? []
      list.push(id)
      children.set(parent, list)
    }
  }
  const ready = [...reached].filter(id => counts.get(id) === 0).sort(compare)
  const orderedIds: string[] = []
  while (ready.length) {
    const id = ready.shift()!
    orderedIds.push(id)
    for (const child of children.get(id) ?? []) {
      const count = counts.get(child)! - 1
      counts.set(child, count)
      if (!count) ready.push(child)
    }
    ready.sort(compare)
  }
  return { orderedIds, parents }
}
