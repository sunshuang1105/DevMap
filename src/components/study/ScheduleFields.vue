<script setup lang="ts">
import { ref } from 'vue'
import { isCalendarDate } from '../../utils/studyDates'
import { REVIEW_INTERVALS } from '../../engines/reviewEngine'
import { RATING, type Rating, type ScheduleSettings } from '../../types/planning'
const props = defineProps<{ modelValue: ScheduleSettings }>()
const emit = defineEmits<{ 'update:modelValue': [value: ScheduleSettings] }>()
const date = ref('')
const minutes = ref<number | ''>('')
function override() {
  if (!isCalendarDate(date.value) || typeof minutes.value !== 'number' || !Number.isInteger(minutes.value) || minutes.value < 0 || minutes.value > 1440) return
  emit('update:modelValue', { ...props.modelValue, overrides: { ...props.modelValue.overrides, [date.value]: minutes.value } })
  date.value = ''
  minutes.value = ''
}
function remove(key: string) {
  const overrides = { ...props.modelValue.overrides }
  delete overrides[key]
  emit('update:modelValue', { ...props.modelValue, overrides })
}
function interval(rating: Rating, event: Event) {
  const intervals = Object.fromEntries((Object.keys(RATING) as Rating[]).map(key =>
    [key, [...(props.modelValue.reviewIntervals?.[key] ?? REVIEW_INTERVALS[key])]])) as NonNullable<ScheduleSettings['reviewIntervals']>
  const value = (event.target as HTMLInputElement).value.trim()
  intervals[rating] = value ? value.split(/[,，]/).map(item => item.trim() ? Number(item) : NaN) : []
  emit('update:modelValue', { ...props.modelValue, reviewIntervals: intervals })
}
</script>

<template>
  <div class="study-form">
    <div class="study-form-grid">
      <label>排期开始日期<input v-model="modelValue.startDate" type="date" required></label>
      <label>排期目标日期<input v-model="modelValue.targetDate" type="date" required></label>
      <label>每日可用分钟<input v-model.number="modelValue.dailyMinutes" type="number" min="1" max="1440" required></label>
      <label>每日最多新学知识点<input v-model.number="modelValue.maxNewTopics" type="number" min="1" max="1440" required></label>
      <label>复习比例（%）<input v-model.number="modelValue.reviewPercent" type="number" min="0" max="100" required></label>
      <label>机动缓冲（%）<input v-model.number="modelValue.bufferPercent" type="number" min="0" max="100" required></label>
    </div>
    <p class="study-meta">先从每日预算扣除缓冲。复习比例以扣除缓冲后的时间计算，剩余时间可用于新学。比例大于 0 时允许首个到期复习超出复习配额，仍受总预算限制。</p>
    <fieldset class="study-fieldset">
      <legend>每周学习日</legend>
      <div class="planner-weekdays"><label v-for="(label, i) in ['周一', '周二', '周三', '周四', '周五', '周六', '周日']" :key="label">
        <input v-model="modelValue.weekdays" type="checkbox" :value="i + 1">{{ label }}</label></div>
    </fieldset>
    <details><summary>自定义复习间隔</summary>
      <p class="study-meta">按天填写递增或相同的整数，以逗号分隔。Again 可为 0，表示当天。应用设置后用于新的学习反馈。</p>
      <label v-for="(label, key) in RATING" :key="key">{{ label }}
        <input :aria-label="label + '间隔'" type="text" :value="(modelValue.reviewIntervals?.[key] ?? REVIEW_INTERVALS[key]).join(', ')" @change="interval(key, $event)">
      </label>
    </details>
    <fieldset class="study-fieldset">
      <legend>特殊日期预算</legend>
      <div class="study-form-grid">
        <label>特殊日期<input v-model="date" type="date"></label>
        <label>当天分钟数（0 为休息）<input v-model.number="minutes" type="number" min="0" max="1440"></label>
      </div>
      <button type="button" class="study-button" :disabled="!date || minutes === ''" @click="override">设置日期预算</button>
      <div class="study-chips">
        <button v-for="(value, key) in modelValue.overrides" :key="key" type="button" @click="remove(key)" :aria-label="'移除 ' + key + ' 的预算'">{{ key }} · {{ value ? value + ' 分钟' : '休息' }} ×</button>
      </div>
    </fieldset>
  </div>
</template>
