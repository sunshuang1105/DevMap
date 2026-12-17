import { domainTopics } from '../domainTopics'

export const electronTopics = domainTopics('client-electron', ['P1','中等',35], `
electron|Electron|Electron|client-desktop|Electron 随应用交付 Chromium 与 Node.js，使用 Web 页面构建窗口界面并通过应用进程接入桌面服务。|比较浏览器页面与桌面窗口;画出 Vue、渲染进程和主进程的分工|把已有 Vue 知识图谱作为桌面应用界面|vue-base,react-fn,node-runtime,tauri
chromium|Chromium|Chromium|browser-parts|Chromium 提供网页执行与多进程渲染基础，Electron 的页面能力跟随所用 Chromium 版本。|区分渲染引擎与 Node.js API;定位网页侧错误|检查一个 CSS 功能能否在指定 Electron 版本运行|electron
electron-main|Electron 主进程|Electron Main Process|electron,node-runtime|主进程控制应用生命周期、窗口和原生接口，适合管理有权限的系统操作。|区分应用生命周期与单个窗口生命周期;避免同步 I/O 卡住事件处理|主进程创建两个编辑窗口并统一管理退出|process-thread,electron-window
electron-renderer|Electron 渲染进程|Electron Renderer Process|electron,chromium|渲染进程显示 Web 页面，处理 DOM、交互和视图状态，通过明确接口请求宿主服务。|用浏览器开发工具定位渲染崩溃前的错误;区分页面与系统权限|Vue 点击按钮请求读取配置文件|dom,electron-main
electron-window|BrowserWindow 与多窗口|Electron BrowserWindow and Windows|electron-main|BrowserWindow 将桌面窗口和 Web 内容关联起来。多窗口需要区分焦点、状态归属、关闭与进程退出。|创建主窗口和设置窗口并标记所属状态;验证关闭与重开|关闭设置窗口后主窗口保持运行|client-window,electron-renderer
electron-preload|Electron Preload Script|Electron Preload Script|electron-renderer|预加载脚本随页面加载，用于在隔离的执行环境中为界面提供受控接口。|追踪页面加载前的桥接注册;仅导出业务需要的函数|向页面公开读取选定笔记的方法|electron-bridge,electron-isolation
electron-ipc|Electron IPC 通信|Electron IPC|ipc,electron-main,electron-renderer|Electron IPC 通过具名渠道交换消息，请求应答和单向通知应采用明确契约。|画出渲染到主进程的调用和返回;处理拒绝与窗口关闭|由主进程返回用户选中的文件内容|electron-ipc-main,electron-ipc-renderer
electron-ipc-main|ipcMain|Electron ipcMain|electron-ipc|ipcMain 在主进程注册监听器或请求处理器。处理器校验发送来源与参数再访问系统服务。|选择事件监听或请求处理;测试无效 JSON 参数|主进程只响应来自主窗口的打开文件请求|input-validation
electron-ipc-renderer|ipcRenderer|Electron ipcRenderer|electron-ipc|ipcRenderer 在渲染侧发出消息。预加载层可封装具体调用，避免给页面通用消息发送能力。|对比 send 与 invoke 的返回行为;验证 Promise 拒绝路径|点击打开按钮后等待文件读取结果再更新界面|electron-preload
electron-isolation|Context Isolation|Electron Context Isolation|electron-renderer|上下文隔离把预加载环境与页面脚本的全局对象分开，使页面难以直接改动受信任执行环境。|画出两个执行上下文;验证页面只能看到桥接导出的方法|第三方内容在渲染页面内无法重写 preload 的本地对象|client-sandbox
electron-bridge|contextBridge|Electron contextBridge|electron-preload,electron-isolation|contextBridge 将明确挑选的 API 暴露给页面。每个接口可限制参数和可用资源范围。|定义一个窄的读取接口;验证任意渠道和路径不能由页面指定|页面调用 openNotes，由主进程弹出文件选择器|electron-ipc,least-privilege
electron-desktop-ui|Electron 菜单、托盘与对话框|Electron Desktop Integration|electron-main|系统菜单、托盘和原生对话框由主进程协调，显示位置和行为按平台而变。|为关闭和退出设计不同动作;测试取消选择文件的结果|托盘菜单恢复主窗口并在用户确认后退出|client-tray,client-picker
electron-desktop-events|Electron 通知、剪贴板与快捷键|Electron Native Events|electron-main|通知、剪贴板和全局快捷键跨越页面焦点与数据边界，需要管理权限、监听和注销时机。|测试快捷键冲突与注销;检查剪贴板内容类型|全局快捷键唤起搜索窗口，退出时释放注册|client-notification,client-clipboard,client-hotkey
electron-file-access|Electron 本地文件访问|Electron Local File Access|electron-bridge,electron-ipc,file-system|页面发出业务请求，主进程在用户选择和路径约束内用 Node.js 读取文件，再返回可展示内容。|完整跟踪选取、取消、读取失败和成功;阻止未授权路径|通过文件选择器导入一份 Markdown 学习笔记|node-fs,client-file-access
electron-sqlite|Electron 本地数据库|Electron Local Database|electron-main,sqlite|把本地数据库集中在受控应用层，负责连接、迁移和事务，界面只请求具体业务数据。|说明数据库文件存放位置;验证重启后记录仍可用|把窗口布局和近期文档用 SQLite 持久化|client-migration
electron-security|Electron 安全模型|Electron Security Model|electron-bridge,electron-ipc|安全设计依赖隔离、不受信任内容限制、发送者校验与最小桥接接口，具体默认行为需核对框架版本。|逐项检查权限配置;测试外部导航和违规 IPC 被拒绝|打开用户文档时禁止其脚本取得本地接口|client-sandbox,prompt-injection
electron-builder|Electron Builder 与应用打包|Electron Builder and Packaging|electron|Electron Builder 是一类打包工具，产物类型、签名和原生依赖重建随目标平台变化。|在目标平台核对安装、首次启动与卸载;解释架构配置|给 DevMap 桌面练习项目生成安装包|client-packaging,electron-updater
electron-updater|Electron 自动更新|Electron App Updates|electron-builder|更新机制获取版本信息及安装产物，并验证来源与完整性，具体能力取决于平台和所用方案。|定义更新渠道并处理失败;在测试环境验证旧版本升级|验证下载中断能继续使用旧应用|client-update
electron-performance|Electron 内存与启动性能|Electron Performance|electron-main,electron-renderer|多进程窗口会产生固定资源开销。将启动关键路径与后加载模块分开更容易定位阻塞。|区分启动耗时与首窗可交互耗时;追踪关闭窗口后的内存|首窗打开后再建立搜索索引|client-performance
`)

