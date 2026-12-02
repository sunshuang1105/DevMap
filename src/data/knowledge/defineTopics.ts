import type { Difficulty, Priority, Topic } from '../../types/knowledge'

/** ID | 名称 | 英文名 | 强前置 ID | 简介 | 学习目标（分号分隔） | 可选优先级、难度、分钟 */
export function defineTopics(moduleId: string, defaults: [Priority, Difficulty, number], rows: string): Topic[] {
  return rows.trim().split('\n').map(row => {
    const [id, title, english, prerequisites, description, objectives, settings] = row.trim().split('|')
    if (!id || !title || !english || !description || !objectives) throw new Error('知识目录行不完整：' + row)
    const [priority, difficulty, minutes] = settings?.split(',') ?? []
    const content = objectives.split(';').map(value => value.trim()).filter(Boolean)
    return {
      id, moduleId, title, english, description, content, question: content[0],
      prerequisites: prerequisites ? prerequisites.split(',') : [], relatedTopics: [],
      priority: (priority || defaults[0]) as Priority, difficulty: (difficulty || defaults[1]) as Difficulty,
      estimatedMinutes: minutes ? Number(minutes) : defaults[2], status: 'todo', notes: '',
    }
  })
}
