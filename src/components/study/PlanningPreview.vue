<script setup lang="ts">
import { computed } from 'vue'
import { useLearning } from '../../stores/learning'
import { modules } from '../../data/modules'
import { PRIORITY, STATUS, type Priority } from '../../types/knowledge'
import { STAGES, type LearningRoute } from '../../types/planning'
import { TASK_TYPE } from '../../types/studyPlan'
import type { SchedulePreview } from '../../engines/scheduleEngine'
const props = defineProps<{ route: LearningRoute; preview: SchedulePreview; excluded: string[] }>()
const emit = defineEmits<{ exclude: [id: string]; priority: [id: string, value: Priority | '']; duration: [key: string, minutes: number]; move: [id: string, direction: number] }>()
const learning = useLearning()
const mastered = computed(() => props.route.orderedIds.filter(id => learning.byId.get(id)?.status === 'mastered').length)
const coveredModules = computed(() => modules.filter(module => props.route.orderedIds.some(id => learning.byId.get(id)?.moduleId === module.id)))
const title = (id: string) => learning.byId.get(id)?.title ?? id
const steps = computed(() => new Set(props.route.steps.map(step => step.key)))
function duration(key: string, event: Event) {
  const value = (event.target as HTMLInputElement).valueAsNumber
  if (Number.isInteger(value) && value >= 1 && value <= 1440) emit('duration', key, value)
}
</script>

<template>
  <div class="planner-preview">
    <h3>{{ route.request.label }}</h3>
    <p class="study-meta">{{ coveredModules.map(module => module.title).join('、') }} · {{ route.orderedIds.length }} 个知识点 · {{ route.prerequisiteIds.length }} 个强前置 · 已掌握 {{ mastered }} / 未掌握 {{ route.orderedIds.length - mastered }}</p>
    <dl class="planner-metrics">
      <div><dt>可用时间</dt><dd>{{ preview.availableMinutes }} 分钟</dd></div>
      <div><dt>预计任务</dt><dd>{{ preview.taskMinutes }} 分钟</dd></div>
      <div><dt>预计复习</dt><dd>{{ preview.reviewMinutes }} 分钟</dd></div>
      <div><dt>机动缓冲</dt><dd>{{ preview.bufferMinutes }} 分钟</dd></div>
      <div><dt>总量缺口</dt><dd>{{ preview.gapMinutes }} 分钟</dd></div>
      <div><dt>预计完成（估算）</dt><dd>{{ preview.estimatedFinish ?? '—' }}</dd></div>
    </dl>
    <div v-if="preview.unplaced.length || preview.conflicts.length" class="storage-alert" role="alert">
      <div><strong>当前设置无法安排全部任务</strong><p v-if="preview.unplaced.length">还有 {{ preview.unplaced.length }} 项未排入，即使总分钟足够，单日预算、前置顺序或任务上限也可能造成缺口。</p>
      <ul v-if="preview.conflicts.length"><li v-for="item in preview.conflicts" :key="item">{{ item }}</li></ul>
      <p>可延长目标日期、提高每日预算、缩小范围，或优先选 P0 / P1。</p></div>
    </div>
    <p v-if="route.omittedPrerequisiteIds.length" class="storage-alert" role="alert">已移除强前置：{{ route.omittedPrerequisiteIds.map(title).join('、') }}。后续任务将按自定义顺序继续。</p>
    <details open><summary>学习顺序与范围</summary>
      <ol class="planner-order">
        <li v-for="(id, i) in route.orderedIds" :key="id">
          <span><strong>{{ title(id) }}</strong> <small>{{ STATUS[learning.byId.get(id)?.status ?? 'todo'] }}{{ route.prerequisiteIds.includes(id) ? ' · 强前置' : '' }}</small></span>
          <select :aria-label="title(id) + '优先级'" :value="route.request.priorities[id] ?? ''" @change="emit('priority', id, ($event.target as HTMLSelectElement).value as Priority | '')">
            <option value="">原优先级 {{ learning.byId.get(id)?.priority }}</option><option v-for="(_, code) in PRIORITY" :key="code">{{ code }}</option>
          </select>
          <button type="button" class="text-button" @click="emit('exclude', id)">移除</button>
          <button v-if="i > 0" type="button" class="text-button" :aria-label="title(id) + '上移'" @click="emit('move', id, -1)">上移</button>
          <button v-if="i < route.orderedIds.length - 1" type="button" class="text-button" :aria-label="title(id) + '下移'" @click="emit('move', id, 1)">下移</button>
        </li>
      </ol>
      <div class="study-chips"><button v-for="id in excluded" :key="id" type="button" @click="emit('exclude', id)">恢复 {{ title(id) }}</button></div>
    </details>
    <details open><summary>任务变更 · 新增 {{ preview.added.length }} · 调整 {{ preview.changed.length }} · 移除 {{ preview.removed.length }} · 保留 {{ preview.kept.length }}</summary>
      <ul class="planner-order">
        <li v-for="item in preview.scheduled" :key="item.taskId ?? item.task.routeKey">
          <span>{{ item.beforeDate && item.beforeDate !== item.task.date ? item.beforeDate + ' → ' : '' }}{{ item.task.date }} · {{ title(item.task.topicId) }}</span>
          <small>{{ item.task.stage ? STAGES[item.task.stage] + ' · ' : '' }}{{ TASK_TYPE[item.task.type] }} · {{ item.task.estimatedMinutes }} 分钟</small>
          <small>{{ !item.taskId ? '新增' : preview.changed.includes(item) ? '调整' : '保留' }}</small>
          <input v-if="item.task.routeKey && steps.has(item.task.routeKey)" type="number" min="1" max="1440" :value="item.task.estimatedMinutes"
            :aria-label="title(item.task.topicId) + '预计分钟'" @change="duration(item.task.routeKey, $event)">
        </li>
        <li v-for="item in preview.removed" :key="item.id"><span>{{ item.date }} · {{ title(item.topicId) }}</span><small>移除待办</small></li>
        <li v-for="(item, index) in preview.unplaced" :key="index"><span>{{ title(item.topicId) }}</span><small>{{ item.minutes }} 分钟 · 尚未排入</small>
          <input v-if="item.key" type="number" min="1" max="1440" :value="item.minutes" :aria-label="title(item.topicId) + '预计分钟'" @change="duration(item.key, $event)">
        </li>
      </ul>
    </details>
    <details v-if="preview.kept.length"><summary>保持不变的任务（{{ preview.kept.length }}）</summary>
      <ul class="planner-order"><li v-for="item in preview.kept" :key="item.id">
        <span>{{ item.date }} · {{ title(item.topicId) }}</span><small>{{ item.locked ? '已锁定' : item.status === 'completed' ? '已完成' : '保留' }}</small>
      </li></ul>
    </details>
  </div>
</template>
