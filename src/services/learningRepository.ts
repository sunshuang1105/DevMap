import { STATUS, type Activity, type LearningData, type Status, type TopicUpdate } from '../types/knowledge'

const KEY = 'devmap.learning.v1'
export interface LearningRepository {
  load(): Promise<LearningData>
  save(data: LearningData): Promise<void>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function isStatus(value: unknown): value is Status {
  return typeof value === 'string' && Object.hasOwn(STATUS, value)
}

export const learningRepository: LearningRepository = {
  async load() {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { topics: {}, activity: [] }
    const data: unknown = JSON.parse(raw)
    if (!isRecord(data) || !isRecord(data.topics) || !Array.isArray(data.activity)) {
      throw new Error('Invalid learning data')
    }
    const topics = Object.fromEntries(Object.entries(data.topics).flatMap(([id, value]) => {
      if (!isRecord(value) || !isStatus(value.status) || typeof value.notes !== 'string') return []
      return [[id, { status: value.status, notes: value.notes } satisfies TopicUpdate]]
    }))
    const activity = data.activity.filter((entry): entry is Activity =>
      isRecord(entry) && typeof entry.id === 'string' && typeof entry.topicId === 'string' &&
      typeof entry.at === 'string' && Number.isFinite(Date.parse(entry.at)) &&
      (entry.kind === 'note' || (entry.kind === 'status' && isStatus(entry.status))),
    )
    return { topics, activity, showCrossModuleEdges: data.showCrossModuleEdges === true }
  },
  async save(data) {
    localStorage.setItem(KEY, JSON.stringify(data))
  },
}
