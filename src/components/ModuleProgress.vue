<script setup lang="ts">
import { useLearning } from '../stores/learning'
import ModuleIcon from './ModuleIcon.vue'
defineProps<{ breakdown?: boolean }>()
const store = useLearning()
</script>

<template>
  <div class="module-progress-list">
    <div v-for="entry in store.moduleStats" :key="entry.module.id" class="module-progress-row">
      <ModuleIcon :module="entry.module" />
      <div class="module-progress-name"><strong>{{ entry.module.title }}</strong><small>{{ entry.counts.mastered }} / {{ entry.total }} 已掌握</small></div>
      <div class="progress-cell">
        <progress :value="breakdown ? entry.mastery : entry.completion" max="100"
          :aria-label="entry.module.title + (breakdown ? '掌握率' : '完成率')"></progress>
        <strong>{{ breakdown ? entry.mastery : entry.completion }}%</strong>
      </div>
      <div v-if="breakdown" class="module-breakdown">{{ entry.completion }}% 已完成</div>
    </div>
  </div>
</template>
