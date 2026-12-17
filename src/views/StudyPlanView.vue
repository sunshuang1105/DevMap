<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CalendarDays, CalendarPlus, CheckCircle2, Clock3, Plus } from 'lucide-vue-next'
import { useStudyPlan } from '../stores/studyPlan'
import type { StudyPlan, StudyTask } from '../types/studyPlan'
import { localDate, shortDate } from '../utils/studyDates'
import PageIntro from '../components/PageIntro.vue'
import PlanOverview from '../components/study/PlanOverview.vue'
import PlanEditor from '../components/study/PlanEditor.vue'
import StudyWeek from '../components/study/StudyWeek.vue'
import StudyTaskList from '../components/study/StudyTaskList.vue'
import TaskEditor from '../components/study/TaskEditor.vue'
import CompleteTask from '../components/study/CompleteTask.vue'
import StudyHistory from '../components/study/StudyHistory.vue'
import StudyDialog from '../components/study/StudyDialog.vue'
import AIPromptPanel from '../components/knowledge/AIPromptPanel.vue'
import PlanningWizard from '../components/study/PlanningWizard.vue'
import StudyMonth from '../components/study/StudyMonth.vue'
import PlanningInsights from '../components/study/PlanningInsights.vue'
import AIPlannerPanel from '../components/study/AIPlannerPanel.vue'
import StudyDataTools from '../components/study/StudyDataTools.vue'
import type { AIPlanProposal } from '../services/aiPlannerService'
import '../assets/planner.css'
import { knowledgeMaps, MAP_ROUTES } from '../data/knowledge/mapDefinitions'
import { PLANNING_GOALS } from '../data/planningGoals'

const emit = defineEmits<{ select: [id: string] }>()
const store = useStudyPlan()
const route = useRoute()
const router = useRouter()
const today = localDate()
const selectedDate = ref(today)
const todayHeading = ref<HTMLElement>()
const planEditor = ref<{ plan?: StudyPlan }>()
const taskEditor = ref<{ date?: string; task?: StudyTask; postpone?: boolean; topicId?: string }>()
const wizard = ref<{ plan?: StudyPlan; moveDay?: string; proposal?: AIPlanProposal; goalId?: string }>()
watch(() => route.query.goal, goalId => {
  if (typeof goalId === 'string' && PLANNING_GOALS.some(goal => goal.id === goalId)) wizard.value = { goalId }
}, { immediate:true })
const calendar = ref<'week' | 'month'>('week')
const completing = ref<StudyTask>()
const deleting = ref<{ plan?: StudyPlan; task?: StudyTask }>()
const promptFallback = ref('')
const selected = computed(() => store.selectedPlan)
const tasks = computed(() => store.tasks.filter(task => task.planId === selected.value?.id))
const todayTasks = computed(() => tasks.value.filter(task => task.date === today))
const dayTasks = computed(() => tasks.value.filter(task => task.date === selectedDate.value))
const todayDone = computed(() => todayTasks.value.filter(task => task.status === 'completed').length)
const todayMinutes = computed(() => todayTasks.value.reduce((total, task) => total + task.estimatedMinutes, 0))
const editable = computed(() => store.writable && !store.busy)
const planMapRoute = computed(() => {
  const ids = [...(selected.value?.topicIds ?? []), ...tasks.value.map(task => task.topicId)]
  const map = Object.values(knowledgeMaps).find(item => ids.every(id => item.topicIds.has(id)))
  return MAP_ROUTES[map?.id ?? 'fullstack']
})
const currentTask = computed(() => [...tasks.value].filter(task => task.status === 'pending' || task.status === 'inProgress')
  .sort((a, b) => Number(b.status === 'inProgress') - Number(a.status === 'inProgress') ||
    a.date.localeCompare(b.date) || (a.order ?? 0) - (b.order ?? 0))[0])

