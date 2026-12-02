import { modules } from '../data/modules'
import { graphRelations } from '../data/graphRelations'
import type { Topic } from '../types/knowledge'
import { generateAiPrompt } from './aiPrompt'
import type { AiPromptTemplate } from '../data/aiPromptTemplates'

function teaching(topic: Topic) {
  if (['llm','rag','agent','ai-quality'].includes(topic.moduleId)) return {
    exampleLanguage: 'JavaScript、TypeScript、Java 或 Python 的代码示例',
    teachingContext: '从应用服务、模型、存储和前端之间的数据流切入。根据当前主题解释上下文管理、权限边界、增量输出或工具执行。涉及模型能力时以实际接口文档为准。',
  }
  if (['mysql','storage-products','redis'].includes(topic.moduleId)) return {
    exampleLanguage: topic.moduleId === 'redis' ? 'Redis 命令和调用代码示例' : 'SQL 或相应数据库查询示例',
    teachingContext: '用小型样例表或键值说明读写路径。逐步核对查询结果、数据变化和一致性，验证写入时使用练习数据。',
  }
  if (['delivery','operations'].includes(topic.moduleId) || ['nginx','docker','deploy','ci-cd'].includes(topic.id)) return {
    exampleLanguage: 'Linux 命令、服务配置或部署脚本示例',
    teachingContext: '用测试服务展示进程、端口、配置与日志。说明每个命令观察或修改什么，执行可能影响数据或线上服务的操作前先确认环境、影响和恢复方式。',
  }
  if (['java','java-build','spring','data-access','auth'].includes(topic.moduleId)) return {
    exampleLanguage: 'Java 或 Spring Boot 代码示例',
    teachingContext: '用 Java 的类、对象、接口和调用关系解释原理，再联系 Spring Boot 项目中的请求入口、业务层或数据访问层。仅在相关时展示框架用法，并说明版本适用范围。',
  }
  if (topic.moduleId === 'node-server') return {
    exampleLanguage: 'Node.js 的 JavaScript 或 TypeScript 代码示例',
    teachingContext: '优先使用 Node.js 运行时或 Express 小例子。追踪请求、事件循环、异步 I/O 和错误边界，区分 Node 与浏览器环境。',
  }
  return {}
}

export function topicLearningContext(topic: Topic, topics: readonly Topic[], byId: ReadonlyMap<string, Topic>) {
  const module = modules.find(item => item.id === topic.moduleId)
  const prerequisites = topic.prerequisites.flatMap(id => byId.get(id) ?? [])
  const nextTopics = topics.filter(item => item.prerequisites.includes(topic.id) || topic.relatedTopics.includes(item.id))
  const recommendedTopics = graphRelations.flatMap(edge =>
    edge.type === 'NEXT_STEP' && edge.source === topic.id ? byId.get(edge.target) ?? [] : [],
  )
  const prompt = (template?: AiPromptTemplate) => generateAiPrompt({
    title: topic.title, moduleName: module?.title, description: topic.description,
    prerequisites: prerequisites.map(item => item.title),
    relatedTopics: [...nextTopics, ...recommendedTopics].map(item => item.title),
    difficulty: topic.difficulty, priority: topic.priority, ...teaching(topic),
  }, template)
  return { module, prerequisites, nextTopics, recommendedTopics, prompt }
}
