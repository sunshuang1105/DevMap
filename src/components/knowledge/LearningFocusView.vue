<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowLeft, ArrowRight, Crosshair } from 'lucide-vue-next'
import { useLearningNavigation } from '../../stores/learningNavigation'
import { useLearning } from '../../stores/learning'
import { graphRelations } from '../../data/graphRelations'
import { focusNeighborhood } from '../../engines/focusGraph'
import { STATUS } from '../../types/knowledge'
import { RECOMMENDATION } from '../../types/learningNavigation'

const emit = defineEmits<{ select:[id:string]; explore:[] }>()
const nav = useLearningNavigation()
const learning = useLearning()
const depth = ref(2)
const center = computed(()=>learning.byId.get(nav.focusId))
const neighbourhood = computed(()=>focusNeighborhood(nav.focusId,depth.value,learning.byId,graphRelations,nav.nextFor(nav.focusId)))
const before = computed(()=>[
  { title:'直接前置', nodes:neighbourhood.value.direct },
  { title:'间接前置', nodes:neighbourhood.value.indirect },
].filter(item=>item.nodes.length))
const after = computed(()=>[
  { title:'推荐后续', nodes:neighbourhood.value.next },
  { title:'关联知识', nodes:neighbourhood.value.related },
].filter(item=>item.nodes.length))
</script>

<template>
  <section class="focus-map learn-surface" aria-label="专注学习图谱">
    <header class="learn-view-head"><div><h2>专注学习</h2><p>沿前置、后续与关联知识探索当前主题。</p></div>
      <div class="learn-actions"><label>探索深度 <select v-model.number="depth" aria-label="探索深度"><option :value="1">一层</option><option :value="2">两层</option></select></label>
        <button class="nav-action" @click="emit('explore')"><ArrowLeft :size="15" />返回全局图谱</button></div>
    </header>
    <div v-if="center" class="focus-columns">
      <div class="focus-column">
        <section v-for="group in before" :key="group.title"><h3>{{ group.title }}</h3>
          <button v-for="{topic} in group.nodes" :key="topic.id" class="focus-topic" @click="emit('select',topic.id)">
            <span><strong>{{ topic.title }}</strong><small>{{ STATUS[topic.status] }} · {{ RECOMMENDATION[nav.recommendation(topic.id)] }}</small></span><ArrowRight :size="15" />
          </button>
        </section>
        <p v-if="!before.length">此主题可以直接开始。</p>
      </div>
      <button class="focus-center" @click="emit('select',center.id)"><Crosshair :size="24" /><small>当前知识点</small><strong>{{ center.title }}</strong><span>{{ STATUS[center.status] }}</span></button>
      <div class="focus-column">
        <section v-for="group in after" :key="group.title"><h3>{{ group.title }}</h3>
          <button v-for="{topic} in group.nodes" :key="topic.id" class="focus-topic" @click="emit('select',topic.id)">
            <ArrowRight :size="15" /><span><strong>{{ topic.title }}</strong><small>{{ STATUS[topic.status] }} · {{ RECOMMENDATION[nav.recommendation(topic.id)] }}</small></span>
          </button>
        </section>
        <p v-if="!after.length">可返回全局图谱探索其他分支。</p>
      </div>
    </div>
    <p v-else class="learn-message">从搜索、路线或全局图谱选择一个知识点。</p>
  </section>
</template>
