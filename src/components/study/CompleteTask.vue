<script setup lang="ts">
import { ref } from 'vue'
import { STATUS, type Status } from '../../types/knowledge'
import { TASK_FEEDBACK, type StudyTask } from '../../types/studyPlan'
import { useLearning } from '../../stores/learning'
import { useStudyPlan } from '../../stores/studyPlan'
import StudyDialog from './StudyDialog.vue'
import { RATING } from '../../types/planning'

const props = defineProps<{ task: StudyTask }>()
const emit = defineEmits<{ close: [] }>()
const store = useStudyPlan()
const learning = useLearning()
const actual = ref<number | ''>(props.task.actualMinutes ?? '')
const feedback = ref<StudyTask['feedback'] | ''>(props.task.feedback ?? '')
const mastery = ref<Status | ''>('')
const error = ref('')
const saving = ref(false)
const ratingByFeedback = { unclear: 'again', understood: 'hard', explain: 'good', apply: 'easy' } as const

async function submit() {
  saving.value = true
  error.value = ''
  try {
    const done = await store.patchTask(props.task.id, { status: 'completed',
      feedback: feedback.value || undefined, actualMinutes: actual.value === '' ? undefined : actual.value })
    if (!done) { error.value = store.error || '保存任务失败，请检查实际时长后重试。'; return }
    if (mastery.value && !await learning.update(props.task.topicId, { status: mastery.value })) {
      error.value = '任务已完成，知识掌握状态保存失败，可重试。'
      return
    }
    emit('close')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <StudyDialog title="完成学习任务" @close="emit('close')">
    <form class="study-form" @submit.prevent="submit">
      <strong class="study-fixed-topic">{{ learning.byId.get(task.topicId)?.title }}</strong>
      <label>学习反馈<select v-model="feedback" aria-label="学习反馈"><option value="">暂不填写</option>
        <option v-for="(_, id) in TASK_FEEDBACK" :key="id" :value="id">{{ RATING[ratingByFeedback[id]] }}</option>
      </select></label>
      <p v-if="task.type !== 'overview'" class="study-meta">反馈会计算下一次复习日期，后续可通过重新排期安排。</p>
      <label>实际时长（分钟）<input v-model.number="actual" type="number" min="0" max="1440"></label>
      <label>同时更新知识掌握状态<select v-model="mastery" aria-label="同时更新知识掌握状态">
        <option value="">保留当前掌握状态</option><option v-for="(label, id) in STATUS" :key="id" :value="id">{{ label }}</option>
      </select></label>
      <p v-if="error" class="study-error" role="alert">{{ error }}</p>
      <footer class="study-form-actions">
        <button type="button" class="study-button" @click="emit('close')">取消</button>
        <button class="primary-button" :disabled="saving || store.busy || !store.writable">{{ mastery ? '确认完成并更新掌握状态' : '确认完成' }}</button>
      </footer>
    </form>
  </StudyDialog>
</template>
