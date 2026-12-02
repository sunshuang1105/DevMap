<script setup lang="ts">
import { reactive, ref } from 'vue'
import { Plus, X } from 'lucide-vue-next'
import { PLAN_GOAL, type StudyPlan, type StudyPlanDraft } from '../../types/studyPlan'
import { useStudyPlan } from '../../stores/studyPlan'
import { useLearning } from '../../stores/learning'
import { modules } from '../../data/modules'
import { addDays, localDate } from '../../utils/studyDates'
import StudyDialog from './StudyDialog.vue'
import StudyTopicPicker from './StudyTopicPicker.vue'

const props = defineProps<{ plan?: StudyPlan }>()
const emit = defineEmits<{ close: [] }>()
const store = useStudyPlan()
const learning = useLearning()
const today = localDate()
const draft = reactive<StudyPlanDraft>(props.plan
  ? { ...props.plan, moduleIds: [...props.plan.moduleIds], topicIds: [...props.plan.topicIds] }
  : { name: '', description: '', goal: 'fundamentals', startDate: today, targetDate: addDays(today, 27),
      dailyMinutes: 45, daysPerWeek: 5, moduleIds: [], topicIds: [] })
const topic = ref('')
const error = ref('')

function addTopic() {
  if (topic.value && !draft.topicIds.includes(topic.value)) draft.topicIds.push(topic.value)
  topic.value = ''
}
async function submit() {
  if (topic.value) addTopic()
  error.value = ''
  if (await store.savePlan(draft, props.plan?.id)) emit('close')
  else error.value = store.error || '请填写计划名称，并检查日期和学习时长。'
}
</script>

<template>
  <StudyDialog :title="plan ? '编辑学习计划' : '创建学习计划'" @close="emit('close')">
    <form class="study-form" @submit.prevent="submit">
      <label>计划名称<input v-model.trim="draft.name" autofocus required maxlength="80" placeholder="例如：前端基础四周计划"></label>
      <label>描述<textarea v-model.trim="draft.description" rows="2" maxlength="1000" placeholder="记录你的目标或学习重点"></textarea></label>
      <label>学习目标<select v-model="draft.goal" aria-label="学习目标"><option v-for="(label, id) in PLAN_GOAL" :key="id" :value="id">{{ label }}</option></select></label>
      <div class="study-form-grid">
        <label>开始日期<input v-model="draft.startDate" type="date" required></label>
        <label>目标完成日期<input v-model="draft.targetDate" :min="draft.startDate" type="date" required></label>
        <label>每天学习时长（分钟）<input v-model.number="draft.dailyMinutes" type="number" min="1" max="1440" step="1" required></label>
        <label>每周学习天数<input v-model.number="draft.daysPerWeek" type="number" min="1" max="7" step="1" required></label>
      </div>
      <fieldset class="study-fieldset">
        <legend>计划知识模块</legend>
        <div class="study-module-options">
          <label v-for="module in modules" :key="module.id"><input v-model="draft.moduleIds" type="checkbox" :value="module.id">{{ module.title }}</label>
        </div>
      </fieldset>
      <fieldset class="study-fieldset">
        <legend>计划知识点</legend>
        <StudyTopicPicker v-model="topic" :excluded="draft.topicIds" />
        <button type="button" class="study-button" :disabled="!topic" @click="addTopic"><Plus :size="16" />添加知识点</button>
        <div v-if="draft.topicIds.length" class="study-chips">
          <button v-for="id in draft.topicIds" :key="id" type="button" :aria-label="'移除 ' + learning.byId.get(id)?.title" @click="draft.topicIds = draft.topicIds.filter(item => item !== id)">
            {{ learning.byId.get(id)?.title }}<X :size="13" />
          </button>
        </div>
      </fieldset>
      <p v-if="error" class="study-error" role="alert">{{ error }}</p>
      <button v-if="!store.writable && store.error" type="button" class="study-button" :disabled="store.busy" @click="store.refresh">重新读取</button>
      <footer class="study-form-actions"><button type="button" class="study-button" @click="emit('close')">取消</button><button class="primary-button" :disabled="store.busy || !store.writable">保存计划</button></footer>
    </form>
  </StudyDialog>
</template>
