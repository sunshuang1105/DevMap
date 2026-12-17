import { domainTopics } from '../domainTopics'

export const androidTopics = domainTopics('client-android', ['P2','中等',30], `
android-platform|Android 系统与应用架构|Android Platform and App Architecture|client-mobile|Android 应用通过系统框架运行组件。系统按包、用户和进程管理资源，可能回收后台进程。|画出系统、进程和组件边界;解释界面消失与进程退出的区别|系统回收后从保存状态恢复详情页|os,android-process
android-studio|Android Studio、SDK 与模拟器|Android Studio, SDK and Emulator|android-platform|IDE 使用 SDK 构建与调试应用，模拟器用于验证多个系统镜像和屏幕形态。|区分 SDK、设备镜像与目标版本;启动调试构建并读取日志|比较模拟器和真机相机许可行为|android-adb,gradle
android-adb|ADB|Android Debug Bridge|android-studio|ADB 连接已授权的设备或模拟器供开发调试，可检查设备状态、获取日志或安装测试包。|辨认正确设备;从调试日志定位启动异常|在专用测试设备检查崩溃堆栈|android-profiler
android-kotlin|Kotlin 基础|Kotlin Fundamentals||Kotlin 提供空安全和数据类等工具，常用于 Android 业务逻辑与 Compose 界面。|用可空类型建模输入;用 data class 表示界面状态|构造加载、成功和失败三种状态|android-compose
android-java|Java Android 开发|Java for Android|android-platform,java-classes|已有 Android 项目中常见 Java 活动和监听器，Java 与 Kotlin 互操作时应核对可空类型与回调。|读懂 Java Activity 的入口;验证与 Kotlin 代码的参数边界|维护旧版 View 页面并逐块引入 Kotlin|android-view,android-kotlin
android-manifest|AndroidManifest.xml|Android App Manifest|android-platform|清单声明应用组件、设备需求和权限，实际构建可能合并多个来源的清单。|检查构建后的合并清单;核对组件是否向其他应用暴露|仅允许预期的深链接入口由系统启动|android-intent,android-permissions
android-process|Android 应用进程|Android Application Processes|android-platform,process-thread|Android 可以按组件使用情况调整进程优先级并回收进程，应用应持久化重要状态。|验证进程被终止后的恢复;避免把长久状态只放内存|扫码应用恢复上次未提交的记录|android-activity-lifecycle
android-activity|Activity|Android Activity|android-platform|Activity 提供面向用户的入口和界面宿主，用系统生命周期响应显示与交互变化。|指出界面启动与退出时机;处理旋转引起的重建|用 Activity 承载表单页面|android-activity-lifecycle
android-activity-lifecycle|Activity 生命周期|Android Activity Lifecycle|android-activity,client-lifecycle|Activity 在可见性及前后台变化时收到回调。界面状态、短期资源与长期数据要在不同层管理。|标记开始观察和停止观察时机;测试旋转与进程回收|离开页面时停止相机，返回时按权限重建|android-viewmodel
android-fragment|Fragment|Android Fragment|android-activity|Fragment 是 Activity 内可复用的 UI 单元，Fragment 与其 View 有不同生命周期。|区分组件和 View 的资源释放;验证导航回退|在传统 View 应用中复用订单详情|android-view,android-navigation
android-intent|Intent|Android Intent|android-manifest|Intent 描述启动组件或请求动作所需的数据，显式与隐式形式决定如何寻找接收方。|辨认接收方和输入来源;校验来自应用外的参数|用户从通知进入应用某条记录|client-deeplink,android-receiver
android-service|Android Service|Android Service|android-platform|Service 承载不直接呈现界面的组件逻辑，仍受后台执行限制，其回调也不自动代表工作线程。|区分绑定、前台服务和系统调度;考虑中断恢复|可感知的媒体播放与后台同步使用不同机制|android-workmanager
android-receiver|BroadcastReceiver|Android BroadcastReceiver|android-intent|接收器消费广播事件，适合短处理，并应核对发送主体、注册范围与版本限制。|区分接收通知与持续任务;避免在回调中长时间等待|把合法事件转换为后续工作请求|android-service
android-provider|ContentProvider|Android ContentProvider|android-platform|Provider 以 URI 和受控操作暴露内容，可通过权限或临时授权管理数据访问。|区分资源 URI 与磁盘路径;验证授权访问的可见范围|通过系统分享选择器共享导出的文件|client-picker,android-ipc
android-ipc|Android 进程间通信|Android IPC and Binder|android-platform,ipc|Android 的许多系统接口建立在 Binder IPC 上，应用可通过组件和受控接口跨进程交换数据。|画出调用方、服务进程与权限检查;解释跨进程对象的限制|绑定受信任的服务读取设备能力|android-service,electron-ipc
android-view|Android View 与 XML 布局|Android Views and XML Layout|android-activity|传统路线通过 View 树、XML 和事件监听构建界面，也可用代码创建和更新控件。|指出布局加载及监听绑定时机;用资源 ID 定位控件|维护已有 XML 表单并添加错误提示|android-recyclerview,android-compose
android-recyclerview|RecyclerView|Android RecyclerView|android-view|RecyclerView 通过布局管理器和 ViewHolder 复用可见条目，数据变化需正确通知适配器。|验证滚动复用不会串状态;为更新使用稳定条目标识|展示大量本地学习记录|client-ui-stall
android-compose|Jetpack Compose|Jetpack Compose|android-kotlin,android-activity|Compose 用 Kotlin 声明界面，根据读取的状态更新相关组合。它可与传统 View 在同一项目中共存。|写有状态的计数界面;对比修改 View 属性和重组|在传统应用的新页面引入 Compose|android-view,android-compose-state
android-compose-state|Compose State|Compose State|android-compose|Compose 跟踪状态读取，界面状态可通过提升到调用方来形成单向数据流。|将事件和状态提升;区分重组与进程恢复|筛选条件由上层持有，列表只展示状态|android-viewmodel
android-viewmodel|Android ViewModel|Android ViewModel|android-activity|ViewModel 保存界面层数据并协调加载，适合跨配置变更，长期数据仍需持久化。|区分旋转存活与进程回收;测试加载、成功、失败状态|旋转后复用列表数据，退出后从仓库重建|client-ui-state
android-navigation|Android Navigation|Android Navigation|android-activity,client-navigation|导航描述目的地、参数与返回栈。Compose 与 View 可采用不同集成方式。|声明两个目的地;验证返回和深链接|登录成功后移除登录页的返回栈条目|android-compose,android-fragment
kotlin-coroutines|Kotlin 协程|Kotlin Coroutines|android-kotlin|协程组织可挂起任务并支持结构化取消。I/O、计算与 UI 更新需选择合适上下文。|用生命周期范围发起请求;验证离开页面时取消|中途关闭下载页后停止不再需要的请求|android-viewmodel,client-main-thread
android-http|Retrofit 与 OkHttp|Retrofit and OkHttp|http,android-platform|Retrofit 将接口约定映射为请求。OkHttp 管理 HTTP 连接、拦截器和取消，两者可一起使用。|区分接口与网络客户端;测试超时与鉴权失败|提交登录请求并展示可恢复错误|client-http-errors
android-room|Room|Android Room|android-platform,sqlite|Room 封装 SQLite 的实体、查询接口和迁移流程，适合有结构的本地数据。|定义实体和查询;测试旧版本数据库迁移|保存离线待同步任务|client-migration
android-datastore|DataStore|Android DataStore|android-platform|DataStore 用于小型偏好或类型化数据的持久化，避免用它代替需要复杂查询的数据库。|保存并观察用户主题;比较 DataStore 与 Room|记录语言与通知开关|android-room,client-theme
android-permissions|Android 权限管理|Android App Permissions|android-manifest,client-permissions|Android 某些权限需要在运行时请求。授权范围、用户选择与系统版本都影响可用操作。|验证拒绝和撤销;提供选取文件等低权限方案|读用户选择的图片时优先使用受控选择器|client-picker
android-workmanager|Android 后台任务与 WorkManager|Android Background Work and WorkManager|android-platform,client-background|WorkManager 可安排满足条件的可延迟任务，执行时间由系统调度，应设计幂等和重试。|设置联网条件并记录执行状态;处理重复运行|联网后同步离线操作|client-background-sync
android-apk-aab|Android APK 与 AAB|Android APK and App Bundle|android-studio|APK 为可安装包。AAB 用于支持的分发渠道按设备生成 APK，交付形式需核对渠道。|区分本机安装与商店提交产物;检查构建变体和签名|先给测试机装 APK，再验证待发布 AAB|client-signing
android-release|Android 签名与发布|Android Signing and Release|android-apk-aab|Android 发布要维护应用标识、版本、签名和更新兼容性，具体提交和合规要求以目标渠道为准。|检查升级与签名连续性;从测试渠道验收安装|发布新版本前验证旧数据可迁移|client-release
android-profiler|Android 性能分析|Android App Profiling|android-studio|用分析工具观察启动、帧、内存和 CPU，结合真机和发布构建判断可重现的瓶颈。|记录卡顿时间线;区分 UI 工作与后台 I/O|给大列表查找滚动卡顿原因|client-performance
android-webview|Android WebView|Android WebView|android-platform,client-webview|Android WebView 提供嵌入网页能力，导航来源、脚本接口和文件访问需要按用途配置。|限制受信任来源;验证不需要的桥接接口未开放|将帮助文档嵌入设置页|client-hybrid
`)

