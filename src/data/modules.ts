import type { KnowledgeModule } from '../types/knowledge'
import { backendModules, sharedModules } from './knowledge/moduleDefinitions'
import { expansionModules } from './knowledge/expansion'

export const frontendModules: KnowledgeModule[] = [
  { id: 'js', title: 'JavaScript 基础', color: '#7355d9', icon: 'Braces', description: '语言语义、对象模型与函数' },
  { id: 'async', title: 'JavaScript 异步机制', color: '#c76928', icon: 'Zap', description: 'Promise、调用栈与事件循环' },
  { id: 'html', title: 'HTML / CSS', color: '#16886d', icon: 'CodeXml', description: '页面结构、布局与样式' },
  { id: 'browser', title: '浏览器与计算机网络', color: '#3273c7', icon: 'Globe', description: '渲染、存储与网络通信' },
  { id: 'vue', title: 'Vue', color: '#458248', icon: 'Layers3', description: '组件、响应式与更新机制' },
  { id: 'react', title: 'React / TypeScript', color: '#307c9f', icon: 'Atom', description: 'React Hooks 与类型系统' },
  { id: 'tooling', title: '前端工程化', color: '#596682', icon: 'Wrench', description: '构建、版本控制与发布流程' },
  { id: 'algo', title: '算法与数据结构', color: '#b05280', icon: 'Network', description: '数据结构、复杂度与解题方法' },
  { id: 'practice', title: '项目实践与工程能力', color: '#956b39', icon: 'FolderKanban', description: '项目设计、测试与上线' },
]
export const modules: KnowledgeModule[] = [...frontendModules, ...backendModules, ...sharedModules, ...expansionModules]
