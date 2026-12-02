<script setup lang="ts">
import { computed } from 'vue'
import { Archive, CalendarDays, Clock3, Layers3, Pause, Pencil, Play, Trash2 } from 'lucide-vue-next'
import { modules } from '../../data/modules'
import { PLAN_GOAL, PLAN_STATUS, type StudyPlan, type StudyTask } from '../../types/studyPlan'
import { useStudyPlan } from '../../stores/studyPlan'
import { useLearning } from '../../stores/learning'

const props = defineProps<{ plan: StudyPlan; tasks: StudyTask[] }>()
const emit = defineEmits<{ edit: []; status: [status: StudyPlan['status']]; remove: [] }>()
const store = useStudyPlan()
const learning = useLearning()
const active = computed(() => store.plans.filter(plan => plan.status === 'active'))
const history = computed(() => store.plans.filter(plan => plan.status !== 'active'))
const completed = computed(() => props.tasks.filter(task => task.status === 'completed').length)
const percent = computed(() => props.tasks.length ? Math.round(completed.value * 100 / props.tasks.length) : 0)
const includedModules = computed(() => modules.filter(module => props.plan.moduleIds.includes(module.id)))
async function select(event: Event) {
  const input = event.target as HTMLSelectElement
  if (!await store.selectPlan(input.value)) input.value = props.plan.id
}
</script>

<template>
  <section class="panel study-summary" aria-label="学习目标与计划概览">
    <div class="study-plan-selector">
      <label>学习计划<select aria-label="学习计划" :value="plan.id" :disabled="store.busy || !store.writable" @change="select">
        <optgroup v-if="active.length" label="当前计划">
          <option v-for="item in active" :key="item.id" :value="item.id">{{ item.name }}</option>
        </optgroup>
        <optgroup v-if="history.length" label="历史计划（暂停或归档）">
          <option v-for="item in history" :key="item.id" :value="item.id">{{ item.name }} · {{ PLAN_STATUS[item.status] }}</option>
        </optgroup>
      </select></label>
      <span class="study-meta">当前 {{ active.length }} · 历史 {{ history.length }}</span>
    </div>
    <div class="study-summary-grid">
      <div>
        <div class="study-plan-heading"><h2>{{ plan.name }}</h2><span class="study-pill" :data-tone="plan.status">{{ PLAN_STATUS[plan.status] }}</span></div>
        <p class="study-summary-goal">{{ PLAN_GOAL[plan.goal] }}</p>
        <p v-if="plan.description" class="study-meta">{{ plan.description }}</p>
        <div class="study-facts">
          <span><CalendarDays :size="16" />{{ plan.startDate }} 至 {{ plan.targetDate }}</span>
          <span><Clock3 :size="16" />每天 {{ plan.dailyMinutes }} 分钟 · 每周 {{ plan.daysPerWeek }} 天</span>
          <span><Layers3 :size="16" />{{ includedModules.length }} 个模块 · {{ plan.topicIds.length }} 个知识点</span>
        </div>
        <div v-if="includedModules.length || plan.topicIds.length" class="study-chips">
          <span v-for="module in includedModules" :key="module.id">{{ module.title }}</span>
          <span v-for="id in plan.topicIds" :key="id">{{ learning.byId.get(id)?.title }}</span>
        </div>
      </div>
      <div class="study-progress-box">
        <span class="study-meta">任务完成进度</span><strong>{{ percent }}%</strong>
        <progress :value="percent" max="100" aria-label="计划任务完成进度"></progress>
        <span class="study-meta">已完成 {{ completed }} / {{ tasks.length }} 项任务</span>
      </div>
    </div>
    <div class="study-plan-actions">
      <button class="study-button" :disabled="!store.writable" @click="emit('edit')"><Pencil :size="15" />编辑计划</button>
      <button v-if="plan.status === 'active'" class="study-button" :disabled="store.busy || !store.writable" @click="emit('status', 'paused')"><Pause :size="15" />暂停计划</button>
      <button v-else class="study-button" :disabled="store.busy || !store.writable" @click="emit('status', 'active')"><Play :size="15" />恢复计划</button>
      <button v-if="plan.status !== 'completed'" class="study-button" :disabled="store.busy || !store.writable" @click="emit('status', 'completed')"><Archive :size="15" />归档</button>
      <button class="study-button study-danger" :disabled="!store.writable" @click="emit('remove')"><Trash2 :size="15" />删除计划</button>
      <slot />
    </div>
  </section>
</template>
