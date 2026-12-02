<script setup lang="ts">
import { STATUS, type Status } from '../types/knowledge'
defineProps<{ status: Status }>()
</script>
<template><span class="status-label" :data-status="status"><i></i>{{ STATUS[status] }}</span></template>
