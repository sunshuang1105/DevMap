import type { KnowledgeModule } from '../../types/knowledge'
const module = (id: string, title: string, description: string, color: string, icon: string): KnowledgeModule =>
  ({ id, title, description, color, icon })

export const backendModules = [
  module('be-base','后端开发基础','请求、运行时与服务接口','#5864c7','Globe'),
  module('java','Java 核心基础','语言、集合、JVM 与并发','#a34f37','Braces'),
  module('java-build','Java 工程化与构建工具','依赖、编译、打包与启动','#84622e','Wrench'),
  module('spring','Spring 与 Spring Boot','容器、Web 请求与业务分层','#3d8050','Layers3'),
  module('mysql','数据库与 MySQL','关系模型、SQL、索引和事务','#346fa1','Database'),
  module('data-access','Java 数据访问层','从 JDBC 到 ORM 和 Mapper','#417d81','Network'),
  module('redis','Redis 与缓存','键值结构、缓存策略与高可用','#af4b56','Zap'),
  module('auth','认证、授权与后端安全','身份、访问控制与安全边界','#7854a0','Shield'),
  module('node-server','Node.js 后端开发','运行时、Express 与接口实现','#398264','CodeXml'),
  module('messaging','消息队列与异步业务','消息处理、重试与一致性','#a36a37','Zap'),
  module('be-architecture','后端架构与分布式系统','服务协作、扩展与可靠性','#546b9b','Network'),
  module('operations','后端测试、性能与运维','验证、部署、监控与故障恢复','#667389','Wrench'),
]
export const sharedModules = [
  module('cs-fundamentals','计算机与运行时','程序在硬件与操作系统上的执行','#8259be','Braces'),
  module('system-network','网络协议与服务通信','协议、代理与链路排查','#3674a3','Globe'),
  module('storage-products','存储模型与产品','关系、文档、图、对象与向量存储','#397c84','Database'),
  module('system-design','系统设计基础','建模、设计决策与架构表达','#876539','Network'),
  module('delivery','部署与交付基础','服务器、证书、发布和编排','#586d8e','Wrench'),
  module('secure-engineering','软件安全基础','最小权限、依赖与隐私保护','#8c577b','Shield'),
  module('software-quality','软件工程与质量','开发过程、规范、测试与可维护性','#447d54','FolderKanban'),
  module('llm','模型与对话应用','模型调用、提示词、上下文和流式体验','#7355d9','Sparkles'),
  module('rag','检索增强与知识库','文档处理、嵌入和检索','#3c7d8e','Database'),
  module('agent','Agent 与工作流','工具调用、任务状态与人工确认','#a06242','Network'),
  module('ai-quality','AI 安全、成本与评估','可信边界、质量回归和可观测性','#a05473','Shield'),
]