export const tauriTopics = domainTopics('client-tauri', ['P2','中等',35], `
tauri|Tauri 应用架构|Tauri Application Architecture|client-desktop,client-webview|Tauri 用系统 WebView 显示前端，将受控系统操作交给宿主，常用 Rust 实现应用端逻辑。|比较打包 Chromium 与依赖系统 WebView;画出前端和宿主进程分工|将同一 Vue 应用分别用 Electron 和 Tauri 封装|electron,vue-base
rust-basics|Rust 基础语法|Rust Fundamentals||Rust 使用静态类型、枚举和模式匹配表达状态，Result 用于表示可处理的失败。|用 Result 表示文件读取失败;用 match 处理成功和失败|为配置文件解析写一个带错误返回的函数|tauri-rust
rust-ownership|Rust 所有权|Rust Ownership|rust-basics|值的所有权决定资源何时释放，移动后原绑定通常不能再使用该值。|预测字符串移动后的编译结果;区分移动与复制|把文档路径传给后台任务时避免意外移动|rust-borrowing
rust-borrowing|Rust 借用|Rust Borrowing|rust-ownership|引用允许在不转移所有权时访问值，借用检查约束同一资源的可变访问和别名。|改写只读函数的参数;解释重叠可变借用报错|向解析函数传入文档文本切片|rust-lifetimes
rust-lifetimes|Rust 生命周期|Rust Lifetimes|rust-borrowing|生命周期约束引用之间的有效范围，类型标注表达关系而非延长引用寿命。|判断返回借用指向哪项输入;验证返回局部引用为何失败|从配置结构返回某个字符串片段|tauri-rust
rust-cargo|Cargo|Rust Cargo|rust-basics|Cargo 管理 Rust 工程的依赖、构建、测试与发布配置。|区分清单和锁文件;执行一次编译与测试|核对应用如何锁定插件的依赖版本|tauri-packaging
tauri-rust|Tauri Rust 宿主|Tauri Rust Host|tauri,rust-basics|宿主实现系统操作、管理应用状态以及接收前端调用。文件访问等逻辑应在该边界完成验证。|实现一个返回结构化错误的宿主函数;区分应用状态与窗口状态|Rust 端读取应用的数据目录|tauri-command
tauri-command|Tauri Command 与 Invoke|Tauri Commands and Invoke|tauri,tauri-rust|前端通过 invoke 调用已注册的宿主命令，宿主需验证参数并返回结果或错误。此条按 Tauri 2 文档学习。|追踪一次请求和错误回传;限制可从页面传入的字段|Vue 设置页向 Rust 宿主请求读取偏好|electron-ipc
tauri-event|Tauri Event|Tauri Events|tauri|事件适合传递进度等通知，与需要返回值的命令不同。范围、监听注册和清理需按所用版本核查。|比较事件与命令;卸载页面时注销监听|宿主发送文件索引进度到状态栏|tauri-command
tauri-plugin|Tauri Plugin|Tauri Plugins|tauri|插件封装系统能力和宿主集成，例如文件系统或对话框。插件所需权限依版本与平台而异。|区分安装插件与授权使用;测试未获授权的调用|只给设置窗口读取应用配置目录的权限|tauri-capability,client-file-access
tauri-capability|Tauri 2 Capability 与权限|Tauri 2 Capabilities and Permissions|tauri-plugin|Tauri 2 使用 Capability 将窗口或 WebView 与权限集合关联。插件操作还可能有路径范围约束。|限定窗口和权限;验证另一个窗口和越界路径会失败|日志窗口只能读取指定目录下的诊断文件|least-privilege,client-sandbox
tauri-security|Tauri 安全模型|Tauri Security Model|tauri-capability,tauri-command|安全依赖受控宿主调用、文件范围、来源限制和页面内容策略，具体配置以 Tauri 2 文档为准。|检查默认与自定义权限;对远程页面禁用非必要的调用|帮助页面无法写本地数据|electron-security,client-permissions
tauri-packaging|Tauri 打包和更新|Tauri Bundling and Updating|tauri,rust-cargo|打包与更新涉及平台产物、应用签名、更新验证及失败恢复。按 Tauri 版本和目标平台核对步骤。|标明目标平台、构建架构和更新渠道;验证升级失败的恢复|给 DevMap 的实验封装做本机安装测试|client-packaging,client-update
`)

