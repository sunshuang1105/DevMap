<script setup lang="ts">
import type { Component } from 'vue'
defineProps<{ items: { label: string; value: string | number; icon: Component; tone?: string }[] }>()
</script>
<template>
  <div class="stat-grid">
    <div v-for="item in items" :key="item.label" class="stat-card">
      <span class="metric-icon" :class="item.tone"><component :is="item.icon" :size="20" /></span>
      <span><small>{{ item.label }}</small><strong>{{ item.value }}</strong></span>
    </div>
  </div>
</template>
