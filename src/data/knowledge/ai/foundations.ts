import { domainTopics } from '../domainTopics'

export const agentFoundations = domainTopics('agent-foundations', ['P1','基础',25], `
artificial-intelligence|人工智能|Artificial Intelligence||人工智能研究如何让软件完成感知、预测或决策等任务，既有规则方法也有从数据学习的方法。|区分规则、学习与生成;为文档助手画出输入输出|规则判断截止时间，模型辅助理解自然语言|machine-learning,agent
machine-learning|机器学习|Machine Learning|artificial-intelligence|机器学习用样本拟合可泛化的模式，验证数据应与训练数据分开以评估实际表现。|标出训练、验证和推理的职责;区分预测任务和固定规则|用已标注工单评估分类器|deep-learning
deep-learning|深度学习|Deep Learning|machine-learning|深度学习用多层神经网络学习输入表示，模型效果受训练数据、架构与任务制约。|区别网络架构和训练方式;用表示学习解释一个例子|从文档内容学习可用于语义检索的表示|llm,embedding
generative-ai|生成式 AI|Generative AI|artificial-intelligence|生成式 AI 根据条件生成文本、图像或其他内容。输出可能合理但不准确，需要按任务验证。|区分生成与分类;找出需要外部事实检查的输出|生成一份整理建议，再核对源文档|llm,llm-hallucination
agent-chatbot|Chatbot 与 Copilot|Chatbots and Copilots|llm|聊天工具围绕消息与回复工作，Copilot 常嵌入人的工作流程提供建议。实际产品名称并不能确定能力边界。|比较聊天、协作建议和自主执行;找出谁确认写入|用户确认后将建议的标题应用到文档|agent,agent-autonomy
agent-autonomy|Agent 自主性与能力边界|Agent Autonomy and Boundaries|agent|自主性取决于系统允许模型决定的行动范围。只有宿主能授权并执行外部操作。|为资料整理任务列出自动、需审批和禁止的动作;描述可恢复失败|允许读取已授权资料，发送报告前等待确认|human-confirmation,agent-step-budget
agent-observation|环境观察、行动与反馈|Observation, Action and Feedback|agent|观察是系统提供的当前信息，行动通过应用工具执行，反馈来自结构化结果或经验证的外部变化。|把观察、动作、结果写入一轮日志;区分工具失败与业务失败|助手读取任务列表后观察空结果并调整查询|agent-loop,agent-tool-result
agent-workflow-choice|Agent、Workflow 与传统自动化|Agents, Workflows and Traditional Automation|agent,ai-workflow|固定条件可直接用确定性自动化，稳定多阶段流程适合编排，动态路径可由受限 Agent 决定。|为固定导出、分类分支和开放式整理分别选模式;说明失败回退|固定生成月报，只有资料归类阶段由模型辅助|agent-hybrid-workflow
`)

