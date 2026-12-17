<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BookOpen, ChevronDown, GitFork, Layers3, Network, X } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { graphRelations } from '../data/graphRelations'
import { knowledgeMaps, mapsForTopic, MAP_GOALS, MAP_ROUTES, type MapId } from '../data/knowledge/mapDefinitions'
import { knowledgeById, topicTracks, TRACKS } from '../data/knowledge/registry'
import { useStudyPlan } from '../stores/studyPlan'
import { useTheme } from '../stores/theme'
import ThemeToggle from '../components/ThemeToggle.vue'
import { useLearningNavigation, type GraphMode } from '../stores/learningNavigation'
import { STAGES } from '../types/planning'
import { dependencyOrder } from '../engines/dependencyEngine'
import { useLearning } from '../stores/learning'
import { useGraphExplorer } from '../composables/useGraphExplorer'
import { useGraphFullscreen } from '../composables/useGraphFullscreen'
import { RELATION } from '../types/graph'
import { STATUS, PRIORITY } from '../types/knowledge'
import KnowledgeGraph from '../components/KnowledgeGraph.vue'
import GraphSearch from '../components/GraphSearch.vue'
import LearningNavigationBar from '../components/knowledge/LearningNavigationBar.vue'
import LearningRouteView from '../components/knowledge/LearningRouteView.vue'
import LearningFocusView from '../components/knowledge/LearningFocusView.vue'
import '../assets/graph.css'
import '../assets/learningNavigation.css'

const emit = defineEmits<{ select: [id?: string] }>()
const route = useRoute()
const router = useRouter()
const store = useLearning()
const study = useStudyPlan()
const nav = useLearningNavigation()
const navigationPriority = { P0:'目标核心', P1:'重要知识', P2:'进阶知识', P3:'拓展知识' }
const map = computed(() => knowledgeMaps[(route.meta.mapId as MapId | undefined) ?? 'frontend'])
const availableTracks = computed(() => {
  const keys = new Set([...map.value.topicIds].flatMap(id => topicTracks(knowledgeById.get(id)!)))
  return Object.entries(TRACKS).filter(([key]) => keys.has(key as keyof typeof TRACKS))
})
const selectedId = computed(() => typeof route.query.topic === 'string' ? route.query.topic : undefined)
const plan = computed(() => study.plans.find(item => item.id === route.query.plan))
const planTasks = computed(() => study.tasks.filter(task => task.planId === plan.value?.id))
const stage = computed(() => typeof route.query.stage === 'string' ? route.query.stage : '')
const graphFocus = computed(() => selectedId.value ?? (typeof route.query.focus === 'string' ? route.query.focus : undefined))
const scope = computed(() => {
  if (!plan.value) return
  const ordered = [...new Set([...(plan.value.planning?.orderedIds ?? plan.value.topicIds), ...planTasks.value.map(task => task.topicId)])]
  const ids = stage.value ? new Set(planTasks.value.filter(task => task.stage === stage.value).map(task => task.topicId)) : new Set(ordered)
  // Include the focused topic's prerequisites even when the stage filter hides other tasks.
  if (graphFocus.value && ids.has(graphFocus.value)) {
    try {
      for (const id of dependencyOrder([graphFocus.value], store.byId, graphRelations, (a, b) => a.localeCompare(b)).orderedIds) ids.add(id)
    } catch { /* Planning previews report invalid prerequisite data. */ }
  }
  return new Map([...ids].map(id => [id, ordered.indexOf(id) + 1]))
})
const scopeModules = computed(() => scope.value
  ? new Set([...scope.value.keys()].map(id => store.byId.get(id)?.moduleId).filter(Boolean)).size : map.value.groups.length)
function changeStage(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  void router.replace({ query: { ...route.query, stage: value || undefined } })
}
const { query, moduleId, status, priority, relation, track, expanded, overview, focus, activeId, searchResults,
  matching, nodes, visibleEdges, edges, toggleModule, chooseResult, availableGroups } = useGraphExplorer(graphFocus, map, scope,
  topic => plan.value ? plan.value.planning?.request.priorities[topic.id] ?? topic.priority : nav.prepared.priority(topic.id))
