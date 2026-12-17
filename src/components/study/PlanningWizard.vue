<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useLearning } from '../../stores/learning'
import { useStudyPlan } from '../../stores/studyPlan'
import { PLANNING_GOALS, goalPriority } from '../../data/planningGoals'
import { modules } from '../../data/modules'
import { graphRelations } from '../../data/graphRelations'
import { addDays, localDate } from '../../utils/studyDates'
import { STAGES, type RouteRequest, type ScheduleSettings } from '../../types/planning'
import type { Priority } from '../../types/knowledge'
import type { StudyPlan } from '../../types/studyPlan'
import { buildRoute, reviewForm } from '../../engines/routeEngine'
import { scheduleRoute } from '../../engines/scheduleEngine'
import { navigationRoutes } from '../../data/learningRoutes'
import { prepareNavigation } from '../../engines/navigationEngine'
import type { AIPlanProposal } from '../../services/aiPlannerService'
import ScheduleFields from './ScheduleFields.vue'
import PlanningPreview from './PlanningPreview.vue'
import StudyDialog from './StudyDialog.vue'
import StudyTopicPicker from './StudyTopicPicker.vue'

const props = defineProps<{ plan?: StudyPlan; moveDay?: string; proposal?: AIPlanProposal; goalId?: string }>()
const emit = defineEmits<{ close: [] }>()
const learning = useLearning()
const store = useStudyPlan()
const today = localDate()
const previous = props.plan?.planning
const currentTasks = computed(() => store.tasks.filter(item => item.planId === props.plan?.id))
const start = props.plan && props.plan.startDate > today ? props.plan.startDate : today
const goal = ref(PLANNING_GOALS.some(item => item.id === props.goalId) ? props.goalId! : 'custom')
const label = ref(previous?.request.label ?? props.plan?.name ?? (props.proposal ? 'AI 建议学习路线' : ''))
const initialIds = previous?.request.targetIds ?? props.plan?.topicIds ?? []
const targetIds = ref([...new Set([...initialIds, ...(props.proposal?.recommendedTopicIds ?? [])])])
const moduleIds = ref(!previous && !initialIds.length ? [...(props.plan?.moduleIds ?? [])] : [])
if (props.plan && !targetIds.value.length && !moduleIds.value.length) targetIds.value = [...new Set(currentTasks.value.map(task => task.topicId))]
const priorityOnly = ref(false)
const picked = ref('')
const excluded = ref([...(previous?.request.excludedIds ?? [])])
const priorities = ref<RouteRequest['priorities']>({ ...previous?.request.priorities,
  ...Object.fromEntries((props.proposal?.suggestedPriorityChanges ?? []).map(item => [item.topicId, ('P' + item.priority) as Priority])) })
const stages = ref<RouteRequest['stages']>([...(previous?.request.stages ?? (props.plan ? ['deep'] : ['overview', 'deep', 'apply']))])
const minutesByStep = ref({ ...previous?.request.minutesByStep })
const preferredOrder = ref([...(previous?.request.preferredOrder ?? [])])
const mode = ref<RouteRequest['practiceMode']>(previous?.request.practiceMode ?? 'balanced')
const settings = ref<ScheduleSettings>({
  startDate: start, targetDate: props.plan && props.plan.targetDate >= start ? props.plan.targetDate : addDays(start, 41),
  weekdays: [...(props.proposal?.suggestedStudyDays ?? (previous?.schedule.weekdays.length === props.plan?.daysPerWeek
    ? previous?.schedule.weekdays : undefined) ?? Array.from({ length: props.plan?.daysPerWeek ?? 5 }, (_, i) => i + 1))],
  dailyMinutes: props.proposal?.suggestedDurationMinutes ?? props.plan?.dailyMinutes ?? 60,
  overrides: { ...previous?.schedule.overrides }, reviewPercent: previous?.schedule.reviewPercent ?? 30,
  bufferPercent: previous?.schedule.bufferPercent ?? 10, maxNewTopics: previous?.schedule.maxNewTopics ?? 2,
  reviewIntervals: previous?.schedule.reviewIntervals,
})
const steps = ['选目标', '选范围', '定时间', '选模式', '预览路线', '确认应用']
const step = ref(props.plan || props.proposal ? 2 : 0)
const error = ref('')
const accepted = ref(false)
const saving = ref(false)
const selectedGoal = computed(() => PLANNING_GOALS.find(item => item.id === goal.value)!)
function applyGoal() {
  const chosen = selectedGoal.value
  label.value = chosen.id === 'custom' ? '' : chosen.name
  moduleIds.value = [...(chosen.moduleIds ?? [])]
  targetIds.value = [...(chosen.topicIds ?? [])]
  mode.value = chosen.mode
  excluded.value = []
  const route = navigationRoutes.find(item => item.id === chosen.id && item.project)
  preferredOrder.value = route ? [...prepareNavigation(route,learning.byId,graphRelations).assigned.keys()] : []
  priorities.value = Object.fromEntries(learning.topics.flatMap(topic => {
    const recommended = goalPriority(chosen.id, topic)
    return recommended !== topic.priority ? [[topic.id, recommended]] : []
  }))
}
watch(goal, applyGoal)
if (goal.value !== 'custom') applyGoal()
function addTopic() {
  if (picked.value && !targetIds.value.includes(picked.value)) targetIds.value.push(picked.value)
  picked.value = ''
}
const effectiveIds = computed(() => [...new Set([...targetIds.value, ...learning.topics.filter(topic =>
  moduleIds.value.includes(topic.moduleId) && (!priorityOnly.value || (priorities.value[topic.id] ?? topic.priority) <= 'P1')).map(topic => topic.id)])])