export const modelFoundations = domainTopics('agent-model', ['P2','基础',25], `
llm-tokenizer|Tokenizer|Model Tokenizer|llm-token|分词器按模型词表把输入转换为 Token ID，语言、空格和符号都会改变计数。|对比中文和源码片段的切分;使用指定模型计数|估算给聊天模型送入多轮历史的长度|context-window
llm-transformer|Transformer 与 Attention 概览|Transformer and Attention|llm|Transformer 用多层变换处理序列，注意力根据输入关系为当前位置汇集信息。应用开发先理解其与上下文的联系。|用一句包含代词的例子说明关联;区别注意力与可靠的来源引用|解释模型为何能结合前文指代生成输出|llm-tokenizer
llm-parameters|模型参数与训练|Model Parameters and Training|llm|模型参数在训练时通过目标函数和数据更新，应用传入的提示词通常只改变本次推理输入。|区分模型权重与请求参数;画出训练到部署的流程|解释为何清空对话不会撤销模型训练|llm-posttraining
llm-posttraining|预训练、后训练与微调|Pretraining, Post-training and Fine-tuning|llm-parameters|预训练学习广泛模式，后训练和微调用额外数据或反馈改变特定行为。临时事实更适合由应用提供上下文。|比较改变生成风格与接入新文档的方案;识别训练数据风险|为客服术语选择微调，产品最新信息通过检索提供|rag,agent-memory-storage
llm-inference|模型推理与推理模型|Model Inference and Reasoning Models|llm|推理是利用已部署模型处理输入。某些模型族为复杂问题分配额外计算，配置和计量随供应商而异。|区分推理阶段与训练;对比任务准确率、耗时和费用|选择低延迟模型做分类，复杂归纳用另一模型|model-cost,llm-output-limit
llm-multimodal|多模态模型与输入|Multimodal Models and Inputs|llm|同一模型服务可能接收文本、图片、音频等输入，支持的格式和输出模态按具体模型确认。|检查输入类型、大小限制和隐私;验证图片不可读的情况|对已授权截图提取可见字段，再人工确认 OCR 结果|browser-vision
llm-output-limit|最大输出长度|Maximum Model Output Length|context-window|上下文窗口和单次输出额度分别约束输入与生成，达到输出额度后响应可能正常返回但内容被截断。|区别上下文超限和生成被截断;诊断完成原因并选择分段生成|在 DevMap 流式讲解中检查 length 与未保存的临时结果|ai-streaming,model-cost
llm-sampling|Temperature 与 Top-p|Temperature and Top-p|llm-inference|采样设置可调整候选分布及多样性，参数支持范围随接口变化，降低随机性仍需结果验证。|用同一提示比较多次输出;检查模型是否接受参数|让测试集区分稳定抽取与发散标题生成|structured-output
llm-hallucination|模型幻觉与能力差异|Hallucination and Capability Variation|llm|模型可能生成无依据的事实、链接或函数结果。不同模型在素材、语言和结构约束上的表现也会不同。|找出无法由来源支持的断言;定义需要拒答的测试样本|问答无法找到原文时提示缺少依据|rag-citations,ai-evaluation
llm-quantization|模型量化|Model Quantization|llm-parameters|量化降低部分表示的精度以节省资源。准确率、内存和速度的变化需用真实设备与任务测量。|比较两种量化产物的资源和效果;标注运行环境|为弱设备上的小模型评估分类正确率|llm-hosting
llm-hosting|本地模型与云端模型|Local and Hosted Models|llm-inference|本地模型由团队管理运行环境，云端接口由供应商管理部署。两者都需要权限、数据和成本评估。|为私密文档和公开问答各选部署方式;衡量吞吐和设备成本|用本地模型分类敏感资料，云端处理开放请求|model-api,model-cost
`)

export const modelApiTopics = domainTopics('agent-api', ['P1','中等',30], `
agent-api-config|模型供应商、Base URL 与模型 ID|Provider, Base URL and Model ID|model-api|Base URL 指向 API 的服务边界，模型 ID 选择部署的模型，API Key 仅用于授权而不代表该模型存在。|区分三项配置;定位错误端点、模型和鉴权失败|在 DevMap 后端配置模型接入并读状态接口|api-key,openai-compatible
agent-api-messages|模型消息角色|System, User and Assistant Messages|model-api|消息角色描述指令、用户请求和先前生成内容。角色名称、能力及优先级以所用 API 为准。|标出业务指令、用户输入和助手历史;避免抬高外部内容的角色|给多轮笔记问答装配明确的消息列表|multi-turn,agent-instruction-order
agent-api-sdk|模型 SDK|Model SDKs|model-api|SDK 封装 HTTP、类型和流式解析等通用操作。超时、重试、取消等默认策略仍需核对。|区分 SDK 与 API 能力;比较同一请求的 SDK 与 HTTP 表达|替换供应商前用小样本验证 SDK 配置|openai-compatible
agent-api-response|请求参数与模型响应|Model API Parameters and Responses|model-api|请求传入消息和任务选项，响应可含正文、结构化事件、用量与完成标记。业务须检查结束状态。|区分请求可接受与回复完整;识别用量缺失|处理 DevMap 流式回答中断而不保存半截回复|llm-output-limit,ai-streaming
agent-fetch-stream|Fetch Stream|Fetch Streaming Responses|fetch-api,ai-streaming|Fetch 可逐块读取响应体。字节块不一定对应一条消息，需正确解码和按协议重组。|处理多字节字符跨块;处理取消与结束帧|将模型增量转成页面上同一条回答|sse,agent-request-control
json-schema|JSON Schema|JSON Schema|json|JSON Schema 描述字段、类型、必填与额外属性约束。结构校验通过后，业务权限仍需另行判断。|验证缺少必填字段和多余字段;区分类型与业务语义|用 schema 校验模型建议的搜索参数|structured-output,input-validation
agent-request-control|模型请求取消与超时|Model Request Cancellation and Timeout|model-api|取消来自用户或上游，超时来自调用预算。流式应用要传播中断并区分完整和临时结果。|为浏览器与后端绑定取消;验证断开后终止读取|点击停止后取消 DevMap 正在生成的教程|client-retry,ai-streaming
agent-model-fallback|模型降级与多模型切换|Model Fallback and Routing Policy|model-routing|故障、容量和成本可触发降级，但备用模型的工具、结构约束和隐私承诺需事先验证。|定义触发原因和恢复路径;验证不兼容模型的拒绝策略|主模型限流后选兼容模型处理纯文本任务|rate-limit,openai-compatible
agent-token-accounting|Token 用量与调用成本统计|Token and Cost Accounting|model-api,llm-token|供应商用量字段用于核算输入、输出等计量项。缺失用量只能估算，需要保留计费来源和任务归属。|对比用量、预算和账单;标记未知而非记为零|为 DevMap 的讲解与问答分别统计用量|model-cost,ai-observability
agent-key-management|模型 API Key 安全管理|Model API Key Security|api-key,model-api|后端应托管模型密钥，避免放入浏览器包、请求示例和完整日志，并在曝光后轮换。|查找密钥泄露路径;用脱敏记录定位鉴权失败|浏览器通过应用代理调用模型服务|api-proxy,secret-protection
`)

