<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { renderWorkbenchMarkdown } from '../../../utils/workbenchMarkdown'
import { copyPrompt } from '../../../utils/copyPrompt'

const props=defineProps<{content:string; streaming?:boolean}>()
const rendered=ref('')
const feedback=ref('')
let timer:number|undefined
function render() { timer=undefined; rendered.value=renderWorkbenchMarkdown(props.content) }
watch(()=>[props.content,props.streaming],()=>{
  if (!props.streaming) { window.clearTimeout(timer); render() }
  else if (timer===undefined) timer=window.setTimeout(render,90)
},{immediate:true})
onBeforeUnmount(()=>window.clearTimeout(timer))
async function click(event:MouseEvent) {
  const button=event.target instanceof Element ? event.target.closest('[data-copy-code]') : null
  if (!button) return
  const code=button.closest('.workbench-code')?.querySelector('code')?.textContent
  if (code!==undefined && code!==null) feedback.value=await copyPrompt(code) ? '代码已复制。' : '复制失败，可手动选择代码复制。'
}
</script>
<template>
  <div class="workbench-markdown">
    <div class="workbench-render" v-html="rendered" @click="click"></div>
    <p v-if="feedback" role="status" class="study-meta">{{ feedback }}</p>
  </div>
</template>
