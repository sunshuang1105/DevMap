<script setup lang="ts">
import { computed, ref } from 'vue'
import { BookOpen, CalendarPlus, Copy, GitBranch, MapPin, MessageCircle } from 'lucide-vue-next'
import { useLearning } from '../stores/learning'
import { scenarios } from '../data/knowledge/scenarios'
import { mapsForTopic, MAP_ROUTES } from '../data/knowledge/mapDefinitions'
import { topicLearningContext } from '../utils/topicLearning'
import { copyPrompt } from '../utils/copyPrompt'
import StudyDialog from '../components/study/StudyDialog.vue'
import TaskEditor from '../components/study/TaskEditor.vue'

const emit = defineEmits<{ select: [id: string, section?: 'tutor'] }>()
const learning = useLearning()
const scenarioId = ref(scenarios[0].id)
const index = ref(0)
const feedback = ref('')
const draft = ref('')
const preview = ref(false)
const editor = ref<HTMLTextAreaElement>()
const adding = ref<string>()
const scenario = computed(() => scenarios.find(item => item.id === scenarioId.value)!)
const current = computed(() => scenario.value.steps[index.value])
function selectScenario(id: string) {
  scenarioId.value = id
  index.value = 0
  feedback.value = ''
}
function location(id: string) {
  const maps = mapsForTopic(id)
  const target = maps.find(map => map.id === scenario.value.map) ?? maps.find(map => map.id !== 'fullstack') ?? maps[0]
  return { name: MAP_ROUTES[target.id], query: { focus: id } }
}
function showPrompt(text: string) {
  feedback.value = ''
  draft.value = text
  preview.value = true
}
function combinedPrompt() {
  const data = scenario.value
  return '你是全栈导师。请按步骤讲解「' + data.title + '」，先解释整体数据流、边界和失败分支，再逐步用最小代码或配置验证。每步先提问，等我尝试后再反馈。\n\n' +
    data.intro + '\n\n' + data.steps.map((item, i) => (i + 1) + '. ' + item.title + (item.branch ? '（' + item.branch + '）' : '') + '：' +
      item.description + ' 对应：' + item.topicIds.map(id => learning.byId.get(id)?.title).join('、')).join('\n') +
    '\n\n请标出可选组件、真实依赖、输入输出和状态变化，最后给一道能验证本流程的练习。'
}
async function copyTopic(id: string) {
  const topic = learning.byId.get(id)
  if (!topic) return
  const prompt = topicLearningContext(topic, learning.topics, learning.byId).prompt()
  if (await copyPrompt(prompt)) feedback.value = '已复制 ' + topic.title + ' 提示词。'
  else showPrompt(prompt)
}
async function copyDraft() {
  feedback.value = await copyPrompt(draft.value, editor.value) ? '提示词已复制。' : '复制失败，请手动复制选中的内容。'
}
</script>

<template>
  <div class="system-flow-page">
    <header class="page-intro"><div><h1>系统运行流程</h1><p>沿真实业务链路了解请求、状态和数据如何穿过不同技术边界。</p></div></header>
    <div class="flow-tabs" aria-label="业务场景">
      <button v-for="item in scenarios" :key="item.id" class="study-button" :aria-pressed="scenario.id === item.id" @click="selectScenario(item.id)">{{ item.title }}</button>
    </div>
    <section class="panel flow-board">
      <div class="flow-board-header"><div><h2><GitBranch :size="19" />{{ scenario.title }}</h2><p>{{ scenario.intro }}</p></div>
        <button class="primary-button" @click="showPrompt(combinedPrompt())"><Copy :size="16" />跨领域综合讲解</button>
      </div>
      <div class="flow-columns">
        <ol class="flow-steps" aria-label="流程步骤">
          <li v-for="(item, i) in scenario.steps" :key="item.title" :class="{ 'flow-branch': item.branch }">
            <button :aria-current="index === i ? 'step' : undefined" @click="index = i; feedback = ''">
              <span class="flow-step-index">{{ i + 1 }}</span><span>{{ item.title }}<small v-if="item.branch">{{ item.branch }}</small></span>
            </button>
          </li>
        </ol>
        <div class="flow-detail">
          <h3>{{ current.title }}</h3><p>{{ current.description }}</p>
          <article v-for="id in current.topicIds" :key="id" class="flow-topic">
            <button class="topic-title-button" @click="emit('select', id)"><BookOpen :size="16" /> {{ learning.byId.get(id)?.title }}</button>
            <div>
              <RouterLink class="study-button" :to="location(id)"><MapPin :size="15" />定位图谱</RouterLink>
              <button class="study-button" @click="emit('select', id, 'tutor')"><MessageCircle :size="15" />向 AI 导师提问</button>
              <button class="study-button" @click="copyTopic(id)"><Copy :size="15" />复制 AI 提示词</button>
              <button class="study-button" @click="adding = id"><CalendarPlus :size="15" />加入学习计划</button>
            </div>
          </article>
          <p v-if="feedback && !preview" role="status">{{ feedback }}</p>
        </div>
      </div>
    </section>
    <TaskEditor v-if="adding" :topic-id="adding" @saved="feedback = '已加入学习计划。'" @close="adding = undefined" />
    <StudyDialog v-if="preview" title="跨领域学习提示词" @close="preview = false">
      <div class="study-form"><label>提示词<textarea ref="editor" v-model="draft" rows="11"></textarea></label>
        <button class="primary-button" @click="copyDraft">复制提示词</button><p v-if="feedback" role="status">{{ feedback }}</p>
      </div>
    </StudyDialog>
  </div>
</template>
