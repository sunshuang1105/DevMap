import type { MapId } from './mapDefinitions'

export interface ScenarioStep {
  title: string
  description: string
  topicIds: string[]
  branch?: string
}
export interface Scenario {
  id: string
  title: string
  intro: string
  map?: MapId
  steps: ScenarioStep[]
}
const step = (title: string, description: string, ids: string, branch?: string): ScenarioStep =>
  ({ title, description, topicIds: ids.split(','), branch })

export const scenarios: Scenario[] = [
  { id: 'login', title: '用户登录', intro: '沿一次账号密码登录，观察浏览器、入口代理、业务服务和数据库如何交接认证状态。', steps: [
    step('输入账号与密码','浏览器采集凭据，密码框用于遮盖显示。','forms,login'),
    step('前端表单校验','检查必填和基本格式，提高反馈速度。服务端仍须独立校验。','forms,input-validation'),
    step('发送 HTTPS 请求','将登录输入作为请求体提交，避免写入 URL、浏览器日志或分析事件。','https,http,axios'),
    step('入口反向代理（可选）','如果部署包含 Nginx，由入口转发到应用监听地址。','nginx,reverse-proxy'),
    step('Controller 接收请求','应用按路由匹配登录方法，将请求体绑定为 DTO。','controller,requestbody,dto'),
    step('Service 校验业务规则','判断是否可登录，并将身份校验与账号状态规则组合。','service-layer,authentication,password-security'),
    step('在 MySQL 查询用户','以账号定位唯一记录，从数据访问层读取必要字段。','mapper-interface,mysql,unique-constraint'),
    step('验证 BCrypt 摘要','用提交的密码验证已保存的摘要。验证成功不需要还原原密码。','bcrypt,password-hash,salt'),
    step('建立 Token 或 Session','根据应用认证方案发放访问凭据或创建服务器会话。','token,session,access-token'),
    step('返回认证结果','返回必要状态，避免把数据库实体中的敏感字段序列化。','response-envelope,vo,secret-protection'),
    step('保存必要认证状态','前端维护交互状态，持久化方式需要遵循服务端认证方案。','login-state,cookie,pinia'),
    step('进入目标页面','登录成功后导航到允许访问的页面，接口仍执行授权。','vue-router,permissions,endpoint-authz'),
  ] },
  { id: 'list', title: '查询业务列表', intro: '从打开列表页到渲染分页结果，跟踪一个只读业务接口的完整数据流。', steps: [
    step('进入列表页','导航触发页面进入逻辑并初始化筛选条件。','vue-router,react-router'),
    step('准备请求参数','组件依据输入和分页状态构建查询参数。','vue-base,react-fn,requestparam'),
    step('Axios 或 Fetch 发起读取','客户端发送请求并配置超时、取消或错误反馈。','axios,fetch-api,http'),
    step('Controller 绑定参数','把页码、大小和筛选条件映射为请求输入。','controller,spring-parameters,express-parameters'),
    step('Service 应用业务规则','检查用户可查询范围并选择数据读取用例。','service-layer,endpoint-authz'),
    step('Mapper 执行查询','数据访问层绑定参数并将结果映射为返回对象。','mapper-layer,mapper-interface,sql-mapping'),
    step('构建 SQL','过滤、排序、分页和关联决定返回哪些行。','sql-select,sql-where,sql-order,sql-pagination'),
    step('MySQL 读取记录','数据库使用可用执行路径读取结果。','mysql,db-index,sql-explain'),
    step('返回分页数据','应用组装列表和总量等元数据，转换为 API 响应。','spring-pagination,vo,response-envelope'),
    step('前端更新状态','仅将仍有效的请求结果写入列表状态。','pinia,react-state,async-errors'),
    step('渲染页面','组件处理加载、空结果、失败和数据列表。','reactivity,vue-update,react-fn'),
  ] },
  { id: 'upload', title: '文件上传', intro: '用一次文件上传区分文件内容、结构化业务记录和访问权限。', steps: [
    step('选择文件','表单读取用户选择的文件并准备上传状态。','forms,dom'),
    step('前端快速校验','检查体积和允许类型，给出即时反馈。','input-validation,upload-security'),
    step('构造 FormData','将文件和业务元数据加入 multipart 表单。','formdata,json'),
    step('发送上传请求','HTTP 请求承载表单数据并报告可能的失败。','http,axios,file-transfer'),
    step('服务端校验权限及内容','校验身份、资源权限、内容与体积，再进入持久化。','spring-validation,upload-security,endpoint-authz'),
    step('保存文件内容','将对象写入受控文件存储或对象存储。','object-storage,oss,node-stream'),
    step('记录文件元数据','数据库记录对象键、所属主体、大小和关联业务。','mysql,sql-insert,data-modeling'),
    step('返回展示信息','响应发布可展示字段和受控访问方式。','response-envelope,vo,secret-protection'),
    step('展示结果','更新上传进度及文件列表，并处理失败重试。','pinia,props-emit,async-errors'),
  ] },
  { id: 'ai-chat', title: 'AI 流式对话', intro: '跟踪增量输出从模型到聊天页面的路径，以及会话如何持久化。', steps: [
    step('输入问题','客户端为用户消息创建稳定标识并记录发送状态。','forms,react-state'),
    step('更新消息状态','插入用户消息及等待中的回答占位。','pinia,agent-status'),
    step('调用后端对话接口','服务端检查用户、会话和请求配额，并选择所需上下文。','api-proxy,endpoint-authz,context-window'),
    step('调用模型 API','由服务端管理模型凭据，处理超时、取消和模型错误。','model-api,api-key,model-routing'),
    step('发送 SSE 或 HTTP 增量流','服务器在约定格式下持续转发可消费事件。','ai-streaming,sse,http'),
    step('前端解析增量','读取字节块、解码文本并提取完整事件，处理结束或中断。','fetch-api,sse,async-errors'),
    step('更新消息内容','将增量追加至同一消息，避免每个分块生成新消息。','reactivity,vue-update,react-state'),
    step('保存对话历史','记录会话、消息与完成状态，按访问权限恢复。','conversation-history,mysql,data-privacy'),
  ] },
  { id: 'cache', title: '缓存查询', intro: '这是 Cache Aside 读路径示例。缓存命中与未命中是互斥分支，未命中时由应用决定是否回填 Redis。', steps: [
    step('客户端请求','将查询条件交给业务接口。','request-response,http'),
    step('业务层查询 Redis','服务根据参数生成缓存键并读取数据。','service-layer,redis,redis-key'),
    step('直接返回缓存数据','校验数据可用后构造响应，无需重复查询数据库。','redis,redis-ttl,response-envelope','缓存命中'),
    step('读取 MySQL','若缓存中没有有效记录，读取业务数据源。','cache-aside,mysql,sql-select','缓存未命中'),
    step('按策略回填 Redis','根据过期时间、一致性约定和并发风险决定是否回填。','cache-aside,redis-ttl,cache-consistency','缓存未命中'),
    step('返回业务数据','应用将获得的数据映射为客户端需要的结构。','vo,response-envelope'),
  ] },
  { id: 'deployment', title: '网站部署', intro: '从代码提交到线上验证，区分前端静态资源、后端运行服务和入口代理。', steps: [
    step('提交代码','把能独立验证的变更提交到版本历史。','git,git-workflow'),
    step('推送到 Git 仓库','远端仓库保存分支或标签，触发流水线。','git,github'),
    step('自动构建与验证','流水线安装依赖、运行测试并记录产物版本。','ci-cd,automated-testing'),
    step('打包前端资源','Vite 等构建器生成可发布的 HTML、脚本和样式资源。','vite,deploy'),
    step('打包后端应用','Java 路线可用 Maven 生成 JAR，其他路线按运行时要求交付。','maven,jar,node-deploy'),
    step('构建 Docker 镜像','用稳定的构建输入和运行配置打包镜像并推动到仓库。','docker,image-registry'),
    step('部署到服务器','启动指定版本并验证环境变量、网络和持久化卷。','cloud-server,docker-compose,linux'),
    step('配置入口反向代理','交付前端静态资源，并将业务接口转发到服务端。','nginx,reverse-proxy'),
    step('连接域名与 HTTPS','设置解析和证书，验证客户端信任及上游路径。','dns,ssl-certificate,https'),
    step('执行健康检查','验证进程就绪、应用端点与真实业务请求。','health-check,actuator,postman'),
    step('观察日志与服务监控','关注错误率与延迟，根据发布策略决定回滚或修复。','monitoring,observability,rollback'),
  ] },
  { id:'electron-files', map:'client', title:'Electron 调用本地文件系统', intro:'用一次文档导入观察页面如何经受控桥接调用操作系统。', steps:[
    step('点击导入按钮','Vue 处理输入，在等待时更新界面状态。','vue-base,client-input-events'),
    step('渲染进程发起请求','页面只调用预先公开的读文件方法。','electron-renderer,electron-preload'),
    step('经过安全桥接','contextBridge 暴露窄接口，页面不能选择任意 IPC 渠道。','electron-bridge,electron-isolation'),
    step('IPC 传到主进程','请求通过既定渠道送达，主进程校验发送者和参数。','electron-ipc,electron-ipc-main'),
    step('读取用户选定文件','主进程处理选择器取消和文件权限，按约定传回文本或错误。','electron-file-access,client-picker,file-system'),
    step('接收结果并更新界面','渲染层区分取消、读取失败与成功，再更新展示。','electron-ipc-renderer,client-ui-state'),
  ] },
  { id:'mobile-login', map:'client', title:'移动端应用登录', intro:'串起移动界面、HTTPS、后端身份验证和系统安全存储。', steps:[
    step('输入并校验表单','界面检查必填字段，失败时保持焦点和输入上下文。','client-ui-state,forms,input-validation'),
    step('提交 HTTPS 请求','处理取消、连接失败与应用错误，避免把密码放入 URL。','https,android-http,ios-urlsession'),
    step('服务端验证身份','后端独立校验输入并按认证策略生成结果。','authentication,password-security'),
    step('解析认证结果','区分无效凭据、权限不足与请求失败。','client-http-errors,token,authorization'),
    step('保存并进入目标页','按系统能力安全保存必要凭据并替换登录页导航状态。','client-token,client-storage-security,client-navigation'),
  ] },
  { id:'agent-tool-call', map:'agent', title:'Agent 工具调用', intro:'跟踪一次模型建议如何被宿主校验并执行。', steps:[
    step('接收任务','记录目标和允许访问的数据范围。','agent-goal,agent-autonomy'),
    step('向模型提供工具描述','只传入任务可见的工具及 schema。','agent-tool-description,json-schema'),
    step('生成调用建议','模型返回工具名、参数与调用标识。','tool-calling,agent-tool-selection'),
    step('校验参数与权限','执行器验证字段、资源范围及副作用，必要时等待确认。','agent-tool-permission,agent-allowlist,human-confirmation'),
    step('执行并回传','应用执行已登记工具，按调用标识回传结构化结果。','agent-tool-registry,agent-tool-result'),
    step('继续处理或完成','模型依据结果继续建议，宿主检查步数和终止条件。','agent-loop,agent-step-budget'),
  ] },
  { id:'agent-multi-step', map:'agent', title:'Agent 多步骤任务', intro:'使用资料归档任务观察计划、执行、反馈与恢复。', steps:[
    step('接收并拆解目标','将目标拆成可验收步骤并标记依赖。','agent-goal,agent-workflow-dag'),
    step('获取当前步骤的上下文','按任务挑选资料、历史和授权信息。','context-engineering,agent-context-selection'),
    step('执行当前任务','执行允许的操作，区分失败和无结果。','agent-loop,agent-tool-result'),
    step('写入状态与检查点','保存结果引用和下一步，避免重复副作用。','agent-task-machine,agent-checkpoint'),
    step('检查并调整计划','资料不足可有限重试，权限不足暂停等待确认。','agent-planning,agent-recovery'),
    step('完成并交付','检查终止条件，核对结果与执行记录。','agent-step-budget,agent-trace'),
  ] },
  { id:'mcp-tool-call', map:'agent', title:'MCP 工具调用', intro:'观察 Agent 宿主如何通过客户端访问已授权的服务能力。', steps:[
    step('应用选定连接','宿主管理用户身份和可用服务。','mcp-roles,mcp-authorization'),
    step('客户端初始化与发现','协商版本、能力与连接方式并读取工具清单。','mcp-json-rpc,mcp-discovery,mcp-transports'),
    step('服务端验证并执行','服务检查资源访问范围和参数，再调用获准能力。','mcp-tools,mcp-authorization'),
    step('返回结果并继续','客户端把结构化结果交回应用，应用验证后继续任务。','agent-tool-result,agent-loop'),
  ] },
  { id:'coding-agent-flow', map:'agent', title:'Coding Agent 修改与验证', intro:'在指定练习目录，完成分析、修改、验证与摘要。', steps:[
    step('接收需求并查看项目','读取项目级指引并定位入口。','coding-agent,coding-context,coding-project-instructions'),
    step('搜索代码并制定方案','说明要改的文件、预期行为与测试。','coding-search,agent-planning'),
    step('核对权限后编辑','按工作区限制和用户确认应用补丁。','coding-sandbox,human-confirmation,coding-edit'),
    step('运行测试并观察结果','查阅日志，验证实际入口与失败路径。','coding-terminal,coding-verification'),
    step('审查修改并返回摘要','给出实际变更及可核对的验证结果。','coding-audit,git,agent-trace'),
  ] },
  { id:'rag-qa', map:'agent', title:'RAG 知识问答', intro:'从用户问题到可验证的答案和引用来源。', steps:[
    step('接收并处理问题','保留原始问题并补足检索所需语义。','rag-query-rewrite,context-engineering'),
    step('检索有权访问的候选','按权限从索引查找可用材料。','vector-search,rag-hybrid,rag-access'),
    step('筛选并重排证据','保留可靠候选和文档位置。','rag-reranking,rag-cleaning'),
    step('构建上下文并生成','把证据作为资料交给模型，缺证据时说明限制。','rag,agent-instruction-order'),
    step('验证并展示引用','将模型使用的引用映射到实际原文与适用版本。','rag-citations,rag-quality'),
  ] },
]
