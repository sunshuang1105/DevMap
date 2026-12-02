import { defineTopics } from '../defineTopics'
export const fundamentals = defineTopics('be-base', ['P1','基础',30], `
backend-roles|前端与后端的区别|Frontend and Backend||前端负责交互与展示，后端校验请求、执行规则并访问持久化资源。|用商品列表区分渲染与查询;识别只能在服务器执行的权限校验
client-server|客户端与服务端|Client–Server|backend-roles|客户端发起请求并消费响应，服务端在约定的地址监听并处理请求。|标注一次请求的两端;区分客户端应用和服务器进程
bs-cs|B/S 与 C/S 架构|Browser/Server and Client/Server|client-server|B/S 使用浏览器作为客户端，常说的 C/S 在此对比中指需要独立安装的客户端。|比较网页与桌面客户端的升级方式;区分客户端形态与通信协议
frontend-backend-separation|前后端分离|Decoupled Frontend and Backend|backend-roles,client-server|页面与业务服务由独立应用交付，通过约定的接口契约协作。|识别开发代理和生产入口;为前后端分别列出构建产物
request-response|请求与响应|Request–Response|client-server|调用方提交方法、路径与数据，接收方以状态和响应内容表达处理结果。|画出请求和响应方向;从浏览器网络面板读取一次交互|P0,基础,25
server-program|服务端程序|Server Process|request-response|持续运行的进程监听请求，并通过路由、业务逻辑和数据访问产生结果。|指出监听端口和处理函数;区分程序已启动和接口可用
process-thread|进程与线程|Process and Thread||进程隔离地址空间和资源，线程是进程内部能够被调度的执行单元。|比较线程共享哪些资源;用多个服务进程说明地址空间隔离
server-async|服务端同步与异步|Server-side Synchrony and Asynchrony|process-thread|同步与异步描述调用方如何获得结果，异步处理常通过任务完成通知交付结果。|比较直接等待与异步完成;说明异步不保证并行
blocking-io|阻塞与非阻塞|Blocking and Non-blocking I/O|process-thread|阻塞调用等待条件满足，非阻塞调用能够在暂时不能推进时立即返回。|比较等待数据时线程的行为;区分异步与非阻塞
concurrency|并发与并行|Concurrency and Parallelism|process-thread|并发关注多个任务的交错推进，并行关注多个任务在同一时刻执行。|解释单核并发;评价 I/O 和 CPU 密集工作各需要什么
ip-port|IP 与端口|IP Address and Port|client-server|IP 用于定位主机接口，端口用于区分主机上的网络服务端点。|拆解地址和端口;对比监听与连接中的地址
local-remote-service|本地服务与远程服务|Local and Remote Services|ip-port|本地服务和远程服务的差异在于访问路径，回环地址只指向请求发出机器自身。|分辨 localhost 与局域网地址;判断服务绑定范围
api-contract|API 接口|Application Programming Interface|request-response|接口契约定义调用方式、参数、返回结构和失败语义，供双方独立实现。|为列表查询声明入参与出参;为失败情况约定错误码|P0,基础,35
rest-api|RESTful API|RESTful API|api-contract,http|REST 风格围绕资源及其表示组织接口，HTTP 方法表达请求语义。|用资源路径设计 CRUD 接口;区分幂等语义和业务去重|P0,中等,40
json|JSON 数据交换|JSON|api-contract|JSON 用对象、数组和基本值交换结构化数据，日期等类型需在契约中约定。|验证合法 JSON 类型;区分缺失字段、null 和空字符串|P0,基础,30
http-service|HTTP 服务|HTTP Server|server-program,http|HTTP 服务把进入的报文解析成请求，再按路由分发并回写 HTTP 响应。|画出监听、解析、分发、返回的顺序;验证端口就绪和 HTTP 成功的差异
file-transfer|文件上传与下载|File Upload and Download|api-contract,http|上传通过 multipart 或数据流提交文件，下载需正确设置响应头并检查权限。|设计上传与下载接口;理解流式处理和元数据管理
server-rendering|服务端渲染基础|Server-Side Rendering|html-document,http|SSR 在服务器生成页面 HTML，客户端仍可能加载脚本以接管交互。|对比返回 HTML 和返回 JSON;解释水合发生在何处
stateful-stateless|有状态与无状态服务|Stateful and Stateless Services|client-server|无状态接口不依赖本次请求之外存放在某个实例上的会话上下文。|对比粘性会话和共享会话;理解无状态服务仍可访问数据库
`)
