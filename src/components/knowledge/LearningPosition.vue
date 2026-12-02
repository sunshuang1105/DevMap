<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ArrowDown, ArrowUpRight, BookOpenCheck, Crosshair } from 'lucide-vue-next'
import { useLearningNavigation } from '../../stores/learningNavigation'
import { useLearning } from '../../stores/learning'
import { masteryCriteria } from '../../data/learningRoutes'
import { graphRelations } from '../../data/graphRelations'
import { dependencyOrder } from '../../engines/dependencyEngine'
import { RECOMMENDATION } from '../../types/learningNavigation'
import { RATING, STAGES, type Rating } from '../../types/planning'
import { STATUS, type Topic } from '../../types/knowledge'
import { mapsForTopic, MAP_ROUTES } from '../../data/knowledge/mapDefinitions'
import { useRoute } from 'vue-router'

const props = defineProps<{ topic:Topic }>()
const emit = defineEmits<{ select:[id:string] }>()
const nav = useLearningNavigation()
const learning = useLearning()
const route = useRoute()
const status = computed(()=>nav.recommendation(props.topic.id))
const pick = computed(()=>nav.items.find(item=>item.id === props.topic.id))
const round = computed(()=>nav.displayRound(props.topic.id))
const stage = computed(()=>(round.value === 'overview' ? nav.result.stages.find(item=>item.overview && item.ids.includes(props.topic.id)) : undefined)
  ?? nav.result.stages.find(item=>item.id === nav.prepared.assigned.get(props.topic.id)))
const history = computed(()=>nav.result.latest.get(round.value + ':' + props.topic.id))
const activeTask = computed(()=>pick.value?.task ?? nav.currentTaskFor(props.topic.id))
const feedback = ref<Rating>('good')
const saved = ref(false)
watch(()=>[props.topic.id,round.value,history.value],()=>{
  feedback.value = history.value?.rating ?? 'good'
  saved.value = false
},{immediate:true})
const prerequisiteInfo = computed(()=>{
  try {
    const order = dependencyOrder([props.topic.id],learning.byId,graphRelations,(a,b)=>a.localeCompare(b))
    return { ids:order.orderedIds.filter(id=>id!==props.topic.id), error:'' }
  } catch (error) {
    return {ids:[],error:error instanceof Error ? error.message : '无法读取前置知识。'}
  }
})
const direct = computed(()=>new Set(props.topic.prerequisites))
const next = computed(()=>nav.nextFor(props.topic.id))
const target = computed(()=>mapsForTopic(props.topic.id).find(item=>MAP_ROUTES[item.id]===route.name) ?? mapsForTopic(props.topic.id)[0])
const exercise = computed(()=>round.value === 'overview' ? '用自己的话画一张概念关系图。' :
  round.value === 'apply' ? '独立实现一个小例子，再解释异常输入、边界与取舍。' :
    ['js','async','vue','react','java','node-server'].includes(props.topic.moduleId) ?
    '先推导一段代码的输出，再运行验证。' : '描述输入、输出和失败路径，并用最小实例验证。')
function save() {
  nav.record(props.topic.id,round.value,feedback.value)
  void Promise.resolve().then(()=>{ saved.value = true })
}
</script>

<template>
  <section class="drawer-section drawer-navigation" aria-label="知识学习导航">
    <h3><BookOpenCheck :size="17" />当前知识的位置</h3>
    <div class="study-chips"><span>{{ nav.route.label }}</span><span v-if="stage">阶段 {{ stage.id }} · {{ stage.title }}</span>
      <span>{{ nav.prepared.priority(topic.id) }}</span><span>{{ RECOMMENDATION[status] }}</span></div>
    <p>{{ topic.why || topic.question }}</p>
    <RouterLink v-if="target" class="nav-action" :to="{name:MAP_ROUTES[target.id],query:{focus:topic.id,view:'focus'}}" @click="nav.focusId=topic.id; nav.mode='focus'"><Crosshair :size="15" />专注看关系</RouterLink>
    <details :open="Boolean(prerequisiteInfo.ids.length && prerequisiteInfo.ids.length <= 4)">
      <summary>前置知识检查 · {{ prerequisiteInfo.ids.length }} 项</summary>
      <p v-if="prerequisiteInfo.error" role="alert">{{ prerequisiteInfo.error }}</p>
      <p v-else-if="!prerequisiteInfo.ids.length">可直接学习。</p>
      <ul v-else class="prereq-check">
        <li v-for="id in prerequisiteInfo.ids" :key="id">
          <button class="text-button" :aria-label="'查看前置知识 ' + (learning.byId.get(id)?.title ?? id)" @click="emit('select',id)">{{ learning.byId.get(id)?.title ?? id }}</button>
          <small>{{ direct.has(id) ? '直接' : '间接' }} · {{ STATUS[learning.byId.get(id)?.status ?? 'todo'] }}<template v-if="nav.recommendation(id)==='reinforcement'"> · 需要巩固</template></small>
        </li>
      </ul>
    </details>
    <details open>
      <summary><ArrowDown :size="15" />学完之后做什么</summary>
      <div v-if="next.length" class="relation-links"><button v-for="id in next" :key="id" :aria-label="'接着学习 ' + (learning.byId.get(id)?.title ?? id)" @click="emit('select',id)">{{ learning.byId.get(id)?.title }}<ArrowUpRight :size="13" /></button></div>
      <p><strong>推荐练习</strong> {{ exercise }}</p>
      <p><strong>应用场景</strong> {{ topic.examples?.[0] ?? topic.systemPosition ?? topic.content.at(-1) }}</p>
      <p><strong>掌握标准</strong></p>
      <ul><li v-for="item in masteryCriteria[topic.id] ?? topic.content" :key="item">{{ item }}</li></ul>
    </details>
    <details class="round-feedback">
      <summary>学习反馈 · {{ STAGES[round] }}</summary>
      <RouterLink v-if="activeTask" :to="{name:'study-plan'}">在学习计划中完成今日任务并记录反馈</RouterLink>
      <template v-else>
        <label>本轮反馈<select v-model="feedback" aria-label="本轮学习反馈"><option v-for="(label,key) in RATING" :key="key" :value="key">{{ label }}</option></select></label>
        <button class="nav-action" @click="save">保存本轮反馈</button>
        <p v-if="saved" role="status">已保存本轮反馈。</p>
        <p v-else-if="history">上次反馈 {{ RATING[history.rating] }}</p>
      </template>
    </details>
  </section>
</template>
