<script setup lang="ts">
import { computed } from 'vue'
import { ChevronDown, NotebookPen, SearchX } from 'lucide-vue-next'
import { modules } from '../data/modules'
import { useTopicFilters } from '../composables/useTopicFilters'
import { summarize, useLearning } from '../stores/learning'
import { DOMAIN, PRIORITY, STATUS, type Status } from '../types/knowledge'
import { TRACKS } from '../data/knowledge/registry'
import { mapsForTopic, MAP_ROUTES } from '../data/knowledge/mapDefinitions'
import { PLANNING_GOALS } from '../data/planningGoals'
import PageIntro from '../components/PageIntro.vue'
import ModuleIcon from '../components/ModuleIcon.vue'
import TopicFilters from '../components/TopicFilters.vue'

const emit = defineEmits<{ select: [id: string, section?: 'notes'] }>()
const store = useLearning()
const { query, moduleId, status, priority, domain, track, difficulty, goal, priorityOf, filtered, active, reset } = useTopicFilters()
const groups = computed(() => modules.flatMap(module => {
  const topics = filtered.value.filter(topic => topic.moduleId === module.id)
  return topics.length ? [{ module, topics }] : []
}))
const stats = computed(() => summarize(filtered.value))
async function update(id: string, event: Event) {
  const control = event.target as HTMLSelectElement
  if (!await store.update(id, { status: control.value as Status })) control.value = store.byId.get(id)?.status ?? 'todo'
}
</script>

<template>
  <PageIntro title="知识清单" description="全局搜索中文名称、英文名称或别名，按领域和方向筛选。" />
  <section class="panel list-panel">
    <TopicFilters v-model:query="query" v-model:module-id="moduleId" v-model:status="status" v-model:priority="priority" show-priority />
    <div class="topic-filters knowledge-filters">
      <label class="select-field"><select v-model="domain" aria-label="知识领域"><option value="">全部领域</option><option v-for="(name, key) in DOMAIN" :key="key" :value="key">{{ name }}</option></select><ChevronDown :size="14" /></label>
      <label class="select-field"><select v-model="track" aria-label="技术路线"><option value="">全部路线</option><option v-for="(name, key) in TRACKS" :key="key" :value="key">{{ name }}</option></select><ChevronDown :size="14" /></label>
      <label class="select-field"><select v-model="difficulty" aria-label="难度"><option value="">全部难度</option><option v-for="name in ['基础','中等','进阶']" :key="name">{{ name }}</option></select><ChevronDown :size="14" /></label>
      <label class="select-field"><select v-model="goal" aria-label="优先级参考目标"><option value="current">当前计划优先级</option><option value="general">通用优先级</option><option v-for="item in PLANNING_GOALS.filter(item => ['recruitment','java-job','ai-fullstack'].includes(item.id) || item.category==='客户端路线' || item.category==='Agent 路线')" :key="item.id" :value="item.id">{{ item.name }}</option></select><ChevronDown :size="14" /></label>
    </div>
    <div class="list-summary"><div><strong>{{ filtered.length }} 个知识点</strong><button v-if="active" class="text-button" @click="reset">清除筛选</button></div>
      <div class="list-completion"><span>{{ active ? '筛选结果完成率' : '总体完成率' }}</span><progress :value="stats.completion" max="100" aria-label="当前清单完成率"></progress><strong>{{ stats.completion }}%</strong></div>
    </div>
    <div v-if="!groups.length" class="inline-empty"><SearchX :size="28" /><h2>没有匹配的知识点</h2><button class="primary-button" @click="reset">清除筛选</button></div>
    <section v-for="group in groups" :key="group.module.id" class="list-group">
      <h2><ModuleIcon :module="group.module" />{{ group.module.title }}<small>{{ group.topics.length }} 项</small></h2>
      <template v-for="topic in group.topics" :key="topic.id">
      <div class="topic-row">
        <button class="topic-title-button" @click="emit('select', topic.id)">{{ topic.title }}</button>
        <span class="priority-badge" :title="PRIORITY[priorityOf(topic)]">{{ priorityOf(topic) }}</span>
        <span class="row-minutes">{{ topic.estimatedMinutes }} 分钟</span>
        <label class="select-field row-status"><select :value="topic.status" :aria-label="topic.title + '的学习状态'" :disabled="!store.ready || store.busy" @change="update(topic.id, $event)">
          <option v-for="(label, code) in STATUS" :key="code" :value="code">{{ label }}</option>
        </select><ChevronDown :size="13" /></label>
        <button class="icon-button row-note" :class="{ 'has-note': topic.notes }" :aria-label="topic.title + '的学习笔记'" :title="topic.notes ? '查看笔记' : '添加笔记'" @click="emit('select', topic.id, 'notes')"><NotebookPen :size="17" /></button>
      </div>
      <div v-if="active" class="knowledge-find-meta">
        <span>{{ topic.english }} · {{ topic.domains?.map(key => DOMAIN[key]).join('、') }}</span>
        <RouterLink v-for="map in mapsForTopic(topic.id)" :key="map.id" :to="{ name: MAP_ROUTES[map.id], query: { focus: topic.id } }">{{ map.rootLabel }}</RouterLink>
      </div>
      </template>
    </section>
  </section>
</template>
