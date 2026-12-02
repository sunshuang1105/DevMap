<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Topic } from '../../../types/knowledge'
import type { LearningStage } from '../../../types/planning'
import { EXERCISE_TYPES, type Attempt, type Exercise, type ExerciseType } from '../../../types/aiLearning'
import { learningAI, readableError } from '../../../services/aiLearningApi'
import MarkdownContent from './MarkdownContent.vue'

const props=defineProps<{topic:Topic;stage:LearningStage}>()
const emit=defineEmits<{note:[string]}>()
const type=ref<ExerciseType>(['js','async','java','node-server'].includes(props.topic.moduleId) ? 'output' :
  ['practice','operations','delivery','spring','mysql','data-access'].includes(props.topic.moduleId) ? 'project' : 'concept')
const items=ref<Exercise[]>([])
const exercise=ref<Exercise>()
const text=ref('')
const choices=ref<string[]>([])
const attempt=ref<Attempt>()
const busy=ref(false)
const configured=ref(false)
const notice=ref('')
const hasChoices=computed(()=>exercise.value?.type==='single'||exercise.value?.type==='multiple')
let controller:AbortController|undefined
function restart() { controller?.abort(); controller=new AbortController(); return controller }
function reset(item?:Exercise) {
  exercise.value=item
  text.value=''
  choices.value=[]
  attempt.value=undefined
}
async function load(id:string) {
  const item=items.value.find(row=>row.id===id)
  reset(item)
  if (!item) return
  const request=restart()
  notice.value=''
  busy.value=true
  type.value=item.type
  try {
    const rows=await learningAI.attempts(item.id,request.signal)
    if (request.signal.aborted || !rows[0]) return
    attempt.value=rows[0]
    if (Array.isArray(rows[0].answer)) choices.value=rows[0].answer
    else text.value=rows[0].answer
  } catch(error) {if (!request.signal.aborted) notice.value=readableError(error)}
  finally {if (!request.signal.aborted) busy.value=false}
}
async function generate() {
  if (busy.value || !configured.value) return
  const request=restart()
  busy.value=true
  notice.value=''
  try {
    const item=await learningAI.exercise(props.topic.id,{type:type.value,stage:props.stage,previous:exercise.value?.id},request.signal)
    if (!request.signal.aborted) {items.value=[item,...items.value];reset(item)}
  } catch(error) {if (!request.signal.aborted) notice.value=readableError(error)}
  finally {if (!request.signal.aborted) busy.value=false}
}
async function evaluate() {
  const item=exercise.value
  if (!item || busy.value || !(hasChoices.value ? choices.value.length : text.value.trim())) return
  const request=restart()
  busy.value=true
  notice.value=''
  try {
    const result=await learningAI.evaluate(item.id,hasChoices.value ? choices.value : text.value,request.signal)
    if (!request.signal.aborted) attempt.value=result
  } catch(error) {if (!request.signal.aborted) notice.value=readableError(error)}
  finally {if (!request.signal.aborted) busy.value=false}
}
function choose(id:string) {
  if (exercise.value?.type==='single') choices.value=[id]
  else choices.value=choices.value.includes(id) ? choices.value.filter(item=>item!==id) : [...choices.value,id]
}
function saveAttempt() {
  if (!attempt.value || !exercise.value) return
  const response=Array.isArray(attempt.value.answer)
    ? attempt.value.answer.map(id=>exercise.value?.options.find(option=>option.id===id)?.text ?? id).join(' / ') : attempt.value.answer
  emit('note','### 练习复盘\n\n'+exercise.value.question+'\n\n我的回答\n\n'+response+'\n\n'+attempt.value.feedback+'\n\n'+attempt.value.explanation)
}
async function initialize() {
  const request=restart()
  busy.value=true
  notice.value=''
  try {
    const [config,list]=await Promise.all([learningAI.config(request.signal),learningAI.exercises(props.topic.id,request.signal)])
    if (request.signal.aborted) return
    configured.value=config.configured
    items.value=list
    if (list[0]) { await load(list[0].id); return }
  } catch(error) {if (!request.signal.aborted) notice.value=readableError(error)}
  finally {if (!request.signal.aborted) busy.value=false}
}
onMounted(initialize)
onBeforeUnmount(()=>controller?.abort())
</script>
<template>
  <section class="workbench-section" aria-label="学习练习">
    <div class="workbench-toolbar">
      <label>练习类型 <select v-model="type" aria-label="练习类型" :disabled="busy"><option v-for="(label,id) in EXERCISE_TYPES" :key="id" :value="id">{{label}}</option></select></label>
      <button class="primary-button" :disabled="busy||!configured" @click="generate">{{exercise?'下一道题':'生成练习'}}</button>
      <label v-if="items.length">历史练习 <select :value="exercise?.id" aria-label="历史练习" :disabled="busy" @change="load(($event.target as HTMLSelectElement).value)">
        <option v-for="item in items" :key="item.id" :value="item.id">{{EXERCISE_TYPES[item.type]}} · {{item.question.slice(0,35)}}</option></select></label>
    </div>
    <p v-if="!configured && !busy" class="study-meta">生成新题和主观题评价需要配置模型。</p>
    <p v-if="busy" class="study-meta" role="status">正在处理练习…</p>
    <p v-if="notice" class="study-error" role="status">{{notice}} <button v-if="!configured" class="text-button" @click="initialize">重试连接</button></p>
    <form v-if="exercise" class="workbench-input" @submit.prevent="evaluate">
      <MarkdownContent :content="exercise.question" />
      <fieldset v-if="hasChoices" class="study-fieldset"><legend>作答选项</legend>
        <label v-for="item in exercise.options" :key="item.id" class="workbench-option">
          <input :type="exercise.type==='single'?'radio':'checkbox'" name="exercise-choice" :checked="choices.includes(item.id)" :disabled="busy" @change="choose(item.id)">{{item.text}}
        </label>
      </fieldset>
      <label v-else for="workbench-exercise-answer">我的回答</label>
      <textarea v-if="!hasChoices" id="workbench-exercise-answer" v-model="text" rows="5" maxlength="6000"></textarea>
      <button class="primary-button" :disabled="busy || !(hasChoices?choices.length:text.trim())">提交答案</button>
    </form>
    <section v-if="attempt" class="workbench-attempt" aria-label="答案与解析">
      <h3>{{attempt.correct===null?'AI 辅助评价':attempt.correct?'回答正确':'再核对一次'}}</h3>
      <p>{{attempt.feedback}}</p><p v-if="attempt.correct===null" class="study-meta">评价用于帮助复盘，请结合代码运行结果和参考资料核验。</p>
      <h4>参考答案</h4><MarkdownContent :content="attempt.solution" />
      <h4>解析</h4><MarkdownContent :content="attempt.explanation" />
      <p>{{attempt.nextStep}}</p><button class="study-button" @click="saveAttempt">保存错题与复盘</button>
    </section>
  </section>
</template>
