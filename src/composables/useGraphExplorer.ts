import { computed, onBeforeUnmount, ref, watch, type ComputedRef } from 'vue'
import { graphRelations, moduleNodeId } from '../data/graphRelations'
import type { KnowledgeMap, MapGroup, MapId } from '../data/knowledge/mapDefinitions'
import { searchKnowledge, topicTracks, type Track } from '../data/knowledge/registry'
import { useLearning } from '../stores/learning'
import type { KnowledgeNode, RelationType } from '../types/graph'
import type { Priority, Status, Topic } from '../types/knowledge'

export interface FocusRequest { id: string; kind: 'topic' | 'module' }

export function useGraphExplorer(
  selectedId: ComputedRef<string | undefined>,
  map: ComputedRef<KnowledgeMap>,
  scope?: ComputedRef<ReadonlyMap<string, number> | undefined>,
  priorityFor: (topic: Topic) => Priority = topic => topic.priority,
) {
  const store = useLearning()
  const query = ref('')
  const moduleId = ref('')
  const status = ref<Status | ''>('')
  const priority = ref<Priority | ''>('')
  const relation = ref<RelationType | ''>('')
  const track = ref<Track | ''>('')
  const expanded = ref(new Set<string>())
  const perMap = new Map<MapId, Set<string>>()
  const overview = ref(false)
  const preview = ref<string>()
  const focus = ref<FocusRequest>()
  let searchTimer: number | undefined

  const permitted = computed(() => {
    if (!moduleId.value) return map.value.topicIds
    const group = map.value.groups.find(item => item.id === moduleId.value)
    return new Set(group ? [...map.value.paths].filter(([, paths]) => paths.some(path => path[0] === group.id)).map(([id]) => id) : [])
  })
  const matching = computed(() => store.topics.filter(topic =>
    permitted.value.has(topic.id) && (!scope?.value || scope.value.has(topic.id)) &&
    (!status.value || topic.status === status.value) && (!priority.value || priorityFor(topic) === priority.value) &&
    (!track.value || topicTracks(topic).includes(track.value))))
  const matchingIds = computed(() => new Set(matching.value.map(topic => topic.id)))
  const searchResults = computed(() => {
    const word = query.value.trim().toLowerCase()
    if (!word) return []
    const rank = (title: string) => title.toLowerCase() === word ? 0 : title.toLowerCase().startsWith(word) ? 1 : 2
    return store.topics.filter(topic => searchKnowledge(topic, word))
      .sort((a, b) => rank(a.title) - rank(b.title) ||
        Number(!map.value.topicIds.has(a.id)) - Number(!map.value.topicIds.has(b.id)))
  })

  function groupVisible(group: MapGroup): boolean {
    if (!scope?.value && !status.value && !priority.value && !track.value) return true
    return group.topicIds.some(id => matchingIds.value.has(id)) || Boolean(group.children?.some(groupVisible))
  }
  const availableGroups = computed(() => map.value.groups)
  const visibleGroups = computed(() => availableGroups.value.filter(group =>
    (!moduleId.value || group.id === moduleId.value) && groupVisible(group)))
  const nodes = computed(() => {
    const root = map.value
    const result: KnowledgeNode[] = [{ id: root.rootId, type: 'root', label: root.rootLabel }]
    const topicGroups = new Map<string, MapGroup>()
    function visit(groups: MapGroup[], parentId: string) {
      for (const group of groups) {
        result.push({ id: moduleNodeId(group.id), type: 'module', label: group.title, module: group, parentId })
        if (!expanded.value.has(group.id)) continue
        for (const id of group.topicIds) {
          if (matchingIds.value.has(id) && !topicGroups.has(id)) topicGroups.set(id, group)
        }
        if (group.children) visit(group.children.filter(groupVisible), moduleNodeId(group.id))
      }
    }
    visit(visibleGroups.value, root.rootId)
    for (const [id, group] of topicGroups) {
      const topic = store.byId.get(id)!
      result.push({ id, type: 'topic', label: topic.title, module: group, topic, routeOrder: scope?.value?.get(id) })
    }
    return result
  })
  const edges = computed(() => {
    const indexed = new Map<string, KnowledgeNode>(nodes.value.map(node => [node.id, node]))
    return graphRelations.filter(edge => {
      const a = indexed.get(edge.source), b = indexed.get(edge.target)
      if (!a || !b) return false
      if (edge.type !== 'BELONGS_TO') return true
      if (a.type === 'module') return a.parentId === b.id
      return a.type === 'topic' && b.type === 'module' && expanded.value.has(b.module.id) &&
        map.value.paths.get(a.id)?.some(path => path.at(-1) === b.module.id)
    })
  })
  const activeId = computed(() => preview.value ?? selectedId.value)
  const visibleEdges = computed(() => {
    if (relation.value) return edges.value.filter(edge => edge.type === relation.value)
    if (scope?.value) return edges.value.filter(edge => edge.type === 'PREREQUISITE' || edge.type === 'BELONGS_TO')
    return edges.value.filter(edge => {
      const a = store.byId.get(edge.source), b = store.byId.get(edge.target)
      return !a || !b || a.moduleId === b.moduleId || store.showCrossModuleEdges ||
        edge.source === activeId.value || edge.target === activeId.value
    })
  })

  function reveal(id: string, isPreview = false) {
    const paths = map.value.paths.get(id)
    if (!paths?.length || scope?.value && !scope.value.has(id)) return
    if (!matchingIds.value.has(id)) moduleId.value = status.value = priority.value = track.value = ''
    overview.value = false
    const path = paths.find(items => items.every(key => expanded.value.has(key))) ?? paths[0]
    for (const key of path) expanded.value.add(key)
    if (isPreview) preview.value = id
    focus.value = { id, kind: 'topic' }
  }
  function toggleModule(id: string) {
    overview.value = false
    preview.value = undefined
    if (expanded.value.has(id)) expanded.value.delete(id)
    else {
      expanded.value.add(id)
      focus.value = { id: moduleNodeId(id), kind: 'module' }
    }
  }

  watch(map, (next, old) => {
    if (old) perMap.set(old.id, new Set(expanded.value))
    expanded.value = new Set(perMap.get(next.id))
    moduleId.value = status.value = priority.value = relation.value = track.value = ''
    overview.value = false
    window.clearTimeout(searchTimer)
    query.value = ''
    preview.value = undefined
    if (selectedId.value) reveal(selectedId.value)
  }, { flush: 'sync' })
  watch([moduleId, status, priority, track, () => priority.value ? matching.value : undefined], ([module], [previous]) => {
    if (module) {
      expanded.value.add(module)
      if (module !== previous) focus.value = { id: moduleNodeId(module), kind: 'module' }
    }
    if (status.value || priority.value || track.value) {
      for (const topic of matching.value) {
        const path = map.value.paths.get(topic.id)?.find(item => !module || item[0] === module)
        path?.forEach(key => expanded.value.add(key))
      }
    }
    if (preview.value && !matchingIds.value.has(preview.value)) preview.value = undefined
  })
  watch(selectedId, id => {
    preview.value = undefined
    if (id) reveal(id)
  }, { immediate: true })
  if (scope) watch(scope, (next, previous) => {
    if (!next && !previous) return
    if (!next) expanded.value = new Set(perMap.get(map.value.id))
    else for (const id of next.keys()) map.value.paths.get(id)?.[0].forEach(key => expanded.value.add(key))
    if (selectedId.value) reveal(selectedId.value)
  }, { immediate: true })
  watch(query, value => {
    window.clearTimeout(searchTimer)
    preview.value = undefined
    if (!value.trim()) return
    searchTimer = window.setTimeout(() => {
      const result = searchResults.value[0]
      if (result && map.value.topicIds.has(result.id)) reveal(result.id, true)
    }, 190)
  })
  onBeforeUnmount(() => window.clearTimeout(searchTimer))
  function chooseResult(id: string) {
    window.clearTimeout(searchTimer)
    reveal(id, true)
  }
  return { query, moduleId, status, priority, relation, track, expanded, overview, focus, activeId,
    searchResults, matching, nodes, visibleEdges, edges, toggleModule, chooseResult, availableGroups }
}
