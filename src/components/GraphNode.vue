<script setup lang="ts">
import { ArrowRight, Atom, Braces, CalendarCheck, Check, CheckCheck, Circle, Clock3, CodeXml, Database, FolderKanban, Globe, Layers3, Minus, Network, Plus, RotateCcw, Shield, Sparkles, Wrench, Zap } from 'lucide-vue-next'
import { computed } from 'vue'
import type { KnowledgeNode } from '../types/graph'
import { STATUS } from '../types/knowledge'
import { NODE_RADIUS, type Point } from '../composables/useForceLayout'
import { RECOMMENDATION, type RecommendationState } from '../types/learningNavigation'

const props = defineProps<{ node: KnowledgeNode; position: Point; expanded?: boolean; active?: boolean; muted?: boolean;
  recommendation?: RecommendationState; today?: boolean }>()
const emit = defineEmits<{ activate: [id: string]; reveal: [id: string] }>()
const icons = { Atom, Braces, CodeXml, Database, FolderKanban, Globe, Layers3, Network, Shield, Sparkles, Wrench, Zap }
const statusIcons = { todo: Circle, learning: Clock3, understood: Check, mastered: CheckCheck }
const label = computed(() => {
  const node = props.node
  if (node.type === 'topic') return node.label + ' · ' + STATUS[node.topic.status] + (node.routeOrder ? ' · 学习顺序 ' + node.routeOrder : '')
    + (props.recommendation ? ' · ' + RECOMMENDATION[props.recommendation] : '') + (props.today ? ' · 今日任务' : '')
  if (node.type === 'module') return node.label + ' · ' + (props.expanded ? '收起知识点' : '展开知识点')
  return node.label + ' · 查看图谱概览'
})
</script>

<template>
  <button class="network-node" :class="[node.type, { active, muted, expanded }]" :data-node-id="node.id"
    :data-recommendation="recommendation" :data-today="today || undefined"
    :data-topic="node.type === 'topic' ? node.id : undefined" :data-node-type="node.type" :title="label" :aria-label="label"
    :aria-expanded="node.type === 'module' ? expanded : undefined" :aria-pressed="node.type === 'topic' ? active : undefined"
    :style="{ '--node-color': node.type !== 'root' ? node.module.color : undefined,
      '--diameter': 2 * NODE_RADIUS[node.type] + 'px', left: position.x + 'px', top: position.y + 'px' }"
    @focus="($event.target as HTMLElement).matches(':focus-visible') && emit('reveal', node.id)"
    @click="$event.detail === 0 && emit('activate', node.id)">
    <template v-if="node.type === 'root'">
      <Network :size="25" :stroke-width="1.9" />
      <span>{{ node.label }}</span>
    </template>
    <template v-else-if="node.type === 'module'">
      <component :is="icons[node.module.icon as keyof typeof icons] ?? Layers3" :size="18" :stroke-width="1.9" />
      <span>{{ node.label }}</span>
      <i class="node-expand"><Minus v-if="expanded" :size="12" /><Plus v-else :size="12" /></i>
    </template>
    <template v-else>
      <component :is="icons[node.module.icon as keyof typeof icons] ?? Layers3" class="topic-glyph" :size="19" :stroke-width="1.7" />
      <span class="node-topic-label">{{ node.label }}</span>
      <span v-if="node.routeOrder" class="node-route-order" aria-hidden="true">{{ node.routeOrder }}</span>
      <span v-if="today || recommendation === 'recommended' || recommendation === 'reinforcement'" class="node-recommendation" aria-hidden="true">
        <CalendarCheck v-if="today" :size="12" /><ArrowRight v-else-if="recommendation === 'recommended'" :size="12" /><RotateCcw v-else :size="12" />
      </span>
      <i class="node-status" :data-status="node.topic.status"><component :is="statusIcons[node.topic.status]" :size="11" :stroke-width="2.3" /></i>
    </template>
  </button>
</template>
