<script setup lang="ts">
import { computed, ref } from 'vue'
import { CalendarClock, Check, Copy, Lock, LockOpen, Pencil, Play, Trash2 } from 'lucide-vue-next'
import { useLearning } from '../../stores/learning'
import { TASK_FEEDBACK, TASK_STATUS, TASK_TYPE, type StudyTask } from '../../types/studyPlan'
import { topicLearningContext } from '../../utils/topicLearning'
import { copyPrompt } from '../../utils/copyPrompt'
import { FORM, STAGES } from '../../types/planning'
import { taskPracticeTemplate } from '../../data/aiPromptTemplates'

const props = defineProps<{ tasks: StudyTask[]; editable: boolean; empty: string }>()
const emit = defineEmits<{
  open: [topicId: string]; start: [task: StudyTask]; complete: [task: StudyTask]; postpone: [task: StudyTask]
  edit: [task: StudyTask]; remove: [task: StudyTask]; prompt: [text: string]; lock: [task: StudyTask]
}>()
const learning = useLearning()
const groups = computed(() => Object.entries(TASK_TYPE).flatMap(([type, title]) => {
  const items = props.tasks.filter(task => task.type === type).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  return items.length ? [{ type, title, items }] : []
}).sort((a, b) => (a.items[0].order ?? 0) - (b.items[0].order ?? 0)))
const copied = ref('')
const copying = ref(false)

async function copy(task: StudyTask) {
  const topic = learning.byId.get(task.topicId)
  if (!topic || copying.value) return
  copying.value = true
  copied.value = ''
  try {
    const prompt = topicLearningContext(topic, learning.topics, learning.byId).prompt(taskPracticeTemplate(task.type, task.form))
    if (await copyPrompt(prompt)) copied.value = task.id
    else emit('prompt', prompt)
  } finally {
    copying.value = false
  }
}
</script>

<template>
  <p v-if="!groups.length" class="study-list-empty">{{ empty }}</p>
  <div v-else class="study-task-groups">
    <section v-for="group in groups" :key="group.type" class="study-task-group" :aria-label="group.title + '任务'">
      <h3><span class="study-type-icon" :data-type="group.type"></span>{{ group.title }}任务 <small>{{ group.items.length }}</small></h3>
      <article v-for="task in group.items" :key="task.id" class="study-task" :data-task-id="task.id">
        <div class="study-task-head">
          <button class="topic-title-button" title="查看知识点" @click="emit('open', task.topicId)">{{ learning.byId.get(task.topicId)?.title }}</button>
          <span class="study-pill" :data-tone="task.status === 'completed' ? 'done' : task.status">{{ TASK_STATUS[task.status] }}</span>
        </div>
        <p class="study-meta"><span v-if="task.order">当日第 {{ task.order }} 项 · </span>预计 {{ task.estimatedMinutes }} 分钟<span v-if="task.actualMinutes !== undefined"> · 实际 {{ task.actualMinutes }} 分钟</span><span v-if="task.feedback"> · {{ TASK_FEEDBACK[task.feedback] }}</span><span v-if="task.stage"> · {{ STAGES[task.stage] }}</span><span v-if="task.form"> · {{ FORM[task.form] }}</span><span v-if="task.locked"> · 已锁定</span></p>
        <div class="study-task-actions">
          <button v-if="task.status === 'pending'" class="study-button study-accent" :disabled="!editable" @click="emit('start', task)"><Play :size="14" />开始学习</button>
          <button v-else-if="task.status === 'inProgress'" class="study-button study-accent" @click="emit('open', task.topicId)"><Play :size="14" />继续学习</button>
          <button class="study-button" :aria-busy="copying" @click="copy(task)"><Copy :size="14" />复制 AI 提示词</button>
          <button v-if="task.status === 'pending' || task.status === 'inProgress'" class="study-button" :disabled="!editable" @click="emit('complete', task)"><Check :size="14" />标记完成</button>
          <button v-if="task.status !== 'completed'" class="study-button" :disabled="!editable" @click="emit('postpone', task)"><CalendarClock :size="14" />延期</button>
          <button class="icon-button" aria-label="编辑任务" title="编辑任务" :disabled="!editable" @click="emit('edit', task)"><Pencil :size="15" /></button>
          <button v-if="task.status === 'pending'" class="icon-button" :aria-label="task.locked ? '解锁任务' : '锁定任务'"
            :title="task.locked ? '解锁任务' : '锁定任务'" :aria-pressed="Boolean(task.locked)" :disabled="!editable" @click="emit('lock', task)">
            <Lock v-if="task.locked" :size="15" /><LockOpen v-else :size="15" />
          </button>
          <button class="icon-button study-danger" aria-label="删除任务" title="删除任务" :disabled="!editable" @click="emit('remove', task)"><Trash2 :size="15" /></button>
        </div>
        <p v-if="copied === task.id" class="study-copy-success" role="status">提示词已复制</p>
      </article>
    </section>
  </div>
</template>
