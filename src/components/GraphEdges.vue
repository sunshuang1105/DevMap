<script setup lang="ts">
import { computed } from 'vue'
import { RELATION, type KnowledgeEdge } from '../types/graph'
import type { Point } from '../composables/useForceLayout'

const props = defineProps<{
  edges: KnowledgeEdge[]
  positions: ReadonlyMap<string, Point & { radius: number }>
  labels: ReadonlyMap<string, string>
  activeId?: string
}>()
const paths = computed(() => props.edges.flatMap(edge => {
  const source = props.positions.get(edge.source)
  const target = props.positions.get(edge.target)
  if (!source || !target) return []
  const dx = target.x - source.x
  const dy = target.y - source.y
  const length = Math.hypot(dx, dy) || 1
  const ux = dx / length
  const uy = dy / length
  const active = edge.source === props.activeId || edge.target === props.activeId
  const directed = ['PREREQUISITE', 'NEXT_STEP', 'USED_IN', 'PART_OF'].includes(edge.type)
  const ax = source.x + ux * (source.radius + 2)
  const ay = source.y + uy * (source.radius + 2)
  const bx = target.x - ux * (target.radius + (directed ? 6 : 2))
  const by = target.y - uy * (target.radius + (directed ? 6 : 2))
  const bends = { RELATED_TO: 16, NEXT_STEP: -16, COMPARE_WITH: -28, USED_IN: 27, PART_OF: -39 }
  const bend = bends[edge.type as keyof typeof bends] ?? 0
  const center = { x: (ax + bx) / 2 - uy * bend, y: (ay + by) / 2 + ux * bend }
  return [{ edge, active, directed, center, length, d: `M${ax},${ay} Q${center.x},${center.y} ${bx},${by}` }]
}))
const selectedLabels = computed(() => paths.value
  .filter(path => path.active && path.edge.type !== 'BELONGS_TO' && path.length > 108)
  .sort((a, b) => b.length - a.length).slice(0, 7))
</script>

<template>
  <svg class="network-edges" width="1" height="1" aria-hidden="true">
    <defs>
      <marker id="network-arrow" markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto" viewBox="0 0 6 6">
        <path d="M0,0 L6,3 L0,6 Z" class="network-arrow" />
      </marker>
      <marker id="network-arrow-active" markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto" viewBox="0 0 6 6">
        <path d="M0,0 L6,3 L0,6 Z" class="network-arrow active" />
      </marker>
    </defs>
    <path v-for="item in paths" :key="item.edge.id" :d="item.d" :data-edge-id="item.edge.id" :data-relation="item.edge.type"
    :class="['network-edge', { active: item.active, faded: activeId && !item.active,
      'topic-membership': item.edge.type === 'BELONGS_TO' && !item.edge.source.startsWith('module:') }]"
      :marker-end="item.directed ? (item.active ? 'url(#network-arrow-active)' : 'url(#network-arrow)') : undefined">
      <title>{{ labels.get(item.edge.source) }} · {{ RELATION[item.edge.type] }} · {{ labels.get(item.edge.target) }}</title>
    </path>
    <text v-for="item in selectedLabels" :key="item.edge.id" :x="item.center.x" :y="item.center.y - 5" class="network-edge-label">
      {{ RELATION[item.edge.type] }}
    </text>
  </svg>
</template>