const generated = computed(() => {
  if (step.value < 4) return
  try {
    if (props.plan && settings.value.startDate < props.plan.startDate) throw new Error('重新排期开始日期不能早于原计划开始日期。')
    const route = buildRoute({ label: label.value.trim(), targetIds: effectiveIds.value, excludedIds: excluded.value,
      priorities: priorities.value, stages: stages.value, practiceMode: mode.value, minutesByStep: minutesByStep.value,
      preferredOrder: preferredOrder.value }, learning.topics, graphRelations)
    const scope = new Set(route.orderedIds)
    const preview = scheduleRoute({ route, settings: settings.value, existing: currentTasks.value, blockedDate: props.moveDay,
      reviews: store.reviews.filter(review => scope.has(review.topicId) || review.planId === props.plan?.id),
      otherPendingReviewIds: new Set(store.tasks.filter(task => task.planId !== props.plan?.id &&
        task.type === 'review' && (task.status === 'pending' || task.status === 'inProgress')).map(task => task.topicId)),
      reviewMinutes: id => Math.min(20, Math.max(8, Math.ceil((learning.byId.get(id)?.estimatedMinutes ?? 30) / 4))),
      reviewForm: id => reviewForm(learning.byId.get(id) ?? { moduleId: '' }),
    })
    return { route, preview, issue: '' }
  } catch (cause) {
    return { issue: cause instanceof Error ? cause.message : '无法生成路线。' }
  }
})
const canApply = computed(() => Boolean(generated.value?.preview && !generated.value.preview.unplaced.length &&
  !generated.value.preview.conflicts.length && !generated.value.issue))
