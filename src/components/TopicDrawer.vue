<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onMounted, ref, watch } from 'vue'
import { ArrowUpRight, BookOpen, CalendarPlus, Check, Clock3, Gauge, Maximize2, Minimize2, X } from 'lucide-vue-next'
import LearningPosition from './knowledge/LearningPosition.vue'
import { useLearning } from '../stores/learning'
import { useLearningNavigation } from '../stores/learningNavigation'
import { PRIORITY, STATUS, DOMAIN, type Status, type Topic } from '../types/knowledge'
import type { TeachingMode } from '../types/aiLearning'
import { topicLearningContext } from '../utils/topicLearning'
import { mapsForTopic, MAP_ROUTES } from '../data/knowledge/mapDefinitions'
import '../assets/workbench.css'

const TaskEditor=defineAsyncComponent(()=>import('./study/TaskEditor.vue'))
const AIPromptPanel=defineAsyncComponent(()=>import('./knowledge/AIPromptPanel.vue'))
const LessonWorkspace=defineAsyncComponent(()=>import('./knowledge/workbench/LessonWorkspace.vue'))
const TutorWorkspace=defineAsyncComponent(()=>import('./knowledge/workbench/TutorWorkspace.vue'))
const ExerciseWorkspace=defineAsyncComponent(()=>import('./knowledge/workbench/ExerciseWorkspace.vue'))
const MarkdownContent=defineAsyncComponent(()=>import('./knowledge/workbench/MarkdownContent.vue'))
const WorkbenchFeedback=defineAsyncComponent(()=>import('./knowledge/workbench/WorkbenchFeedback.vue'))
const props=defineProps<{topic:Topic;initialTab?:'notes'|'tutor'}>()
const emit=defineEmits<{select:[id:string];close:[]}>()
const store=useLearning()
const navigation=useLearningNavigation()
const panel=ref<HTMLElement>()
const heading=ref<HTMLElement>()
const textarea=ref<HTMLTextAreaElement>()
const drafts=ref<Record<string,string>>({})
const message=ref('')
const saving=ref(false)
const width=ref(520)
const immersive=ref(false)
const mode=ref<TeachingMode>('system')
const tabs={lesson:'知识讲解',tutor:'AI 导师',exercise:'学习练习',notes:'学习笔记'} as const
type Tab=keyof typeof tabs
const names=Object.keys(tabs) as Tab[]
const tab=ref<Tab>('lesson')
const mountedTabs=ref(new Set<Tab>(['lesson']))
const selected=ref<{question:string;selection:string}>()
const preview=ref(false)
const addingTask=ref(false)
const taskAdded=ref(false)
const context=computed(()=>topicLearningContext(props.topic,store.topics,store.byId))
const prerequisites=computed(()=>context.value.prerequisites)
const nextTopics=computed(()=>[...new Set([...context.value.recommendedTopics,...context.value.nextTopics])])
const mapLinks=computed(()=>mapsForTopic(props.topic.id))
const stage=computed(()=>navigation.displayRound(props.topic.id))
const note=computed({
  get:()=>drafts.value[props.topic.id] ?? props.topic.notes,
  set:value=>{ drafts.value[props.topic.id]=value; message.value='' },
})
function switchTab(value:Tab) {
  mountedTabs.value.add(value)
  tab.value=value
}
function onTabKey(event:KeyboardEvent,key:Tab) {
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return
  event.preventDefault()
  const offset=event.key==='ArrowLeft' ? -1 : 1
  const target=event.key==='Home' ? names[0] : event.key==='End' ? names.at(-1)! : names[(names.indexOf(key)+offset+names.length)%names.length]
  switchTab(target)
  document.getElementById('workbench-tab-'+target)?.focus()
}
function setWidth(value:number) { width.value=Math.max(440,Math.min(960,value)) }
function resize(event:PointerEvent) {
  const handle=event.currentTarget as HTMLElement
  if (handle.hasPointerCapture(event.pointerId)) setWidth(window.innerWidth-event.clientX)
}
async function updateStatus(event:Event) {
  const control=event.target as HTMLSelectElement
  const id=props.topic.id
  const success=await store.update(id,{status:control.value as Status})
  if (!success && props.topic.id===id) control.value=props.topic.status
}
async function saveNote() {
  if (saving.value) return
  const id=props.topic.id
  const value=note.value
  saving.value=true
  try {
    if (await store.update(id,{notes:value})) {
      if (drafts.value[id]===value) delete drafts.value[id]
      if (props.topic.id===id) message.value='笔记已保存'
    } else if (props.topic.id===id) message.value='笔记尚未保存，请稍后重试。'
  } finally { saving.value=false }
}
async function append(text:string) {
  switchTab('notes')
  const value=(note.value ? note.value+'\n\n' : '')+text
  if (value.length>10000) { message.value='笔记已接近 10000 字符上限，请先整理笔记。'; return }
  note.value=value
  await saveNote()
}
function ask(question:string,selection:string) {
  selected.value={question,selection}
  switchTab('tutor')
}
async function focusHeading() {
  message.value=''
  if (props.initialTab) switchTab(props.initialTab)
  await nextTick()
  if (props.initialTab==='notes') textarea.value?.focus()
  else { panel.value?.scrollTo(0,0);heading.value?.focus({preventScroll:true}) }
}
onMounted(focusHeading)
watch(()=>props.topic.id,()=>{
  addingTask.value=taskAdded.value=preview.value=false
  selected.value=undefined
  mountedTabs.value=new Set(['lesson'])
  tab.value='lesson'
  void focusHeading()
})
watch(()=>props.initialTab,()=>void focusHeading())
</script>

