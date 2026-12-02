<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Search, X } from 'lucide-vue-next'
import type { Topic } from '../types/knowledge'
import { mapsForTopic } from '../data/knowledge/mapDefinitions'

const props = defineProps<{ results: Topic[] }>()
const emit = defineEmits<{ choose: [id: string] }>()
const query = defineModel<string>({ required: true })
const open = ref(false)
const index = ref(0)
const list = computed(() => props.results.slice(0, 7))
const showing = computed(() => open.value && Boolean(query.value.trim()))
watch(query, () => { index.value = 0 })

function select(id: string) {
  emit('choose', id)
  open.value = false
}
function keyboard(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    if (showing.value) {
      event.stopPropagation()
      event.preventDefault()
    }
    open.value = false
    return
  }
  if (event.key === 'Enter' && list.value[index.value]) {
    event.preventDefault()
    select(list.value[index.value].id)
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!showing.value) { open.value = true; return }
    index.value = Math.max(0, Math.min(list.value.length - 1, index.value + (event.key === 'ArrowDown' ? 1 : -1)))
  }
}
</script>

<template>
  <div class="network-search" @focusout="!($event.currentTarget as HTMLElement).contains($event.relatedTarget as Node) && (open = false)">
    <label class="search-field">
      <Search :size="17" />
      <input v-model="query" type="search" aria-label="搜索知识点" placeholder="搜索知识点…" autocomplete="off"
        :aria-controls="showing ? 'graph-search-results' : undefined" @focus="open = true" @input="open = true" @keydown="keyboard" />
      <button v-if="query" type="button" class="bare-icon" aria-label="清除搜索" @click="query = ''"><X :size="14" /></button>
    </label>
    <div v-if="showing" id="graph-search-results" class="network-search-results">
      <p v-if="!list.length" role="status">当前筛选下没有匹配的知识点。</p>
      <button v-for="(topic, i) in list" :key="topic.id" type="button" :class="{ 'keyboard-current': i === index }" @click="select(topic.id)">
        <span>{{ topic.title }}<small class="graph-search-maps">{{ mapsForTopic(topic.id).map(map => map.rootLabel).join(' · ') }}</small></span><small>{{ topic.priority }}</small>
      </button>
    </div>
  </div>
</template>
