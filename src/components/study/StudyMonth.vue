<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import type { StudyTask } from '../../types/studyPlan'
import { addDays, dateValue, localDate, monday } from '../../utils/studyDates'
const props = defineProps<{ tasks: StudyTask[]; selectedDate: string }>()
const emit = defineEmits<{ pick: [day: string] }>()
const first = computed(() => props.selectedDate.slice(0, 7) + '-01')
const gridStart = computed(() => monday(first.value))
const days = computed(() => Array.from({ length: 42 }, (_, index) => {
  const date = addDays(gridStart.value, index)
  const tasks = props.tasks.filter(task => task.date === date)
  return { date, count: tasks.length, done: tasks.filter(task => task.status === 'completed').length,
    current: date.slice(0, 7) === first.value.slice(0, 7) }
}))
function move(delta: number) {
  const date = dateValue(first.value)
  date.setMonth(date.getMonth() + delta)
  emit('pick', localDate(date))
}
</script>

<template>
  <section class="panel" aria-labelledby="study-month-title">
    <div class="study-section-head"><div><h2 id="study-month-title">月度概览</h2><p>{{ first.slice(0, 4) }} 年 {{ Number(first.slice(5, 7)) }} 月</p></div>
      <div class="study-week-nav"><button class="icon-button" aria-label="上个月" @click="move(-1)"><ChevronLeft :size="18" /></button>
      <button class="icon-button" aria-label="下个月" @click="move(1)"><ChevronRight :size="18" /></button></div>
    </div>
    <div class="planner-month">
      <span v-for="weekday in ['一', '二', '三', '四', '五', '六', '日']" :key="weekday" class="study-meta">{{ weekday }}</span>
      <button v-for="day in days" :key="day.date" :class="{ 'outside-month': !day.current }" :aria-pressed="day.date === selectedDate"
        :aria-label="day.date + '，' + day.count + ' 项任务'" @click="emit('pick', day.date)">
        <strong>{{ Number(day.date.slice(-2)) }}</strong><span v-if="day.count">{{ day.done }}/{{ day.count }}</span>
      </button>
    </div>
  </section>
</template>
