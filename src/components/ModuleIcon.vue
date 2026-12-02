<script setup lang="ts">
import { Atom, Braces, CodeXml, Database, FolderKanban, Globe, Layers3, Network, Shield, Sparkles, Wrench, Zap } from 'lucide-vue-next'
import type { KnowledgeModule } from '../types/knowledge'
const icons = { Atom, Braces, CodeXml, Database, FolderKanban, Globe, Layers3, Network, Shield, Sparkles, Wrench, Zap }
defineProps<{ module: KnowledgeModule; size?: number }>()
</script>

<template>
  <span class="module-icon" :style="{ '--module': module.color }" aria-hidden="true">
    <component :is="icons[module.icon as keyof typeof icons] ?? Layers3" :size="size ?? 19" :stroke-width="1.9" />
  </span>
</template>
