<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useStudyPlan } from '../../stores/studyPlan'
import { useLearning } from '../../stores/learning'
import { TASK_FEEDBACK, TASK_STATUS, TASK_TYPE, type StudyTask, type StudyTaskDraft } from '../../types/studyPlan'
import { addDays, localDate } from '../../utils/studyDates'
import { FORM, type LearningStage } from '../../types/planning'
import { taskRound } from '../../engines/navigationEngine'
import StudyDialog from './StudyDialog.vue'
import StudyTopicPicker from './StudyTopicPicker.vue'

const props = defineProps<{ planId?: string; date?: string; topicId?: string; task?: StudyTask; postpone?: boolean;
  stage?: LearningStage; minutes?: number; suggestedType?: StudyTaskDraft['type']; deduplicate?: boolean }>()
const emit = defineEmits<{ close: []; saved: [date: string, planId: string] }>()
const store = useStudyPlan()
const learning = useLearning()
const today = localDate()
const draft = reactive<StudyTaskDraft>(props.task
  ? { ...props.task, date: props.postpone ? addDays(props.task.date > today ? props.task.date : today, 1) : props.task.date }
  : { planId: props.planId ?? store.selectedPlan?.id ?? '', topicId: props.topicId ?? '', date: props.date ?? today,
      estimatedMinutes: props.minutes ?? learning.byId.get(props.topicId ?? '')?.estimatedMinutes ?? 30,
      type: props.suggestedType ?? 'learn', stage: props.stage, status: 'pending' })
const actual = ref<number | ''>(props.task?.actualMinutes ?? '')
const feedback = ref<StudyTaskDraft['feedback'] | ''>(props.task?.feedback ?? '')
const form = ref<StudyTaskDraft['form'] | ''>(props.task?.form ?? '')
const error = ref('')
const plan = computed(() => store.plans.find(item => item.id === draft.planId))
const topic = computed(() => learning.byId.get(draft.topicId))
const title = computed(() => props.postpone ? '延期任务' : props.task ? '编辑任务' : props.topicId ? '加入学习计划' : '添加学习任务')
watch(() => store.selectedPlan?.id, id => { if (!draft.planId && id) draft.planId = id })
watch(() => draft.topicId, id => { draft.estimatedMinutes = learning.byId.get(id)?.estimatedMinutes ?? 30 })
watch(() => draft.type, type => {
  if (props.stage) draft.stage = type === props.suggestedType ? props.stage : taskRound({ ...draft, stage:undefined, id:'' })
})

async function submit() {
  error.value = ''
  if (props.deduplicate && store.tasks.some(task => {
    if (task.topicId !== draft.topicId || task.type !== draft.type) return false
    const pending = task.status === 'pending' || task.status === 'inProgress'
    if (task.type === 'review' && pending) return true
    return task.planId === draft.planId && taskRound(task) === taskRound({ ...draft, id: '' }) &&
      (pending || task.date === draft.date && task.status !== 'skipped')
  })) {
    error.value = '已有同轮次任务，可在学习计划中继续或改期。'
    return
  }
  const success = props.postpone && props.task
    ? await store.patchTask(props.task.id, { date: draft.date })
    : await store.saveTask({ ...draft, actualMinutes: actual.value === '' ? undefined : actual.value,
        feedback: feedback.value || undefined, form: form.value || undefined }, props.task?.id)
  if (success) { emit('saved', draft.date, draft.planId); emit('close') }
  else error.value = store.error || '请确认计划、知识点、日期和时长。'
}
</script>

<template>
  <StudyDialog :title="title" @close="emit('close')">
    <p v-if="!store.ready">正在读取学习计划…</p>
    <div v-else-if="!store.plans.length" class="study-dialog-empty">
      <p v-if="store.error" class="study-error" role="alert">{{ store.error }}</p>
      <template v-else><p>先创建一个学习计划，再为知识点安排日期。</p><RouterLink class="primary-button" :to="{ name: 'study-plan' }" @click="emit('close')">前往学习计划</RouterLink></template>
      <button v-if="store.error" class="study-button" :disabled="store.busy" @click="store.refresh">重新读取</button>
    </div>
    <form v-else class="study-form" @submit.prevent="submit">
      <strong v-if="(topicId || postpone) && topic" class="study-fixed-topic">{{ topic.title }}</strong>
      <template v-if="!postpone">
        <label>所属计划<select v-model="draft.planId" aria-label="所属计划" required><option value="">请选择计划</option>
          <option v-for="item in store.plans" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select></label>
        <StudyTopicPicker v-if="!topicId" v-model="draft.topicId" :scope="plan" required />
      </template>
      <label>{{ postpone ? '延期至' : '任务日期' }}<input v-model="draft.date" type="date" required></label>
      <template v-if="!postpone">
        <div class="study-form-grid">
          <label>任务类型<select v-model="draft.type" aria-label="任务类型"><option v-for="(label, id) in TASK_TYPE" :key="id" :value="id">{{ label }}</option></select></label>
          <label>预计时长（分钟）<input v-model.number="draft.estimatedMinutes" type="number" min="1" max="1440" required></label>
          <label>任务状态<select v-model="draft.status" aria-label="任务状态"><option v-for="(label, id) in TASK_STATUS" :key="id" :value="id">{{ label }}</option></select></label>
          <label>实际时长（分钟）<input v-model.number="actual" type="number" min="0" max="1440"></label>
        </div>
        <label v-if="['review','practice','interview'].includes(draft.type)">练习形式<select v-model="form" aria-label="练习形式"><option value="">使用默认形式</option>
          <option v-for="(label, id) in FORM" :key="id" :value="id">{{ label }}</option>
        </select></label>
        <label v-if="draft.status === 'completed'">学习反馈<select v-model="feedback" aria-label="学习反馈"><option value="">暂不填写</option>
          <option v-for="(label, id) in TASK_FEEDBACK" :key="id" :value="id">{{ label }}</option>
        </select></label>
      </template>
      <p v-if="error || store.error" class="study-error" role="alert">{{ error || store.error }}</p>
      <button v-if="!store.writable && store.error" type="button" class="study-button" :disabled="store.busy" @click="store.refresh">重新读取</button>
      <footer class="study-form-actions"><button type="button" class="study-button" @click="emit('close')">取消</button>
        <button class="primary-button" :disabled="store.busy || !store.writable">{{ postpone ? '确认延期' : '保存任务' }}</button></footer>
    </form>
  </StudyDialog>
</template>
