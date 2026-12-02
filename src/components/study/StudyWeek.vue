<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-vue-next'
import { addDays, monday, shortDate } from '../../utils/studyDates'
import { TASK_STATUS, type StudyTask } from '../../types/studyPlan'
import { useLearning } from '../../stores/learning'

const props = defineProps<{ tasks: StudyTask[]; selectedDate: string; today: string; writable: boolean }>()
const emit = defineEmits<{ pick: [date: string]; openDay: [date: string]; add: [date: string] }>()
const learning = useLearning()
const start = computed(() => monday(props.selectedDate))
const days = computed(() => ['周一', '周二', '周三', '周四', '周五', '周六', '周日'].map((label, i) => {
  const date = addDays(start.value, i)
  return { label, date, tasks: props.tasks.filter(task => task.date === date) }
}))
</script>

<template>
  <section class="panel study-week" aria-labelledby="study-week-title">
    <div class="study-section-head"><div><h2 id="study-week-title">本周学习安排</h2><p>{{ start.slice(0, 4) }} 年 · {{ shortDate(start) }} — {{ shortDate(addDays(start, 6)) }}</p></div>
      <div class="study-week-nav">
        <button class="icon-button" aria-label="上一周" @click="emit('pick', addDays(selectedDate, -7))"><ChevronLeft :size="18" /></button>
        <button class="study-button" @click="emit('pick', today)">回到本周</button>
        <button class="icon-button" aria-label="下一周" @click="emit('pick', addDays(selectedDate, 7))"><ChevronRight :size="18" /></button>
      </div>
    </div>
    <div class="study-week-grid">
      <button v-for="day in days" :key="day.date" class="study-day" :data-date="day.date" :aria-pressed="day.date === selectedDate"
        :aria-label="day.date + '，' + day.tasks.length + ' 项任务'" @click="emit('openDay', day.date)">
        <span class="study-day-label">{{ day.label }}</span>
        <strong>{{ Number(day.date.slice(-2)) }}<small v-if="day.date === today">今天</small></strong>
        <span class="study-day-count">{{ day.tasks.length }} 项任务</span>
        <span v-for="task in day.tasks.slice(0, 2)" :key="task.id" class="study-day-preview" :data-tone="task.status">
          <b>{{ learning.byId.get(task.topicId)?.title }}</b><small>{{ task.estimatedMinutes }} 分 · {{ TASK_STATUS[task.status] }}</small>
        </span>
        <small v-if="day.tasks.length > 2">另有 {{ day.tasks.length - 2 }} 项</small>
      </button>
    </div>
    <div class="study-day-head"><div><h3>{{ shortDate(selectedDate) }}任务</h3><span class="study-meta">{{ tasks.filter(task => task.date === selectedDate).length }} 项</span></div>
      <button class="study-button" :disabled="!writable" @click="emit('add', selectedDate)"><Plus :size="16" />添加当日任务</button>
    </div>
    <slot />
  </section>
</template>
