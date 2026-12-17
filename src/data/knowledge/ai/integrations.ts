import { domainTopics } from '../domainTopics'

export const mcpTopics = domainTopics('agent-mcp', ['P2','中等',30], `
mcp-roles|MCP Host、Client 与 Server|MCP Host, Client and Server|mcp|Host 管理用户交互和授权边界，Client 维持与特定 Server 的协议连接，Server 提供声明的能力。|画出会话拓扑和权限检查点;区分模型和 MCP Client|一个笔记助手连接两个只读数据服务|tool-calling
mcp-json-rpc|MCP JSON-RPC 与初始化|MCP JSON-RPC and Initialization|mcp-roles,json|MCP 按协议表达请求、响应与通知。初始化协商协议版本和能力，再进行后续资源交互。|标注请求 ID 与错误;验证不支持能力时的退化处理|客户端初始化后只展示服务实际声明的能力|mcp-discovery
mcp-discovery|MCP 能力协商与工具发现|MCP Capability Negotiation and Discovery|mcp-json-rpc|协议能力声明告诉客户端可能开展的交互，列表发现获取具体项目。是否允许使用还由宿主和服务决定。|区分可发现与已授权;处理清单变化|只展示已授权插件列出的资料查询工具|mcp-tools,mcp-authorization
mcp-tools|MCP Tools|MCP Tool Invocation|mcp-roles,tool-calling|MCP Tools 让客户端按协议调用服务器提供的工具；模型的工具调用意图则由应用决定是否映射到这项能力。|用模拟服务器测试成功和应用拒绝;关联调用与返回结果|模型建议查找资料，应用确认后发起已授权 MCP 请求|agent-tool-result
mcp-resources|MCP Resources|MCP Resource Reading|mcp-roles|Resources 提供可标识的上下文数据，客户端可按协议读取，并把内容视为不可信资料。|区分资源标识和可执行工具;验证访问被限制|读取已授权的项目说明文件供上下文使用|agent-instruction-order
mcp-prompts|MCP Prompts|MCP Prompt Retrieval|mcp-roles|服务可提供有名称和参数的提示模板，客户端选择获取并按宿主的可信边界使用返回内容。|对照 Tools、Resources、Prompts 的职责;验证未知参数被拒绝|用户选择“周报整理”模板并提供日期|agent-prompt-templates
mcp-transports|stdio 与 Streamable HTTP|MCP Transports|mcp-json-rpc|以 MCP 2025-11-25 规范为学习基准，stdio 以进程标准流通信，Streamable HTTP 通过 HTTP 传输并可使用 SSE。|选择本地或远程连接方式;按协议版本核对会话和认证|本地样例服务通过 stdio，团队服务通过受控 HTTPS|sse,mcp-session
mcp-session|MCP 会话|MCP Sessions|mcp-transports|会话管理把连接状态与用户、服务实例和协议版本关联，具体标识与恢复行为按所采用的传输及版本核对。|区分会话 ID 与身份凭据;测试连接重建|断网后重新连接文档服务且不复用别的用户上下文|mcp-authorization
mcp-authorization|MCP 授权、权限与安全|MCP Authorization and Security|mcp-roles,authorization|传输认证、服务端资源授权和宿主工具授权是不同边界。HTTP 授权流程以所选协议版本的规范为准。|画出用户、宿主和服务的授权链;验证只读资源拒绝写入|团队笔记工具无法查阅无权访问的空间|least-privilege,prompt-injection
mcp-sdk|MCP SDK、配置与调试|MCP SDKs, Configuration and Debugging|mcp-json-rpc|SDK 可辅助实现协议，宿主配置负责服务入口与权限。排查时分别检查进程或连接、握手、能力和调用结果。|用本地样例跑通握手;验证版本不一致和超时日志|接入一个仅提供模拟文档的 MCP Server|mcp-server-development
mcp-server-development|自定义 MCP Server|Building an MCP Server|mcp-tools,mcp-sdk|自定义服务器应先实现少量清晰的能力，校验输入、权限和输出，再接真实的业务接口。|为模拟只读目录定义工具和错误;编写拒绝未授权输入的用例|创建受控文档查询示例供个人助手读取|agent-tool-registry
`)

