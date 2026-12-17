<script setup lang="ts">
import { computed, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AlertCircle } from 'lucide-vue-next'
import AppShell from './components/AppShell.vue'
import TopicDrawer from './components/TopicDrawer.vue'
import { useLearning } from './stores/learning'
import { graphFullscreenTarget } from './composables/useGraphFullscreen'

const route = useRoute()
const router = useRouter()
const store = useLearning()
const selected = computed(() => typeof route.query.topic === 'string' ? store.byId.get(route.query.topic) : undefined)
let opener: HTMLElement | undefined
async function select(id?: string, section?: 'notes' | 'tutor') {
  const query = { ...route.query }
  if (id) {
    if (!selected.value && document.activeElement instanceof HTMLElement) opener = document.activeElement
    query.topic = id
  } else delete query.topic
  if (section) query.section = section
  else delete query.section
  await router.replace({ query })
  if (!id) {
    await nextTick()
    opener?.focus({ preventScroll: true })
    opener = undefined
  }
}
</script>

<template>
  <AppShell>
    <p v-if="store.error" class="storage-alert" role="alert"><AlertCircle :size="17" />{{ store.error }}</p>
    <p v-if="route.query.topic && !selected" class="storage-alert" role="status">
      找不到该知识点。<button class="text-button" @click="select()">关闭提示</button>
    </p>
    <RouterView v-slot="{ Component }">
      <component :is="Component" v-on="route.name === 'progress' ? {} : { select }" />
    </RouterView>
  </AppShell>
  <Teleport :to="graphFullscreenTarget ?? 'body'">
    <TopicDrawer v-if="selected" :topic="selected" :initial-tab="route.query.section === 'notes' ? 'notes' : route.query.section === 'tutor' ? 'tutor' : undefined" @select="select" @close="select()" />
  </Teleport>
</template>
