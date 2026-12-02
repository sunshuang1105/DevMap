import type { Priority, Topic } from '../../types/knowledge'

// ID | 标题 | 优先级 | 难度（1–3） | 分钟 | 前置 ID（逗号隔开） | 学习问题 | 学习内容（分号隔开） | 简介
const catalog: Record<string, string> = {
  js: `
variables|变量与数据类型|P0|1|30||怎样声明并检查一个值的数据类型？|let、const 与块级作用域;原始值与 typeof;用 Object.is 比较特殊值|变量为运行时的值提供可访问的名称，值的类型决定可以执行哪些操作。
value-reference|基本类型与引用类型|P0|1|35|variables|为什么复制变量后有时会影响另一个变量？|原始值按值比较;对象身份与引用;用赋值实验验证对象共享|原始值直接表示数据，对象值具有独立的身份和可共享的引用。
objects|对象与引用|P0|1|35|value-reference|为什么两处代码能修改同一个对象？|对象属性的读取与写入;引用共享与相等判断;属性增删和枚举|多个变量可以指向同一个对象，修改这个对象会影响所有引用它的代码。
arrays-objects|数组与对象操作|P0|1|45|objects|如何对列表做筛选、转换和归并？|map、filter、reduce;Object.keys 与 Object.entries;区分修改原数组的方法|数组适合表示有序集合，对象适合按键组织字段，两者常在接口数据处理中配合使用。
destructure|解构赋值|P0|1|25|arrays-objects|如何从数据结构提取字段和默认值？|对象属性重命名;数组位置解构;默认值和函数参数解构|解构用模式从数组或对象提取值，常见于接口字段读取和函数入参处理。
spread|展开运算符|P0|1|25|arrays-objects|如何合并对象或将列表传给函数？|区分展开语法与剩余参数;数组与对象的浅复制;理解同名属性覆盖顺序|展开语法将一个值中的多个成员展开到新的字面量或函数实参中。
copy|浅拷贝与深拷贝|P0|2|45|spread,objects|如何避免修改嵌套数据时影响原对象？|比较浅复制与嵌套对象共享;用 structuredClone 处理支持的数据;识别 JSON 往返的类型限制|浅拷贝只复制外层，深拷贝的目标是创建独立的嵌套数据。
functions|函数与参数传递|P0|1|40|variables,value-reference|为什么函数里修改对象与重绑参数的结果不同？|声明、表达式与箭头函数;默认参数与剩余参数;通过两个实验区分重绑与修改属性|JavaScript 的参数按值传递，对象参数传入的值是对象的引用。
scope|作用域与作用域链|P0|2|40|functions|访问变量时，JavaScript 如何找到它？|词法作用域和块作用域;变量遮蔽;根据函数定义位置画作用域链|JavaScript 通常按源代码的嵌套关系决定名字可见的范围。
execution|执行上下文|P1|2|45|scope|每次调用函数时引擎需要保存什么信息？|全局与函数执行上下文;词法环境与变量绑定;跟踪函数调用和返回|执行上下文是规范用来描述一段代码如何运行的机制，包含环境和状态。
closure|闭包|P0|2|50|scope,functions|函数返回后为什么还能访问定义时的变量？|闭包的词法绑定;用工厂函数保留私有状态;比较循环中 let 和 var 的捕获行为|闭包让函数带着定义时可以访问的变量一起使用。
this|this 指向|P0|2|45|functions|同一个函数为什么在不同调用方式下有不同的 this？|普通函数的调用形式;箭头函数的词法 this;方法作为回调时的接收者丢失|普通函数的 this 一般由调用方式决定，箭头函数沿用外层的 this。
call-bind|call、apply、bind|P0|2|35|this|如何显式指定函数接收者并预置参数？|call 与 apply 的参数形式;bind 返回新函数;测试箭头函数的 this|三个方法都用于控制普通函数的调用接收者，其中 bind 可以生成可复用的绑定函数。
prototype|原型与原型链|P0|2|55|objects,this|对象自身找不到的属性是从哪里来的？|区分实例原型与构造函数 prototype;属性查找链;用 Object.getPrototypeOf 验证|对象缺少自身属性时，会沿原型链继续查找，这也是 JavaScript 继承的基础。
class|class 与继承|P1|2|45|prototype|如何在保留父类行为的同时扩展子类？|constructor、extends 与 super;实例方法与静态方法;练习覆写与复用|class 为创建对象、组织方法和继承提供统一语法，实例之间仍可共享原型上的方法。
proxy-reflect|Proxy 与 Reflect|P1|3|55|objects|怎样拦截属性访问并保留默认行为？|get、set 拦截器;通过 Reflect 转发并保留 receiver;理解代理对象与原对象的身份差异|Proxy 定义对象操作的拦截规则，Reflect 提供对应的操作接口。
esm|ES Modules|P0|2|40|functions|如何在文件之间共享代码并保持模块边界？|具名导出与默认导出;静态 import 与动态 import();模块绑定和循环依赖|ES Modules 是 JavaScript 标准模块机制，浏览器和现代构建工具都可以识别。
`,
  async: `
sync-async|同步与异步|P0|1|30|functions|为什么异步操作启动后还能继续运行其他代码？|同步执行顺序;异步完成与结果交付;用定时输出跟踪时序|异步机制允许程序在等待外部操作时继续运行，结果到达后再安排后续处理。
callbacks|回调函数|P0|1|30|sync-async,functions|如何在一项操作完成后调用下一段逻辑？|传递函数引用;区分同步回调与异步回调;理解嵌套回调的维护成本|回调是交给其他代码调用的函数，同步遍历和异步事件都可以使用回调。
promise|Promise|P0|2|50|callbacks|如何表示尚未获得的结果和失败？|pending、fulfilled、rejected;then 与 catch;区分执行器的同步执行和处理函数的异步执行|Promise 表示异步操作最终成功或失败的结果，支持组合和统一传播错误。
promise-chain|Promise 链式调用|P0|2|45|promise|怎样让连续异步步骤按顺序执行并传递数据？|then 返回新 Promise;返回值、抛错与返回 Promise;排查缺少 return 导致的顺序问题|每次调用 then 都会产生新的 Promise，链中每一段可以改变传给下一段的结果。
promise-all|Promise.all|P0|2|35|promise-chain|多个独立请求如何并发并获取所有结果？|结果顺序与输入顺序;快速失败的语义;比较 Promise.allSettled 并验证剩余操作仍会运行|Promise.all 组合多个输入的结果，只有所有输入都成功时才整体兑现。
await|async / await|P0|2|45|promise,promise-chain|如何用顺序写法管理异步控制流？|async 函数总是返回 Promise;await 暂停当前函数;对比串行 await 与并发等待|async 与 await 让异步函数可以以接近逐步执行的方式表达控制流。
stack|执行上下文与调用栈|P0|2|40|execution|函数之间嵌套调用时执行权如何移交？|调用帧的入栈与出栈;跟踪嵌套调用;在调试器读取调用栈|调用栈按后进先出记录当前运行的函数，是理解异常和调试堆栈的基础。
event-loop|Event Loop|P0|3|60|stack,promise|任务何时能够执行，为什么输出顺序常与写法不同？|调用栈、任务与微任务的调度;观察浏览器的渲染机会;预测 Promise 和定时器混合输出|事件循环协调可执行任务和微任务，让 JavaScript 与浏览器事件和绘制协作。
microtasks|宏任务与微任务|P0|3|45|event-loop|同步代码、Promise 与定时器排在什么位置？|任务和微任务检查点;queueMicrotask;解释持续排入微任务对渲染的影响|浏览器在特定时机会清空微任务队列，再继续处理其他任务或安排绘制。
timers|定时器机制|P1|2|30|event-loop|为什么 setTimeout 不保证精确触发时间？|最短延迟与调度;清理定时器;用实际耗时观察繁忙主线程的延迟|定时器提供最早可调度的时间，真正执行仍取决于运行环境能否腾出执行机会。
async-errors|异步错误处理|P0|2|40|await,promise-chain|异步失败应该在哪里捕获和恢复？|try/catch 捕获 await 拒绝;区分返回与等待 Promise;练习向调用者传递失败|错误处理需要在合适的边界保留失败原因，并决定恢复、重试还是向上传递。
iterators|迭代器与生成器|P2|3|50|functions,arrays-objects|如何逐个产出值并控制计算时机？|Symbol.iterator 和 next 协议;generator 与 yield;实现一个惰性序列|迭代器定义逐步取值的协议，生成器让函数可以暂停并在下一次请求时恢复。
`,
  html: `
html-document|HTML 文档结构|P0|1|25||浏览器怎样识别页面的标题、编码和内容？|doctype、html、head 和 body;lang、charset 与 viewport;用开发者工具查看文档结构|HTML 文档用标准结构向浏览器描述元数据和呈现给用户的内容。
semantics|语义化标签|P0|1|35|html-document|如何让页面结构对读屏器和搜索引擎更易理解？|header、nav、main、article 等地标;使用有层级的标题;区分链接与按钮|语义化元素为内容赋予角色，例如导航、主内容、章节和标题。
forms|表单|P0|1|40|semantics|如何收集并校验用户输入？|label 与输入控件绑定;原生约束校验;用 FormData 读取表单|表单把多个用户输入组织为可验证和提交的数据。
dom|DOM 基础|P0|1|45|html-document,variables|如何用 JavaScript 读取、更新和监听页面元素？|DOM 树与选择元素;创建节点和修改文本;事件冒泡与事件委托|DOM 是浏览器提供的文档对象模型，供脚本读取和更新页面。
selectors|CSS 选择器|P0|1|30|html-document|如何为目标元素匹配样式规则？|类、属性、组合选择器;伪类与伪元素;在开发工具检查选择器匹配|CSS 选择器用结构、类名、属性或状态指定样式规则的匹配对象。
box-model|CSS 盒模型|P0|1|35|selectors|为什么元素实际占用的空间比 width 更大？|content、padding、border 和 margin;box-sizing;用盒模型面板核对尺寸|每个参与布局的元素都可以用内容、内边距、边框和外边距描述占用范围。
specificity|CSS 优先级|P0|2|35|selectors|两条冲突规则同时命中时，怎样判断哪条生效？|层叠来源与层;选择器权重;样式顺序与继承|浏览器用层叠规则在冲突声明之间决定最终采用的样式。
flex|Flex 布局|P0|1|45|box-model|如何让一行内容对齐、换行并分配剩余空间？|主轴和交叉轴;flex-grow、shrink 和 basis;实现可换行的工具栏|Flexbox 擅长在单个主方向上排列项目，并处理空间分配与对齐。
grid|Grid 布局|P1|2|45|box-model|怎样在二维网格中控制行列和间距？|网格线与轨道;repeat、minmax 和 auto-fit;实现自适应卡片网格|Grid 同时描述行和列，适合表达跨行跨列和重复轨道的布局。
position|定位|P0|2|40|box-model|浮层和粘性标题是相对于哪个区域定位的？|relative、absolute、fixed 与 sticky;包含块;层叠上下文|定位决定元素的位置参考系，以及它是否占据文档流中的原位置。
bfc|BFC|P1|2|35|box-model|如何隔离布局并包含浮动元素？|块级格式化上下文;外边距合并的条件;用 display: flow-root 验证|块级格式化上下文为普通块布局建立边界，影响浮动和外边距的交互。
responsive|响应式布局|P0|2|50|flex,grid|怎样让同一页面适应小屏和宽屏？|流式尺寸、媒体查询与弹性布局;响应式图片;用窄屏验证溢出与触摸目标|响应式布局会根据容器、屏幕条件和内容调整尺寸、排列或层级。
css-animation|CSS 动画|P1|2|35|selectors|如何使状态变化流畅且照顾减少动态效果的偏好？|transition 与 keyframes;transform 和 opacity;prefers-reduced-motion|CSS 动画描述样式随时间变化的过程，可用于反馈交互和状态过渡。
css-vars|CSS 变量|P1|1|25|specificity|如何维护全站颜色和间距并允许局部覆盖？|自定义属性的继承与作用域;var() 的回退;用 CSS 变量组织主题|CSS 自定义属性保留在运行时的层叠系统里，可随主题或组件层级变化。
sass|Sass / Less|P3|1|30|css-vars|预处理器提供了哪些编译阶段的样式能力？|变量、嵌套与 mixin;Sass 模块机制;区分编译阶段变量和 CSS 自定义属性|Sass 和 Less 在构建时把带有预处理语法的样式转换为 CSS。
`,
  browser: `
browser-parts|浏览器组成|P1|1|35||页面打开后，浏览器各组件承担什么职责？|浏览器进程和渲染进程;网络与存储接口;用任务管理器观察页面进程|浏览器将渲染、网络、安全隔离等职责分配给不同组件和进程。
rendering|浏览器渲染机制|P0|2|50|browser-parts,dom,cssom|HTML 和 CSS 怎样变成屏幕像素？|解析、样式计算、布局、绘制与合成;渲染阻塞;在性能面板查看各阶段|渲染引擎把文档与样式转成布局和绘制指令，再合成为用户看到的页面。
cssom|DOM 与 CSSOM|P0|2|40|dom,selectors|浏览器怎样组合文档结构和样式信息？|区分 DOM 树与 CSSOM;样式表加载和计算样式;观察 display: none 与布局的关系|DOM 表示文档节点，CSSOM 提供样式规则的结构化表示和脚本接口。
reflow|重排与重绘|P0|2|45|rendering|哪类 DOM 更新会触发重新布局或绘制？|布局、绘制和合成的差别;批量读写 DOM;录制性能并查找强制同步布局|布局改变可能影响元素几何位置，绘制改变会更新视觉内容。
cache|浏览器缓存|P0|2|45|http,http-status|如何让静态资源复用并保证更新生效？|Cache-Control 与新鲜度;ETag 和条件请求;在网络面板辨认 304 与本地缓存|浏览器缓存根据响应策略复用副本，以减少传输和重复下载。
cookie|Cookie|P0|2|40|http|浏览器什么时候会把会话 Cookie 发给服务器？|Domain、Path 和过期;HttpOnly、Secure 与 SameSite;观察请求的 Cookie 和响应的 Set-Cookie|Cookie 是浏览器管理的小型数据，可以按规则随 HTTP 请求一起发送。
local-storage|LocalStorage|P0|1|25|browser-parts|怎样把小型学习数据保存到同一个来源的浏览器里？|字符串存储和 JSON 序列化;同源范围和持久性;处理配额、禁用和损坏数据|LocalStorage 为同一来源提供会跨页面刷新和浏览器会话保留的键值存储。
session-storage|SessionStorage|P1|1|25|local-storage|哪些数据应该只留在当前标签页会话？|按来源与页面会话隔离;刷新与关闭标签页的行为;制作表单草稿实验|SessionStorage 保存当前页面会话的数据，适合临时表单和单标签页流程。
http|HTTP|P0|1|45|request-response|一次接口调用如何表达资源、操作与结果？|请求方法、头与请求体;响应状态、头和内容;用网络面板阅读一次请求|HTTP 定义客户端和服务端如何交换资源、请求元数据和操作结果。
https|HTTPS|P0|2|40|http,tls|怎样为 HTTP 连接提供机密性和服务端身份验证？|TLS 的加密和完整性;证书与主机名验证;区分 HTTPS 与应用层认证|HTTPS 通过 TLS 保护 HTTP 传输，并让客户端校验服务端身份。
tcp-udp|TCP / UDP|P1|2|45||网络应用需要在传输层做哪些选择？|TCP 的可靠有序字节流;UDP 数据报与交付特性;理解 HTTP/3 依赖 QUIC|TCP 提供可靠字节流，UDP 提供数据报，两者适用于不同的通信要求。
dns|DNS|P1|2|35||域名怎样解析为应用可访问的地址？|递归查询与权威服务器;A、AAAA、CNAME 和 TTL;检查常见解析结果|DNS 是分布式命名系统，应用通过查询获得域名对应的记录。
http-status|HTTP 状态码|P0|1|30|http|如何根据返回码识别成功、重定向和失败？|2xx、3xx、4xx、5xx;401 与 403 的区别;按状态码设计界面反馈|响应状态码让客户端能按统一语义处理成功、重定向和失败。
cors|跨域与 CORS|P0|2|45|http,http-status|为什么浏览器会限制跨源脚本读取响应？|源由协议、主机和端口组成;预检请求与响应头;带凭据请求的来源限制|跨域读取受浏览器同源策略限制，服务端可以用 CORS 声明哪些来源可以读取。
websocket|WebSocket|P1|2|45|http|如何让客户端和服务端持续双向发送消息？|握手与连接生命周期;消息、心跳和重连;在网络面板观察帧|WebSocket 提供持久的双向通信通道，可支撑即时消息等应用。
sse|SSE|P2|2|35|http|服务器如何持续向页面推送单向事件？|EventSource 和事件流格式;自动重连与事件 ID;对比轮询和 WebSocket|SSE 基于持续的 HTTP 响应向浏览器交付一连串服务端事件。
token|Token 认证|P0|2|45|http,https|怎样让请求携带可过期和校验的身份凭证？|Bearer Token 与有效期;JWT 签名和声明;理解令牌保存与刷新流程|Token 是代表身份或授权范围的凭证，需要服务端在使用时校验。
`,
  vue: `
vue-base|Vue3 基础|P0|1|45|dom,esm|怎样把数据、模板和事件组织为 Vue 页面？|单文件组件结构;插值、条件和列表渲染;表单绑定与事件|Vue 把界面组织为组件，并在响应式状态变更时更新相应部分。
composition|Composition API|P0|1|40|vue-base|怎样提取可复用的有状态逻辑？|setup 和 script setup;组合函数的输入输出;组织同一功能的状态与副作用|组合式 API 允许按业务功能组织状态和生命周期，也便于共享逻辑。
ref|ref|P0|1|30|composition|如何在模板和脚本中读写单个响应式值？|脚本中的 .value;模板解包规则;绑定模板引用|ref 将值放到可追踪的容器中，适合原始值、对象或模板元素引用。
reactive|reactive|P0|2|35|composition,objects|怎样让对象属性变化被 Vue 追踪？|代理与深响应性;直接解构的影响;用 toRefs 保留属性响应性|reactive 通过代理让 Vue 追踪对象读取和修改。
computed|computed|P0|1|30|ref|如何从已有状态派生可缓存的数据？|声明 getter;依赖追踪和缓存;保持 getter 无副作用|computed 把其他响应式值转换为可缓存的派生结果。
watch|watch|P0|2|40|ref,reactive|什么情况下要在状态变更时执行副作用？|侦听 ref、getter 与对象;watch 和 watchEffect;取消过期的异步工作|watch 用于响应式来源发生变化后执行请求等副作用。
lifecycle|生命周期|P0|1|35|composition|请求、DOM 操作和资源清理各应放在什么时候？|onMounted 和 onUpdated;onUnmounted 清理监听;用日志观察父子组件顺序|组件生命周期描述实例从建立、挂载、更新到卸载经历的阶段。
communication|组件通信|P0|2|40|vue-base|如何选择父子、跨层与全局数据通信方式？|自上而下的数据流;子组件事件;区分局部通信与共享状态|组件通信决定数据和事件如何跨组件边界传递。
props-emit|props / emit|P0|1|35|communication|怎样声明父组件输入和子组件事件？|defineProps 与 defineEmits;类型和默认值;通过事件请求父组件更新|props 声明组件接收的数据，emit 声明组件可以向外通知的事件。
slots|slots|P1|2|35|props-emit|如何让调用方替换组件部分结构？|默认插槽和具名插槽;作用域插槽参数;构建可定制列表组件|插槽为调用方提供自定义内容的入口，组件仍负责自己的结构和布局。
provide|provide / inject|P1|2|35|communication|深层子组件如何获得祖先提供的上下文？|注入键与层级覆盖;共享响应式引用;将修改权保留在提供方|provide 与 inject 允许祖先为后代组件提供数据和服务。
vue-router|Vue Router|P0|2|45|vue-base,esm|如何让 URL 对应独立页面和路由参数？|路由表与 RouterView;动态参数与嵌套路由;守卫和路由级懒加载|Vue Router 将多个组件视图映射到浏览器导航状态。
pinia|Pinia|P0|2|45|composition,communication|跨页面共享的状态和操作如何组织？|state、getters 和 actions;setup store;用 storeToRefs 解构状态|Pinia 管理多个组件或路由视图共用的状态与业务操作。
vuex|Vuex|P3|2|35|communication|维护旧 Vue 项目时怎样理解 Vuex 的数据流？|state、getters、mutations 和 actions;模块和命名空间;对照 Pinia 的迁移边界|Vuex 是旧 Vue 应用常见的状态库，以显式的 mutation 等规则组织状态变更。
vue-proxy|Proxy|P1|2|35|proxy-reflect,reactive|Vue 怎样察觉对象属性被读取或写入？|响应式代理的 get 和 set;原对象与代理身份;用简化示例追踪属性访问|Vue 利用代理捕获对象操作，为响应式依赖建立读写入口。
reactivity|响应式原理|P0|3|60|vue-proxy,ref|为什么修改状态会让依赖它的模板和计算值更新？|状态、依赖与副作用;跟踪读取和写入;理解 effect 的重新运行|Vue 记录响应式值被哪些计算或界面使用，并在它们改变时调度更新。
tracking|依赖收集|P1|3|45|reactivity|怎样建立属性和使用它们的副作用之间的索引？|目标对象与属性键的索引结构;活跃 effect;条件分支变化时清理旧依赖|依赖收集建立响应式属性和副作用之间的联系。
trigger|触发更新|P1|3|45|tracking|一个属性变化后该通知哪些副作用？|按键找到依赖并触发;调度与去重;避免递归触发|触发更新是响应式值写入后找到受影响副作用并安排它们执行的过程。
vdom|虚拟 DOM|P1|2|40|vue-base,dom|组件如何用 JavaScript 表示希望渲染的结构？|VNode 的类型、属性和子节点;h 与模板编译;从 VNode 到真实 DOM|虚拟 DOM 用普通数据结构表示渲染目标，供渲染器对比和更新。
diff|Diff 算法|P1|3|55|vdom|列表重排时如何复用已有 DOM 和组件？|节点类型和稳定 key;首尾同步与重排;观察错误 key 对组件状态的影响|Diff 是把新旧节点结构转换为必要 DOM 操作的过程。
next-tick|nextTick|P0|2|35|watch,microtasks|为什么写入响应式状态后立即读 DOM 可能得到旧值？|批量更新与 DOM 刷新时机;await nextTick;用展开列表后的测量做验证|nextTick 提供等待 Vue 完成本轮 DOM 更新的时机。
vue-update|组件更新机制|P1|3|60|diff,trigger,next-tick|从数据写入到 DOM 更新，中间经过哪些步骤？|渲染 effect 与调度队列;生成及比较 VNode;区分组件更新与浏览器绘制时机|组件更新经过状态通知、调度、重新渲染和 DOM 提交等步骤。
`,
  react: `
jsx|JSX|P1|1|30|functions,html-document|怎样把 JavaScript 表达式嵌入组件描述？|表达式插值与 Fragment;属性命名和条件渲染;列表 key|JSX 是描述 UI 的语法扩展，会转换为创建元素的调用。
react-fn|函数组件|P1|1|35|jsx|怎样把一部分界面封装成可复用函数？|返回 JSX;组件命名和组合;保持渲染函数纯粹|函数组件接收输入并返回本次渲染的界面描述。
react-props|Props|P1|1|30|react-fn|怎样把数据和交互回调从父组件传给子组件？|props 读取与默认值;children 的组合用法;通过回调处理子组件事件|Props 是组件调用方传入的只读输入。
react-state|State|P1|2|35|react-fn|什么时候需要组件自己的可变状态？|状态快照;区分 state 与派生值;用不可变方式更新对象|State 是组件在多次渲染之间记住的数据，每次渲染读取当前快照。
use-state|useState|P1|2|35|react-state|怎样在函数组件中声明并更新状态？|初值与惰性初始化;函数式更新;比较连续调用后的结果|useState 为函数组件提供状态和值的更新入口。
use-effect|useEffect|P1|2|45|use-state|组件如何与订阅、网络等外部系统同步？|依赖数组;清理函数;处理异步请求的竞态|useEffect 让组件把外部系统与提交后的视图状态协调起来。
use-ref|useRef|P1|2|35|react-fn,dom|怎样持有 DOM 或保存可变值而不引发渲染？|ref.current;DOM 引用与实例值;比较 ref 和 state|useRef 返回在多次渲染间保持同一身份的可变容器。
use-memo|useMemo|P2|2|35|use-state|如何减少重复的昂贵计算？|缓存计算结果;依赖与对象身份;先用性能测量判断收益|useMemo 可在依赖没有改变时复用此前计算结果。
use-callback|useCallback|P2|2|35|use-memo,react-props|什么时候需要跨渲染保持一个回调的引用？|依赖数组与闭包;配合 memo 的场景;检查过时状态|useCallback 在依赖稳定期间提供稳定的函数引用。
hooks|自定义 Hooks|P1|2|45|use-effect,use-state|怎样抽出可复用的状态逻辑？|Hook 命名和调用规则;参数与返回值设计;用可复用订阅验证清理|自定义 Hook 将可复用的组件逻辑封装成有命名约定的函数。
context|Context|P1|2|40|react-props,react-state|怎样让组件树深处读取共享上下文？|Context 与 Provider;useContext 读取;Provider 值变化的更新范围|Context 让组件读取某个上层提供者在组件树中传递的值。
react-router|React Router|P1|2|40|react-fn|怎样为 React 页面建立路由和参数？|路由配置;嵌套路由与出口;读取参数并进行编程式导航|React Router 为 React 界面处理 URL 匹配、嵌套视图和导航。
zustand|Zustand|P2|2|40|use-state,context|怎样以 store 共享跨组件状态？|创建 store;选择器与渲染范围;组织异步 action|Zustand 提供轻量的外部状态容器，可供 React 组件按需订阅。
ts-basics|TypeScript 基础类型|P0|1|40|variables|如何为 JavaScript 数据和函数建立类型约束？|原始类型、数组和元组;联合类型;strict 下的 null 和 unknown|TypeScript 在运行前检查值和接口的兼容性，基础类型是描述这些约束的起点。
ts-interface|interface / type|P0|1|35|ts-basics|如何声明对象结构、联合类型和可扩展的契约？|对象类型和可选成员;接口扩展;类型别名与交叉类型|接口和类型别名都能命名类型，让多个调用点共享同一个类型契约。
generics|泛型|P0|2|45|ts-interface,functions|如何复用一个函数并保留输入和输出间的类型关系？|类型参数与推断;extends 约束;实现泛型列表工具|泛型以类型参数表达可复用代码中多个值之间的约束。
inference|类型推断|P1|2|35|ts-basics|什么时候可由编译器自动推断类型？|初始化和上下文类型;字面量拓宽;as const 的使用|当上下文足够时，编译器会从初始化、返回值或调用位置推导类型。
guards|类型守卫|P0|2|40|ts-interface,inference|如何把联合类型收窄到当前分支可用的类型？|typeof、in 和 instanceof;可辨识联合;编写类型谓词|类型守卫为编译器提供运行时条件，让某个分支内的类型更精确。
utility-types|工具类型|P1|2|40|generics|怎样从已有接口派生创建、编辑或展示用的类型？|Partial、Pick、Omit 和 Record;ReturnType 与 Awaited;为更新表单设计参数类型|工具类型通过已有类型推导新结构，常用于输入、输出和编辑模型之间的转换。
`,
  tooling: `
node|Node.js|P0|1|40|esm|如何在浏览器之外运行 JavaScript 工具？|Node 运行时与命令行;文件和路径模块;区分服务端和浏览器 API|Node.js 让 JavaScript 能运行命令行工具、构建脚本和服务。
npm|npm / pnpm|P0|1|35|node|如何安装、锁定和复现项目依赖？|安装与运行脚本;依赖分类;lockfile 与稳定安装|包管理器通过依赖描述与锁文件管理第三方包和安装结果。
package-json|package.json|P0|1|30|npm|项目怎样声明入口、脚本和依赖？|scripts、type 和 engines;dependencies 与 devDependencies;语义化版本范围|package.json 是 Node 项目描述，并被包管理器、构建器和其他工具读取。
esm-cjs|ES Modules / CommonJS|P0|2|40|esm,node,package-json|Node 如何识别和加载两种模块格式？|import/export 与 require/module.exports;文件扩展名和 type;跨格式导入限制|两种模块系统在导入语法、加载行为和导出模型上存在差异。
vite|Vite|P0|2|45|package-json,esm-cjs|如何建立开发服务器并构建生产资源？|开发期模块服务与热更新;环境变量;build 与 preview|Vite 提供模块化开发服务器和前端生产构建流程。
webpack|Webpack|P1|2|45|esm-cjs,package-json|如何把模块与资源转换为可交付的产物？|入口和输出;loader 与 plugin;chunk 和产物分析|Webpack 从入口分析依赖并生成可部署的代码和资源。
babel|Babel|P1|2|35|node|如何转换 JavaScript 语法以满足目标环境？|preset 与 plugin;语法转换与运行时补充;结合目标浏览器配置|Babel 基于抽象语法树转换代码，常用于兼容目标浏览器和语法扩展。
modular|模块化|P0|2|40|esm-cjs|怎样按职责拆分代码且避免循环依赖？|模块接口与内部实现;依赖方向;识别循环与共享抽取|模块化将代码拆成职责明确、有显式输入输出的单元。
tree-shaking|Tree Shaking|P1|3|40|esm,vite|怎样让构建器去掉未使用的导出？|静态模块依赖;副作用声明;用产物验证删除效果|Tree Shaking 根据静态引用关系识别有机会从构建产物移除的代码。
code-splitting|代码分割|P1|2|40|vite,esm|怎样把初始下载和后续加载的代码拆开？|同步与异步 chunk;动态 import();查看首屏依赖瀑布|代码分割通过拆分构建产物，让浏览器可以分批获取代码。
lazy|懒加载|P0|2|35|code-splitting|怎样将页面或资源推迟到真正需要时加载？|路由级动态导入;图片 lazy loading;提供加载失败和等待反馈|懒加载把加载成本推迟到需要资产或功能的时间点。
git|Git|P0|1|50||怎样记录变更、协作并检查改动？|工作区、暂存区与提交;分支和合并;用 status、diff 与 log 核对状态|Git 保存历史变化并为多人协作提供提交、分支和合并机制。
eslint|ESLint|P1|1|35|npm|怎样自动发现代码中的常见错误？|解析器、规则和配置;忽略构建产物;根据错误定位源文件|ESLint 通过可配置的规则检查代码结构、质量和约定。
prettier|Prettier|P1|1|25|npm|怎样让团队格式一致并避免无关差异？|格式配置与忽略文件;检查和写入命令;协调格式规则与 ESLint|Prettier 根据一致的格式规则改写源代码的排版。
ci-cd|CI / CD|P1|2|45|git|如何让提交自动经过验证并发布？|触发器、任务与构建产物;构建和测试步骤;环境隔离和回滚|CI 自动集成并验证变化，CD 将通过验证的产物持续交付或部署。
`,
  algo: `
time-complexity|时间复杂度|P0|1|35||如何估算算法随着输入增长要做多少操作？|大 O 记号;常量、对数、线性和平方增长;逐段分析循环|时间复杂度衡量输入规模增长时算法工作量的量级变化。
space-complexity|空间复杂度|P0|1|30|time-complexity|如何估算算法额外占用的空间？|输入空间与辅助空间;递归调用栈;比较原地和额外数组方案|空间复杂度衡量算法的内存消耗随输入规模如何增长。
array-ds|数组|P0|1|35|time-complexity,arrays-objects|访问、插入和删除元素的成本如何变化？|按索引访问;头部和尾部操作;比较扫描与随机访问|数组是一类按位置索引的序列，操作成本会影响算法选择。
string-ds|字符串|P0|1|35|array-ds|怎样处理文本匹配和字符计数？|字符串不可变性;索引与切片;注意 UTF-16 编码单元|字符串是文本序列，索引单位和用户感知的字符有时并不相同。
hash-map|哈希表|P0|1|40|array-ds|如何快速判断某个键是否存在或统计频率？|Map 与 Set;平均查找成本与冲突概念;练习两数之和|哈希表把键映射到存储位置，以提高典型的查找和更新效率。
two-pointers|双指针|P0|2|40|array-ds|如何用两个位置将嵌套搜索改成线性扫描？|对撞与快慢指针;维护移动不变量;练习有序数组去重|双指针利用两个位置变量及其移动规则来消除重复搜索。
sliding-window|滑动窗口|P0|2|45|two-pointers,hash-map|如何持续维护满足条件的一段连续区间？|固定和可变窗口;更新计数;求无重复字符的最长子串|滑动窗口复用连续区间之间的重叠信息，避免为每个区间重新计算。
stack-ds|栈|P0|1|35|array-ds|后进入的数据什么时候应该先处理？|入栈、出栈和栈顶;括号匹配;理解单调栈的基本思路|栈按后进先出组织数据，适合管理嵌套结构和待回退的状态。
queue|队列|P0|1|35|array-ds|如何按进入顺序处理任务？|先进先出;用读指针避免频繁 shift;理解双端队列|队列按先进先出交付数据，经常用于任务调度和逐层遍历。
linked-list|链表|P0|2|45|objects,two-pointers|如何在不连续存储的节点之间插入、删除和遍历？|节点引用与哨兵;反转链表;用快慢指针检测环|链表由一系列互相连接的节点组成，访问某个位置通常需要遍历。
tree|二叉树|P0|2|45|linked-list,recursion|如何表示层级结构并访问所有节点？|树节点、深度和高度;前中后序;编写树高计算|二叉树中每个节点最多有两个子节点，是表达层级关系的基础结构。
dfs|DFS|P0|2|40|tree,stack-ds|如何沿一条分支深入再回退？|递归与显式栈;访问标记;遍历树和图|深度优先搜索优先探索某条分支，走不下去后再回退。
bfs|BFS|P0|2|40|tree,queue|如何按距离一层层访问节点？|队列和访问标记;层序遍历;无权图最短路径|广度优先搜索优先处理距起点更近的节点，再继续探索下一层。
binary-search|二分查找|P0|2|45|array-ds,time-complexity|如何在有序数据或单调条件中缩小搜索区间？|明确区间边界;维护循环不变量;查找第一个满足条件的位置|二分查找根据每次判断排除约一半的候选范围。
sorting|排序|P0|2|55|array-ds,time-complexity|如何根据数据与要求选择排序策略？|插入、归并与快速排序;稳定性;JS sort 比较函数|排序使数据按规则建立顺序，常是查找、去重和区间处理的前置步骤。
recursion|递归|P0|2|40|functions,stack|如何把问题化成规模更小的相同问题？|终止条件与递推;递归栈;检查最小输入与边界|递归通过调用问题的更小实例来求解，并依靠终止条件停止。
backtracking|回溯|P1|3|55|recursion,dfs|如何穷举有效解并剪去无效分支？|选择、递归和撤销;剪枝与去重;生成排列和组合|回溯系统地尝试可选方案，撤销选择后继续考察其他分支。
dp|动态规划|P1|3|65|recursion,time-complexity|如何利用重复子问题减少计算？|状态、初值和转移;自顶向下记忆化与自底向上填表;练习爬楼梯和背包|动态规划保存子问题结果，通过状态转移构造更大问题的答案。
greedy|贪心算法|P1|3|50|sorting|什么时候每次局部最优能得到全局最优？|贪心选择性质;用反例验证策略;练习区间调度|贪心算法在每一步做当前选择，需要证明该策略可以得到最优解。
js-coding|JavaScript 手写题|P1|2|60|closure,copy,promise-all|如何把 JavaScript 的语义转成可验证的小型实现？|为防抖与节流定义行为;练习模拟 Promise.all;用边界输入验证浅复制辅助函数|手写练习用小规模代码还原常见 API 或工具的语义，并验证边界行为。
`,
  practice: `
requirements|项目需求分析|P0|1|40||动手前怎样确定用户目标和验收标准？|识别核心用户路径;拆分边界和状态;撰写可验证的验收条件|需求分析把用户目标和业务规则转换为清楚的实现范围与验收条件。
project-layout|项目目录设计|P0|1|35|requirements,modular|如何让新成员快速找到页面、业务和基础设施代码？|按职责划分目录;定义依赖方向;设计一致的命名和入口|目录设计把相关代码放在可预测的位置，并约束模块之间的依赖方向。
component-design|组件设计|P0|2|45|requirements,props-emit|怎样定义可复用组件及其边界？|输入、输出和插槽契约;区分业务与通用组件;覆盖加载、空和错误状态|组件设计定义一个界面单元负责什么，以及外部如何传递数据和接收事件。
api-management|API 管理|P0|2|40|requirements,http|如何统一管理接口地址、请求参数和响应？|按业务域封装接口;DTO 与视图模型;处理版本和错误契约|API 管理维护页面与服务端之间的调用契约和变化边界。
login|登录认证|P0|2|45|token,cookie,api-management|如何设计从登录到会话过期的完整体验？|身份校验与会话生命周期;过期重新登录;实现安全的跳转恢复|登录认证验证身份，并建立可续期或终止的应用会话。
permissions|权限控制|P0|2|45|login,vue-router|如何协调前端路由和服务端访问控制？|角色、权限和资源;前端隐藏与路由守卫;服务端逐请求授权|权限控制让系统根据身份和资源判断操作是否被允许。
axios|Axios 请求封装|P0|2|45|http,api-management,promise-chain|怎样复用请求配置并一致处理失败？|实例与超时;请求和响应拦截器;取消请求并归一化错误|Axios 封装将项目共享的请求配置、身份传递和错误处理放在同一个入口。
app-errors|应用错误处理|P0|2|40|axios,async-errors|怎样给用户清晰反馈并提供恢复路径？|区分网络、业务与程序异常;设计重试和空状态;记录可诊断的错误上下文|应用错误处理要兼顾用户可理解的反馈、恢复路径和后续诊断。
unit-testing|单元测试|P0|2|45|functions,requirements|如何验证小块逻辑的正常和边界行为？|安排、执行和断言;边界数据和失败路径;隔离外部依赖|单元测试用受控输入验证单个函数或模块的可观察行为。
vitest|Vitest|P1|2|40|unit-testing,vite|如何在前端项目中编写和运行快速测试？|测试文件、断言和 mock;模拟时间;观察模式与覆盖率|Vitest 提供测试运行器、断言和替身工具，适合与 Vite 项目配合。
playwright|Playwright|P1|2|45|unit-testing,requirements|如何在浏览器验证用户端到端路径？|按角色定位元素;使用可等待断言;验证登录或表单流程|Playwright 驱动浏览器跑通真实交互，能检查页面、路由和接口的组合行为。
performance|性能优化|P0|3|60|reflow,lazy|如何先定位慢在哪里，再有针对性改进？|区分加载、渲染和交互瓶颈;开发工具性能录制;对比优化前后的指标|性能优化从测量真实瓶颈开始，再处理资源成本、计算或渲染开销。
xss|XSS|P0|2|40|dom,http|怎样避免把不可信输入当成可执行页面内容？|按插入上下文安全转义;使用安全 DOM API;评估富文本清理和内容安全策略|跨站脚本风险来自浏览器在站点上下文执行了来自不可信输入的内容，防护应覆盖输入流向和输出上下文。
csrf|CSRF|P0|2|40|cookie,login|如何防止站外页面借用用户的会话发起操作？|理解浏览器自动附带凭证的条件;SameSite 与 CSRF Token;服务端校验来源及令牌|跨站请求伪造借用浏览器现有的认证状态，服务端需要鉴别请求是否来自可信操作。
nginx|Nginx|P1|2|45|reverse-proxy|怎样交付静态站点并代理接口请求？|静态资源目录;location 与反向代理;配置缓存和单页刷新回退|Nginx 常用于对外提供静态文件、代理上游服务并管理入口配置。
docker|Docker|P1|2|50|process-thread|怎样将构建和运行环境封装成可复现镜像？|镜像、容器和端口;多阶段构建;用环境变量配置运行环境|Docker 把应用及其运行依赖打包为镜像，并以相对隔离的容器运行。
deploy|项目部署|P1|2|45|vite,ci-cd,nginx|如何将构建产物上线并验证可用？|产物与环境配置;发布和回滚;验证入口、资源、路由和接口|部署将构建产物交付到目标环境，使用户可以稳定访问并支持版本切换。
observability|日志与监控|P1|2|45|app-errors,deploy|上线后如何发现异常并定位发生位置？|结构化日志与请求标识;错误率和延迟指标;避免采集敏感内容|日志记录事件上下文，监控将系统健康指标汇总用于告警和诊断。
`,
}

