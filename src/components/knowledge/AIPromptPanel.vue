<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Check, Copy, RotateCcw, Sparkles } from 'lucide-vue-next'
import { copyPrompt } from '../../utils/copyPrompt'

const props = defineProps<{ defaultPrompt: string }>()
const editor = ref<HTMLTextAreaElement>()
const draft = ref<string>()
const prompt = computed(() => draft.value ?? props.defaultPrompt)
const copying = ref(false)
const feedback = ref<'copied' | 'failed'>()

function edit(event: Event) {
  draft.value = (event.target as HTMLTextAreaElement).value
  feedback.value = undefined
}

async function reset() {
  draft.value = undefined
  feedback.value = undefined
  await nextTick()
  editor.value?.scrollTo(0, 0)
}

async function copy() {
  const field = editor.value
  if (!field || !prompt.value.trim() || copying.value) return
  const text = field.value
  copying.value = true
  feedback.value = undefined
  try {
    const copied = await copyPrompt(text, field)
    if (field.isConnected && field.value === text) feedback.value = copied ? 'copied' : 'failed'
  } finally {
    copying.value = false
  }
}
</script>

<template>
  <section class="drawer-section ai-prompt-panel" aria-labelledby="ai-prompt-heading">
    <h3 id="ai-prompt-heading"><Sparkles :size="17" />AI 辅助学习</h3>
    <p id="ai-prompt-help">复制以下提示词，发送给 AI，即可开始针对当前知识点的系统学习。</p>

    <div class="prompt-field">
      <label for="ai-learning-prompt">提示词预览（可直接编辑）</label>
      <textarea id="ai-learning-prompt" ref="editor" :value="prompt" aria-describedby="ai-prompt-help" spellcheck="false" @input="edit"></textarea>
    </div>

    <div class="prompt-actions">
      <button type="button" class="primary-button" :disabled="!prompt.trim()" :aria-busy="copying" @click="copy">
        <Copy :size="16" />复制提示词
      </button>
      <button type="button" class="prompt-reset" @click="reset"><RotateCcw :size="15" />重新生成默认提示词</button>
    </div>
    <div v-if="feedback === 'copied'" class="prompt-feedback" role="status"><Check :size="16" />提示词已复制</div>
    <div v-else-if="feedback === 'failed'" class="prompt-feedback prompt-error" role="alert">
      自动复制失败。请手动复制已选中的提示词（Ctrl+C 或 ⌘C，也可长按后选择「复制」）。
    </div>
  </section>
</template>

<style scoped>
.prompt-field { display: grid; min-width: 0; gap: 6px; margin-top: 12px; }
.prompt-field label { font-size: .8125rem; font-weight: 650; }
.prompt-field textarea {
  display: block;
  width: 100%;
  min-width: 0;
  height: 10rem;
  min-height: 6rem;
  max-height: 20rem;
  resize: vertical;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface-soft);
  color: inherit;
  font-size: .875rem;
  line-height: 1.6;
}
.prompt-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.prompt-reset {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 38px;
  padding: 6px 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font-size: .8125rem;
}
.prompt-reset:hover { background: var(--accent-wash); }
.prompt-feedback { display: flex; align-items: center; gap: 5px; margin-top: 9px; color: var(--prompt-success, #217456); font-size: .8125rem; line-height: 1.55; }
.prompt-error { color: var(--prompt-error, #a23734); }
</style>
