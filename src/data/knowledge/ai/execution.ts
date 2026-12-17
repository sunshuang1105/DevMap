import { domainTopics } from '../domainTopics'

export const toolTopics = domainTopics('agent-tooling', ['P1','中等',30], `
agent-tool-description|工具描述与 Tool Schema|Tool Description and Schema|tool-calling,json-schema|工具描述告诉模型什么时候建议该能力，schema 约束参数，宿主再校验实际权限和资源。|设计查询工具的描述和字段;验证模糊或越界输入会被拒绝|只允许按主题查找当前用户的笔记|agent-tool-permission
agent-tool-selection|工具选择与调用请求|Tool Selection and Requests|tool-calling|模型可能返回一项、多项或没有调用建议。宿主应区分消息格式、调用 ID 与最终业务状态。|辨认工具请求与普通回复;验证未注册名称的拒绝行为|模型选择查找文档而执行器确认它是已登记工具|agent-tool-registry
agent-tool-registry|Tool Registry 与工具执行器|Tool Registry and Executor|agent-tool-description|登记表将允许的工具名映射到 schema、执行函数和授权要求。执行器不依据模型输出动态加载任意代码。|实现固定的工具映射;为不存在的工具写失败测试|文档列表工具调用内存样例数据|agent-tools
agent-tool-permission|工具权限、沙箱与副作用|Tool Permissions, Sandbox and Side Effects|agent-tools,least-privilege|宿主应按调用主体、工具、资源和副作用判断能否执行，必要时等待用户确认并限制运行范围。|给读取与写入分别定义授权;验证跨工作区访问被拒绝|只允许在测试目录读取，修改文件前展示变更范围|human-confirmation,agent-allowlist
agent-tool-result|工具结果与回传|Tool Result Delivery|tool-calling|应用把可信执行状态和结果数据关联到调用 ID，随后提供给模型继续处理，同时限制大小和敏感字段。|验证调用 ID 能配对;区分零结果、失败和超时|资料查询返回零条时让模型请求补充条件|agent-observation
agent-tool-scheduling|顺序与并行工具调用|Sequential and Parallel Tool Calls|agent-tool-result|无共享写入和依赖的调用可以并行，依赖前一步结果或资源互斥的调用必须按顺序处理。|画出两项读取与一项写入的依赖;限制并发上限|并行读取两份文档，确认后再生成合并稿|agent-workflow-dag
agent-tool-recovery|工具失败、重试与超时|Tool Timeout and Retry|agent-tool-result|是否可重试取决于错误类型、副作用与是否能判断上次执行结果。应对重复调用使用幂等或去重。|区分可重试读取和不确定写入;为超时设计可验证状态|保存动作超时时先核对是否已产生记录|idempotence,agent-request-control
`)

export const executionTopics = domainTopics('agent-execution', ['P1','中等',35], `
agent-loop|Agent Loop|Agent Execution Loop|agent-tools,agent-observation|宿主接收目标和状态，重复获取必要上下文、让模型建议行动、校验执行并记录反馈，直到终止条件满足。|画出一轮的输入、动作、结果和状态;用三个步骤演示终止|从本地样例中查资料并生成注明依据的摘要|agent-step-budget,agent-task-machine
agent-goal|目标与任务拆解|Goal and Task Decomposition|agent|可验证目标说明交付物和限制，拆解将复杂目标分为有依赖且可检查的子任务。|给子任务定义结果与失败条件;识别依赖和可并行步骤|把整理课程资料拆成扫描、归类、去重和核对|agent-planning,agent-workflow-dag
agent-planning|Planning 与动态调整|Planning and Replanning|agent-goal|执行中可能因缺资料、权限拒绝或结果不符而重排后续任务，应记录调整理由和影响范围。|给失败分支设计调整和重试规则;解释何时请求人介入|资料无法读取时留下待办并处理其他获准文件|agent-loop,agent-recovery
agent-react|ReAct 与 Plan-and-Execute|ReAct and Plan-and-Execute|agent-loop|ReAct 交替进行观察和动作选择。Plan-and-Execute 将规划与执行拆开，可按反馈调整。两者是可选设计。|比较提前规划和逐步选择的成本;用行动摘要说明决策边界|预先设计归档顺序，遇到模糊分类时再做局部决定|agent-planning
agent-reflection|Reflection 与结果修正|Reflection and Self-correction|agent-loop|系统可用独立规则或再评价步骤检验结果并触发修正。评价应依据外部证据或任务标准。|给摘要定义验证规则;设置修正次数和退出条件|核对摘要中的引用后补上遗漏来源|ai-evaluation,agent-step-budget
agent-task-machine|Agent 状态与任务状态机|Agent Task State Machine|agent-status|任务模型记录排队、运行、等待确认、成功、失败和取消，并约束只有合法事件才允许转换。|画出合法与违规转换;验证失败状态不能悄然标记完成|人工批准后继续运行原先确认的参数|human-confirmation,agent-checkpoint
agent-step-budget|执行步数、终止与循环检测|Execution Limits and Loop Detection|agent-loop|宿主可限制最大步骤、耗时和预算，并检测重复动作或无进展结果，防止无限循环。|定义完成、失败、暂停三种退出;模拟重复调用触发中止|连续查询相同关键词时让用户澄清目标|agent-context-budget,agent-tool-scheduling
agent-checkpoint|Checkpoint|Execution Checkpoint|agent-task-machine|检查点持久化已完成步骤、待执行计划和结果引用，恢复时应验证资源约束与已知副作用。|保存进度并从失败处恢复;验证同一副作用不会重复|在写入前后记录可核对的操作信息|agent-persistence,idempotence
agent-recovery|任务暂停、恢复与人工介入|Task Pause and Recovery|agent-checkpoint|暂停将执行移出活动队列，恢复时应重新读取状态、授权和外部结果，避免从头盲目重放。|体验中断后恢复;处理版本变化及需要再次确认的操作|用户确认归档路径后恢复停在权限检查的任务|human-confirmation,agent-durable-workflow
`)

