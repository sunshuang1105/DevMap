import { progressiveLearningTemplate, type AiPromptTemplate } from '../data/aiPromptTemplates'
import { PRIORITY, type Difficulty, type Priority } from '../types/knowledge'

interface AiPromptContext {
  title?: string | null
  moduleName?: string | null
  description?: string | null
  prerequisites?: readonly (string | null | undefined)[] | null
  relatedTopics?: readonly (string | null | undefined)[] | null
  difficulty?: Difficulty | null
  priority?: Priority | null
  teachingContext?: string
  exampleLanguage?: string
}

function displayNames(names: AiPromptContext['prerequisites']) {
  return [...new Set(names?.flatMap(name => name?.trim() || []) ?? [])].join('、')
}

export function generateAiPrompt(context: AiPromptContext, render: AiPromptTemplate = progressiveLearningTemplate) {
  const priorityLabel = context.priority ? PRIORITY[context.priority] : undefined
  const sections = [
    ['当前知识点', context.title],
    ['所属知识模块', context.moduleName],
    ['知识点简介', context.description],
    ['前置知识', displayNames(context.prerequisites)],
    ['关联知识', displayNames(context.relatedTopics)],
    ['知识难度', context.difficulty],
    ['学习优先级', priorityLabel ? `${context.priority} · ${priorityLabel}` : undefined],
    ['领域教学方式', context.teachingContext],
  ]
  const details = sections.flatMap(([label, text]) => text?.trim() ? [`【${label}】\n${text.trim()}\n\n`] : []).join('')
  const prompt = render(details)
  return context.exampleLanguage ? prompt.replace('JavaScript、TypeScript 或 Vue 代码示例', context.exampleLanguage) : prompt
}