export const skillsTopics = domainTopics('agent-skills', ['P2','基础',25], `
skill-files|SKILL.md、元数据与指令|SKILL.md and Skill Metadata|ai-skills|Agent Skills 规范使用 SKILL.md 及元数据描述使用场景与操作指引。平台的目录位置和加载机制需分别核查。|为文献阅读写清适用任务和产物;校验元数据与目录命名|让宿主识别一个查阅研究笔记的 Skill|skill-disclosure
skill-disclosure|Skill 发现、激活与渐进披露|Skill Discovery, Activation and Progressive Disclosure|skill-files|宿主可先读取少量名称和说明，选中后载入主要指令及相关资料，避免始终把所有资源放进上下文。|区分发现阶段和任务阶段;用无关任务测试是否错误激活|只在用户要写年终总结时读取模板和证据检查清单|context-engineering
skill-resources|Skill 脚本、参考与模板|Skill Scripts, References and Templates|skill-files|资源可保存示例、参考文档、模板或脚本。存在脚本不代表拥有执行权限，宿主仍需校验来源。|为自动化报告分类资源;验证未授权脚本不会执行|读取报告模板后从已授权源整理数据|agent-tool-permission
skill-composition|可复用工作流与 Skill 组合|Skill Composition and Reusable Workflows|ai-skills|Skill 可整理领域步骤与交付格式。组合时先厘清每项输入、产物和交接规则。|组合前端页面实现与防御性代码审查指引;区分 Skill、Prompt、工具和 MCP|把页面规范和验证清单做成两项可独立使用的能力|prompt,mcp,ai-workflow
skill-quality|Skill 测试、版本与安全|Skill Testing, Versioning and Security|skill-files|把适用和不适用的任务都作为回归样本，记录资源版本并检查不可信指令和脚本。|为五种样例写验收标准;验证越权动作需要宿主审批|在工作总结 Skill 中检查证据缺失时会标注而不是编造|ai-evaluation,prompt-injection
`)

export const workflowTopics = domainTopics('agent-workflow', ['P2','中等',30], `
agent-workflow-dag|DAG、节点、边与前置任务|Workflow DAG and Dependencies|ai-workflow,data-structures|有向无环图表达哪些任务必须先于其他任务完成。带循环的业务执行用显式状态控制，不能直接当作 DAG。|手工排出两条并行依赖;识别环和缺少输入|文档解析后并行抽取目录与元数据|algorithms,agent-task-machine
agent-workflow-routing|条件路由、分支与循环|Workflow Routing, Branches and Loops|ai-workflow|路由依据可检验的状态决定分支，循环需要上限、退出条件和异常路径。|为分类成功、缺信息、失败设置分支;给循环写终止规则|材料不足时只尝试一次补取再提示用户|agent-step-budget
agent-workflow-parallel|顺序与并行编排|Sequential and Parallel Workflow Execution|agent-workflow-dag|依赖前一步结果的步骤顺序运行，独立步骤可并发，汇合点需要定义部分失败的语义。|标记可并发分支和合并策略;验证取消传播|独立总结两份材料，再合并已确认的内容|agent-tool-scheduling
agent-workflow-queue|调度器、Queue 与 Worker|Workflow Scheduler, Queues and Workers|ai-workflow|调度器在条件满足时提交工作，队列分离生产与执行，Worker 消费任务并报告可观察状态。|解释重复投递与并发控制;验证失败任务可恢复|设定时间整理新增资料，逐项跟踪处理日志|scheduled-task,message-queue
agent-workflow-context|流程上下文与步骤状态|Workflow Context and Step State|ai-workflow,agent-task-machine|步骤通过有类型的输入输出传递必要状态，避免无边界共享整个历史与机密。|为每一步定义输入及结果格式;检查状态记录不含密钥|仅把文档 ID 和引用交给报告步骤|json-schema,agent-persistence
agent-durable-workflow|事件驱动与长任务恢复|Durable and Event-driven Workflows|agent-checkpoint,ai-workflow|持久化事件与检查点让长流程在超时或服务重启后继续，外部副作用仍需独立做幂等验证。|模拟重启或重复事件;验证暂停后恢复一次|自动报告生成跨越多个定时执行窗口|agent-recovery,agent-workflow-queue
agent-hybrid-workflow|固定流程与动态 Agent 混合编排|Hybrid Agent Orchestration|ai-workflow,agent-loop|确定性步骤负责权限、验证和交付，动态 Agent 只在受限范围内选择如何完成不确定的子任务。|为可解释分支写固定规则;记录动态决定摘要|固定导入和审核流程，模型辅助选择资料整理方法|agent-workflow-choice,human-confirmation
`)

