<script setup lang="ts">
import { computed } from 'vue'
import { CalendarDays, History, NotebookPen } from 'lucide-vue-next'
import { useLearning } from '../stores/learning'
import PageIntro from '../components/PageIntro.vue'
import StatusLabel from '../components/StatusLabel.vue'

const store = useLearning()
const emit = defineEmits<{ select: [id: string] }>()
const dateFormat = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
const timeFormat = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
const groups = computed(() => {
  const dates = new Map<string, typeof store.activity>()
  for (const entry of store.activity) {
    const day = dateFormat.format(new Date(entry.at))
    const group = dates.get(day) ?? []
    group.push(entry)
    dates.set(day, group)
  }
  return dates
})
</script>

<template>
  <PageIntro title="学习记录" description="回顾学习状态更新和笔记保存记录。" />
  <section class="panel activity-panel">
    <div v-if="!store.activity.length" class="inline-empty">
      <History :size="32" /><h2>暂无学习记录</h2><p>在地图或清单中更新状态、保存笔记后，这里会自动记录。</p>
      <RouterLink class="primary-button" :to="{ name: 'map' }">打开前端地图</RouterLink>
    </div>
    <section v-for="[day, entries] in groups" :key="day" class="activity-group">
      <h2><CalendarDays :size="17" />{{ day }}</h2>
      <div v-for="entry in entries" :key="entry.id" class="activity-row">
        <time :datetime="entry.at">{{ timeFormat.format(new Date(entry.at)) }}</time>
        <button class="topic-title-button" @click="emit('select', entry.topicId)">{{ store.byId.get(entry.topicId)?.title }}</button>
        <StatusLabel v-if="entry.kind === 'status' && entry.status" :status="entry.status" />
        <span v-else class="activity-note"><NotebookPen :size="15" />保存笔记</span>
      </div>
    </section>
  </section>
</template>
