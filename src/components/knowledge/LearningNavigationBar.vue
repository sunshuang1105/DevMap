<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, Compass, Copy, Crosshair, ListOrdered, Play, Plus, RotateCcw } from 'lucide-vue-next'
import { navigationRoutes } from '../../data/learningRoutes'
import { useLearningNavigation, type GraphMode } from '../../stores/learningNavigation'
import { useLearning } from '../../stores/learning'
import { STAGES } from '../../types/planning'
import { topicLearningContext } from '../../utils/topicLearning'
import { copyPrompt } from '../../utils/copyPrompt'
import TaskEditor from '../study/TaskEditor.vue'
import StudyDialog from '../study/StudyDialog.vue'
import GraphSearch from '../GraphSearch.vue'
import { searchKnowledge } from '../../data/knowledge/registry'

const emit = defineEmits<{ mode:[value:GraphMode]; start:[id:string]; locate:[id:string] }>()
const nav = useLearningNavigation()
const learning = useLearning()
const customOpen = ref(false)
const customDraft = ref<string[]>([])
const query = ref('')
const adding = ref<typeof nav.primary>()
const copied = ref('')
const prompt = ref('')
const topic = computed(()=>learning.byId.get(nav.primary?.id ?? ''))
const results = computed(()=>query.value.trim() ? learning.topics.filter(item=>searchKnowledge(item,query.value)).slice(0,8) : [])
function editCustom() {
  customDraft.value = [...nav.custom]
  query.value = ''
  customOpen.value = true
}
function pickCustom(id:string) {
  if (!customDraft.value.includes(id)) customDraft.value.push(id)
  query.value = ''
}
function setGoal(event: Event) {
  const control = event.target as HTMLSelectElement
  const value = control.value
  if (value === 'custom' && nav.goalId !== 'custom') {
    control.value = nav.goalId
    editCustom()
  } else nav.goal = value
}
async function copy() {
  if (!topic.value) return
  const value = topicLearningContext(topic.value,learning.topics,learning.byId).prompt()
  if (await copyPrompt(value)) copied.value = '提示词已复制。'
  else { prompt.value = value; copied.value = '复制失败，可在弹窗中手动复制。' }
}
const modes = [{id:'explore',label:'全局探索',icon:Compass},{id:'route',label:'学习路线',icon:ListOrdered},{id:'focus',label:'专注学习',icon:Crosshair}] as const
</script>

