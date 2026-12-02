<script setup lang="ts">
import { computed, ref } from 'vue'
import { useStudyPlan } from '../../../stores/studyPlan'
import { useLearningNavigation } from '../../../stores/learningNavigation'
import { RATING, type Rating, type LearningStage } from '../../../types/planning'
import type { StudyTask } from '../../../types/studyPlan'
import CompleteTask from '../../study/CompleteTask.vue'

const props=defineProps<{topicId:string; stage:LearningStage}>()
const emit=defineEmits<{select:[string]}>()
const study=useStudyPlan()
const nav=useLearningNavigation()
const rating=ref<Rating|' '>(' ')
const message=ref('')
const completing=ref<StudyTask>()
const task=computed(()=>study.tasks.find(task=>task.topicId===props.topicId && task.date===nav.today &&
  task.planId===(nav.plan?.id ?? study.selectedPlan?.id) && ['pending','inProgress'].includes(task.status)))
const review=computed(()=>study.reviews.find(item=>item.topicId===props.topicId))
const next=computed(()=>nav.nextFor(props.topicId)[0])
async function save() {
  if (rating.value===' ') return
  if (props.stage!=='overview' && !await study.recordTopicReview(props.topicId,rating.value,nav.plan?.id)) {
    message.value=study.error||'无法保存本轮反馈，请重试。'
    return
  }
  nav.record(props.topicId,props.stage,rating.value)
  message.value='已保存本轮反馈。'
}
</script>
<template>
  <section class="workbench-feedback" aria-label="学习反馈">
    <h3>记录学习反馈</h3>
    <div v-if="task" class="workbench-toolbar"><span>今日任务 · 预计 {{task.estimatedMinutes}} 分钟</span><button class="study-button" @click="completing=task">完成今日任务</button></div>
    <div v-else class="workbench-toolbar">
      <label>本轮理解程度 <select v-model="rating" aria-label="本轮理解程度"><option value=" ">选择反馈</option><option v-for="(label,key) in RATING" :key="key" :value="key">{{label}}</option></select></label>
      <button class="study-button" :disabled="rating===' '||study.busy||!study.writable" @click="save">保存反馈</button>
    </div>
    <p v-if="message" class="study-meta" role="status">{{message}}</p>
    <p v-if="review" class="study-meta">下次复习 {{review.nextReviewAt}}。可在计划重新排期时安排。</p>
    <button v-if="next" class="text-button" @click="emit('select',next)">学习下一个推荐知识点</button>
    <CompleteTask v-if="completing" :task="completing" @close="completing=undefined" />
  </section>
</template>