export const ragExtensions = domainTopics('agent-rag', ['P2','中等',30], `
rag-retrieval|检索与生成职责|Retrieval and Generation|rag|检索定位能回答当前问题的证据，生成利用证据组织答案，单靠生成无法证明检索可靠。|为检索和回答各定义指标;定位召回缺失与不忠实回答|从手册检索关键条款，再组织摘要|ai-evaluation
rag-cleaning|文档清洗与元数据|Document Cleaning and Metadata|document-parsing|清洗去除重复页眉等噪声，同时保存文件、章节、页号和权限信息供过滤与引用。|从样本文档保留来源标记;核对清洗没有删掉关键条款|导入多版 PDF 时按版本和文档 ID 追踪|rag-chunking,rag-citations
rag-chunking|Chunking、大小与重叠|Chunking, Chunk Size and Overlap|rag-cleaning|分块在可检索粒度与上下文完整性之间取舍，重叠可减轻边界断裂但会增加重复。|比较按标题与固定长度切分;验证跨段问题的召回|长操作手册按小节保留标题和内容|embedding
rag-similarity|向量、相似度与余弦|Vectors and Cosine Similarity|embedding|余弦相似度比较向量方向，不保证高分结果能回答问题。索引与应用应使用一致度量。|计算二维样例的相似度排序;区分语义相近与事实相关|检查两个词义相近但版本不同的手册片段|vector-search
rag-index|向量索引、ANN 与 HNSW|Vector Indexes, ANN and HNSW|vector-search|近似近邻索引以可控漏检换取速度。HNSW 是基于分层图的方案之一，参数和资源开销依实现而异。|比较精确与近似搜索的召回延迟;用小数据做基线|评估密集文档索引是否需要近似搜索|vector-db,graph-db
rag-filtering|Top-K 与元数据过滤|Top-K and Metadata Filtering|vector-search|Top-K 限制候选数量，元数据过滤可按版本、类型和访问权限筛选。过滤阶段影响召回。|用含私有文档的样本检查泄露;比较不同 K 的召回|只对用户可读的版本手册搜索|rag-access
rag-bm25|关键词检索与 BM25|Keyword Retrieval and BM25|knowledge-base|BM25 基于词频、稀有度与长度等信号排序，适合匹配具体名称、编号和日志术语。|比较精确编号与语义问法结果;解释搜索词的权重|按错误 ID 找到对应操作手册章节|rag-hybrid,elasticsearch
rag-hybrid|Hybrid Search|Hybrid Search|rag-bm25,vector-search|混合检索融合关键词与向量候选，通常需要对来源结果重新排序或融合名次。|构造编号与自然语言两个样本;选择融合方法并测召回|同时找出精确型号与同义故障说明|rag-reranking
rag-query-rewrite|查询改写|Query Rewriting|rag|检索前可用历史补全代词、生成关键词或拆解复合问题，须保留用户约束和原查询以便复查。|对比原查询和改写的召回;验证版本过滤没有丢失|将“它怎么更新”补全成当前工具的更新问题|context-engineering
rag-reranking|Reranking|Retrieval Reranking|vector-search|重排利用较细的相关性评分对少量候选重新排序，以额外延迟换取更贴合的问题证据。|用标注案例比较前后排序;单独测量额外延迟|把适用版本的手册段落移到候选前列|rag-filtering
rag-citations|证据注入、引用与来源追踪|Grounding, Citations and Provenance|rag,rag-cleaning|生成时把选定证据连同来源标识交给模型。展示前将引用映射回真实原文并检查访问权限。|验证每条引用能打开并支持答案;识别虚构的来源 ID|问答结果附文档标题、章节和版本|rag-access
graph-rag|Graph RAG|Graph Retrieval-Augmented Generation|rag,graph-db|图结构可帮助按实体和关系选取证据。抽取质量、来源和权限仍需单独控制。|画出实体和关系的检索路径;比较普通分块与关系检索|跨多份文档找出某课程和先修知识链|neo4j
agentic-rag|Agentic RAG|Agentic Retrieval-Augmented Generation|rag,agent-loop|系统可以让受限 Agent 决定是否继续检索、换查询或停止，同时对步骤、成本和来源进行约束。|定义追加检索和结束规则;验证无需查找时不会循环|证据不足时做一次改写，之后返回缺失依据|rag-query-rewrite
rag-quality|RAG 评估与检索质量|RAG Evaluation and Retrieval Quality|rag,ai-evaluation|用有证据标注的问题分别评估召回、排序、回答忠实度和拒答，避免单靠主观流畅程度。|构造漏检、误引和无答案样本;记录每阶段失败|比较切分规则修改前后的文档问答|rag-citations
rag-access|文档权限控制|Document Access Control|knowledge-base,authorization|权限应在召回和展示前按用户、租户或文档规则限制，还应考虑缓存、删除与权限变化。|用两个用户测隔离和撤销授权;检查日志与引用中没有泄露|团队资料只进入获得访问授权的问答上下文|data-privacy,rag-filtering
`)

