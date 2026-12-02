<script setup lang="ts">
import { computed } from 'vue'
import { Moon, Sun } from 'lucide-vue-next'
import { useTheme } from '../stores/theme'

const theme = useTheme()
const label = computed(() => theme.theme === 'dark' ? '切换浅色模式' : '切换深色模式')
</script>

<template>
  <button class="icon-button theme-toggle" type="button" :aria-label="label" :title="label" @click="theme.toggle">
    <Sun v-if="theme.theme === 'dark'" :size="17" aria-hidden="true" />
    <Moon v-else :size="17" aria-hidden="true" />
  </button>
</template>
