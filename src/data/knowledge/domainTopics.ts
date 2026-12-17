import type { Difficulty, Priority, Topic } from '../../types/knowledge'
import { defineTopics } from './defineTopics'

// Adds an applied example and optional non-blocking relations to the catalog row format.
export function domainTopics(moduleId: string, defaults: [Priority, Difficulty, number], rows: string): Topic[] {
  return rows.trim().split('\n').map(row => {
    const [id, title, english, prerequisites, description, objectives, example, related, settings] = row.trim().split('|')
    if (!example) throw new Error('知识点缺少使用场景：' + id)
    const [topic] = defineTopics(moduleId, defaults, [id, title, english, prerequisites, description, objectives, settings].join('|'))
    return { ...topic, examples: [example], relatedTopics: related?.split(',') ?? [] }
  })
}