export const memoryTopics = domainTopics('agent-memory', ['P2','中等',30], `
agent-memory-types|短期、长期与工作记忆|Short-term, Long-term and Working Memory|conversation-history|短期常指会话窗口，工作记忆常指任务中间信息，长期常指跨会话保存信息。术语分类随应用设计而异。|为三类信息定义存活时间;区分应用写入与模型权重变化|把临时草稿和长期用户偏好存到不同位置|agent-state-storage,llm-parameters
agent-memory-storage|事实、偏好与过程记忆|Factual, Preference and Procedural Memory|agent-memory-types|可将用户偏好、已核实事实及复用流程分别存储，并给来源、版本和适用范围。|给三类信息写结构定义;区分推断与用户确认事实|读书助手保留书目筛选偏好和已确认的引用格式|ai-skills,rag
agent-memory-retrieval|结构化、文本与向量记忆|Structured, Text and Vector Memory|agent-memory-storage|结构化记录适合精确条件，文本适合说明，向量索引适合相似查找。使用前仍要核对权限和来源。|为三类数据选择查询方式;测试旧偏好被正确排除|按会话找最后一步，再语义搜索相似任务经验|vector-search,sqlite
agent-memory-write|记忆提取、写入与检索|Memory Extraction, Writing and Retrieval|agent-memory-storage|应用从有授权的对话或操作抽取候选记忆，可经规则或用户确认后持久化，再按任务选择性取回。|设计从候选到可用的状态;验证未经同意的字段不写入|用户确认后保存更喜欢中文教程的设置|human-confirmation,agent-context-selection
agent-memory-lifecycle|记忆更新、去重、冲突与删除|Memory Lifecycle Management|agent-memory-write|记忆可过期、被替换或删除，去重需考虑相同语义及不同来源，索引和缓存也应同步。|验证同一偏好更新后不冲突;测试删除后的检索为空|用户修改计划作息时替换旧记忆并保留审计|data-privacy,rag-access
agent-state-storage|Session 与任务状态|Sessions and Durable Task State|agent-status|Session 代表会话范围，任务状态跟踪可执行步骤。二者可关联，但不能假定任一方等于完整记忆。|设计会话和任务标识;检查访问边界与删除策略|从会话 A 恢复任务日志，不显示会话 B 的内容|agent-persistence
agent-persistence|状态持久化与跨会话恢复|Agent Persistence and Resume|agent-state-storage,database|状态持久化记录任务标识、状态、检查点和结果引用，恢复时核对已执行的副作用与当前授权。|模拟服务重启并恢复;验证其他用户无法访问检查点|SQLite 记录个人自动化练习的进度|sqlite,agent-checkpoint
agent-memory-privacy|记忆压缩、过期与隐私|Memory Compression, Retention and Privacy|agent-memory-lifecycle|摘要可降低成本，但应准确保留来源和约束。保留时间、可查看和可删除能力应按系统用途设计。|验证过期与明确删除;避免摘要恢复已删除信息|临时编程会话结束后清除不需要的文件片段|data-privacy,agent-context-budget
`)