export const iosTopics = domainTopics('client-ios', ['P2','中等',30], `
ios-platform|iOS 系统与应用架构|iOS Platform and App Architecture|client-mobile|iOS 应用运行在受控进程与沙箱中。应用通过系统 API 管理场景、状态与资源访问。|比较应用、场景和页面状态;说明系统何时可能回收应用|在回到前台时恢复本地草稿|ios-lifecycle,ios-sandbox
ios-xcode|Xcode 与 iOS SDK|Xcode and iOS SDK|ios-platform|Xcode 组织目标、构建设置、模拟器与签名。实际可用 SDK 和发布要求依平台文档变化。|区分目标、配置、SDK 和部署范围;运行 Debug 构建|在模拟器和设备核对同一界面|ios-release,ios-profile
swift|Swift|Swift Fundamentals||Swift 通过静态类型、值语义和协议表达业务逻辑，可用于 UIKit 与 SwiftUI 两条 UI 路线。|为一条笔记定义数据类型和初始化方式;解释类型推断|用 Swift 组织登录表单的输入状态|swift-values,swift-protocol
swift-optional|Swift Optional|Swift Optionals|swift|Optional 用类型显式表达可能缺失的值，调用方可用绑定或默认值处理。|区分 nil 与空字符串;避免强制解包引起崩溃|解析缺少头像字段的接口响应|ios-urlsession
swift-values|Swift Struct 与 Class|Swift Value and Reference Types|swift|Struct 通常提供值语义，Class 实例有身份和引用关系。选择应基于共享状态和生命周期需求。|比较复制后修改的结果;为不同状态选择建模方式|用值表示草稿，用引用表示共享会话服务|swift-arc
swift-protocol|Swift Protocol|Swift Protocols|swift|协议表达一组要求，让不同实现可以用同一个接口提供行为。|定义可替换的存储接口;用内存实现验证界面逻辑|在测试中替换网络客户端|swift-values
swift-concurrency|Swift 并发|Swift Concurrency|swift|async/await、任务与 actor 用于组织异步工作和隔离状态。UI 更新应遵守主线程或 MainActor 约束。|等待可取消请求;验证共享状态访问的隔离|用户退出搜索视图时取消查询|client-main-thread
swift-arc|ARC|Automatic Reference Counting|swift-values|ARC 依据强引用数量释放类实例，闭包和对象间环状引用可能使实例留存。|绘制强弱引用关系;验证页面退出后对象可释放|定位控制器与回调闭包之间的强引用环|client-leaks
ios-uikit|UIKit|UIKit|ios-platform,swift|UIKit 以视图、事件和视图控制器组成界面，常见于已有工程，也能与 SwiftUI 混合。|跟踪一次事件到控制器;比较指令式更新与 SwiftUI 的声明方式|维护已有原生列表页|ios-swiftui,ios-uiview
ios-uiview|UIView|UIKit UIView|ios-uikit|UIView 承载显示、布局和命中测试，响应链与视图层级会影响输入分发。|描述视图树与约束;测试可点击区域|布局一个支持动态字体大小的表单|client-control
ios-uiviewcontroller|UIViewController|UIKit UIViewController|ios-uiview|控制器管理视图的展示生命周期、资源与导航协作。|选择初始化和释放资源的回调;检查重复进入行为|页面再出现时刷新本地订单状态|ios-navigation
ios-swiftui|SwiftUI|SwiftUI|ios-platform,swift|SwiftUI 用声明式视图描述状态对应的显示，视图值和持久的状态管理需要区分。|写一个随状态变更的视图;说明与 UIKit 的互操作|为已有应用新增表单页|ios-uikit,ios-swiftui-state
ios-swiftui-state|SwiftUI 状态管理|SwiftUI State Management|ios-swiftui|状态、绑定和观察机制用于确定数据归属与更新路径，具体 API 按目标系统版本选择。|在父视图持有值并向子视图传递绑定;验证重复创建视图不会丢数据|用绑定编辑主题选择|client-ui-state
ios-navigation|iOS 页面导航|iOS Navigation|ios-platform,client-navigation|UIKit 与 SwiftUI 分别有适合自己的导航 API，返回栈应根据业务会话约束管理。|为目标 UI 路线选择导航模型;验证冷启动深链接|通知进入课件详情页后能正常返回|ios-swiftui,ios-uikit
ios-urlsession|URLSession|Foundation URLSession|ios-platform,http|URLSession 执行请求与传输任务，应用负责状态码、取消、解码和授权错误。|把 HTTP 与解码错误分开处理;取消不再需要的任务|从服务端获取本地列表的更新|swift-concurrency,client-http-errors
ios-preferences|UserDefaults|Foundation UserDefaults|ios-platform|UserDefaults 适合小型偏好设置，敏感凭据和复杂业务数据需要使用其他存储。|选择合理默认值;区分偏好与凭据|记住用户上次选择的主题|ios-keychain,ios-persistence
ios-persistence|SwiftData 与 Core Data|SwiftData and Core Data|ios-platform|两者以不同 API 管理持久化模型并处理查询、变更和迁移，应结合系统版本和已有项目选择。|对比选型和模型迁移方式;测试旧数据读取|为离线笔记建立可查找的数据模型|client-migration,sqlite
ios-keychain|Keychain|Apple Keychain Services|ios-platform,client-storage-security|Keychain 提供受系统管理的凭据与密钥存储，访问组、保护级别和设备状态影响读取。|测试登录、退出与凭据清理;按使用场景选择访问条件|保存刷新凭据并在退出时删除|client-token
ios-lifecycle|iOS 应用与场景生命周期|iOS App and Scene Lifecycle|ios-platform,client-lifecycle|应用和场景可分别变化。应在适当时机暂停工作、保存数据并恢复必要界面。|区分前台、后台和多场景状态;检验系统重启后的恢复|用户从另一个窗口回到未提交草稿|ios-background
ios-sandbox|iOS 沙箱|iOS App Sandbox|ios-platform,client-sandbox|应用可访问自己的容器，并通过系统授权的选择器等方式接触外部数据。|定位应用内容目录;验证外部文件按授权读写|用文件选择器导入用户指定文档|client-picker
ios-permissions|iOS 系统权限|iOS System Permissions|ios-platform,client-permissions|相机、麦克风等系统能力有独立授权规则。应用应说明用途并处理用户拒绝和后续调整。|设计按需授权交互;验证拒绝时可替代操作|相机不可用时让用户从允许的文件中选择|client-camera
ios-background|iOS 后台任务|iOS Background Tasks|ios-lifecycle,client-background|后台运行由系统约束，适合按平台机制安排可暂停与重试的工作。|声明任务类型及完成路径;验证超时清理与重试|设备满足条件时同步少量离线记录|client-background-sync
ios-profile|签名与 Provisioning Profile|Code Signing and Provisioning Profiles|ios-xcode|开发和分发需要匹配应用标识、签名资格、授权能力与所选分发形式。具体流程按 Apple 文档核对。|辨认证书、配置描述文件和 entitlement;定位签名冲突|安装测试包时核对设备和目标授权|client-signing
ios-release|应用归档、TestFlight 与 App Store|iOS Archive, TestFlight and App Store|ios-profile|归档记录构建产物，TestFlight 可用于分发测试版本，商店发布另需通过有效的审核流程。|区分测试分发与商店审核;按当前文档检查提交材料|验证候选版本的安装、数据迁移与回退策略|client-release
ios-webview|WKWebView|Apple WKWebView|ios-platform,client-webview|WKWebView 是 Apple 平台嵌入 Web 内容的组件，应用可通过导航代理和有限消息接口与网页交互。|检查导航来源与消息来源;验证页面退出后的清理|展示内置帮助页并限制外部跳转|client-hybrid
`)
