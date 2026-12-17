import { domainTopics } from '../domainTopics'

export const clientFoundations = domainTopics('client-foundations', ['P1','基础',25], `
client-development|客户端开发概览|Client Application Development||客户端可以运行在浏览器、操作系统进程或应用容器中。宿主决定能使用的 API、权限和交付方式。|画出浏览器、Electron、Tauri、Android 与 iOS 的运行边界;为离线笔记和网页报表各选择一种交付方式|同一 Vue 界面在浏览器访问文件选择器，在 Electron 中通过受控桥接调用桌面能力|client-server,runtime-environment,html-document
client-web-native|Web 与原生应用|Web and Native Applications|client-development|浏览器解析 HTML、CSS 与脚本并受 Web 沙箱限制。原生程序受操作系统加载、签名和权限模型约束。|区分浏览器渲染与系统控件;解释文件权限和更新路径|比较浏览器图片编辑器与安装版编辑器|browser-parts,rendering
client-desktop|桌面应用|Desktop Application|client-development|桌面应用通常需要处理窗口、键鼠、文件和桌面环境集成，用户可能同时操作多个文档窗口。|标出窗口与进程关系;验证关闭窗口后任务是否退出|在两个窗口编辑不同的项目文件|electron,tauri
client-mobile|移动应用|Mobile Application|client-development|移动系统可以挂起或结束后台应用，界面要应对触摸、旋转、网络切换和有限电量。|设计返回前台后的状态恢复;使用真机验证权限拒绝|扫码时来电，返回后恢复录入进度|android-platform,ios-platform
client-native|原生应用|Native Application|client-development|原生应用主要依赖平台提供的工具链和系统接口，可接入平台特有组件与权限。|识别平台 API 的可移植边界;解释同一功能两端的实现差异|用 Android 与 iOS 各自的安全存储保存凭据|client-mobile,client-web-native
client-cross-platform|跨平台应用|Cross-platform Application|client-development|跨平台框架共享部分业务或 UI 代码，仍需处理平台构建、权限、输入设备和发布差异。|区分共享代码与平台适配层;设计两个平台的验收用例|相同的附件预览需分别处理 Android 和 iOS 的文件 URI|react-native,flutter
client-hybrid|混合应用|Hybrid Application|client-web-native,client-webview|混合应用使用宿主容器运行 Web 界面，通过有限接口访问部分原生能力。|画出 Web 到宿主的调用边界;检查远程页面能使用哪些接口|在活动页请求宿主打开文件选择器|capacitor
client-pwa|PWA|Progressive Web App|client-web-native|PWA 利用浏览器提供的安装体验。Manifest 描述应用入口，Service Worker 可按策略处理请求与离线缓存。|验证安装条件和离线行为;更新缓存版本并检查旧资源|弱网下仍能打开已缓存的阅读页|https
client-webview|WebView 与系统 WebView|Embedded System WebView|client-web-native|WebView 由宿主嵌入，用于显示和执行网页。宿主可以配置导航、通信和存储边界，内核能力随平台而异。|比较浏览器标签与嵌入视图;限制导航和桥接来源|桌面设置页运行在系统 WebView 中|tauri,android-webview,ios-webview
client-lifecycle|应用程序生命周期|Application Lifecycle|client-development|应用经历启动、进入前台、离开前台与终止等变化；各平台回调和恢复约定不同。|画出启动和恢复过程;在可恢复节点保存未完成的编辑|系统回收应用后重新打开草稿|client-background,android-activity-lifecycle,ios-lifecycle
client-background|前台与后台运行|Foreground and Background Execution|client-lifecycle|失去焦点或进入后台会改变应用能继续运行的范围。移动平台对后台工作设置条件与时限。|区分失焦、挂起与终止;选择系统调度任务|网络恢复后由系统择机发送草稿|android-workmanager,ios-background
client-compute|本地与远程计算|Local and Remote Computing|client-development|本地处理可减少上传和交互等待，远程处理可使用集中资源，需要考虑网络与数据访问。|按延迟、隐私、设备资源分配任务;描述断网回退|图片缩略图在本地生成，原件按需同步|client-offline,http
client-offline|离线应用|Offline-first Application|client-development|离线应用把本地数据和待同步操作纳入业务设计，并明确何时可以提交、何时需要提示冲突。|画出断网保存到重连同步过程;定义未同步状态|在地铁记录一条任务，恢复网络后上传|client-sync,sqlite
client-architecture|客户端应用架构|Client Application Architecture|client-development|把视图、应用状态、业务规则、系统访问和远程服务按职责划分，可独立验证交互与数据逻辑。|为笔记界面划分依赖方向;用内存实现替换磁盘适配层|自动化测试替换网络仓库以复现超时|client-ui-state,client-storage
`)

