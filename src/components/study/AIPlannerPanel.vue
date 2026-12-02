<script setup lang="ts">
import { computed, ref } from 'vue'
import { Copy, Sparkles } from 'lucide-vue-next'
import { useLearning } from '../../stores/learning'
import { useStudyPlan } from '../../stores/studyPlan'
import { aiPlannerProvider, aiPlanningPrompt, parseAIProposal, type AIPlanProposal } from '../../services/aiPlannerService'
import type { StudyPlan, StudyTask } from '../../types/studyPlan'
import { copyPrompt } from '../../utils/copyPrompt'

const props = defineProps<{ plan?: StudyPlan; tasks: StudyTask[]; editable: boolean }>()
const emit = defineEmits<{ preview: [proposal: AIPlanProposal] }>()
const learning = useLearning()
const store = useStudyPlan()
const request = ref('')
const raw = ref('')
const proposal = ref<AIPlanProposal>()
const error = ref('')
const feedback = ref('')
const field = ref<HTMLTextAreaElement>()
const prompt = computed(() => aiPlanningPrompt({ plan: props.plan, tasks: props.tasks, reviews: store.reviews, topics: learning.topics, request: request.value }))
async function copy() {
  if (!field.value) return
  feedback.value = await copyPrompt(prompt.value, field.value) ? '规划提示词已复制。' : '自动复制未成功，请手动复制已选中的文本。'
}
function check() {
  proposal.value = undefined
  error.value = ''
  try { proposal.value = parseAIProposal(raw.value, new Set(learning.byId.keys())) }
  catch (cause) { error.value = cause instanceof Error ? cause.message : '无法读取建议。' }
}
</script>

<template>
  <section class="panel planner-assistant" aria-labelledby="planner-ai-title">
    <div class="study-section-head"><div><h2 id="planner-ai-title"><Sparkles :size="18" />AI 学习规划助手</h2>
      <p>用外部 AI 分析学习范围和节奏，再将建议交给本地规则引擎验证。{{ aiPlannerProvider ? '' : '内置模型未配置。' }}</p></div></div>
    <details><summary>生成可复制的规划提示词</summary>
      <div class="study-form">
        <label>想请 AI 帮你解决什么？<textarea v-model="request" rows="2" placeholder="例如：我容易忘记闭包，帮我调整学习和复习重点。"></textarea></label>
        <label>规划提示词<textarea ref="field" :value="prompt" rows="5" readonly></textarea></label>
        <button class="study-button" @click="copy"><Copy :size="16" />复制规划提示词</button>
        <p v-if="feedback" role="status">{{ feedback }}</p>
      </div>
    </details>
    <details><summary>导入 AI 建议（JSON）</summary>
      <div class="study-form">
        <label>建议 JSON<textarea v-model="raw" rows="5" @input="proposal = undefined; error = ''"></textarea></label>
        <button class="study-button" :disabled="!raw.trim()" @click="check">校验建议</button>
        <p v-if="error" class="study-error" role="alert">{{ error }}</p>
        <div v-if="proposal" class="planner-proposal">
          <strong>{{ proposal.summary }}</strong><p>{{ proposal.reasoning }}</p>
          <p v-if="proposal.recommendedTopicIds.length">推荐：{{ proposal.recommendedTopicIds.map(id => learning.byId.get(id)?.title).join('、') }}</p>
          <ul v-if="proposal.suggestedPriorityChanges.length"><li v-for="item in proposal.suggestedPriorityChanges" :key="item.topicId">{{ learning.byId.get(item.topicId)?.title }} → P{{ item.priority }} · {{ item.reason }}</li></ul>
          <p v-if="proposal.suggestedDurationMinutes">建议每日 {{ proposal.suggestedDurationMinutes }} 分钟</p>
          <p v-if="proposal.suggestedStudyDays">建议学习日：{{ proposal.suggestedStudyDays.join('、') }}（周一为 1）</p>
          <ul v-if="proposal.warnings.length"><li v-for="(item, i) in proposal.warnings" :key="i">{{ item }}</li></ul>
          <button class="primary-button" :disabled="!editable" @click="emit('preview', proposal)">带入路线预览</button>
        </div>
      </div>
    </details>
  </section>
</template>