export const desktopAlternatives = domainTopics('client-desktop-alternatives', ['P3','基础',20], `
csharp|C#|C Sharp||C# 是静态类型语言，常在 .NET 上表达桌面应用的事件、数据模型和异步任务。|阅读事件处理器和 async 方法;识别 UI 线程切换的位置|为文件过滤器编写简单的命令处理|dotnet
dotnet|.NET|.NET|csharp|.NET 提供运行时、库和工具链。桌面 UI 由具体框架提供，支持平台需另行确认。|区分运行时、SDK 与 UI 框架;检查发布依赖|判断应用是否要随产物携带运行时|wpf,avalonia
wpf|WPF|Windows Presentation Foundation|dotnet|WPF 是 Windows 桌面 UI 框架，常用 XAML、数据绑定和样式组织界面。|识别视图和绑定来源;验证界面更新|制作一张绑定列表数据的设置页|winui
winui|WinUI|Windows UI Library|dotnet|WinUI 提供 Windows 原生控件与布局，项目部署及运行依赖随所选工具链而变。|与 WPF 比较控件和部署;核对目标 Windows 环境|为需要系统视觉一致性的工具评估框架|wpf
avalonia|Avalonia|Avalonia UI|dotnet|Avalonia 使用 .NET 提供跨平台桌面 UI，样式和交付要在目标操作系统验证。|列出支持的平台约束;比较 XAML 技能的可迁移性|同一桌面工具在 Windows 和 Linux 验证字体及键盘|wpf,qt
dotnet-maui|.NET MAUI|.NET Multi-platform App UI|dotnet|.NET MAUI 使用共享代码和平台处理器组织应用，实际覆盖的设备与平台需查文档。|区分共享界面层和平台层;选择设备验收矩阵|在桌面和手机验证同一个工作清单|client-cross-platform
cpp|C++|C Plus Plus||C++ 可通过值语义、资源管理与本机编译访问高性能组件，也是 Qt 常用语言。|读懂对象生命周期与构建目标;识别跨平台 ABI 限制|为桌面预览器封装图像处理模块|qt
qt|Qt|Qt Framework|cpp|Qt 提供跨平台窗口、事件和组件能力，可用 Widgets 或 Qt Quick 构建界面。|区分 Widgets 与 Qt Quick;连通一次信号与槽|为桌面仪表板实现实时状态显示|pyside,pyqt
pyqt|PyQt|PyQt|qt|PyQt 为 Python 提供 Qt 绑定。选择它时需核对目标 Qt 版本、许可证及打包约束。|绑定按钮点击处理;比较与 PySide 的依赖选择|快速制作本地数据标注工具|pyside
pyside|PySide|Qt for Python (PySide)|qt|PySide 是 Qt for Python 的绑定，Python 业务代码通过它使用 Qt 对象与事件系统。|读懂信号连接与对象生命周期;检查目标平台产物|把 Python 批处理进度展示到桌面窗口|pyqt
javafx|JavaFX|JavaFX|java-classes|JavaFX 用场景图和控件组织 Java 桌面界面，界面变更需要遵循其应用线程约束。|标记场景与节点;把后台结果交回界面线程|为已有 Java 数据工具增加桌面窗口|client-main-thread
client-native-desktop-ui|原生桌面 UI|Native Desktop UI|client-window|原生桌面 UI 使用平台窗口与控件约定，能较好贴合菜单、输入和辅助技术。|判断应保留哪些操作系统约定;比较 WebView 封装|菜单和快捷键遵循用户所在系统惯例|wpf,client-webview
desktop-framework-choice|桌面框架选型|Desktop Framework Selection|client-desktop|桌面框架的取舍涉及目标系统、团队技能、启动与内存开销、原生接口和分发成本。|建立三项可测量指标;用同一小功能验证两个候选|在 Electron、Tauri、Qt 中选择跨平台文档工具方案|electron,tauri,qt
`)
