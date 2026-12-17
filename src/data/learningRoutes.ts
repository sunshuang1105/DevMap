import type { NavigationRoute, NavigationStage } from '../types/learningNavigation'
import { expansionRoutes } from './expansionRoutes'

function stage(id: number, title: string, ids: string, goal: string, criteria: string, modules?: string[]): NavigationStage {
  return { id: String(id), title, goal, criteria, ids: ids.split(',').filter(Boolean), modules, overview: id === 0 }
}
const front = [
  stage(0,'前端开发全貌','html-document,browser-parts,backend-roles','认识页面、浏览器和服务端的分工','能用自己的话描述输入网址到页面呈现的过程。'),
  stage(1,'HTML、CSS、JavaScript 基础','html-document,variables,functions,dom','建立页面结构与交互基础','独立完成一张表单页面，能解释事件和 DOM 更新。',['html']),
  stage(2,'JavaScript 核心机制','closure,scope,prototype,proxy-reflect','理解函数、对象与状态变化','能推导闭包和嵌套引用示例，并解释原型查找。',['js']),
  stage(3,'异步编程与运行机制','promise,event-loop','理解异步执行与失败传播','能画出任务顺序并解释 Promise 链的错误去向。',['async']),
  stage(4,'浏览器与计算机网络','http,https,fetch-api','串起请求、缓存和界面渲染','用网络面板说明一次请求、响应和缓存行为。',['browser']),
  stage(5,'Vue3 核心原理与应用','vue-base,reactivity','从组件使用进入响应式与更新机制','能解释 ref 改变后组件如何更新，并完成组件通信。',['vue']),
  stage(6,'TypeScript 与 React','ts-basics,react-fn','用类型与组件组织应用','写出带类型的组件，并解释一次状态变化和副作用。',['react']),
  stage(7,'前端工程化、测试与部署','vite,git,unit-testing,deploy','从源码交付可运行应用','能运行构建与测试，说明如何部署与回滚。',['tooling']),
  stage(8,'项目实践与面试训练','login,performance','用业务场景验证前端能力','完成一个接口联调场景，能说明设计选择及异常处理。',['practice']),
  { ...stage(9,'算法与数据结构','time-complexity','可与主线同步进行','独立解释复杂度并用合适的数据结构解题。',['algo']), id:'algorithm', parallel:true },
]
const java = [
  stage(0,'后端开发全貌','backend-roles,client-server,api-contract','认识请求、服务与持久化','能描述请求经过服务并返回数据的路径。'),
  stage(1,'Java 语言基础','java-compile,java-control-flow','跑通 Java 编译与程序执行','从终端运行程序并解释分支、循环与编译结果。'),
  stage(2,'Java 面向对象与集合','java-encapsulation,java-interface,java-list,java-map','组织对象行为和集合数据','用接口替换实现，并说明选择 List 或 Map 的理由。'),
  stage(3,'HTTP、API 与服务端基础','http,rest-api,json,http-service','理解一次 HTTP 交互的契约','为列表查询定义方法、参数、返回值和失败语义。'),
  stage(4,'MySQL 与 SQL','mysql,sql-select,db-transaction','理解查询和数据一致性','用简单数据表写查询并验证至少一个回滚案例。'),
  stage(5,'Spring Boot 与三层架构','maven,spring-boot,three-tier','跟踪请求穿过应用分层','运行 Spring Boot 接口并指出 Controller、Service 与 Mapper 的边界。'),
  stage(6,'MyBatis 与业务接口开发','mybatis,crud,spring-pagination','从 API 写到数据层','实现分页查询，验证参数绑定与错误响应。'),
  stage(7,'认证、授权与安全','authentication,authorization,rbac,bcrypt','建立可验证的访问边界','区分身份验证和资源授权，并验证拒绝访问场景。'),
  stage(8,'Redis 与缓存','redis,cache-aside','处理缓存命中、未命中及失效','画出缓存读路径，说明缓存和主库的更新窗口。'),
  stage(9,'测试、部署与运维','junit,docker,deploy,health-check','验证和部署一个可运行服务','能运行测试、部署产物并检查监听与健康。'),
  stage(10,'并发、消息队列与分布式系统','concurrency,message-queue,load-balancing','理解跨进程协作','能解释重复消息处理与无状态服务的扩展方式。'),
]
const node = [
  java[0],
  stage(1,'JavaScript 与 Node.js 运行时','variables,promise,node-runtime,node-event-loop','掌握异步 I/O 与运行环境','能追踪一次异步 I/O 回调，解释同步计算为何影响其他请求。'),
  stage(2,'HTTP 与 Express 接口','http,node-http,express-routing,express-errors','建立请求入口与错误边界','实现 JSON 路由并验证错误返回。'),
  stage(3,'数据库与业务开发','sql-select,node-db,prisma,crud','使用 Node.js 读写业务数据','跑通一次带参数的数据库查询并检查结果。'),
  stage(4,'安全、测试与部署','authorization,unit-testing,node-deploy','交付可运行 Node.js 服务','验证异常路径和部署后的服务健康。'),
]
const full = [
  stage(0,'完整软件系统全貌','system-diagram,backend-roles,client-server','认识组件边界和请求流','画一张包含页面、接口与数据存储的架构图。'),
  stage(1,'前端与编程基础','html-document,variables,dom,vue-base','建立界面和编程基础','完成可输入并更新状态的页面。'),
  stage(2,'网络通信与 API','http,rest-api,json,fetch-api','建立前后端接口契约','在网络面板跟踪请求，说明如何处理成功与失败。'),
  stage(3,'后端业务开发','spring-boot,three-tier','实现服务端业务入口','追踪一个请求从入口到业务代码。'),
  stage(4,'数据库与数据持久化','mysql,sql-select,db-transaction','设计并访问持久化数据','用查询、写入和回滚验证数据结果。'),
  stage(5,'完整业务流程','crud,login','串联界面、接口和数据库','完成一次端到端联调并解释失败在哪一层。'),
  stage(6,'认证与安全','authentication,authorization,rbac','验证身份和资源授权','用不同用户验证能访问和拒绝访问两条路径。'),
  stage(7,'测试与部署','unit-testing,deploy,health-check','验证并运行构建产物','从部署入口发起请求，核对健康检查和关键日志。'),
  stage(8,'系统设计','system-diagram,reverse-proxy,cache-aside','按约束选择系统组件','画出入口、缓存、服务和主库，解释各自失效时的行为。'),
  stage(9,'AI 应用开发等专项拓展','api-proxy,ai-streaming,rag,tool-calling','追踪模型应用的数据流','说明流式响应、检索来源和工具执行权限。'),
]
export const navigationRoutes: NavigationRoute[] = [
  { id:'recruitment', label:'前端春招准备', stages:front },
  { id:'javascript', label:'JavaScript 基础重建', stages:[front[0],{...front[1], ids:['variables','functions','value-reference'], modules:undefined, title:'JavaScript 基础'},front[2],front[3]] },
  { id:'vue', label:'Vue3 专项学习', stages:[front[0],{...front[2], ids:['closure','proxy-reflect'], modules:undefined},front[5]] },
  { id:'java-intro', label:'Java 后端入门', stages:java },
  { id:'node-api', label:'Node.js 后端开发', stages:node },
  { id:'fullstack-intro', label:'全栈开发入门', stages:full },
  { id:'ai-fullstack', label:'AI 全栈应用开发', stages:[...full.slice(0,8),{...full[9],ids:['sse','api-proxy','ai-streaming','conversation-history','tool-calling','rag']},full[8]] },
  ...expansionRoutes,
  { id:'custom', label:'自定义学习目标', stages:[
    stage(0,'目标全貌','','了解选择的目标知识如何配合','能画出这些知识的分工和联系。'),
    stage(1,'打基础并深入','','按实际依赖深挖已选知识','能独立说明关键原理并用例子验证。'),
  ] },
]
export function configuredRoute(goal: string, branch: 'java' | 'node', custom: string[]): NavigationRoute {
  const route = navigationRoutes.find(item => item.id === goal) ?? navigationRoutes[0]
  if (route.id === 'custom') return { ...route, stages: route.stages.map(item => ({ ...item, ids:custom })) }
  if (branch === 'node' && ['fullstack-intro','ai-fullstack'].includes(route.id)) return {
    ...route, stages: route.stages.map(item => item.id === '3' ? { ...item, ids:['node-http','express-routing','express-errors'] } : item),
  }
  return route
}

