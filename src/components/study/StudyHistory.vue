<script setup lang="ts">
import { computed } from 'vue'
import { History } from 'lucide-vue-next'
import { useLearning } from '../../stores/learning'
import { TASK_FEEDBACK, TASK_STATUS, TASK_TYPE, type StudyTask } from '../../types/studyPlan'
import { localDate, shortDate } from '../../utils/studyDates'
const props = defineProps<{ tasks: StudyTask[] }>()
const emit = defineEmits<{ open: [topicId: string] }>()
const learning = useLearning()
const records = computed(() => props.tasks.filter(task => task.status === 'completed' || task.status === 'skipped')
  .sort((a, b) => (b.completedAt ?? b.date).localeCompare(a.completedAt ?? a.date)))
</script>

<template>
  <section class="panel study-history" aria-labelledby="study-history-title">
    <div class="study-section-head"><div><h2 id="study-history-title"><History :size="18" />学习历史</h2><p>查看已完成或跳过的任务，以及学习反馈。</p></div></div>
    <p v-if="!records.length" class="study-list-empty">完成任务后，这里会显示本计划的学习记录。</p>
    <ul v-else class="study-history-list">
      <li v-for="task in records" :key="task.id">
        <span class="study-history-date">{{ shortDate(task.completedAt ? localDate(new Date(task.completedAt)) : task.date) }}</span>
        <button class="topic-title-button" @click="emit('open', task.topicId)">{{ learning.byId.get(task.topicId)?.title }}</button>
        <span class="study-meta">{{ TASK_TYPE[task.type] }}<template v-if="task.actualMinutes !== undefined"> · {{ task.actualMinutes }} 分钟</template></span>
        <span class="study-pill" :data-tone="task.status === 'completed' ? 'done' : 'skipped'">{{ TASK_STATUS[task.status] }}</span>
        <span v-if="task.feedback" class="study-meta">{{ TASK_FEEDBACK[task.feedback] }}</span>
      </li>
    </ul>
  </section>
</template>
