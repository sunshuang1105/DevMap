<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { localLessons } from '../../../data/localLessons'
import type { AIStatus, Lesson, TeachingMode } from '../../../types/aiLearning'
import { MODES } from '../../../types/aiLearning'
import type { LearningStage } from '../../../types/planning'
import { learningAI, LearningApiError, readableError } from '../../../services/aiLearningApi'
import MarkdownContent from './MarkdownContent.vue'

const props=defineProps<{topicId:string;stage:LearningStage;mode:TeachingMode;active:boolean}>()
const emit=defineEmits<{ mode:[TeachingMode]; ask:[question:string,selection:string]; note:[string] }>()
const lesson=ref<Lesson|null>(null)
const config=ref<AIStatus>()
const partial=ref('')
const notice=ref('')
const loading=ref(true)
const busy=ref(false)
const waiting=ref(false)
const article=ref<HTMLElement>()
const selection=ref<{text:string;x:number;y:number}>()
const local=computed(()=>localLessons[props.topicId])
let request:AbortController|undefined
let poll:number|undefined
let disposed=false
let autoAttempted=false

function follow() {
  waiting.value=true
  poll=window.setTimeout(()=>void load(),1100)
}
async function load() {
  if (disposed || busy.value) return
  request?.abort()
  const current=new AbortController()
  request=current
  try {
    const [available,cached]=await Promise.allSettled([learningAI.config(current.signal),learningAI.lesson(props.topicId,props.mode,current.signal)])
    if (current.signal.aborted) return
    if (available.status==='fulfilled') config.value=available.value
    if (cached.status==='fulfilled') {
      lesson.value=cached.value.lesson
      waiting.value=false
      if (cached.value.generating && !cached.value.lesson) { follow(); return }
      if (props.active && !lesson.value && config.value?.configured && config.value.settings.autoGenerate && !autoAttempted &&
        (props.mode!=='deep' || config.value.settings.allowDeep)) {
        autoAttempted=true
        void generate()
      }
    } else notice.value=readableError(cached.reason)
  } finally {
    if (!current.signal.aborted) loading.value=false
  }
}
async function generate(force=false) {
  if (busy.value || waiting.value || !config.value?.configured) return
  if (force && !window.confirm('重新生成将发起一次模型请求。新教程完整生成后才会替换当前讲解。')) return
  request?.abort()
  const current=new AbortController()
  request=current
  busy.value=true
  partial.value=notice.value=''
  try {
    const result=await learningAI.generate(props.topicId,{mode:props.mode,stage:props.stage,force},current.signal,delta=>{
      if (!current.signal.aborted) partial.value+=delta
    })
    if (!current.signal.aborted) { lesson.value=result; partial.value='' }
  } catch (error) {
    if (!disposed) {
      if (error instanceof LearningApiError && error.code==='running') follow()
      else notice.value=current.signal.aborted ? '已停止生成，临时内容未保存。' : readableError(error)
    }
  } finally { busy.value=false; loading.value=false }
}
async function remove() {
  if (!window.confirm('删除当前教学模式的已保存讲解？')) return
  try {
    await learningAI.deleteLesson(props.topicId,props.mode)
    if (!disposed) lesson.value=null
  } catch (error) { notice.value=readableError(error) }
}
function readSelection() {
  const range=window.getSelection()
  const text=range?.toString().trim()
  if (!props.active || !article.value || !text || !range?.anchorNode || !range.focusNode ||
    !article.value.contains(range.anchorNode) || !article.value.contains(range.focusNode) || !range.rangeCount) {
    selection.value=undefined
    return
  }
  const box=range.getRangeAt(0).getBoundingClientRect()
  selection.value={text:text.slice(0,2500),x:Math.max(8,Math.min(box.left,window.innerWidth-270)),y:Math.min(window.innerHeight-110,Math.max(8,box.bottom+7))}
}
function useSelection(question?:string) {
  const value=selection.value?.text
  if (!value) return
  if (question) emit('ask',question,value)
  else emit('note',value)
  window.getSelection()?.removeAllRanges()
  selection.value=undefined
}
watch(()=>props.active,active=>{
  if (!active) selection.value=undefined
  else if (!loading.value && !lesson.value && !autoAttempted && !waiting.value) void load()
})
onMounted(()=>{
  document.addEventListener('selectionchange',readSelection)
  void load()
})
onBeforeUnmount(()=>{
  disposed=true
  request?.abort()
  window.clearTimeout(poll)
  document.removeEventListener('selectionchange',readSelection)
})
</script>
<template>
  <section class="workbench-section" aria-label="知识讲解">
    <div class="workbench-toolbar">
      <label>教学深度 <select :value="mode" aria-label="教学深度" @change="emit('mode',($event.target as HTMLSelectElement).value as TeachingMode)">
        <option v-for="(label,id) in MODES" :key="id" :value="id">{{label}}</option>
      </select></label>
      <button v-if="busy" class="study-button" @click="request?.abort()">停止生成</button>
      <button v-else-if="lesson && config?.configured && (mode!=='deep'||config.settings.allowDeep)" class="study-button" @click="generate(true)">重新生成</button>
      <button v-else-if="!lesson && config?.configured && !waiting && (mode!=='deep'||config.settings.allowDeep)" class="primary-button" @click="generate()">生成讲解</button>
      <button v-if="lesson && !busy" class="study-button" @click="remove">删除缓存</button>
    </div>
    <p v-if="loading || waiting || busy" class="study-meta" role="status">{{waiting?'已有相同教程正在生成，正在等待…':busy?'正在生成讲解…':'正在读取讲解缓存…'}}</p>
    <p v-if="notice" class="study-error" role="status">{{notice}} <button v-if="!config && !loading" class="text-button" @click="load">重试连接</button></p>
    <p v-if="config && !config.configured" class="study-meta">模型未配置。完成后端模型配置后可生成教程和向导师提问。</p>
    <p v-else-if="mode==='deep' && config && !config.settings.allowDeep" class="study-meta">用量设置已关闭深度教程生成。</p>
    <article ref="article" class="workbench-lesson-reading" @scroll.capture="selection=undefined">
      <template v-if="busy && partial">
        <MarkdownContent :content="partial" streaming />
        <details v-if="lesson" class="workbench-incomplete">
          <summary>查看上一版完整讲解</summary><MarkdownContent :content="lesson.content" />
        </details>
      </template>
      <template v-else-if="lesson">
        <p class="study-meta">AI 讲解 · {{lesson.model}} · {{new Date(lesson.generatedAt).toLocaleDateString('zh-CN')}}</p>
        <MarkdownContent :content="lesson.content" />
      </template>
      <template v-else-if="local">
        <p class="study-meta">DevMap 内置教程</p>
        <MarkdownContent :content="local" />
      </template>
      <details v-if="!busy && partial" class="workbench-incomplete">
        <summary>查看未完成的临时输出</summary><MarkdownContent :content="partial" />
      </details>
    </article>
    <div v-if="selection && active" class="workbench-selection" role="group" aria-label="选中文本操作" :style="{left:selection.x+'px',top:selection.y+'px'}" @pointerdown.prevent>
      <button @click="useSelection('解释这段内容。')">解释这段内容</button>
      <button @click="useSelection('用简单的话说明这段内容。')">用简单的话说明</button>
      <button @click="useSelection('为选中内容举一个实际例子。')">举例说明</button>
      <button @click="useSelection('逐行解释选中的代码及执行结果。')">逐行解释代码</button>
      <button @click="useSelection()">加入笔记</button>
    </div>
    <slot />
  </section>
</template>