const associations: [string, string][] = [
  ['closure', 'use-callback'], ['closure', 'hooks'], ['local-storage', 'pinia'], ['event-loop', 'next-tick'],
  ['async-errors', 'playwright'], ['responsive', 'component-design'], ['cors', 'axios'],
  ['http', 'dns'], ['git', 'deploy'], ['bfs', 'dfs'], ['vdom', 'jsx'], ['forms', 'xss'],
  ['proxy-reflect', 'reactivity'], ['vite', 'vitest'], ['ts-interface', 'props-emit'],
]

export const frontendTopics: Topic[] = Object.entries(catalog).flatMap(([moduleId, rows]) =>
  rows.trim().split('\n').map((row): Topic => {
    const [id, title, priority, level, minutes, prerequisites, question, lesson, description] = row.split('|')
    const content = lesson.split(';')
    const relatedTopics = associations.flatMap(([a, b]) => a === id ? [b] : b === id ? [a] : [])
    return {
      id, title, moduleId, description, question, content,
      prerequisites: prerequisites ? prerequisites.split(',') : [],
      relatedTopics, priority: priority as Priority,
      difficulty: level === '1' ? '基础' : level === '2' ? '中等' : '进阶',
      estimatedMinutes: Number(minutes), status: 'todo', notes: '',
    }
  }),
)
