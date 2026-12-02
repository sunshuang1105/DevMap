<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLearning } from '../../stores/learning'
import { searchKnowledge } from '../../data/knowledge/registry'
import type { StudyPlanDraft } from '../../types/studyPlan'
const props = defineProps<{ scope?: Pick<StudyPlanDraft, 'topicIds' | 'moduleIds'>; excluded?: string[]; required?: boolean }>()
const value = defineModel<string>({ required: true })
const learning = useLearning()
const query = ref('')
const groups = computed(() => {
  const word = query.value.trim().toLowerCase()
  const available = learning.topics.filter(topic => !props.excluded?.includes(topic.id) &&
    (topic.id === value.value || searchKnowledge(topic, word)))
  if (!props.scope) return [{ label: '知识图谱', items: available }]
  const { topicIds, moduleIds } = props.scope
  return [
    { label: '计划知识点', items: available.filter(topic => topicIds.includes(topic.id)) },
    { label: '计划模块内', items: available.filter(topic => !topicIds.includes(topic.id) && moduleIds.includes(topic.moduleId)) },
    { label: '其他知识点', items: available.filter(topic => !topicIds.includes(topic.id) && !moduleIds.includes(topic.moduleId)) },
  ].filter(group => group.items.length)
})
</script>

<template>
  <div class="study-topic-picker">
    <input v-model="query" type="search" aria-label="搜索知识点" placeholder="搜索知识点名称">
    <label>知识点<select v-model="value" aria-label="知识点" :required="required">
      <option value="">请选择知识点</option>
      <optgroup v-for="group in groups" :key="group.label" :label="group.label">
        <option v-for="topic in group.items" :key="topic.id" :value="topic.id">{{ topic.title }}</option>
      </optgroup>
    </select></label>
    <small v-if="!groups.some(group => group.items.length)" role="status">没有匹配的知识点。</small>
  </div>
</template>
