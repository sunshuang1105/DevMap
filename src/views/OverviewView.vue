<script setup lang="ts">
import { computed } from 'vue'
import { BookOpen, CheckCircle2, Clock3, Layers3, Map } from 'lucide-vue-next'
import { summarize, useLearning } from '../stores/learning'
import { useStudyPlan } from '../stores/studyPlan'
import { knowledgeMaps, MAP_ROUTES } from '../data/knowledge/mapDefinitions'
import { DOMAIN } from '../types/knowledge'
import PageIntro from '../components/PageIntro.vue'
import StatGrid from '../components/StatGrid.vue'
import ModuleProgress from '../components/ModuleProgress.vue'
import StatusLabel from '../components/StatusLabel.vue'
const store = useLearning()
const study = useStudyPlan()
const emit = defineEmits<{ select: [id: string] }>()
const stats = computed(() => [
  { label: '知识模块', value: store.moduleStats.length, icon: Layers3 },
  { label: '全局唯一知识点', value: store.stats.total, icon: BookOpen, tone: 'blue' },
  { label: '已掌握', value: store.stats.counts.mastered, icon: CheckCircle2, tone: 'green' },
  { label: '学习中', value: store.stats.counts.learning, icon: Clock3, tone: 'orange' },
])
const mapStats = computed(() => Object.values(knowledgeMaps).map(map => ({
  map, stats: summarize(store.topics.filter(topic => map.topicIds.has(topic.id))),
})))
const domainStats = computed(() => Object.entries(DOMAIN).map(([key, name]) => {
  const topics = store.topics.filter(topic => topic.domains?.some(domain => domain === key))
  const ids = new Set(topics.map(topic => topic.id))
  const weak = study.reviews.filter(item => ids.has(item.topicId)).reduce((sum, item) =>
    sum + item.reviewHistory.filter(record => record.rating === 'again' || record.rating === 'hard').length, 0)
  return { key, name, total: topics.length, weak }
}))
const weakDomains = computed(() => domainStats.value.filter(item => item.weak).sort((a,b) => b.weak - a.weak).slice(0, 4))
const currentPlan = computed(() => study.selectedPlan)
const currentTasks = computed(() => study.tasks.filter(task => task.planId === currentPlan.value?.id))
</script>

<template>
  <PageIntro title="首页概览" description="查看五张知识地图、共享知识库与当前学习路线。">
    <RouterLink class="primary-button" :to="{ name: 'map' }"><Map :size="17" />打开前端地图</RouterLink>
  </PageIntro>
  <StatGrid :items="stats" />
  <section class="knowledge-overview-maps" aria-label="各地图掌握进度">
    <RouterLink v-for="{ map, stats: summary } in mapStats" :key="map.id" class="panel" :to="{ name: MAP_ROUTES[map.id] }">
      <h2>{{ map.title }}</h2><p>{{ summary.counts.mastered }} / {{ summary.total }} 已掌握 · {{ summary.mastery }}%</p>
      <progress :value="summary.mastery" max="100" :aria-label="map.title + '掌握率'"></progress>
    </RouterLink>
  </section>
  <div class="overview-grid">
    <section class="panel">
      <div class="panel-heading"><div><h2>模块学习进度</h2><p>已理解和已掌握的知识点计入完成率。</p></div><strong class="rate">{{ store.stats.completion }}%</strong></div>
      <progress class="overview-progress" :value="store.stats.completion" max="100" aria-label="整体学习完成率"></progress>
      <ModuleProgress />
    </section>
    <div class="panel-stack">
      <section class="panel">
        <div class="panel-heading"><div><h2>当前学习路线</h2><p v-if="currentPlan">{{ currentPlan.name }} · {{ currentTasks.filter(task => task.status === 'completed').length }} / {{ currentTasks.length }} 项任务已完成</p><p v-else>暂无学习计划。</p></div>
          <RouterLink class="study-button" :to="{ name: 'study-plan' }">学习计划</RouterLink></div>
      </section>
      <section class="panel"><div class="panel-heading"><div><h2>知识领域</h2><p>领域计数允许共享。地图掌握率按该地图唯一知识点计算。</p></div></div>
        <div class="study-chips"><span v-for="item in domainStats" :key="item.key">{{ item.name }} {{ item.total }}</span></div>
      </section>
      <section class="panel"><div class="panel-heading"><h2>薄弱领域</h2></div>
        <div v-if="weakDomains.length" class="study-chips"><span v-for="item in weakDomains" :key="item.key">{{ item.name }} · {{ item.weak }} 次困难反馈</span></div>
        <p v-else class="empty-copy">暂无困难或遗忘反馈。</p>
      </section>
      <section class="panel">
        <div class="panel-heading"><div><h2>当前建议</h2><p>优先推荐可直接学习的高优先级知识点。</p></div></div>
        <div v-if="store.suggested.length" class="quick-list">
          <button v-for="topic in store.suggested" :key="topic.id" @click="emit('select', topic.id)"><span>{{ topic.title }}</span><small>{{ topic.priority }} · {{ topic.estimatedMinutes }} 分钟</small></button>
        </div>
        <p v-else class="empty-copy">没有待推荐的知识点。</p>
      </section>
      <section class="panel">
        <div class="panel-heading"><div><h2>最近学习</h2></div></div>
        <div v-if="store.recent.length" class="quick-list">
          <button v-for="topic in store.recent" :key="topic.id" @click="emit('select', topic.id)"><span>{{ topic.title }}</span><StatusLabel :status="topic.status" /></button>
        </div>
        <p v-else class="empty-copy">更新学习状态或保存笔记后，最近学习的知识点会显示在这里。</p>
      </section>
    </div>
  </div>
</template>
