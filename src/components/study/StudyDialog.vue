<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { X } from 'lucide-vue-next'
defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <dialog ref="dialog" class="study-dialog" :aria-label="title" @cancel.prevent="emit('close')" @keydown.esc.stop>
    <header class="study-dialog-head"><h2>{{ title }}</h2><button type="button" class="icon-button" aria-label="关闭窗口" @click="emit('close')"><X :size="20" /></button></header>
    <div class="study-dialog-content"><slot /></div>
  </dialog>
</template>
