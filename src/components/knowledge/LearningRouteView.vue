<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ArrowDown, ArrowRight, Check, Flag, GitBranch } from 'lucide-vue-next'
import { useLearningNavigation } from '../../stores/learningNavigation'
import { useLearning } from '../../stores/learning'
import { STATUS } from '../../types/knowledge'
import { RECOMMENDATION } from '../../types/learningNavigation'
const emit = defineEmits<{ select:[id:string] }>()
const nav = useLearningNavigation()
const learning = useLearning()
const expanded = ref(new Set<string>())
watch(()=>[nav.goalId,nav.branch,nav.round],()=>{
  expanded.value = new Set(nav.currentStage ? [nav.currentStage.id] : [])
})
watch(()=>nav.currentStage?.id,id=>{if(id) expanded.value.add(id)}, {immediate:true})
const stages = computed(()=>nav.result.stages)
const ordered = computed(()=>new Map([...nav.prepared.assigned].map(([id],index)=>[id,index+1])))
function toggle(id:string) {
  if(!expanded.value.delete(id)) expanded.value.add(id)
}
const prerequisites = (id:string) => [...(nav.prepared.parents.get(id) ?? [])].map(key=>learning.byId.get(key)?.title ?? key)
</script>

<template>
  <section class="route-map learn-surface" aria-label="阶段学习路线">
    <header class="learn-view-head"><div><h2>{{ nav.route.label }}</h2><p>按阶段推进。可提前浏览任意主题，也可并行推进独立分支。</p></div><span><Flag :size="16" /> 从第一个阶段开始</span></header>
    <div v-if="nav.route.project" class="learn-message">
      <p><strong>实践项目</strong> {{ nav.route.project }}</p>
      <RouterLink class="nav-action" :to="{name:'study-plan',query:{goal:nav.goalId}}">按此路线生成计划</RouterLink>
    </div>
    <p v-if="nav.result.error" class="learn-message" role="alert">{{ nav.result.error }}</p>
    <div class="route-lanes">
      <ol class="route-main">
        <li v-for="(stage,index) in stages.filter(item=>!item.parallel)" :key="stage.id" class="route-stage" :data-current="nav.currentStage?.id===stage.id">
          <ArrowDown v-if="index" class="route-connector" :size="18" aria-hidden="true" />
          <button class="route-stage-toggle" :aria-expanded="expanded.has(stage.id)" @click="toggle(stage.id)">
            <span class="route-number">{{ stage.id.padStart(2,'0') }}</span>
            <span><strong>{{ stage.title }}</strong><small v-if="stage.goal!==stage.criteria">{{ stage.goal }}</small></span>
            <span class="route-stage-status"><b v-if="nav.currentStage?.id===stage.id">当前阶段</b><Check v-else-if="stage.total && stage.done===stage.total" :size="17" aria-label="阶段已完成" /> {{ stage.done }}/{{ stage.total }}</span>
          </button>
          <div v-if="expanded.has(stage.id)" class="route-stage-content">
            <p><strong>完成标准</strong> {{ stage.criteria }}</p>
            <ol class="route-topic-list">
              <li v-for="(id,i) in stage.ids" :key="id">
                <button class="route-topic" :data-recommendation="nav.recommendation(id)" @click="emit('select',id)">
                  <span class="route-topic-order">{{ stage.overview ? i+1 : ordered.get(id) }}</span>
                  <span><strong>{{ learning.byId.get(id)?.title ?? id }}</strong>
                    <small v-if="prerequisites(id).length">前置 {{ prerequisites(id).join('、') }}</small>
                  </span>
                  <span class="route-topic-state">{{ STATUS[learning.byId.get(id)?.status ?? 'todo'] }} · {{ nav.prepared.priority(id) }}
                   <b v-if="['recommended','reinforcement'].includes(nav.recommendation(id))">{{ RECOMMENDATION[nav.recommendation(id)] }}</b>
                  </span><ArrowRight :size="15" />
                </button>
              </li>
            </ol>
            <p v-if="!stage.total">此阶段的知识已安排在更早的阶段。</p>
          </div>
        </li>
      </ol>
      <aside v-if="stages.some(item=>item.parallel)" class="route-branches">
        <h3><GitBranch :size="17" /> 并行分支</h3>
        <div v-for="stage in stages.filter(item=>item.parallel)" :key="stage.id" class="route-stage" :data-current="nav.currentStage?.id===stage.id">
          <button class="route-stage-toggle" :aria-expanded="expanded.has(stage.id)" @click="toggle(stage.id)"><span><strong>{{ stage.title }}</strong><small>{{ stage.goal }}</small></span><span class="route-stage-status"><b v-if="nav.currentStage?.id===stage.id">当前阶段</b> {{ stage.done }}/{{ stage.total }}</span></button>
          <div v-if="expanded.has(stage.id)" class="route-stage-content">
            <p><strong>完成标准</strong> {{ stage.criteria }}</p>
            <ol class="route-topic-list"><li v-for="id in stage.ids" :key="id"><button class="route-topic" @click="emit('select',id)">{{ learning.byId.get(id)?.title }}<small>{{ STATUS[learning.byId.get(id)?.status ?? 'todo'] }}</small></button></li></ol>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>