function pickSearch(id: string) {
  if (map.value.topicIds.has(id) && (!scope.value || scope.value.has(id))) chooseResult(id)
  else {
    const maps = mapsForTopic(id)
    const target = maps.find(item => item.id === map.value.id) ?? maps[0]
    if (target) void router.push({ name: MAP_ROUTES[target.id], query: { focus: id } })
  }
}
watch(() => map.value.id, id => {
  nav.fallbackGoal = MAP_GOALS[id]
}, { immediate:true })
watch(() => route.query.view, value => {
  if (value === 'focus' || value === 'route' || value === 'explore') nav.mode = value
}, { immediate:true })
watch([selectedId, () => route.query.focus], ([selected, focusId], previous) => {
  const id = selected ?? (typeof focusId === 'string' && focusId !== previous?.[1] ? focusId : undefined)
  if (id && store.byId.has(id)) nav.focusId = id
}, { immediate:true })
watch(() => [map.value.id, ...nav.result.openToday], () => {
  if (plan.value || map.value.id === 'client' || map.value.id === 'agent') return
  for (const id of nav.result.openToday) map.value.paths.get(id)?.[0].forEach(key=>expanded.value.add(key))
}, { immediate:true })
function changeMode(value: GraphMode) {
  if (value !== 'explore' && !nav.goal) nav.goal = nav.goalId
  if (value !== 'explore' && fullscreen.value) void toggleFullscreen()
  nav.mode = value
  if (value === 'focus') nav.focusId = selectedId.value || nav.focusId || activeId.value || nav.primary?.id || ''
  if (route.query.view) void router.replace({query:{...route.query,view:undefined}})
}
function selectTopic(id: string) {
  nav.focusId = id
  emit('select',id)
}
function goToTopic(id: string, open: boolean) {
  if (!nav.goal) nav.goal = nav.goalId
  nav.focusId = id
  if (nav.mode === 'focus' && open) { selectTopic(id); return }
  nav.mode = 'explore'
  const target = map.value.topicIds.has(id) && (!scope.value || scope.value.has(id)) ? map.value : mapsForTopic(id).find(item=>item.id !== 'fullstack') ?? mapsForTopic(id)[0]
  if (!target) return
  if (target.id === map.value.id && (!scope.value || scope.value.has(id))) {
    chooseResult(id)
    if (open) selectTopic(id)
  } else void router.push({name:MAP_ROUTES[target.id],query:open ? {topic:id} : {focus:id}})
}
function searchInLearningView(id: string) {
  if (nav.mode === 'route') nav.mode = 'focus'
  selectTopic(id)
}
const workspace = ref<HTMLElement>()
const { graphFullscreenTarget, toggleFullscreen } = useGraphFullscreen(workspace)
const fullscreen = computed(() => Boolean(workspace.value && graphFullscreenTarget.value === workspace.value))
const theme = useTheme()
const openedModule = ref<string>()
const moduleOverview = computed(() => nodes.value.find(node => node.type === 'module' &&
  node.id === openedModule.value && expanded.value.has(node.module.id)))
const moduleTopicCount = computed(() => {
  const node = moduleOverview.value
  if (node?.type !== 'module') return 0
  return [...map.value.paths.values()].filter(paths => paths.some(path => path.includes(node.module.id))).length
})
watch(() => map.value.id, () => { openedModule.value = undefined })

function activate(id: string) {
  if (id === map.value.rootId) {
    openedModule.value = undefined
    overview.value = !overview.value
    return
  }
  const node = nodes.value.find(item => item.id === id)
  if (node?.type === 'module') {
    toggleModule(node.module.id)
    openedModule.value = expanded.value.has(node.module.id) ? node.id : undefined
  }
  if (node?.type === 'topic') {
    openedModule.value = undefined
    selectTopic(id)
  }
}

const filtersActive = computed(() => Boolean(moduleId.value || status.value || priority.value || relation.value || track.value))
const topicFiltersActive = computed(() => Boolean(moduleId.value || status.value || priority.value || track.value))
function clearFilters() {
  moduleId.value = status.value = priority.value = relation.value = track.value = ''
}
</script>

