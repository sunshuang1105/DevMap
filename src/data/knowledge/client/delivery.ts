import { domainTopics } from '../domainTopics'

export const clientCapabilities = domainTopics('client-capabilities', ['P2','中等',25], `
client-file-access|本地文件访问|Local File Access|file-system|本地读取和写入须遵循应用目录、用户选择、权限与平台安全约定，并处理编码和部分失败。|区分应用数据与用户文档;处理取消、拒绝和原子写入|导入一份用户选定的笔记并验证编码|client-picker,node-fs
client-picker|文件选择器|System File Picker|client-permissions|选择器让用户显式授予对某些文件的访问。返回值可能是 URI、句柄或路径，授权时效也因平台而异。|处理取消和权限到期;避免把 URI 当普通路径|导入用户选择的照片，不读取整个相册|android-provider,ios-sandbox
client-clipboard|剪贴板|System Clipboard|client-permissions|剪贴板在应用之间交换数据，读写应尊重用户意图和平台限制，内容要按不可信输入处理。|处理内容类型和空值;避免后台收集剪贴板|只在用户点粘贴时导入文本|electron-desktop-events
client-notification|系统通知|System Notifications|client-permissions|系统通知在应用外展示状态或提醒，用户可关闭通道或授权，点击动作应重新验证目标。|处理拒绝、点击和权限撤销;避免展示敏感内容|推送同步完成提醒并定位到记录|client-deeplink
client-tray|系统托盘|System Tray|client-desktop|托盘是部分桌面环境提供的常驻入口，其位置、交互和可用性因系统而异。|区分关闭窗口与退出应用;选择无托盘时的替代入口|保留同步状态并提供显式退出|electron-desktop-ui
client-hotkey|全局快捷键|Global Shortcut|client-desktop|全局快捷键可能在应用未聚焦时生效，注册可能冲突或受系统限制，退出时应清理。|检测注册失败;给用户提供修改和注销|设置一个可禁用的笔记检索快捷键|client-input-events
client-camera|摄像头与麦克风|Camera and Microphone|client-permissions|设备采集需要授权并处理设备选择、资源释放及录制状态。各平台可用范围不同。|区分预览和采集;验证权限撤销后停止读取|视频会议在退到后台后关闭预览|ios-permissions,android-permissions
client-screen|截图与屏幕录制|Screen Capture and Recording|client-permissions|截图和录屏应明确显示选取范围、使用目的和录制状态，并遵守受保护内容及系统权限边界。|区分单张图与媒体流;验证取消和权限拒绝|用户主动录制选定窗口用于提交缺陷|client-camera
client-bluetooth|蓝牙|Bluetooth Devices|client-permissions|蓝牙交互包括发现、连接与读写，权限与后台可用性会依平台、设备和协议变化。|区分扫描和已连接状态;处理断开及撤销权限|连接经用户确认的外部扫码器|client-net-state
client-location|定位与传感器|Location and Sensors|client-permissions|位置和传感器数据具有精度、更新频率、耗电和隐私限制，应仅在需要时收集。|选择最低可用精度;停止不再需要的订阅|用户操作时采集一次位置辅助签到|data-privacy
client-net-state|网络状态检测|Network Connectivity Detection|client-compute|介质连接状态与服务可达是两件事，成功访问应通过实际请求验证。|区分无网、超时和服务失败;在恢复网络后重新验证|Wi-Fi 已连接但门户验证导致接口不可达|network-debugging
client-deeplink|Deep Link 与应用间跳转|Deep Links and Inter-app Handoff|client-navigation|深链接让系统将 URI 交给应用入口。链接参数来自外部，仍需验证身份、格式和资源权限。|测试冷启动、已打开及未认证三种行为;限制允许的路径和参数|通知携带课程 ID，应用鉴权后打开课程|authorization,android-intent
client-platform-integrations|系统主题、权限与能力探测|Platform Capability Detection|client-development|同一功能要按平台、版本与授权情况选择可用实现，使用功能检测与降级比假定支持更稳妥。|写出桌面和移动端权限矩阵;验证无该能力时的反馈|Windows 有托盘而部分桌面环境关闭托盘时用菜单替代|client-theme,client-permissions
`)