export const clientSystems = domainTopics('client-os', ['P2','基础',25], `
client-windows|Windows 客户端环境|Windows Client Environment|os|Windows 桌面应用需要处理用户目录、窗口交互、缩放与安装权限。文件路径和分发行为受系统约定影响。|辨认用户配置路径与安装目录;验证非管理员运行|将偏好写入用户目录，避免依赖安装目录可写|client-path,client-msi
client-macos|macOS 客户端环境|macOS Client Environment|os|macOS 桌面应用常以应用包交付，系统对签名、用户授权、文件访问及设备权限有各自约定。|辨认应用包与设置存放位置;描述发布校验与运行授权|验证屏幕录制首次授权和拒绝表现|client-dmg,client-screen
client-kernel|内核与用户态|Kernel and User Mode|os|内核管理调度、内存和设备。应用代码通常在受限的用户态运行，通过系统接口申请资源。|标出一次读文件的模式切换;比较用户态错误和系统级影响|读文件失败时定位权限错误来源|client-syscall,process-thread
client-syscall|系统调用|System Call|client-kernel|系统调用让用户态代码通过受控入口请求内核工作。常用库 API 可能进一步封装这层调用。|区分库函数与系统调用;解释标准错误如何返回|应用打开文件后通过句柄读取字节|file-system
client-virtual-memory|虚拟内存|Virtual Memory|memory-management|每个进程看到的是映射后的地址空间。映射、分页和访问权限使同一虚拟地址可对应不同物理资源。|解释访问未映射页的结果;比较工作集与虚拟地址空间|排查桌面程序内存指标时区分已保留与已使用空间|process-thread
client-path|客户端文件路径|Client File Paths|file-system|路径可相对工作目录，也可来自用户目录、应用沙箱或文件选择器。移动端资源还可能以 URI 表示。|区分相对路径、绝对路径与 URI;避免拼接用户输入决定访问范围|在 Windows 与 Linux 打开同一份应用配置|node-path,client-picker
client-library|动态链接库|Dynamic Link Library|os|动态库由加载器在启动或运行时装入。ABI、架构、库版本和搜索路径都会影响加载。|定位缺失依赖与架构不匹配;解释加载时机|64 位桌面程序无法加载 32 位原生插件|client-packaging
ipc|进程间通信 IPC|Inter-process Communication|process-thread|独立进程通过消息、管道、套接字或共享内存交换数据。进程之间需要约定消息格式、身份和超时。|画出请求应答并处理断开;区分传值与共享缓冲区|渲染进程向主进程请求打开文件|electron-ipc,android-ipc,socket
socket|Socket|Socket|tcp-udp|套接字是进程访问通信端点的接口，可承载网络通信或某些平台上的本机通信。|区分连接、读写与关闭;说明 TCP 字节流需要应用分帧|两个本地进程通过受限 Unix 域套接字交换消息|ipc,websocket
client-gpu|图形处理器 GPU|Graphics Processing Unit|computer-organization|GPU 擅长并行处理图形和部分计算任务，CPU 仍负责提交任务与调度交互逻辑。|区分渲染瓶颈与脚本阻塞;解释数据传输的代价|用性能工具比较大图缩放时的绘制和脚本耗时|cpu,client-ui-rendering
client-sandbox|应用沙箱|Application Sandbox|os|沙箱限制应用能接触的文件、设备和其他进程。它与用户授权共同决定操作范围。|画出应用内外的资源边界;验证越界访问被拒绝|编辑器只能读用户挑选的文档|least-privilege,ios-sandbox,electron-security
client-permissions|应用权限与系统授权|Application Permissions|client-sandbox|系统权限代表对某一类敏感能力的授权，应用还需检查具体操作和资源是否符合业务约束。|处理未授权、拒绝、撤销三种状态;设计不用该权限的替代入口|用户拒绝相机时仍能手动输入条码|android-permissions,ios-permissions
client-main-thread|主线程与 UI 线程|Main and UI Thread|process-thread|UI 框架通常要求在指定线程处理界面状态。网络和文件工作可交给后台，在合适时机将结果带回 UI。|标记界面读写线程;把阻塞任务迁出消息循环|扫描大目录时窗口仍能滚动并取消|event-loop,client-ui-stall
`)

