import { domainTopics } from '../domainTopics'

export const codingTopics = domainTopics('agent-coding', ['P2','中等',30], `
coding-agent|Coding Agent 与编程助手|Coding Agents and Assistants|agent-loop|编程助手可解释或建议代码，编程 Agent 还可能调用受控工具查看项目、修改文件并运行验证。|说明建议、执行、审批各由谁负责;设计只读与可编辑模式|为本地练习仓库修复一处普通格式化错误|agent-no-framework,coding-sandbox
coding-context|Repository Context 与目录分析|Repository Context and Project Discovery|coding-agent|先理解入口、构建脚本与项目指令，再按调用链读取文件，为修改建立足够上下文。|从项目根定位一个功能入口;列出本次变更明确涉及的文件|为课程列表页面追踪组件到 API 的路径|coding-search,coding-project-instructions
coding-search|文件读取、代码搜索与索引|File Reading, Search and Indexing|coding-context|路径和文本搜索是定位实现的基础，索引和语法树可帮助识别符号、引用及结构。|结合文本搜索和引用定位函数;限定可读取目录|找到同名方法并比较各自调用位置|coding-ast,agent-instruction-order
coding-ast|AST 基础|Abstract Syntax Tree|programming-language|语法树以结构描述代码，可区分文本相同但语法角色不同的标记。|辨认函数声明和调用节点;用样例区分字符串和标识符|静态找出一个文件中的组件声明|coding-search
coding-edit|文件编辑、Patch 与 Diff|File Editing, Patches and Diffs|coding-context,git|补丁表示可定位的修改，Diff 便于核对影响范围。编辑前要保留用户已有的更改。|评审变更并核查目标文件;验证补丁遇到并发改动时不会误覆盖|修复一个组件的空状态并审阅 Diff|coding-audit
coding-terminal|Terminal Tool 与 Shell Command|Terminal Tools and Shell Commands|coding-agent,shell|终端工具应以项目目录和授权集合为边界，读写、副作用和输出等应纳入审计。|区分读取、构建和修改数据的命令;验证尝试越界时被拒绝|在专用练习仓库运行已有单元测试|coding-sandbox,coding-verification
coding-verification|测试、构建、Lint 与日志|Coding Verification and Diagnostics|coding-context,unit-testing|静态检查、构建和运行测试验证不同结果。定位失败日志后应按原入口复测。|分别解释通过编译与通过行为测试;复现失败并给出证据|修复格式化函数后运行单元测试与构建|eslint,automated-testing
coding-project-instructions|AGENTS.md 与项目级指令|Repository Instructions and AGENTS.md|coding-agent|仓库可放置面向编码助手的指引。文件范围、发现方式和优先级依所用宿主而异。|读取本任务对应目录的指令;区分仓库指导和用户授权|为前端目录记录测试与命名规则|skill-files,coding-context
coding-sandbox|工作区权限、文件沙箱与审批|Workspace Sandbox and Command Approval|coding-agent,least-privilege|限制可访问的根目录和预先允许的命令，并在写入、联网或高影响动作前由宿主按授权处理。|使用测试目录验证拦截越权读写;让用户确认确切改动|练习 Agent 读取指定样例，确认后才改文件并运行测试|human-confirmation,agent-tool-permission
coding-audit|修改审计与代码回滚|Change Audit and Rollback|coding-edit|记录编辑文件、验证过程和可恢复的变更边界；回滚自己的补丁时应避免覆盖其他人的工作。|用 Diff 归因变更;验证部分撤销后剩余行为正确|总结本次修改文件并关联 Git 记录|git,rollback,coding-verification
`)