<template>
  <section class="learn-nav" aria-label="学习导航">
    <div class="learn-nav-top">
      <div class="learn-settings">
        <label>学习目标 <select aria-label="学习目标" :value="nav.goalId" @change="setGoal"><option v-for="item in navigationRoutes" :key="item.id" :value="item.id">{{ item.label }}</option></select></label>
        <button v-if="nav.goalId==='custom'" class="nav-action" @click="editCustom">编辑目标知识</button>
        <label v-if="['fullstack-intro','ai-fullstack'].includes(nav.goalId)">后端分支 <select v-model="nav.branch" aria-label="后端分支"><option value="java">Java / Spring Boot</option><option value="node">Node.js / Express</option></select></label>
        <label>轮次 <select v-model="nav.round" aria-label="学习轮次"><option v-for="(label,key) in STAGES" :key="key" :value="key">{{ label }}</option></select></label>
        <label v-if="!nav.plan" class="learn-budget">每日 <input type="number" :value="nav.minutes" min="5" max="1440" aria-label="每日学习时间（分钟）"
          @change="nav.minutes = Math.round(Math.max(5,Math.min(1440,Number(($event.target as HTMLInputElement).value) || 60)))"> 分钟</label>
        <span v-else class="learn-budget">计划剩余 {{ nav.result.budget }} 分钟</span>
      </div>
      <div class="learn-modes" aria-label="图谱视图">
        <button v-for="item in modes" :key="item.id" :aria-pressed="nav.mode===item.id" @click="emit('mode',item.id)"><component :is="item.icon" :size="15" />{{ item.label }}</button>
      </div>
    </div>
    <div class="learn-nav-bottom">
      <div v-if="nav.currentStage" class="learn-progress">
        <span>当前阶段</span><strong>{{ nav.currentStage.title }}</strong>
        <progress :value="nav.currentStage.done" :max="nav.currentStage.total || 1" aria-label="当前阶段进度"></progress><small>{{ nav.currentStage.done }}/{{ nav.currentStage.total }}</small>
      </div>
      <div v-if="topic && nav.primary" class="learn-pick">
        <span>{{ nav.primary.task ? (nav.primary.task.date === nav.today ? '今日计划' : '继续计划') : nav.primary.kind === 'review' ? '优先巩固' : '下一步' }}</span>
        <strong>{{ topic.title }}</strong><small>{{ nav.primary.minutes }} 分钟 · {{ STAGES[nav.primary.round] }}</small>
        <p>{{ nav.primary.reason }}</p>
      </div>
      <p v-else class="learn-message">{{ nav.result.error || (nav.goalId === 'custom' && !nav.custom.length ? '先添加要学习的知识点。' : nav.result.message) }}</p>
      <div class="learn-actions">
        <button v-if="topic" class="nav-action accent" @click="emit('start',topic.id)"><Play :size="14" />开始学习</button>
        <button class="nav-action" @click="emit('mode','route')"><ArrowRight :size="14" />查看完整路线</button>
        <button v-if="topic" class="nav-action icon-only" aria-label="定位推荐节点" title="定位推荐节点" @click="emit('locate',topic.id)"><Crosshair :size="16" /></button>
        <button v-if="topic" class="nav-action icon-only" aria-label="复制 AI 学习提示词" title="复制 AI 学习提示词" @click="copy"><Copy :size="16" /></button>
        <button v-if="nav.primary && !nav.primary.task" class="nav-action icon-only" aria-label="加入学习计划" title="加入学习计划" @click="adding=nav.primary"><Plus :size="18" /></button>
        <RouterLink v-if="nav.primary?.task" class="nav-action" :to="{name:'study-plan'}">查看今日任务</RouterLink>
        <button v-if="nav.result.availableNew.length>1 && nav.primary?.kind==='new'" class="nav-action icon-only" aria-label="更换推荐" title="更换推荐" @click="nav.changeRecommendation"><RotateCcw :size="15" /></button>
      </div>
    </div>
    <p v-if="copied || nav.error || (nav.result.error && nav.primary)" class="learn-message" role="status">{{ nav.error || nav.result.error || copied }}</p>
    <details v-if="nav.items.length>1" class="learn-more"><summary>同时建议 {{ nav.items.length-1 }} 项</summary>
      <ul><li v-for="item in nav.items.slice(1)" :key="item.id"><button class="text-button" @click="emit('start',item.id)">{{ learning.byId.get(item.id)?.title }}</button> · {{ item.minutes }} 分钟 · {{ item.reason }}</li></ul>
    </details>
    <TaskEditor v-if="adding" :topic-id="adding.id" :plan-id="nav.plan?.id" :stage="adding.round" :minutes="adding.minutes"
      :suggested-type="adding.kind==='review'?'review':adding.round==='overview'?'overview':adding.round==='apply'?'practice':'learn'"
      :deduplicate="true" @close="adding=undefined" @saved="copied='已加入学习计划。'" />
    <StudyDialog v-if="customOpen" title="自定义学习目标" @close="customOpen=false">
      <div class="study-form">
        <GraphSearch v-model="query" :results="results" @choose="pickCustom" />
        <ul class="learn-custom-list"><li v-for="id in customDraft" :key="id">{{ learning.byId.get(id)?.title }} <button class="nav-action" @click="customDraft=customDraft.filter(item=>item!==id)">移除</button></li></ul>
        <button class="primary-button" :disabled="!customDraft.length" @click="nav.custom=customDraft; nav.goal='custom'; customOpen=false">保存学习目标</button>
      </div>
    </StudyDialog>
    <StudyDialog v-if="prompt" title="AI 学习提示词" @close="prompt=''"><textarea class="learn-prompt" :value="prompt" rows="10" readonly aria-label="手动复制提示词"></textarea></StudyDialog>
  </section>
</template>