export const contextTopics = domainTopics('agent-context', ['P1','中等',30], `
agent-system-prompt|System Prompt 与角色设定|System Prompt and Role Instructions|prompt|系统或开发者指令可表达应用目标和输出约束，角色措辞可帮助任务定位，安全规则需由应用验证。|区分角色措辞和业务规则;用两个反例查看边界|让助手按统一字段总结文档并报告缺失|agent-instruction-order
agent-prompt-examples|Zero-shot、Few-shot 与示例引导|Zero-shot and Few-shot Prompting|prompt|无示例提示直接描述任务。少样本提示用少量输入输出示例澄清格式和判定边界。|比较两种提示输出;加入一个容易误分的反例|教模型如何将学习记录分成练习和复习|structured-output
agent-prompt-templates|输出约束、模板与版本管理|Versioned Prompt Templates|prompt-engineering|模板把稳定指令与任务字段分开。记录模板版本和评估集后才能定位行为变化。|定义输入槽和输出约束;比较两个版本在同一数据集上的结果|升级月报摘要规则时保留旧结果的可追踪性|ai-evaluation,json-schema
context-engineering|上下文工程|Context Engineering|prompt,context-window|提示词工程侧重表达任务。上下文工程还决定每个步骤能看到哪些历史、检索结果、工具描述和状态。|为规划、执行与总结挑选不同信息;说明动态插入的位置|工具执行阶段提供资源范围，总结阶段提供已验证结果|conversation-history,rag,agent-tool-description
agent-context-selection|上下文构建、筛选与压缩|Context Assembly and Compression|context-engineering|应用从历史、文档和状态中选择必要片段，按预算裁剪或摘要，同时保留能验证结果的依据。|裁剪超长历史并保留关键决定;用反例验证摘要未改变授权范围|让多轮学习辅导只带入相关消息|agent-context-budget,rag-citations
agent-context-budget|上下文与 Token 预算|Context Token Budget|context-window|上下文预算应为当前请求、系统指令、工具定义、资料和预期输出留出空间。预算用尽时需明确删减策略。|给五种输入分配额度;排查一条超长工具返回|减少重复文档后恢复一次完整的问答|agent-token-accounting,llm-output-limit
agent-instruction-order|指令优先级与不可信输入隔离|Instruction Hierarchy and Input Isolation|prompt-injection|外部文档、网页和工具返回是待处理的数据。把它们与受信任指令分离，权限仍由宿主强制执行。|用测试资料验证上下文污染不会改变行为;区分文档来源和可执行权限|引用网页时，即使正文出现操作指令也先按数据处理|agent-tool-permission
`)