export const masteryCriteria: Record<string, string[]> = {
  copy: ['用一个双层对象说明浅拷贝与深拷贝的区别。','预测修改嵌套对象时哪些引用会观察到变化，并运行代码验证。','比较展开语法、structuredClone 与 JSON 序列化对不同值的行为。','用独立的状态更新示例解释何时需要复制嵌套层。'],
  closure: ['画出函数定义位置的词法作用域，并预测返回函数二次调用的输出。','用闭包实现一个独立计数器，再用两个实例验证状态互不干扰。'],
  http: ['从一次真实请求中指出方法、路径、请求头、请求体与响应状态。','解释对同一查询使用失败状态和业务失败码时，客户端应如何分别处理。'],
  reactivity: ['写一个 ref 与 computed 的最小示例，说明读取和更新各触发了什么。','验证解构 reactive 原始属性后为何失去跟踪，并演示一种修正。'],
  'spring-boot': ['运行一个返回 JSON 的接口，指出请求从监听端口到处理方法的路径。','修改一个配置项并验证启动与请求行为的变化。'],
  'cache-aside': ['分别演示缓存命中与未命中，记录 Redis 与数据库访问顺序。','给出一次写入后的失效策略，并说明并发读写可能出现什么。'],
  promise: ['画出一个链式调用每一步的状态和值，并运行验证。','解释为什么链末尾的错误处理能收到前面异步操作的拒绝。'],
  'event-loop': ['分别标出同步代码、Promise 回调和定时器的执行顺序。','更改入队顺序，先推导结果再用浏览器验证。'],
  'react-state': ['基于前一个状态更新计数，验证连续更新的结果。','用嵌套对象演示如何保留未修改分支的引用。'],
  'ts-basics': ['为来自接口的数据描述联合类型，并通过类型收窄安全读取字段。','演示一个编译器能拒绝的无效赋值。'],
  'java-interface': ['为同一接口写两个实现，验证调用方无需依赖实现类。','指出新增一项方法后哪些类需要调整。'],
  'sql-select': ['用不同投影和过滤条件查询同一张表，并逐行核对结果。','给需要稳定顺序的结果添加明确的排序字段。'],
  'node-event-loop': ['用 I/O 回调和长同步计算对比请求响应时间，并解释差异。'],
  'ai-streaming': ['在客户端合并若干响应增量，分别演示取消、错误和正常结束。','验证一次网络分块被拆成两段时仍能正确解析事件。'],
}