function showToday() {
  todayHeading.value?.scrollIntoView({ block: 'center' })
  todayHeading.value?.focus({ preventScroll: true })
}
function closeWizard() {
  wizard.value = undefined
  if (route.query.goal) void router.replace({ query:{ ...route.query, goal:undefined } })
}
function openDay(date: string) {
  selectedDate.value = date
  if (date === today) showToday()
}
function showScheduledTask(date: string, planId: string) {
  selectedDate.value = date
  if (selected.value?.id !== planId) void store.selectPlan(planId)
}
async function start(task: StudyTask) {
  if (await store.patchTask(task.id, { status: 'inProgress' })) emit('select', task.topicId)
}

const taskActions = {
  open: (id: string) => emit('select', id),
  start,
  complete: (task: StudyTask) => { completing.value = task },
  edit: (task: StudyTask) => { taskEditor.value = { task } },
  postpone: (task: StudyTask) => { taskEditor.value = { task, postpone: true } },
  lock: (task: StudyTask) => { void store.patchTask(task.id, { locked: !task.locked }) },
  remove: (task: StudyTask) => { deleting.value = { task } },
  prompt: (text: string) => { promptFallback.value = text },
}
async function confirmRemove() {
  const target = deleting.value
  if (!target) return
  const success = target.plan ? await store.removePlan(target.plan.id) : target.task && await store.removeTask(target.task.id)
  if (success) deleting.value = undefined
}
</script>

