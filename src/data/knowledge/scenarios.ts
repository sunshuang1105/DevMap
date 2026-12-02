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
]