<template>
  <div ref="workspace" class="graph-workspace" :class="{ 'graph-dark': theme.theme === 'dark', 'graph-fullscreen': fullscreen }"
    @keydown.esc="fullscreen && toggleFullscreen()">
    <header class="network-heading">
      <div>
        <h1>{{ plan ? '计划知识图谱' : map.title }}</h1>
        <p>{{ plan ? plan.name + ' · 节点编号表示推荐学习顺序' : map.description }}</p>
      </div>
      <div class="network-total">
        <RouterLink v-if="plan" class="study-button" :to="{ name: MAP_ROUTES[map.id] }">切换完整图谱</RouterLink>
        <RouterLink v-if="plan" class="study-button" :to="{ name: 'study-plan' }">返回学习计划</RouterLink>
        <span><Layers3 :size="17" /><strong>{{ scopeModules }}</strong> 个模块</span>
        <span><BookOpen :size="17" /><strong>{{ scope?.size ?? map.topicIds.size }}</strong> 个知识点</span>
      </div>
    </header>

    <LearningNavigationBar @mode="changeMode" @start="goToTopic($event,true)" @locate="goToTopic($event,false)" />
    <div v-if="nav.mode!=='explore'" class="learning-search">
      <GraphSearch v-model="query" :results="searchResults" @choose="searchInLearningView" />
    </div>
    <LearningRouteView v-if="nav.mode==='route'" @select="selectTopic" />
    <LearningFocusView v-if="nav.mode==='focus'" @select="selectTopic" @explore="changeMode('explore')" />
    <section v-show="nav.mode==='explore'" class="network-shell" :aria-label="map.title + '关系网络'">
      <div class="network-toolbar">
        <div class="network-toolbar-filters">
          <GraphSearch v-model="query" :results="searchResults" @choose="pickSearch" />
          <label v-if="map.id !== 'frontend'" class="select-field"><select v-model="track" aria-label="技术路线">
            <option value="">全部路线</option><option v-for="[code,label] in availableTracks" :key="code" :value="code">{{ label }}</option>
          </select><ChevronDown :size="14" /></label>
          <label v-if="plan" class="select-field"><select :value="stage" aria-label="计划学习阶段" @change="changeStage">
            <option value="">全部阶段</option><option v-for="(label, code) in STAGES" :key="code" :value="code">{{ label }}</option>
          </select><ChevronDown :size="14" /></label>
          <label class="select-field"><select v-model="moduleId" aria-label="知识模块">
            <option value="">全部模块</option><option v-for="module in availableGroups" :key="module.id" :value="module.id">{{ module.title }}</option>
          </select><ChevronDown :size="14" /></label>
          <label class="select-field"><select v-model="status" aria-label="学习状态">
            <option value="">全部状态</option><option v-for="(label, code) in STATUS" :key="code" :value="code">{{ label }}</option>
          </select><ChevronDown :size="14" /></label>
          <label class="select-field"><select v-model="priority" aria-label="优先级">
            <option value="">全部优先级</option><option v-for="(_, code) in PRIORITY" :key="code" :value="code">{{ code }} · {{ navigationPriority[code] }}</option>
          </select><ChevronDown :size="14" /></label>
          <label class="select-field"><select v-model="relation" aria-label="关系类型">
            <option value="">全部关系</option><option v-for="(label, code) in RELATION" :key="code" :value="code">{{ label }}</option>
          </select><ChevronDown :size="14" /></label>
          <button v-if="filtersActive" class="text-button network-clear" @click="clearFilters">清除筛选</button>
        </div>
        <div class="network-toolbar-actions">
          <button class="icon-button" :class="{ toggled: store.showCrossModuleEdges }" :aria-pressed="store.showCrossModuleEdges"
            :disabled="!store.ready || store.busy || Boolean(relation)" aria-label="跨模块连线" title="显示全部跨模块连线"
            @click="store.setShowCrossModuleEdges(!store.showCrossModuleEdges)"><GitFork :size="17" /></button>
          <ThemeToggle v-if="fullscreen" />
        </div>
      </div>
      <KnowledgeGraph :nodes="nodes" :edges="visibleEdges" :layout-edges="edges" :expanded="expanded"
        :active-id="activeId" :drawer-open="Boolean(selectedId)" :request="focus" :fullscreen="fullscreen"
        :recommendation="nav.recommendation" :today-topics="nav.result.markedToday"
        @activate="activate" @fullscreen="toggleFullscreen">
        <div class="network-readout"><Network :size="15" /><strong>图谱视图</strong><span>{{ nodes.length }} 个可见节点</span></div>
        <p v-if="(topicFiltersActive || plan) && !matching.length" class="graph-filter-empty" role="status">没有符合条件的知识点。</p>
        <p v-else-if="relation && !visibleEdges.length" class="graph-filter-empty" role="status">当前可见节点之间没有此类关系。</p>
        <aside v-if="overview" class="network-overview" aria-label="图谱概览">
          <div><strong>图谱概览</strong><button class="bare-icon" aria-label="关闭图谱概览" @click="overview = false"><X :size="16" /></button></div>
          <p>{{ map.rootLabel }}连接 {{ map.groups.length }} 个顶层分组。选择分组逐层展开，点击知识点查看详情。</p>
          <dl>
            <div><dt>地图知识点</dt><dd>{{ map.topicIds.size }}</dd></div>
            <div><dt>已掌握</dt><dd>{{ store.topics.filter(topic => map.topicIds.has(topic.id) && topic.status === 'mastered').length }}</dd></div>
          </dl>
        </aside>
        <aside v-else-if="moduleOverview?.type==='module'" class="network-overview network-module-overview" aria-label="模块概览">
          <div><strong>{{moduleOverview.label}}</strong><button class="bare-icon" aria-label="关闭模块概览" @click="openedModule=undefined"><X :size="16" /></button></div>
          <p>{{moduleOverview.module.description}}</p>
          <dl><div><dt>知识点</dt><dd>{{moduleTopicCount}}</dd></div></dl>
        </aside>
      </KnowledgeGraph>
      <footer class="network-footer">
        <div class="network-node-legend" aria-label="节点层级">
          <span><i></i>中心</span><span><i></i>模块</span><span><i></i>知识点</span>
        </div>
        <div class="network-relation-legend" aria-label="关系类型图例">
          <span v-for="(label, type) in RELATION" :key="type"><i :data-relation="type"></i>{{ label }}</span>
        </div>
        <details class="learn-legend"><summary>学习推荐图例</summary>
          <p>实线圈与箭头表示推荐现在学习，虚线圈表示需要巩固，日历标记今日任务。普通节点表示后续知识，弱化节点表示目标拓展。</p>
        </details>
        <span class="network-hint">拖动画布平移 · 滚轮缩放</span>
      </footer>
    </section>
  </div>
</template>
