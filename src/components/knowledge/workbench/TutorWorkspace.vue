<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Conversation, TeachingMode } from '../../../types/aiLearning'
import type { LearningStage } from '../../../types/planning'
import type { Status } from '../../../types/knowledge'
import { learningAI, readableError, type HistoryMessage } from '../../../services/aiLearningApi'
import { copyPrompt } from '../../../utils/copyPrompt'
import MarkdownContent from './MarkdownContent.vue'

const props=defineProps<{topicId:string;mode:TeachingMode;stage:LearningStage;status:Status;selected?:{question:string;selection:string}}>()
const emit=defineEmits<{note:[string]}>()
const conversations=ref<Conversation[]>([])
const messages=ref<HistoryMessage[]>([])
const current=ref('')
const question=ref('')
const answer=ref('')
const pending=ref<{question:string;selection?:string;retry?:boolean}>()
const busy=ref(false)
const loading=ref(true)
const configured=ref(false)
const notice=ref('')
const canLoadMore=ref(false)
const quick=['用更简单的话解释','举一个实际例子','逐行解释代码','给我一道练习题','讲解知识之间的联系','开始模拟面试']
let controller:AbortController|undefined
let disposed=false
let usedSelection:typeof props.selected
function restart() {
  controller?.abort()
  controller=new AbortController()
  return controller
}
async function useHistory(id:string) {
  if (busy.value) return
  const request=restart()
  notice.value=answer.value=''
  pending.value=undefined
  current.value=id
  messages.value=[]
  if (!id) return
  loading.value=true
  try {
    const history=await learningAI.messages(id,request.signal)
    if (!request.signal.aborted) { messages.value=history; canLoadMore.value=history.length===100 }
  } catch (error) { if (!request.signal.aborted) notice.value=readableError(error) }
  finally { if (!request.signal.aborted) loading.value=false }
}
async function older() {
  const first=messages.value[0]
  if (!first || busy.value || loading.value) return
  const request=restart()
  loading.value=true
  try {
    const history=await learningAI.messages(current.value,request.signal,first.seq)
    if (!request.signal.aborted) {messages.value=[...history,...messages.value];canLoadMore.value=history.length===100}
  } catch (error) { if (!request.signal.aborted) notice.value=readableError(error) }
  finally { if (!request.signal.aborted) loading.value=false }
}
async function send(input:{question:string;selection?:string;retry?:boolean}) {
  if (busy.value || loading.value || !configured.value || (!input.question.trim() && !input.retry)) return
  const request=restart()
  busy.value=true
  notice.value=answer.value=''
  pending.value=input
  try {
    if (!current.value) {
      const conversation=await learningAI.newConversation(props.topicId,request.signal)
      if (request.signal.aborted) return
      current.value=conversation.id
      conversations.value=[conversation,...conversations.value]
    }
    const turn=await learningAI.chat({topicId:props.topicId,conversationId:current.value,mode:props.mode,stage:props.stage,status:props.status,
      question:input.retry?undefined:input.question.trim(),selection:input.selection,retry:input.retry},request.signal,delta=>{
      if (!request.signal.aborted) answer.value+=delta
    })
    if (!request.signal.aborted) {
      messages.value=[...(input.retry ? messages.value.slice(0,-2) : messages.value),...turn]
      question.value=answer.value=''
      pending.value=undefined
      const list=await learningAI.conversations(props.topicId,request.signal)
      if (!request.signal.aborted) conversations.value=list
    }
  } catch (error) {
    if (!disposed) notice.value=request.signal.aborted ? '已停止回答，临时内容未写入历史。' : readableError(error)
  } finally { busy.value=false }
}
function selected() {
  if (props.selected && props.selected!==usedSelection && !busy.value && !loading.value) {
    usedSelection=props.selected
    if (configured.value) void send(props.selected)
    else question.value=props.selected.question+'\n\n'+props.selected.selection
  }
}
watch([()=>props.selected,loading,busy],selected)
async function create() {
  if (busy.value || loading.value) return
  const request=restart()
  loading.value=true
  try {
    const item=await learningAI.newConversation(props.topicId,request.signal)
    if (!request.signal.aborted) {
      conversations.value=[item,...conversations.value]
      current.value=item.id
      messages.value=[]
      canLoadMore.value=false
      pending.value=undefined
      notice.value=answer.value=question.value=''
    }
  } catch (error) { if (!request.signal.aborted) notice.value=readableError(error) }
  finally { if (!request.signal.aborted) loading.value=false }
}
async function remove() {
  if (!current.value || busy.value || !window.confirm('删除当前对话及其中的全部消息？')) return
  const id=current.value
  try {
    await learningAI.deleteConversation(id)
    if (disposed) return
    conversations.value=conversations.value.filter(item=>item.id!==id)
    await useHistory(conversations.value[0]?.id ?? '')
  } catch (error) { if (!disposed) notice.value=readableError(error) }
}
async function copy(text:string) {
  notice.value=await copyPrompt(text)?'回答已复制。':'复制失败，可手动选择文本复制。'
}
async function initialize() {
  const request=restart()
  loading.value=true
  notice.value=''
  try {
    const [status,list]=await Promise.all([learningAI.config(request.signal),learningAI.conversations(props.topicId,request.signal)])
    if (request.signal.aborted) return
    configured.value=status.configured
    conversations.value=list
    if (list.length) { await useHistory(list[0].id); return }
  } catch (error) { if (!request.signal.aborted) notice.value=readableError(error) }
  finally { if (!request.signal.aborted) loading.value=false }
}
onMounted(initialize)
onBeforeUnmount(()=>{disposed=true;controller?.abort()})
</script>
<template>
  <section class="workbench-section" aria-label="AI 导师">
    <div class="workbench-toolbar">
      <label>历史对话 <select :value="current" aria-label="历史对话" :disabled="busy||loading" @change="useHistory(($event.target as HTMLSelectElement).value)">
        <option value="">选择对话</option>
        <option v-for="item in conversations" :key="item.id" :value="item.id">{{item.title}}</option>
      </select></label>
      <button class="study-button" :disabled="busy||loading" @click="create">新建对话</button>
      <button v-if="current" class="study-button study-danger" :disabled="busy||loading" @click="remove">删除对话</button>
    </div>
    <p v-if="!configured && !loading" class="study-meta">AI 导师需要配置模型。已有历史可继续阅读。</p>
    <p v-if="notice" class="study-meta" role="status">{{notice}} <button v-if="!configured" class="text-button" @click="initialize">重试连接</button></p>
    <button v-if="canLoadMore" class="study-button" :disabled="busy||loading" @click="older">加载更早消息</button>
    <div class="workbench-chat" aria-label="对话消息">
      <article v-for="item in messages" :key="item.id" :data-role="item.role">
        <strong>{{item.role==='user'?'你':'AI 导师'}}</strong>
        <blockquote v-if="item.selection" class="workbench-quote">{{item.selection}}</blockquote>
        <MarkdownContent v-if="item.role==='assistant'" :content="item.content" /><p v-else>{{item.content}}</p>
        <div v-if="item.role==='assistant'" class="workbench-toolbar">
          <button class="text-button" @click="copy(item.content)">复制回答</button>
          <button class="text-button" @click="emit('note',item.content)">保存回答到笔记</button>
        </div>
      </article>
      <article v-if="pending && !pending.retry" data-role="user"><strong>你</strong><blockquote v-if="pending.selection" class="workbench-quote">{{pending.selection}}</blockquote><p>{{pending.question}}</p></article>
      <article v-if="busy || answer" data-role="assistant"><strong>{{busy?'AI 导师正在回答':'AI 导师 · 未完成'}}</strong><MarkdownContent :content="answer" :streaming="busy" /></article>
    </div>
    <div class="workbench-toolbar"><button v-for="item in quick" :key="item" class="study-button" :disabled="!configured||busy||loading" @click="send({question:item})">{{item}}</button></div>
    <form class="workbench-input" @submit.prevent="send({question})">
      <label for="workbench-question">向导师提问</label>
      <textarea id="workbench-question" v-model="question" rows="3" maxlength="4000" placeholder="例如，为什么这段代码会得到这个结果？"></textarea>
      <div class="workbench-toolbar">
        <button v-if="busy" type="button" class="study-button" @click="controller?.abort()">停止回答</button>
        <button v-else class="primary-button" :disabled="!configured||loading||!question.trim()">发送问题</button>
        <button v-if="!busy && (pending||messages.at(-1)?.role==='assistant')" type="button" class="study-button" :disabled="!configured||loading" @click="send(pending??{question:'',retry:true})">重新回答</button>
      </div>
    </form>
  </section>
</template>
