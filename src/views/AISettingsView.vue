<script setup lang="ts">
import { onMounted, ref } from 'vue'
import PageIntro from '../components/PageIntro.vue'
import { learningAI, readableError } from '../services/aiLearningApi'
import type { AISettings, AIStatus } from '../types/aiLearning'

const config=ref<AIStatus>()
const draft=ref<AISettings>()
const usage=ref<Awaited<ReturnType<typeof learningAI.usage>>>()
const busy=ref(false)
const error=ref('')
const message=ref('')
const labels:Record<string,string>={lesson:'知识讲解',chat:'AI 导师',exercise:'生成练习',evaluate:'练习评价'}
const statuses:Record<string,string>={success:'成功',running:'进行中',interrupted:'中断',cancelled:'已停止',quota:'额度不足',
  provider_rate:'模型限流',timeout:'超时',network:'连接失败',incomplete:'输出未完成',invalid_output:'结构校验失败'}
async function load() {
  busy.value=true
  error.value=''
  try {
    const [details,stats]=await Promise.all([learningAI.config(),learningAI.usage()])
    config.value=details
    draft.value={...details.settings}
    usage.value=stats
  } catch(failure) {error.value=readableError(failure)}
  finally {busy.value=false}
}
async function save() {
  if (!draft.value || busy.value) return
  busy.value=true
  message.value=error.value=''
  try {draft.value=await learningAI.saveSettings(draft.value);message.value='用量设置已保存。'}
  catch(failure) {error.value=readableError(failure)}
  finally {busy.value=false}
}
onMounted(load)
</script>
<template>
  <PageIntro title="AI 用量与设置" description="查看模型连接状态和今日调用记录。">
    <button class="study-button" :disabled="busy" @click="load">刷新用量</button>
  </PageIntro>
  <p v-if="error" class="storage-alert" role="alert">{{error}}</p>
  <div v-if="config && draft" class="panel-stack">
    <section class="panel">
      <div class="panel-heading"><div><h2>模型与用量限制</h2>
        <p>{{config.configured ? config.model + (config.streaming ? ' · 流式输出' : ' · 完整输出') : '模型未配置。请在后端填写 .env 并重启服务。'}}</p>
      </div></div>
      <form class="study-form ai-settings-form" @submit.prevent="save">
        <div class="study-form-grid">
          <label>最大输出 Token<input v-model.number="draft.maxOutput" required type="number" min="128" :max="config.maxOutput"></label>
          <label>每日调用次数上限<input v-model.number="draft.dailyCalls" required type="number" min="1" max="1000"></label>
          <label>每日 Token 预算<input v-model.number="draft.dailyTokens" required type="number" min="128" max="2000000"></label>
        </div>
        <label class="ai-settings-check"><input v-model="draft.autoGenerate" type="checkbox">缺少讲解缓存时自动生成</label>
        <label class="ai-settings-check"><input v-model="draft.allowDeep" type="checkbox">允许生成深度教程</label>
        <button class="primary-button" :disabled="busy">保存用量设置</button>
        <p v-if="message" class="study-copy-success" role="status">{{message}}</p>
      </form>
    </section>
    <section v-if="usage" class="panel">
      <div class="panel-heading"><div><h2>{{usage.date}} 模型用量</h2>
        <p>{{usage.summary.calls}} 次调用 · 已知输入 {{usage.summary.input}} Token · 已知输出 {{usage.summary.output}} Token · {{usage.summary.unknown}} 次用量未知</p>
        <p>预算占用 {{usage.summary.charged}} Token。实时生成和用量未知的调用按保守估算占用预算。</p>
      </div></div>
      <div class="ai-usage-table"><table>
        <thead><tr><th>时间</th><th>用途</th><th>模型</th><th>状态</th><th>输入 Token</th><th>输出 Token</th></tr></thead>
        <tbody><tr v-for="row in usage.records" :key="row.id"><td>{{new Date(row.startedAt).toLocaleTimeString('zh-CN')}}</td><td>{{labels[row.task]??row.task}}</td>
          <td>{{row.model}}</td><td>{{statuses[row.status]??'失败'}}</td><td>{{row.inputTokens??'未知'}}</td><td>{{row.outputTokens??'未知'}}</td></tr></tbody>
      </table></div>
      <p v-if="!usage.records.length" class="empty-copy">今天还没有模型调用。</p>
    </section>
  </div>
</template>
