import { defineTopics } from '../defineTopics'
export const nodejs = defineTopics('node-server', ['P1','中等',35], `
v8|V8 引擎|V8 JavaScript Engine|node|V8 负责执行 JavaScript，Node.js 在其外部提供文件、网络与进程等能力。|区分 V8 与运行时宿主;解释 JavaScript 引擎不等同于浏览器
node-runtime|Node.js 运行环境|Node.js Runtime|node,v8|Node 运行环境包含 JavaScript 引擎、核心 API 和底层 I/O 支持。|区分浏览器窗口与服务端进程;查看版本和运行参数
node-event-loop|Node.js Event Loop|Node.js Event Loop|node-runtime,event-loop|Node 以事件循环推进异步回调，宿主调度与浏览器存在差异。|观察定时器、I/O 和微任务;避免长计算阻塞请求
node-commonjs|CommonJS|Node.js CommonJS|node-runtime|CommonJS 使用 require 与 module.exports 组织模块，加载方式依 Node 的模块规则而定。|解释导出对象和局部 exports;识别模块缓存
node-fs|fs 文件模块|Node.js File System Module|node-runtime|fs 提供同步、回调及 Promise 风格的文件系统接口。|按请求路径选择异步读取;处理不存在和权限错误
node-path|path 路径模块|Node.js Path Module|node-runtime|path 按平台规则处理文件路径，不负责验证文件实际存在。|使用 join 和 resolve;区分相对路径与工作目录
node-http|Node.js http 模块|Node.js HTTP Module|http-service,node-runtime|http 模块暴露请求与响应流，可创建不依赖框架的 HTTP 服务器。|监听端口并返回 JSON;正确结束响应
node-buffer|Buffer|Node.js Buffer|node-runtime|Buffer 表示原始字节序列，二进制数据与文本之间需要选择编码。|在 UTF-8 与字节间转换;解释字符长度与字节长度
node-stream|Node.js Stream|Node.js Streams|node-buffer|流按块处理数据，支持反压以避免生产速度远超处理速度。|用 pipeline 连接文件流;验证错误和关闭传播
node-eventemitter|EventEmitter|Node.js EventEmitter|node-runtime|EventEmitter 在进程内通知监听器，常规监听器派发是同步的。|注册和移除监听器;处理 error 事件
node-process|process|Node.js Process Object|node-runtime|process 公开进程参数、环境变量、退出状态和信号事件。|读取 argv 和 cwd;设计优雅退出
environment-variables|环境变量|Environment Variables|environment-config|环境变量由进程启动时注入，适合在环境之间提供配置差异。|检查变量来源与默认值;避免将真实密钥写入仓库
express|Express|Express.js|node-http|Express 在 Node HTTP 服务之上提供路由和中间件组合。|搭建 JSON 接口;区别 Express 与底层 http 模块
express-routing|Express 路由|Express Routing|express,rest-api|Express 路由依据方法和路径匹配处理函数，声明顺序会影响命中。|拆分 Router 模块;验证匹配顺序与参数
express-middleware|Express 中间件|Express Middleware|express|中间件按顺序加工请求、结束响应或调用 next 交给下一层。|串联日志、解析和授权;排查遗漏 next
express-parameters|Express 请求参数|Express Request Parameters|express-routing,json|Express 将路径、查询和请求体暴露在不同字段，请求体需适当解析。|验证 params、query 和 body;选择合适输入校验
express-response|Express 响应处理|Express Response Handling|express-routing|响应方法设置 HTTP 状态和编码后的内容，每次请求应结束一次响应。|返回状态码与 JSON;避免重复提交响应头
express-errors|错误处理中间件|Express Error Middleware|express-middleware|错误中间件集中转换异步及同步失败；不同 Express 主版本对 Promise 拒绝的传播存在区别。|检查所用版本的错误传播;统一错误体并保留服务端日志
node-upload|Node.js 文件上传|Node.js File Upload|express,upload-security|Node 上传通常通过 multipart 解析和流式保存，需要控制体积和处理失败。|校验内容类型与大小;在失败时回收临时文件
node-db|Node.js 数据库访问|Node.js Database Access|node-runtime,db-pool|Node 服务通常借助数据库驱动或 ORM 管理连接、参数化查询和事务。|复用连接池;验证异常后连接归还
prisma|Prisma / ORM 基础|Prisma ORM|node-db,orm|Prisma 通过 schema、生成客户端和迁移维护类型化数据库访问。|比较查询客户端和迁移工具;核对模型与真实表的结构
node-deploy|Node.js 服务部署|Node.js Service Deployment|express,environment-variables|Node 服务部署需要匹配运行版本、启动命令、配置、端口及服务托管。|检查启动状态和 HTTP 健康;验证进程重启后配置仍生效
pm2|PM2|PM2 Process Manager|node-deploy|PM2 作为进程管理器负责托管、重启与日志汇集，应用仍需设计健康和退出逻辑。|查看进程状态和日志;区分重启与业务就绪
node-logging|Node.js 服务端日志|Node.js Server Logging|node-process,logging-framework|结构化日志可为请求、异常和后台任务保留时间、级别及追踪标识。|定义请求日志字段;避免记录敏感参数
api-proxy|API 代理|Server-side API Proxy|api-contract,http-service|服务端代理代表客户端调用上游，可管理认证、超时、传输及错误映射。|为上游选择允许的目标;保持密钥只在服务端
`)