<template>
  <div class="study-page">
    <PageIntro title="学习计划" description="从知识图谱选取知识点，为新学、复习和练习安排可调整的日程。">
      <div class="study-plan-actions">
        <button class="study-button" :disabled="!editable" @click="planEditor = {}"><Plus :size="18" />新建计划</button>
        <button class="primary-button" :disabled="!editable" @click="wizard = {}">智能生成路线</button>
      </div>
    </PageIntro>
    <div v-if="store.error" class="storage-alert" role="alert">{{ store.error }}<button class="study-button" :disabled="store.busy" @click="store.refresh">重新读取</button></div>
    <p v-if="store.notice" class="storage-alert" role="status">{{ store.notice }}</p>
    <p v-if="!store.ready" class="panel study-list-empty" role="status">正在读取学习计划…</p>
    <section v-else-if="!selected" class="panel study-empty" aria-labelledby="study-empty-title">
      <span class="study-empty-icon"><CalendarPlus :size="29" :stroke-width="1.7" /></span>
      <h2 id="study-empty-title">为你的学习安排下一步</h2>
      <p>先设定学习目标和时间，再从图谱中挑选知识点，为它们安排学习任务。</p>
      <button class="primary-button" :disabled="!editable" @click="planEditor = {}"><Plus :size="17" />创建第一个计划</button>
      <RouterLink :to="{ name: 'map' }" class="study-button">浏览知识图谱</RouterLink>
    </section>
    <template v-else>
      <PlanOverview :plan="selected" :tasks="tasks" @edit="planEditor = { plan: selected }"
        @status="store.setPlanStatus(selected.id, $event)" @remove="deleting = { plan: selected }">
        <button class="study-button" :disabled="!editable" @click="wizard = { plan: selected }">重新排期</button>
        <RouterLink class="study-button" :to="{ name: planMapRoute, query: { plan: selected.id, focus: currentTask?.topicId } }">查看计划图谱</RouterLink>
      </PlanOverview>
      <section class="panel study-today" aria-labelledby="study-today-title">
        <div class="study-section-head">
          <div><h2 id="study-today-title" ref="todayHeading" tabindex="-1"><CalendarDays :size="19" />今日学习</h2><p>{{ shortDate(today) }}</p></div>
          <button class="primary-button" :disabled="!editable" @click="taskEditor = { date: today }"><Plus :size="17" />添加今日任务</button>
        </div>
        <div class="study-today-stats">
          <div><CalendarDays :size="17" /><span>今日任务</span><strong>{{ todayTasks.length }}</strong></div>
          <div><CheckCircle2 :size="17" /><span>已完成</span><strong>{{ todayDone }}</strong></div>
          <div><Clock3 :size="17" /><span>预计时长</span><strong>{{ todayMinutes }}<small> 分钟</small></strong></div>
        </div>
        <StudyTaskList :tasks="todayTasks" :editable="editable" empty="今天还没有任务，可以添加想学或想复习的知识点。" v-on="taskActions" />
      </section>
      <div class="planner-calendar-tabs">
        <button class="study-button" :aria-pressed="calendar === 'week'" @click="calendar = 'week'">周计划</button>
        <button class="study-button" :aria-pressed="calendar === 'month'" @click="calendar = 'month'">月计划</button>
      </div>
      <StudyMonth v-if="calendar === 'month'" :tasks="tasks" :selected-date="selectedDate" @pick="selectedDate = $event" />
      <StudyWeek v-if="calendar === 'week'" :tasks="tasks" :selected-date="selectedDate" :today="today" :writable="editable" @pick="selectedDate = $event" @open-day="openDay" @add="taskEditor = { date: $event }">
        <button v-if="dayTasks.some(task => task.status === 'pending' && !task.locked)" class="study-button planner-shift" :disabled="!editable" @click="wizard = { plan: selected, moveDay: selectedDate }">延期当日未完成任务</button>
        <StudyTaskList v-if="selectedDate !== today" :tasks="dayTasks" :editable="editable" empty="这一天还没有安排学习任务。" v-on="taskActions" />
        <button v-else class="text-button study-today-link" @click="showToday">查看上方今日任务</button>
      </StudyWeek>
      <section v-else class="panel">
        <div class="study-section-head"><h2>{{ shortDate(selectedDate) }}任务</h2>
          <button class="study-button" :disabled="!editable" @click="taskEditor = { date: selectedDate }">添加当日任务</button></div>
        <button v-if="dayTasks.some(task => task.status === 'pending' && !task.locked)" class="study-button" :disabled="!editable" @click="wizard = { plan: selected, moveDay: selectedDate }">延期当日未完成任务</button>
        <StudyTaskList :tasks="dayTasks" :editable="editable" empty="这一天还没有安排学习任务。" v-on="taskActions" />
      </section>
      <PlanningInsights :plan="selected" :tasks="tasks" @open="emit('select', $event)" @extra="taskEditor = { topicId: $event, date: today }" />
      <StudyHistory :tasks="tasks" @open="emit('select', $event)" />
    </template>
    <AIPlannerPanel :plan="selected" :tasks="tasks" :editable="editable" @preview="wizard = { plan: selected, proposal: $event }" />
    <StudyDataTools />

    <PlanningWizard v-if="wizard" v-bind="wizard" @close="closeWizard" />
    <PlanEditor v-if="planEditor" :plan="planEditor.plan" @close="planEditor = undefined" />
    <TaskEditor v-if="taskEditor" :plan-id="selected?.id" v-bind="taskEditor" @saved="showScheduledTask" @close="taskEditor = undefined" />
    <CompleteTask v-if="completing" :task="completing" @close="completing = undefined" />
    <StudyDialog v-if="deleting" :title="deleting.plan ? '删除学习计划？' : '删除学习任务？'" @close="deleting = undefined">
      <p v-if="deleting.plan">将删除「{{ deleting.plan.name }}」及其任务和完成记录。知识点、掌握状态和个人笔记仍可在图谱中查看。</p>
      <p v-else>将删除这项任务及其完成记录。关联知识点可以继续用于其他任务。</p>
      <p v-if="store.error" class="study-error" role="alert">{{ store.error }}</p>
      <footer class="study-form-actions">
        <button class="study-button" autofocus @click="deleting = undefined">取消</button>
        <button class="study-button study-delete-confirm" :disabled="!editable" @click="confirmRemove">确认删除</button>
      </footer>
    </StudyDialog>
    <StudyDialog v-if="promptFallback" title="复制 AI 学习提示词" @close="promptFallback = ''">
      <p>自动复制未成功，可在下方选择并手动复制。</p>
      <AIPromptPanel :default-prompt="promptFallback" />
    </StudyDialog>
  </div>
</template>