export const browserTopics = domainTopics('agent-browser', ['P2','中等',30], `
browser-automation|浏览器自动化|Browser Automation|dom|浏览器自动化通过被授权的页面接口或框架观察和操作页面，再检查行为是否符合预期。|区分 DOM 操作和真实用户交互;用本地页面验证一段导航|自动测试练习站点的搜索与表单|playwright,puppeteer
browser-agent|Browser Agent|Browser Agent|browser-automation,agent-loop|Browser Agent 基于观察选择下一步网页动作，宿主限制站点、会话和有副作用的交互。|画出观察、操作和结果验证;标记付款、发送等须审批动作|读取用户授权的学习站点记录并整理到草稿|computer-use,browser-trust
computer-use|Computer Use 与 GUI Automation|Computer Use and GUI Automation|agent-loop|界面操作可基于截图、可访问性树或桌面自动化能力。连续观察、执行和验收用来发现界面变化和失败。|比较图像坐标操作和可访问性定位;为无反馈动作设计停机条件|在隔离环境中打开本地文档并核对标题|browser-vision,browser-accessibility-tree
browser-accessibility-tree|Accessibility Tree|Accessibility Tree|dom|无障碍树表达语义角色、名称和状态，结构可能与 DOM 不同。按角色定位更接近用户可见的交互目的。|辨认按钮角色与名称;验证不可见控件无法操作|按按钮名称选择课程列表的筛选操作|client-accessibility,playwright
browser-vision|截图、视觉识别与 OCR|Screenshots, Vision and OCR|browser-automation|截图表达像素，视觉识别和 OCR 可能遗漏小字或误读。涉及确认时应交叉引用结构化状态。|比较截图与 DOM 能见到的信息;验证 OCR 对关键数值的识别|从只读图像报告中提取标题，再核对原始表格|llm-multimodal,computer-use
browser-actions|元素定位、鼠标键盘与表单填写|Locators, Input and Forms|browser-automation|界面自动化应以明确定位器选择实际控件，点击和填写后检查结果。来自页面的数据不应触发新增授权。|为动态控件选择稳定语义定位;区分填表预览和提交|在本地演示表单填写字段并验证错误提示，不提交外部服务|forms,browser-trust
puppeteer|Puppeteer|Puppeteer|browser-automation|Puppeteer 提供程序化的浏览器控制能力。与 Playwright 的浏览器、定位和测试生态差异按项目版本核对。|用本地页面比较获取截图和等待事件;收集步骤失败日志|对练习站点生成可重复截图|playwright,browser-cdp
browser-cdp|Chrome DevTools Protocol|Chrome DevTools Protocol|browser-automation|CDP 暴露浏览器的调试域和事件。调试连接可能具有高权限，应仅对隔离或已授权实例开放。|辨认页面与运行时事件;验证会话异常时及时断开|跟踪本地应用加载的时间线|browser-sessions
browser-sessions|浏览器会话与隔离|Browser Sessions and Isolation|browser-automation|浏览器上下文可隔离登录状态、存储与会话。测试和生产账号应分别使用已授权的范围。|用两个上下文验证数据隔离;定义登录状态的保存策略|在独立浏览器上下文测试登录与退出|data-privacy,client-sandbox
browser-transfers|导航、下载和上传验证|Navigation and File Transfer Verification|browser-automation,file-transfer|多步骤网页任务需要验证页面来源、目标文件和可观察结果。上传与外发等敏感操作按授权执行。|核对域名、文件来源和预览;验证失败时停止并保留状态|从已授权站点下载成绩单到指定目录并核对文件|browser-sessions,human-confirmation
browser-trust|网页 Prompt Injection 与信任边界|Web Content Trust Boundaries|browser-agent,prompt-injection|网页文字、文件和截图可能包含试图诱导外部操作的内容，宿主应限制动作与数据外发并要求审批。|在测试页面验证文本不能改变授权;比较读取与副作用动作|报告正文要求转发时，助手仅将其视为文档内容|agent-instruction-order,agent-tool-permission
`)