<template>
  <aside ref="panel" class="topic-drawer workbench" :class="{ 'workbench-immersive':immersive }"
    :style="{'--workbench-width':width+'px'}" aria-labelledby="drawer-heading" @keydown.esc.stop="immersive ? immersive=false : emit('close')">
    <div v-if="!immersive" class="workbench-resizer" role="separator" aria-orientation="vertical" aria-label="调整学习面板宽度"
      :aria-valuemin="440" :aria-valuemax="960" :aria-valuenow="width" tabindex="0"
      @pointerdown="($event.currentTarget as HTMLElement).setPointerCapture($event.pointerId)" @pointermove="resize"
      @keydown.left.prevent="setWidth(width+40)" @keydown.right.prevent="setWidth(width-40)"></div>
    <header class="drawer-top">
      <span><BookOpen :size="17" />知识学习工作台</span>
      <div class="workbench-toolbar">
        <button class="icon-button" :aria-label="immersive?'返回快速详情':'沉浸学习模式'" :title="immersive?'返回快速详情':'沉浸学习模式'" @click="immersive=!immersive">
          <Minimize2 v-if="immersive" :size="17" /><Maximize2 v-else :size="17" />
        </button>
        <button class="icon-button" aria-label="关闭详情" @click="emit('close')"><X :size="20" /></button>
      </div>
    </header>
    <div class="drawer-content">
      <h2 id="drawer-heading" ref="heading" tabindex="-1">{{topic.title}}</h2>
      <p class="study-meta">{{topic.domains?.map(domain=>DOMAIN[domain]).join(' · ') || context.module?.title}}<template v-if="topic.english && topic.english!==topic.title"> · {{topic.english}}</template></p>
      <div class="drawer-meta"><span class="priority-badge" :title="PRIORITY[topic.priority]">{{topic.priority}}</span>
        <span><Gauge :size="14" />{{topic.difficulty}}</span><span><Clock3 :size="14" />{{topic.estimatedMinutes}} 分钟</span>
      </div>
      <div class="workbench-topic-actions">
        <label for="detail-status">学习状态</label>
        <select id="detail-status" :value="topic.status" :disabled="!store.ready || store.busy" @change="updateStatus">
          <option v-for="(label,code) in STATUS" :key="code" :value="code">{{label}}</option>
        </select>
        <button class="study-button" @click="addingTask=true;taskAdded=false"><CalendarPlus :size="16" />加入学习计划</button>
        <RouterLink class="text-button" :to="{name:'ai-settings'}">AI 用量与设置</RouterLink>
        <span v-if="taskAdded" class="study-copy-success" role="status">已加入学习计划</span>
      </div>
      <div class="workbench-tabs" role="tablist" aria-label="学习工作台">
        <button v-for="(label,key) in tabs" :id="'workbench-tab-'+key" :key="key" type="button" role="tab"
          :aria-selected="tab===key" :tabindex="tab===key ? 0 : -1" :aria-controls="'workbench-panel-'+key"
          @click="switchTab(key)" @keydown="onTabKey($event,key)">{{label}}</button>
      </div>
      <div v-show="tab==='lesson'" id="workbench-panel-lesson" role="tabpanel" aria-labelledby="workbench-tab-lesson">
        <LessonWorkspace :key="topic.id+':'+mode" :topic-id="topic.id" :mode="mode" :stage="stage" :active="tab==='lesson'"
          @mode="mode=$event" @ask="ask" @note="append">
          <details class="workbench-support"><summary>知识摘要与学习要点</summary><p>{{topic.description}}</p><ul><li v-for="item in topic.content" :key="item">{{item}}</li></ul></details>
          <details v-if="context.references.length" class="workbench-support">
            <summary>官方资料与版本</summary>
            <ul><li v-for="item in context.references" :key="item.url"><a :href="item.url" target="_blank" rel="noopener noreferrer">{{item.title}}</a></li></ul>
          </details>
        </LessonWorkspace>
        <WorkbenchFeedback :key="topic.id" :topic-id="topic.id" :stage="stage" @select="emit('select',$event)" />
        <details class="workbench-support"><summary>前置与关联知识</summary>
          <LearningPosition :key="topic.id" :topic="topic" @select="emit('select',$event)" />
          <div class="relation-links">
            <button v-for="item in [...new Map([...prerequisites,...nextTopics].map(item=>[item.id,item])).values()]" :key="item.id" @click="emit('select',item.id)">{{item.title}}<ArrowUpRight :size="13" /></button>
          </div>
          <div class="study-chips">
            <RouterLink v-for="item in mapLinks" :key="item.id" :to="{name:MAP_ROUTES[item.id],query:{focus:topic.id}}">{{item.title}} <ArrowUpRight :size="13" /></RouterLink>
          </div>
        </details>
        <details class="workbench-support"><summary>复制提示词到其他 AI 工具</summary><AIPromptPanel :key="topic.id" :default-prompt="context.prompt()" /></details>
      </div>
      <div v-show="tab==='tutor'" id="workbench-panel-tutor" role="tabpanel" aria-labelledby="workbench-tab-tutor">
        <TutorWorkspace v-if="mountedTabs.has('tutor')" :key="topic.id" :topic-id="topic.id" :stage="stage" :mode="mode" :status="topic.status"
          :selected="selected" @note="append" />
      </div>
      <div v-show="tab==='exercise'" id="workbench-panel-exercise" role="tabpanel" aria-labelledby="workbench-tab-exercise">
        <ExerciseWorkspace v-if="mountedTabs.has('exercise')" :key="topic.id" :topic="topic" :stage="stage" @note="append" />
      </div>
      <section v-show="tab==='notes'" id="workbench-panel-notes" class="drawer-notes workbench-section" role="tabpanel" aria-labelledby="workbench-tab-notes">
        <div class="workbench-toolbar"><label for="topic-note">个人学习笔记</label><button class="study-button" :aria-pressed="preview" @click="preview=!preview">{{preview?'编辑 Markdown':'预览 Markdown'}}</button></div>
        <MarkdownContent v-if="preview" :content="note" />
        <textarea v-else id="topic-note" ref="textarea" v-model="note" rows="10" maxlength="10000" placeholder="用 Markdown 记录理解、例子和待复习问题…"></textarea>
        <div class="note-actions"><button class="primary-button" :disabled="note===topic.notes||!store.ready||store.busy||saving" @click="saveNote">保存笔记</button>
          <span v-if="message" role="status"><Check :size="15" />{{message}}</span><span v-else-if="note!==topic.notes">有未保存的修改</span></div>
        <p v-if="store.error" class="drawer-error" role="alert">{{store.error}}</p>
      </section>
    </div>
    <TaskEditor v-if="addingTask" :topic-id="topic.id" @saved="taskAdded=true" @close="addingTask=false" />
  </aside>
</template>