export const clientUi = domainTopics('client-ui', ['P2','基础',25], `
client-window|窗口与视图|Windows and Views|client-development|窗口承载系统级焦点、缩放与生命周期。视图是窗口内部的界面区域，可能包含多个子视图。|区分窗口和视图的创建与释放;描述关闭最后一个窗口的策略|让主窗口与偏好窗口独立接收键盘输入|electron-window,ios-uiview
client-control|控件与组件树|Controls and Component Trees|client-window|按钮、文本框等控件组成树，父子结构影响布局与输入分发，渲染树不必与业务组件树完全重合。|绘制登录页控件树;标出一个事件在树中的处理位置|为组合式工具栏拆分按钮组和状态所有权|dom,vue-base,react-fn
client-ui-layout|客户端布局|Client UI Layout|client-control|布局根据父容器约束和内容测量决定子控件大小与位置，需适配可用空间和输入方式。|解释尺寸约束如何传递;验证横屏与字体放大|在窄窗口把双列笔记切到单列|flex,responsive
client-ui-rendering|客户端 UI 渲染|Client UI Rendering|client-control|UI 更新可能经测量、布局、绘制与合成。原生控件、WebView 和 Flutter 的渲染路径存在差异。|标出状态到画面的关键阶段;按帧分析布局和绘制|比较滚动列表复用与透明层叠的开销|rendering,flutter-rendering
client-input-events|事件驱动与输入事件|Event-driven Input|client-control|系统把键盘、鼠标、触摸等输入派发给目标控件，处理程序读取事件并更新状态。|区分按下、移动和释放;检查事件是否被正确消费|拖拽卡片时取消点击，并支持键盘替代操作|dom
client-focus|键盘焦点管理|Keyboard Focus Management|client-input-events|焦点决定键盘输入目标。打开模态框后应将焦点移入，关闭后返回合适的触发控件。|用键盘完成对话框流程;检验焦点恢复及可视提示|用 Tab 导航设置对话框并用 Esc 返回|client-accessibility
client-gestures|手势识别|Gesture Recognition|client-input-events|系统或框架将触点序列识别为点击、滑动、缩放等手势，多个识别器可能竞争同一输入。|区分触点与识别结果;处理滚动和点击冲突|在可滚动列表中添加长按菜单|client-animation
client-animation|界面动画|UI Animation|client-ui-rendering|动画表达状态变化或空间关系，需要控制耗时、帧率并尊重用户的减弱动效设置。|为展开收起选择可中断动画;测试减少动效偏好|列表项展开时保持滚动锚点|client-ui-stall
client-navigation|页面导航与返回栈|Client Navigation|client-control|导航管理页面、参数和返回历史。系统返回、深链接与进程恢复需要对齐状态。|画出页面压栈和回退;验证冷启动导航到详情|通知打开订单详情，返回键回到合适页面|client-deeplink,android-navigation,ios-navigation
client-ui-state|客户端界面状态|Client UI State Management|client-control|界面由用户输入、异步结果和导航状态共同决定。组件或页面需要明确唯一状态来源。|为加载、空结果和错误建模;验证乱序响应|搜索框先发 A 后发 B 时避免 A 覆盖 B|pinia,react-state
client-display|自适应、DPI 与高分屏|Adaptive Layout and Display Density|client-ui-layout|逻辑尺寸与物理像素通过设备缩放换算。窗口大小、DPI 和字体设置都可能在运行中变化。|区分逻辑坐标与位图分辨率;验证跨屏移动|窗口从低 DPI 显示器拖至高 DPI 显示器仍清晰|responsive,client-window
client-theme|深色模式与系统主题|Dark Mode and System Theme|client-control|应用使用语义颜色响应系统主题，用户覆盖、动态切换和对比度需要分别验证。|切换主题并检查选中态;区分系统偏好与应用选择|系统夜间切换时设置页无需重启|client-accessibility
client-accessibility|客户端无障碍|Client Accessibility|client-control|为控件提供名称、角色、状态与可操作顺序，让屏幕阅读器和键盘都能完成核心操作。|逐步验证键盘与读屏路径;检查文字放大后是否可达|读屏能听出开关名称与当前状态|client-focus,dom
client-ui-stall|UI 线程阻塞与卡顿排查|UI Thread Stalls and Profiling|client-main-thread,client-ui-rendering|长计算、同步 I/O 和频繁布局会推迟输入和帧提交。通过时间线确定慢在执行、布局还是绘制。|录制并定位长任务;迁移工作后比较耗时|打开大文件时加进度与取消并复测|blocking-io,client-performance
`)
