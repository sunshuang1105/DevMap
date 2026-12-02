import { defineTopics } from '../defineTopics'
export const llm = defineTopics('llm', ['P1','中等',35], `
llm|大语言模型基础|Large Language Models||大语言模型基于输入上下文生成后续文本或结构化结果，输出仍需要验证。|区分训练与推理;解释为何概率输出可能产生错误
llm-token|模型 Token|Model Token|llm|Token 是模型处理的文本子单元，与认证令牌无关，计数依分词器而异。|比较字符与 Token 数量;估算输入输出占用|P0,基础,30
context-window|上下文窗口|Context Window|llm-token|窗口限制一次请求能够容纳的输入与生成内容，历史记录与工具结果也会占用预算。|规划多轮对话的上下文;避免简单全量拼接
prompt|Prompt|Prompt|llm|Prompt 为模型提供任务、上下文、约束与期望输出格式。|把模糊要求改为可验证任务;区分示例和约束
prompt-engineering|Prompt Engineering|Prompt Engineering|prompt|提示词工程通过实验调整指令、示例与格式，再用测试样本检查效果。|为提示构造边界用例;记录版本与评估结果
model-api|模型 API|Model API|http,json,llm|模型服务通过接口接收输入、参数或消息，并返回内容、使用量或错误。|追踪应用服务端对模型的调用;处理超时、限流与密钥|P0,中等,45
openai-compatible|OpenAI 兼容接口|OpenAI-compatible Interface|model-api|兼容接口复用部分请求返回约定，具体端点、能力和参数需按供应商核验。|根据文档比较端点和模型参数;验证流式和工具调用兼容性
ai-streaming|AI 流式输出|Streaming Model Output|model-api,sse|流式输出将增量内容持续传给应用，客户端累积增量并处理结束或中断事件。|区分消息增量和最终结果;设计取消、错误及重连边界|P0,中等,45
multi-turn|多轮对话|Multi-turn Conversation|context-window,model-api|多轮对话通过历史消息提供上下文，应用负责选取历史与维护会话状态。|划分会话和消息 ID;验证截断与上下文传递
conversation-history|对话历史管理|Conversation History Management|multi-turn,database|应用按会话存储消息、角色、时间和状态，并为隐私和重试设计读取规则。|设计消息表与排序;处理取消导致的部分消息
model-routing|模型切换|Model Selection and Routing|model-api|应用根据目标、能力、成本和可用性选择模型，配置应与业务逻辑分离。|为不同任务配置路由;验证参数兼容及失败回退
structured-output|结构化输出|Structured Outputs|model-api,json|结构化输出遵循约定的模式，应用仍需验证字段与业务语义。|设计 JSON schema;为缺失、拒绝和无效输出准备处理
function-calling|Function Calling|Function Calling|structured-output|函数调用是模型按函数字段与参数建议执行的工具调用形式，真正执行由应用控制。|定义函数参数 schema;验证调用结果如何进入下一轮
tool-calling|Tool Calling|Tool Calling|structured-output|工具调用用结构化消息表示调用外部能力，应用负责校验权限和执行。|定义工具描述、入参与结果;区分模型建议和应用执行|P1,进阶,45
`)
export const rag = defineTopics('rag', ['P1','中等',40], `
embedding|Embedding|Vector Embeddings|llm-token|Embedding 将文本等内容映射为向量，用于比较相似性或向下游任务提供表示。|选择适合语言和任务的模型;对比向量相似与结论正确
vector-search|向量检索|Vector Retrieval|embedding,vector-db|向量检索按照给定距离度量返回最接近查询的向量，可结合过滤或关键词。|理解 top-k 和阈值;对照相关文档检验召回
rag|RAG|Retrieval-Augmented Generation|vector-search,prompt|RAG 将检索得到的材料放入生成上下文，检索和回答质量需要分别评估。|跑通检索、上下文和引用;识别未召回与错误生成|P1,进阶,55
document-parsing|文档解析|Document Parsing|file-system|文档解析抽取文本、表格和结构信息，再供分块、索引和引用。|保留页码和段落元数据;检查表格与扫描文档误差
knowledge-base|知识库|Application Knowledge Base|document-parsing|知识库维护可检索文档、元数据、来源、更新和访问规则。|设计文档和版本标识;验证删除、重建索引与访问隔离
`)
export const agent = defineTopics('agent', ['P2','进阶',45], `
agent|Agent|AI Agent|tool-calling|Agent 根据目标选择动作并利用环境反馈推进任务，应用需显式限定权限和终止条件。|区分固定流程与自主选择;设计可审计的动作边界
agent-tools|Agent 工具调用|Agent Tool Execution|agent|工具执行层把模型建议映射为受控调用，并验证参数、主体权限与返回结果。|为工具配置最小权限;设计确认环节和失败恢复
agent-status|Agent 任务状态|Agent Task State|agent,async-jobs|长任务需要记录排队、运行、等待确认、完成、失败和取消等状态。|设计可重复执行的状态转换;支持前端进度与取消
ai-workflow|Workflow|AI Workflow|data-flow,model-api|Workflow 以预定义步骤和分支组织模型、工具与业务过程，适合可重复的工作。|描述每步输入输出;比较确定流程和 Agent
mcp|MCP|Model Context Protocol|tool-calling|MCP 定义宿主应用与能力服务之间交换工具、资源和提示等信息的协议。|区分宿主、客户端与服务端;验证工具授权和输入边界
ai-skills|Skills|Agent Skills|ai-workflow|Skills 是可加载的任务指引和资源组织方式，具体格式与运行能力取决于宿主。|设计易验证的步骤与输入;区分任务指引和工具权限
multi-agent|多智能体协作|Multi-agent Collaboration|agent,ai-workflow|多个代理可分工处理独立子任务，仍需明确责任、共享状态与合并策略。|设计无需共享敏感数据的分工;评估协调与错误传播成本|P3,进阶,50
human-confirmation|人工确认机制|Human Confirmation|authorization,agent-tools|人工确认让用户在高影响动作执行前检查具体内容、范围与目标。|识别应等待授权的动作;把确认与具体参数绑定
`)
export const aiQuality = defineTopics('ai-quality', ['P1','中等',40], `
ai-safety|AI 应用安全|AI Application Security|api-security,model-api|AI 应用需保护输入输出、凭据、工具权限、上下文与用户授权边界。|分离指令与外部数据;为有副作用的工具设置最小权限
prompt-injection|Prompt Injection 防护|Prompt Injection Defense|ai-safety,prompt|外部不可信内容可能误导模型忽视应用意图，防护需要结合权限限制和结果验证。|区分用户指令与检索数据;验证敏感动作依赖显式授权
model-cost|模型调用成本|Model Invocation Cost|llm-token,model-api|调用成本取决于模型计费单位与使用量，重试、历史输入和多次工具轮转会增加消耗。|按用途记录使用量;设定单任务预算和中止条件
ai-evaluation|AI 应用评估|AI Application Evaluation|sdlc,model-api|评估用代表性样本与判定规则测量结果质量、风险和延迟。|建立预期与反例集;区分模型能力验证与应用回归
ai-observability|AI 日志与可观测性|AI Application Observability|observability,model-api|AI 链路可记录模型、时延、使用量、工具结果与错误状态，同时保护消息隐私。|按请求 ID 关联服务与模型;分开监控质量、成本和延迟
`)