function exclude(id: string) {
  excluded.value = excluded.value.includes(id) ? excluded.value.filter(item => item !== id) : [...excluded.value, id]
  accepted.value = false
}
function setPriority(id: string, priority: Priority | '') {
  if (!priority) delete priorities.value[id]
  else priorities.value[id] = priority
}
function moveOrder(id: string, direction: number) {
  const ids = generated.value?.route?.orderedIds
  if (!ids) return
  const next = [...ids]
  const index = next.indexOf(id)
  const neighbor = index + direction
  if (index < 0 || neighbor < 0 || neighbor >= next.length) return
  const swapped = next[neighbor]
  next[neighbor] = id
  next[index] = swapped
  preferredOrder.value = next
  const actual = generated.value?.route?.orderedIds.indexOf(id)
  error.value = actual === undefined || actual !== neighbor ? '已记录偏好。存在强前置的知识仍按依赖顺序排布。' : ''
}
function next() {
  error.value = ''
  if (step.value === 1 && picked.value) addTopic()
  if ((step.value === 0 && !label.value.trim()) || (step.value === 1 && !effectiveIds.value.length)) {
    error.value = '请填写目标名称并选择知识范围。'
    return
  }
  if (step.value === 3 && !stages.value.length) {
    error.value = '请至少选择一个学习阶段。'
    return
  }
  step.value++
}
async function apply() {
  const result = generated.value
  if (!result?.route || !result.preview || !canApply.value || !accepted.value || saving.value) return
  saving.value = true
  try {
    if (await store.applyPlanning(result.route, settings.value, result.preview, props.plan?.id)) emit('close')
    else error.value = store.error || '计划已变化，请关闭后重新预览。'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <StudyDialog :title="plan ? '重新排期' : '智能生成学习路线'" @close="emit('close')">
    <ol class="planner-steps" aria-label="规划步骤">
      <li v-for="(name, i) in steps" :key="name" :aria-current="step === i ? 'step' : undefined">
        <button type="button" :disabled="i > step" @click="step = i; error = ''; accepted = false">{{ name }}</button>
      </li>
    </ol>
    <p v-if="moveDay" class="study-meta">本次把 {{ moveDay }} 的可移动待办移出当天，固定任务和完成记录会保留。</p>
    <form class="study-form planner-wizard" @submit.prevent="step === 5 ? apply() : next()">
      <template v-if="step === 0">
        <label>目标类型与预设<select v-model="goal" aria-label="目标类型与预设">
          <option v-for="item in PLANNING_GOALS" :key="item.id" :value="item.id">{{ item.category }} · {{ item.name }}</option>
        </select></label>
        <label>学习目标名称<input v-model.trim="label" required maxlength="80" placeholder="例如：理解 Vue 响应式原理"></label>
      </template>
      <template v-else-if="step === 1">
        <fieldset class="study-fieldset"><legend>目标知识模块</legend><div class="study-module-options">
          <label v-for="module in modules" :key="module.id"><input v-model="moduleIds" type="checkbox" :value="module.id">{{ module.title }}</label>
        </div></fieldset>
        <label class="planner-check"><input v-model="priorityOnly" type="checkbox">模块目标只选 P0 / P1（仍保留必要前置）</label>
        <StudyTopicPicker v-model="picked" :excluded="targetIds" /><button type="button" class="study-button" :disabled="!picked" @click="addTopic">加入目标知识点</button>
        <div class="study-chips"><button v-for="id in targetIds" :key="id" type="button" @click="targetIds = targetIds.filter(item => item !== id)">{{ learning.byId.get(id)?.title }} ×</button></div>
        <p class="study-meta">共 {{ effectiveIds.length }} 个目标知识点，强前置将在预览中补齐。</p>
      </template>
      <ScheduleFields v-else-if="step === 2" v-model="settings" />
      <template v-else-if="step === 3">
        <fieldset class="study-fieldset"><legend>学习阶段</legend>
          <label v-for="(name, key) in STAGES" :key="key" class="planner-check"><input v-model="stages" type="checkbox" :value="key">{{ name }}</label>
        </fieldset>
        <label>学习模式<select v-model="mode" aria-label="学习模式"><option value="balanced">均衡学习</option><option value="project">项目实践</option><option value="interview">面试训练</option></select></label>
        <p class="study-meta">概览可先浏览目标结构。深入阶段遵循前置依赖，进阶知识会拆为多段。</p>
      </template>
      <PlanningPreview v-else-if="step === 4 && generated?.route && generated.preview" :route="generated.route" :preview="generated.preview" :excluded="excluded"
        @exclude="exclude" @priority="setPriority" @duration="(key, minutes) => minutesByStep[key] = minutes" @move="moveOrder" />
      <template v-else-if="step === 5 && generated?.preview">
        <h3>{{ label }}</h3>
        <p>新增 {{ generated.preview.added.length }} 项、调整 {{ generated.preview.changed.length }} 项、移除 {{ generated.preview.removed.length }} 项、保留 {{ generated.preview.kept.length }} 项。预计完成日期为 {{ generated.preview.estimatedFinish ?? '暂无任务排期' }}。</p>
        <label class="planner-check"><input v-model="accepted" type="checkbox">{{ generated.route?.omittedPrerequisiteIds.length ? '我了解移除强前置的影响，并确认应用此安排' : '我已查看变更，确认应用此安排' }}</label>
      </template>
      <p v-if="error || generated?.issue" class="study-error" role="alert">{{ error || generated?.issue }}</p>
      <div v-if="step === 4 && generated?.issue && excluded.length" class="study-chips">
        <button v-for="id in excluded" :key="id" type="button" @click="exclude(id)">恢复 {{ learning.byId.get(id)?.title ?? id }}</button>
      </div>
      <footer class="study-form-actions">
        <button type="button" class="study-button" @click="emit('close')">取消</button>
        <button v-if="step > 0" type="button" class="study-button" @click="step--; error = ''; accepted = false">上一步</button>
        <button v-if="step < 5" class="primary-button" :disabled="step === 4 && !canApply">{{ step === 4 ? '继续确认' : step === 3 ? '生成预览' : '下一步' }}</button>
        <button v-else class="primary-button" :disabled="!accepted || !canApply || store.busy || !store.writable || saving">{{ plan ? '确认应用变更' : '确认创建计划' }}</button>
      </footer>
    </form>
  </StudyDialog>
</template>