export const clientData = domainTopics('client-data', ['P1','中等',30], `
client-storage|客户端本地存储|Client Local Storage|client-development|配置、业务记录、大文件和凭据对查询、持久性及保密有不同需求，应选择适合的存储。|为四类数据分配存储位置;验证应用升级后能读取数据|主题用偏好存储，离线笔记用 SQLite，密钥交系统管理|sqlite,json,client-storage-security
client-storage-security|系统安全存储|Platform Secure Storage|client-permissions|安全存储借助系统设施管理密钥与凭据，应用需要定义访问时机和清理策略。|避免写明文日志和普通配置;验证退出后删除凭据|在各平台适配系统提供的凭据保护机制|ios-keychain,secret-protection
client-cache|客户端缓存|Client-side Caching|client-storage|缓存保存可重新取得的数据，需定义缓存键、过期、失效和磁盘预算。|模拟命中、过期与强制刷新;区分缓存和唯一数据源|缓存课程图片缩略图并清除旧版本|cache,client-offline
client-sync|离线数据与同步|Offline Data Synchronization|client-offline,client-storage|同步需要记录本地修改和服务端确认状态。只有成功确认后才能移除待同步记录。|设计可重放的操作队列;验证断网与重试后的最终状态|电梯中产生的笔记修改在联网时补传|client-sync-conflict,sqlite
client-sync-conflict|同步冲突处理|Sync Conflict Resolution|client-sync|多个设备修改同一版本时，应用可按业务选择合并、拒绝或请用户确认，并保留可追踪版本。|用两设备构造冲突;写出数据不会悄然丢失的规则|两端同时编辑同一条笔记时提示比较|data-consistency
client-retry|请求重试与退避|Client Retry and Backoff|http|依失败类型决定是否重试，以退避和随机抖动避免同时重试，写操作还要考虑幂等性。|为超时、限流与业务拒绝写出不同处理;限制次数|信号短暂中断时重试只读列表|rate-limit,idempotence
client-http-errors|客户端网络异常处理|Client Networking Error Handling|http|将连接、TLS、超时、HTTP 返回和业务错误区分后，可以给出更具体的恢复方式。|按错误层设置提示与重试;记录可定位但无敏感信息的诊断|登录返回 401 时引导重新验证身份|client-retry,network-debugging
client-range-transfer|断点续传|Resumable File Transfer|file-transfer,http|可恢复传输需要约定字节范围或分片状态，还应校验目标资源版本与内容完整性。|说明本地偏移与远端版本如何匹配;验证中断后重试|断网后继续下载未改变的大文件|client-retry
client-background-sync|后台同步|Background Synchronization|client-sync,client-background|后台同步遵循操作系统的任务条件、时间和资源限制，持久化进度让被中止的任务安全重试。|定义联网与电量条件;验证应用关闭后能恢复队列|低电量时推迟批量附件上传|android-workmanager,ios-background
client-migration|客户端本地数据迁移|Local Data Migration|client-storage|数据迁移按版本升级表结构或文件格式，需要事务或备份处理部分执行失败。|用旧版本样本验证升级;检查重复执行和失败后的状态|为学习笔记数据库增加同步版本字段|sqlite,db-transaction
client-token|客户端 Token 管理|Client Token Management|token,client-storage-security|登录凭据有作用域、有效期与刷新策略，客户端要妥善存储和清理，服务端继续验证请求。|区分凭据过期和权限不足;检查并发刷新和退出清理|网络恢复后发起受限的刷新请求|authentication,access-token,https
`)

export const clientDelivery = domainTopics('client-delivery', ['P2','中等',25], `
client-build|Debug 与 Release 构建|Debug and Release Builds|client-development|调试构建便于排查，发布构建通常有优化、签名和不同的配置。两种产物都要验证启动与功能。|比较调试符号、开关和编译结果;确保测试生产配置|定位只在发布构建出现的资源缺失|compilation-interpretation,client-packaging
client-packaging|客户端安装包|Client Application Packaging|client-build|安装包组织应用二进制、资源和元信息，可能负责注册、升级和卸载。目标系统决定交付产物。|列出运行依赖、数据路径与产物;测试安装和卸载|打包桌面知识图谱并在干净系统安装|electron-builder,tauri-packaging
client-msi|Windows EXE 与 MSI|Windows EXE and MSI Packages|client-packaging|EXE 是可执行文件，也可作为安装器载体。MSI 是 Windows Installer 使用的安装包格式。|区分启动文件和安装产物;验证用户级和管理员安装|选择适合组织软件分发的桌面安装方式|client-windows
client-dmg|macOS DMG|macOS Disk Image|client-packaging|DMG 是磁盘映像，常用于分发应用包。挂载复制与应用本身的签名验证是不同步骤。|区分磁盘镜像和应用包;验证复制后独立运行|向测试者交付 macOS 桌面构建|client-macos,client-signing
client-signing|应用签名与代码签名证书|Application Code Signing|client-packaging|签名把产物与签发主体和内容完整性关联，能否信任仍取决于平台与分发政策。|辨认用于应用和更新的签名要求;验证篡改产物被拒绝|签名桌面安装包并在干净设备校验|android-release,ios-profile
client-release|分发与应用商店审核|Client Distribution and Review|client-signing|分发可能走直接下载、组织分发或应用商店。审核约束须查目标平台和渠道的当前要求。|按目标渠道列出材料;建立灰度和失败回退步骤|先向测试人群分发候选版本|android-release,ios-release
client-update|自动更新与增量更新|Automatic and Differential Updates|client-release|自动更新负责检查版本和交付已验证产物；增量更新只传差异，需要正确识别旧版本。|比较完整包和差分包;验证校验失败与降级路径|让一批桌面设备先验证测试更新渠道|electron-updater,rollback
client-crash|崩溃日志和崩溃监控|Crash Logs and Monitoring|client-build|崩溃日志关联错误、系统环境与应用版本。符号化和隐私过滤可帮助还原现场。|用符号定位堆栈;区分一次崩溃与系统性回归|对比两个发布版本的首次启动崩溃率|observability
client-leaks|客户端内存泄漏|Client Memory Leaks|client-main-thread|不再需要的对象仍被引用会持续占用资源。窗口、监听、定时器和图片缓存是常见排查点。|对比反复打开关闭后的内存快照;追踪持有者并复测|从窗口退出时注销进程内监听|swift-arc,electron-performance
client-performance|启动、CPU 与内存性能|Client Startup and Resource Profiling|client-build|按启动、渲染和后台任务采集 CPU、内存与帧指标，可区分资源告警与可感知卡顿。|测量冷启动与可交互耗时;在同环境重测优化前后|延迟加载搜索组件后对比首窗时间|client-crash,client-ui-stall
client-ui-testing|UI 自动化与跨平台兼容测试|Client UI Automation and Compatibility|client-development|UI 测试覆盖用户实际操作，跨平台矩阵需包括权限、窗口与系统差异，单元测试继续验证纯逻辑。|写出登录成功和拒绝权限流程;在两种平台检查同一预期|不同 DPI 和系统主题下验证文件选择|unit-testing,playwright
`)
