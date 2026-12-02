import { computed, ref } from 'vue'
import { modules } from '../data/modules'
import { useLearning } from '../stores/learning'
import type { Status, Priority, Difficulty, KnowledgeDomain, Topic } from '../types/knowledge'
import { searchKnowledge, topicTracks, type Track } from '../data/knowledge/registry'
import { goalPriority } from '../data/planningGoals'
import { useStudyPlan } from '../stores/studyPlan'

export function useTopicFilters() {
  const store = useLearning()
  const study = useStudyPlan()
  const query = ref('')
  const moduleId = ref('')
  const status = ref<Status | ''>('')
  const priority = ref<Priority | ''>('')
  const domain = ref<KnowledgeDomain | ''>('')
  const track = ref<Track | ''>('')
  const difficulty = ref<Difficulty | ''>('')
  const goal = ref('current')
  const priorityOf = (topic: Topic) => goal.value === 'current'
    ? study.selectedPlan?.planning?.request.priorities[topic.id] ?? topic.priority
    : goalPriority(goal.value, topic)
  const filtered = computed(() => {
    const search = query.value.trim().toLocaleLowerCase()
    return store.topics.filter(topic =>
      (!moduleId.value || topic.moduleId === moduleId.value) &&
      (!status.value || topic.status === status.value) &&
      (!priority.value || priorityOf(topic) === priority.value) &&
      (!domain.value || topic.domains?.includes(domain.value)) &&
      (!track.value || topicTracks(topic).includes(track.value)) &&
      (!difficulty.value || topic.difficulty === difficulty.value) &&
      (searchKnowledge(topic, search) || [topic.description, ...topic.content, modules.find(module => module.id === topic.moduleId)?.title]
        .some(value => value?.toLocaleLowerCase().includes(search))),
    )
  })
  const active = computed(() => Boolean(query.value.trim() || moduleId.value || status.value || priority.value || domain.value || track.value || difficulty.value || goal.value !== 'current'))
  function reset() {
    query.value = moduleId.value = status.value = priority.value = domain.value = track.value = difficulty.value = ''
    goal.value = 'current'
  }
  return { query, moduleId, status, priority, domain, track, difficulty, goal, priorityOf, filtered, active, reset }
}
