<script setup lang="ts">
import { computed } from 'vue'
import { modules } from '../../data/modules'
import { useLearning } from '../../stores/learning'
import { useStudyPlan } from '../../stores/studyPlan'
import { RATING } from '../../types/planning'
import type { StudyTask, StudyPlan } from '../../types/studyPlan'
const props = defineProps<{ plan: StudyPlan; tasks: StudyTask[] }>()
const emit = defineEmits<{ open: [id: string]; extra: [id: string] }>()
const learning = useLearning()
const store = useStudyPlan()
const scoped = computed(() => new Set([...props.plan.topicIds, ...props.tasks.map(task => task.topicId)]))
const finished = computed(() => props.tasks.filter(task => task.status === 'completed'))
const reviews = computed(() => props.tasks.filter(task => task.type === 'review'))
const timing = computed(() => finished.value.filter(task => task.actualMinutes !== undefined))
const estimatedFinish = computed(() => props.plan.planning
  ? props.tasks.filter(task => task.status !== 'skipped').map(task => task.date).sort().at(-1) : undefined)
const actual = computed(() => timing.value.reduce((sum, task) => sum + (task.actualMinutes ?? 0), 0))
const mastery = computed(() => modules.flatMap(module => {
  const topics = learning.topics.filter(topic => topic.moduleId === module.id && scoped.value.has(topic.id))
  return topics.length ? [{ name: module.title, total: topics.length, mastered: topics.filter(topic => topic.status === 'mastered').length }] : []
}))
const queue = computed(() => store.reviews.filter(item => scoped.value.has(item.topicId)).sort((a, b) => a.nextReviewAt.localeCompare(b.nextReviewAt)))
const weak = computed(() => queue.value.filter(item => item.lapses > 0 || item.reviewHistory.some(record => ['again', 'hard'].includes(record.rating))))
const date = (id: string) => store.tasks.filter(task => task.topicId === id && task.type === 'review' &&
  (task.status === 'pending' || task.status === 'inProgress')).map(task => task.date).sort()[0]
</script>

<template>
  <section class="panel planner-analytics" aria-labelledby="study-analysis-title">
    <div class="study-section-head"><div><h2 id="study-analysis-title">学习分析</h2><p>来自当前计划的任务、用时与复习反馈。</p></div></div>
    <dl class="planner-metrics">
      <div><dt>任务完成率</dt><dd>{{ tasks.length ? Math.round(100 * finished.length / tasks.length) + '%' : '暂无任务' }}</dd></div>
      <div><dt>实际学习时长</dt><dd>{{ timing.length ? actual + ' 分钟' : '暂无记录' }}</dd></div>
      <div><dt>复习任务完成</dt><dd>{{ reviews.length ? reviews.filter(task => task.status === 'completed').length + ' / ' + reviews.length : '暂无任务' }}</dd></div>
      <div><dt>预计完成（估算）</dt><dd>{{ estimatedFinish ?? '暂无估算' }}</dd></div>
    </dl>
    <div class="planner-analysis-grid">
      <div><h3>各模块掌握情况</h3><p v-if="!mastery.length" class="study-list-empty">暂无知识范围。</p>
        <ul v-else class="planner-order"><li v-for="item in mastery" :key="item.name"><span>{{ item.name }}</span><small>{{ item.mastered }} / {{ item.total }} 已掌握</small></li></ul>
      </div>
      <div><h3>困难知识点</h3><p v-if="!weak.length" class="study-list-empty">暂无困难反馈。</p>
        <ul v-else class="planner-order"><li v-for="item in weak" :key="item.topicId">
          <button class="text-button" @click="emit('open', item.topicId)">{{ learning.byId.get(item.topicId)?.title }}</button>
          <small>困难或遗忘 {{ item.reviewHistory.filter(row => ['again', 'hard'].includes(row.rating)).length }} 次</small>
          <button class="study-button" @click="emit('extra', item.topicId)">添加巩固任务</button>
        </li></ul>
      </div>
    </div>
    <details><summary>间隔复习队列（{{ queue.length }}）</summary>
      <p class="study-meta">基于学习反馈的启发式间隔。未安排的复习可在下次重排时纳入。</p>
      <p v-if="!queue.length" class="study-list-empty">有评价的学习任务完成后会出现下一次复习日期。</p>
      <ul v-else class="planner-order"><li v-for="item in queue" :key="item.topicId">
        <button class="text-button" @click="emit('open', item.topicId)">{{ learning.byId.get(item.topicId)?.title }}</button>
        <small>{{ RATING[item.lastRating] }} · {{ item.intervalDays }} 天</small>
        <span>到期 {{ item.nextReviewAt }} · {{ date(item.topicId) ? '已安排 ' + date(item.topicId) : '待安排' }}</span>
      </li></ul>
    </details>
  </section>
</template>