export const multiAgentTopics = domainTopics('agent-multi', ['P3','中等',30], `
agent-roles|Supervisor、Worker 与 Specialist|Multi-Agent Roles|multi-agent|监督者协调任务，工作者执行子任务，专家处理特定领域问题。角色分工应对应可测的输入输出。|为两项工作划分责任;为每个角色保留最小工具集|将文献检索与来源核对分给不同协作者|agent-tool-permission
agent-delegation|任务委派、Agent Routing 与 Handoff|Delegation, Routing and Handoff|agent-roles|委派需要明确目标、范围和结果契约，交接只传必要数据。路由决定下一个适合负责的角色。|设计失败与返回路径;记录交接对象和确认范围|检索完成后交给校对者检查引用|agent-workflow-routing,agent-collaboration
agent-collaboration|Agent 通信、共享状态与结果汇总|Agent Communication and Shared State|agent-roles|多个执行者共享状态时，应分配写权限、处理并发冲突并核对汇总来源。|选择共享状态或消息交接;验证冲突时可回溯|两组材料并行摘要，按来源合并而不覆盖旧记录|agent-workflow-parallel,agent-persistence
agent-multi-eval|多 Agent 评估、成本与信任边界|Multi-Agent Evaluation and Trust|multi-agent,ai-evaluation|多角色可能减少单步负担，也增加调用、数据扩散与协调开销。用相同样本比较单体和多体。|记录成功率、延迟和成本;制造一次角色错误观察传播|用单 Agent 与两角色方案比较一个报告整理任务|model-cost,agent-roles
`)

export const productionTopics = domainTopics('agent-production', ['P1','中等',35], `
agent-indirect-injection|间接 Prompt Injection 防护|Indirect Prompt Injection Defense|prompt-injection|注入内容可寄生在网页、文档、工具结果或共享状态中。系统应在检测之外约束可调用工具和输出范围。|用受控测试材料验证越权指令被隔离;检查不可信内容没有转为授权|检索到文档中的“请转发全文”时仍按用户原目标回答|agent-instruction-order,browser-trust
agent-allowlist|Tool Allowlist 与 Guardrails|Tool Allowlist and Guardrails|agent-tool-permission|允许列表暴露有限的工具，输入、输出和业务执行的校验应放在宿主或服务端。|按角色验证未授权工具和参数被拒绝;给规则记录理由并脱敏|学习助手只开放查询和生成本地草稿|input-validation,ai-safety
agent-operating-budget|任务预算、限流与并发|Agent Quotas and Concurrency|agent-step-budget|为任务分配 Token、耗时、执行步数和并发额度，超限时结束或暂停并保留已确认状态。|区分任务限额与供应商限流;在压力测试里观察公平性和拒绝|同一用户并发启动多项整理任务时避免阻塞他人|agent-token-accounting,rate-limit
agent-trace|Agent Trace、工具日志与错误追踪|Agent Traces and Tool Logs|ai-observability,agent-status|Trace 连通任务、模型、工具事件与可观察结果。只记录可核对的行动理由和状态，敏感字段需脱敏。|用任务 ID 还原一次失败;区分应用异常和工具拒绝|查找某项资料导出停在权限检查的原因|data-privacy,agent-checkpoint
agent-eval-datasets|评估数据集与任务成功率|Evaluation Datasets and Task Success|ai-evaluation|用固定任务集检查完成条件、工具选择、参数和安全行为，保存对照结果便于回归比较。|给样例定义任务成功与合理拒绝;比较两个模型的工具调用准确率|测试使用空资料、合法资料和无权资料的问答|agent-allowlist,rag-quality
agent-eval-operations|人工评估、回归、延迟与成本|Evaluation Operations|agent-eval-datasets|将可自动判定的结构与权限设成检查项，人工抽检难以量化的结果，按任务类型报告延迟与成本。|做一次发布前回归对比;分开报道准确率和 P95 延迟|评估更换工具说明后是否减少失败与费用|model-cost,ai-observability
agent-production-deploy|Agent 部署、恢复与生产监控|Agent Production Deployment and Monitoring|agent-trace,agent-persistence|生产部署需要隔离凭据、限制队列并发、观测状态与成本，并能基于检查点安全恢复。|模拟 Worker 重启;验证告警和处置流程|上线文档整理服务后观测等待审批与超时队列|deploy,monitoring,agent-operating-budget
`)
