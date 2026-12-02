import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { modules } from '../data/modules'
import { topics as catalog } from '../data/catalog'
import { learningRepository } from '../services/learningRepository'
import type { Activity, LearningData, Status, Topic, TopicUpdate } from '../types/knowledge'

export function summarize(topics: Topic[]) {
  const counts: Record<Status, number> = { todo: 0, learning: 0, understood: 0, mastered: 0 }
  for (const topic of topics) counts[topic.status]++
  return {
    counts, total: topics.length,
    completion: topics.length ? Math.round((counts.understood + counts.mastered) / topics.length * 100) : 0,
    mastery: topics.length ? Math.round(counts.mastered / topics.length * 100) : 0,
  }
}

export const useLearning = defineStore('learning', () => {
  const data = ref<LearningData>({ topics: {}, activity: [] })
  const ready = ref(false)
  const busy = ref(false)
  const error = ref('')
  const topics = computed(() => catalog.map(topic => ({ ...topic, ...data.value.topics[topic.id] })))
  const byId = computed(() => new Map(topics.value.map(topic => [topic.id, topic])))
  const stats = computed(() => summarize(topics.value))
  const moduleStats = computed(() => modules.map(module => ({
    module, ...summarize(topics.value.filter(topic => topic.moduleId === module.id)),
  })))
  const activity = computed(() => data.value.activity.filter(entry => byId.value.has(entry.topicId)))
  const showCrossModuleEdges = computed(() => data.value.showCrossModuleEdges === true)
  const recent = computed(() => [...new Set(activity.value.map(entry => entry.topicId))].slice(0, 5)
    .map(id => byId.value.get(id)!))
  const suggested = computed(() => topics.value.filter(topic =>
    (topic.status === 'learning' || topic.status === 'todo') &&
    topic.prerequisites.every(id => {
      const status = byId.value.get(id)?.status
      return status === 'understood' || status === 'mastered'
    }),
  ).sort((a, b) => Number(b.status === 'learning') - Number(a.status === 'learning')
    || a.priority.localeCompare(b.priority)
    || a.estimatedMinutes - b.estimatedMinutes).slice(0, 5))

  async function initialize() {
    try {
      data.value = await learningRepository.load()
    } catch {
      error.value = '读取本地学习数据失败。当前显示初始状态，请检查浏览器存储设置后刷新。'
    } finally {
      ready.value = true
    }
  }

  async function update(id: string, patch: Partial<TopicUpdate>) {
    const topic = byId.value.get(id)
    if (!topic || !ready.value || busy.value) return false
    const next = { status: patch.status ?? topic.status, notes: patch.notes ?? topic.notes }
    const changes: Activity[] = []
    const at = new Date().toISOString()
    const eventId = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
    if (next.notes !== topic.notes) changes.push({ id: eventId + '-note', topicId: id, at, kind: 'note' })
    if (next.status !== topic.status) changes.push({ id: eventId + '-status', topicId: id, at, kind: 'status', status: next.status })
    if (!changes.length) return true
    return persist({
      ...data.value,
      topics: { ...data.value.topics, [id]: next },
      activity: [...changes, ...data.value.activity],
    })
  }

  function setShowCrossModuleEdges(value: boolean) {
    if (!ready.value || busy.value) return
    void persist({ ...data.value, showCrossModuleEdges: value })
  }

  async function persist(snapshot: LearningData) {
    busy.value = true
    try {
      await learningRepository.save(snapshot)
      data.value = snapshot
      error.value = ''
      return true
    } catch {
      error.value = '保存失败，请检查浏览器存储空间或访问权限后重试。'
      return false
    } finally {
      busy.value = false
    }
  }
  void initialize()
  return { topics, byId, stats, moduleStats, activity, recent, suggested, ready, busy, error, update, showCrossModuleEdges, setShowCrossModuleEdges }
})
