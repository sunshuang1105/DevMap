<script setup lang="ts">
import { ChevronDown, Search, X } from 'lucide-vue-next'
import { modules } from '../data/modules'
import { STATUS, PRIORITY, type Priority, type Status } from '../types/knowledge'
defineProps<{ showPriority?: boolean }>()
const query = defineModel<string>('query', { required: true })
const moduleId = defineModel<string>('moduleId', { required: true })
const status = defineModel<Status | ''>('status', { required: true })
const priority = defineModel<Priority | ''>('priority', { default: '' })
</script>

<template>
  <div class="topic-filters">
    <label class="search-field">
      <Search :size="17" /><input v-model="query" type="search" placeholder="搜索知识点…" aria-label="搜索知识点" />
      <button v-if="query" class="bare-icon" aria-label="清除搜索" @click="query = ''"><X :size="15" /></button>
    </label>
    <label class="select-field"><select v-model="moduleId" aria-label="知识模块">
      <option value="">全部模块</option><option v-for="module in modules" :key="module.id" :value="module.id">{{ module.title }}</option>
    </select><ChevronDown :size="15" /></label>
    <label class="select-field"><select v-model="status" aria-label="学习状态">
      <option value="">全部状态</option><option v-for="(label, code) in STATUS" :key="code" :value="code">{{ label }}</option>
    </select><ChevronDown :size="15" /></label>
    <label v-if="showPriority" class="select-field"><select v-model="priority" aria-label="优先级">
      <option value="">全部优先级</option><option v-for="(label, code) in PRIORITY" :key="code" :value="code">{{ code }} · {{ label }}</option>
    </select><ChevronDown :size="15" /></label>
  </div>
</template>
