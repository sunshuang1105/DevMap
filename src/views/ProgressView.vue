<script setup lang="ts">
import { computed } from 'vue'
import { CheckCircle2, Circle, Clock3, Lightbulb } from 'lucide-vue-next'
import { useLearning } from '../stores/learning'
import { STATUS } from '../types/knowledge'
import PageIntro from '../components/PageIntro.vue'
import StatGrid from '../components/StatGrid.vue'
import ModuleProgress from '../components/ModuleProgress.vue'
import StatusLabel from '../components/StatusLabel.vue'

const store = useLearning()
const stats = computed(() => [
  { label: '已掌握', value: store.stats.counts.mastered, icon: CheckCircle2, tone: 'green' },
  { label: '已理解', value: store.stats.counts.understood, icon: Lightbulb, tone: 'blue' },
  { label: '学习中', value: store.stats.counts.learning, icon: Clock3, tone: 'orange' },
  { label: '未开始', value: store.stats.counts.todo, icon: Circle, tone: 'neutral' },
])
</script>

<template>
  <PageIntro title="学习进度" description="查看整体完成率与各模块掌握情况。" />
  <StatGrid :items="stats" />
  <section class="panel progress-overall">
    <div class="panel-heading"><div><h2>总体完成率</h2><p>已理解与已掌握共 {{ store.stats.counts.understood + store.stats.counts.mastered }} 项，全部 {{ store.stats.total }} 项。</p></div><strong class="rate">{{ store.stats.completion }}%</strong></div>
    <div class="stacked-bar" aria-hidden="true">
      <span v-for="(_, code) in STATUS" :key="code" :data-status="code" :style="{ flexGrow: store.stats.counts[code] }"></span>
    </div>
    <div class="progress-legend"><span v-for="(_, code) in STATUS" :key="code"><StatusLabel :status="code" /><strong>{{ store.stats.counts[code] }}</strong></span></div>
  </section>
  <section class="panel">
    <div class="panel-heading"><div><h2>各模块掌握情况</h2><p>进度条表示已掌握比例，同时列出包含「已理解」的完成率。</p></div></div>
    <ModuleProgress breakdown />
  </section>
</template>