export const frameworkTopics = domainTopics('agent-frameworks', ['P3','基础',20], `
agent-no-framework|框架无关 Agent 实现|Framework-independent Agent|agent-loop|先用小型应用实现状态、允许的工具与验证，再判断框架是否能降低持久化和编排复杂度。|画出宿主接口与模型适配层;用模拟工具跑一轮|个人学习助手仅能读取本地样例目录并产出摘要|agent-framework-choice
openai-agents-sdk|OpenAI Agents SDK|OpenAI Agents SDK|agent-loop|学习该 SDK 时可考察它如何组织 Agent、工具与运行观察，并用项目所用语言版本查阅文档。|比较 SDK 的工具注册与自实现接口;实测最小只读调用|为学习资料查询验证一个有日志的单 Agent 原型|agent-framework-choice
langchain|LangChain|LangChain|model-api|LangChain 提供组合模型、提示和检索等能力的应用抽象，具体接口随语言与版本演进。|辨认模型、消息与工具边界;观察可替换组件的契约|将同一检索来源接到多个模型的实验|langgraph
langgraph|LangGraph|LangGraph|agent-workflow-dag|LangGraph 用图组织带状态的步骤和转移，适合需要显式表示分支和恢复的系统。|绘制条件边与状态;验证中断后是否从正确步骤恢复|实现资料归类后等待人工确认的路线|langchain,agent-durable-workflow
llamaindex|LlamaIndex|LlamaIndex|rag|LlamaIndex 常用于把数据接入模型应用，学习重点可放在索引、检索与响应的边界。|准备一个小文档集对比召回;追踪来源元数据|为内部手册验证索引和问答|rag-quality
autogen|AutoGen|AutoGen|multi-agent|AutoGen 可用于探索多智能体协作。项目形态和接口需按使用的实现及版本核查。|比较单体和多体原型的协调成本;检查角色权限|对照两种方案完成同一文献归类任务|crewai
crewai|CrewAI|CrewAI|multi-agent|CrewAI 可用角色和任务描述协作，仍需明确数据边界、验收指标和停止条件。|给两个角色定义独立输入输出;记录错误传播|一项任务检索证据，另一项检查引用|agent-multi-eval
semantic-kernel|Semantic Kernel|Semantic Kernel|model-api|Semantic Kernel 面向在应用中组合模型与功能，使用时应核对插件、连接器和所选语言支持。|验证替换供应商时的契约;追踪一次函数调用|给 .NET 业务界面接入受控资料查询|dotnet,agent-tool-registry
dify|Dify|Dify|ai-workflow|Dify 可作为模型应用平台进行表单、提示与流程配置，使用前需要核对模型支持和部署边界。|用空数据与失败输入检查流程;记录配置可迁移性|给本地资料问答尝试一个可视化流程|coze,n8n
coze|Coze|Coze|ai-workflow|Coze 提供面向智能体的产品和编排环境，能力范围因产品版本及部署方式而异。|核对授权与数据保留;验证工具失败的反馈|为个人学习助手机制做小规模选型|dify
n8n|n8n|n8n|ai-workflow|n8n 以可视化工作流连接服务，适合把定时、条件分支和可重复步骤放到可观察编排中。|验证触发器、失败路径和授权;记录定时运行结果|使用模拟数据生成一份周期学习报告|agent-workflow-queue
agent-framework-choice|Agent 框架与平台选型|Agent Framework Selection|agent-loop|选型对照工具抽象、状态持久化、任务编排、可观测性与语言生态，单一框架无需承包所有能力。|用同一任务测框架与无框架实现;说明放弃某项依赖的理由|为小型助手验证部署、恢复与调试成本|agent-no-framework,ai-observability
`)
