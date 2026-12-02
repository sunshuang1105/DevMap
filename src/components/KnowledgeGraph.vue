<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Focus, Maximize, Minimize, Minus, Plus, RotateCcw, Scan } from 'lucide-vue-next'
import type { KnowledgeEdge, KnowledgeNode } from '../types/graph'
import { useForceLayout } from '../composables/useForceLayout'
import { useGraphCamera } from '../composables/useGraphCamera'
import { useGraphGestures } from '../composables/useGraphGestures'
import type { FocusRequest } from '../composables/useGraphExplorer'
import type { RecommendationState } from '../types/learningNavigation'
import GraphEdges from './GraphEdges.vue'
import GraphNode from './GraphNode.vue'

const props = defineProps<{
  nodes: KnowledgeNode[]; edges: KnowledgeEdge[]; layoutEdges: KnowledgeEdge[];
  expanded: Set<string>; activeId?: string; drawerOpen: boolean; request?: FocusRequest; fullscreen: boolean
  recommendation?: (id: string) => RecommendationState; todayTopics?: Set<string>
}>()
const emit = defineEmits<{ activate: [id: string]; fullscreen: [] }>()
const viewport = ref<HTMLElement>()
const world = ref<HTMLElement>()
const nodes = computed(() => props.nodes)
const view = useGraphCamera(viewport, world)
const { size, camera, transform, animated, zoomLabel } = view
const compact = computed(() => size.value.width > 0 && size.value.width < 560)
const { particles, layout, drag, overviewPositions } = useForceLayout(nodes, computed(() => props.layoutEdges), compact)
const positions = computed(() => new Map([...particles.value].map(([id, { x, y, radius }]) => [id, { x, y, radius }])))
const labels = computed(() => new Map(nodes.value.map(node => [node.id, node.label])))
const neighbours = computed(() => new Set(props.edges.flatMap(edge => {
  if (edge.source === props.activeId) return [edge.target]
  if (edge.target === props.activeId) return [edge.source]
  return []
})))
const activate = (id: string) => emit('activate', id)
const gestures = useGraphGestures(viewport, view, drag, activate)
const dragging = gestures.dragging
const savedCameras = new Map<string, typeof camera.value>()
let cameraInitialized = false

function resetView(smooth = true) {
  view.fit(overviewPositions(), smooth)
}
function focusNode(request: FocusRequest) {
  const node = particles.value.get(request.id)
  if (!node) return
  if (request.kind === 'module') {
    const { x, y, scale } = camera.value
    const px = x + node.x * scale
    const py = y + node.y * scale
    const { width, height } = size.value
    if (px > 105 && px < width - 105 && py > 105 && py < height - 105) {
      // 向外平移少量距离，为刚展开的知识簇让出空间。
      const norm = Math.hypot(node.x, node.y) || 1
      view.move({ x: x - 95 * node.x / norm, y: y - 95 * node.y / norm }, scale, true)
      return
    }
    view.focus(node, false, .75)
  } else view.focus(node, props.drawerOpen)
}
function revealKeyboard(id: string) {
  const node = particles.value.get(id)
  if (!node) return
  const { x, y, scale } = camera.value
  const px = x + node.x * scale
  const py = y + node.y * scale
  if (px < 60 || px > size.value.width - 60 || py < 60 || py > size.value.height - 60) view.focus(node, false, scale)
}

watch(() => size.value.width, (width, previous) => {
  if (!width || previous || cameraInitialized) return
  cameraInitialized = true
  resetView(false)
  if (props.request) focusNode(props.request)
}, { flush: 'post' })
watch(compact, () => {
  resetView(false)
  if (props.request) focusNode(props.request)
}, { flush: 'post' })
watch(() => props.nodes[0]?.id, (root, previousRoot) => {
  if (previousRoot) savedCameras.set(previousRoot, { ...camera.value })
  if (!root) return
  const previous = savedCameras.get(root)
  if (previous) view.move(previous, previous.scale)
  else resetView(false)
  if (props.request) focusNode(props.request)
}, { flush: 'post' })
watch(() => props.request, (request) => { if (request && size.value.width) focusNode(request) }, { flush: 'post' })
</script>

<template>
  <div ref="viewport" class="network-viewport" :class="{ dragging }" tabindex="0"
    aria-label="交互式知识图谱，方向键平移，加减键缩放"
    @pointerdown="gestures.start" @pointermove="gestures.move" @pointerup="gestures.end"
    @pointercancel="gestures.end" @lostpointercapture="gestures.end" @keydown="gestures.keyboard" @wheel.prevent="gestures.wheel">
    <div ref="world" class="network-world" :class="{ animated }" :style="{ transform }">
      <GraphEdges :edges="edges" :positions="positions" :labels="labels" :active-id="activeId" />
      <template v-for="node in nodes" :key="node.id">
        <GraphNode v-if="positions.has(node.id)" :node="node" :position="positions.get(node.id)!"
          :expanded="node.type === 'module' && expanded.has(node.module.id)" :active="node.id === activeId"
          :muted="Boolean(activeId && node.type !== 'root' && node.id !== activeId && !neighbours.has(node.id))"
          :recommendation="node.type === 'topic' ? recommendation?.(node.id) : undefined" :today="todayTopics?.has(node.id)"
          @activate="activate" @reveal="revealKeyboard" />
      </template>
    </div>
    <div class="network-overlay" data-graph-control><slot /></div>
    <div class="network-controls" aria-label="图谱工具栏" data-graph-control>
      <button class="icon-button" aria-label="缩小" title="缩小" @click="view.zoom(camera.scale / 1.2)"><Minus :size="17" /></button>
      <output aria-label="缩放比例">{{ zoomLabel }}</output>
      <button class="icon-button" aria-label="放大" title="放大" @click="view.zoom(camera.scale * 1.2)"><Plus :size="17" /></button>
      <i></i>
      <button class="icon-button" aria-label="重置视角" title="重置视角到中心和模块" @click="resetView()"><Focus :size="17" /></button>
      <button class="icon-button" aria-label="适应当前可见节点" title="适应当前可见节点" @click="view.fit(particles.values())"><Scan :size="17" /></button>
      <button class="icon-button" aria-label="重新布局" title="重新布局" @click="layout(true)"><RotateCcw :size="17" /></button>
      <i></i>
      <button class="icon-button" :aria-label="fullscreen ? '退出全屏' : '全屏模式'" :title="fullscreen ? '退出全屏' : '全屏模式'" @click="emit('fullscreen')">
        <Minimize v-if="fullscreen" :size="17" /><Maximize v-else :size="17" />
      </button>
    </div>
  </div>
</template>
