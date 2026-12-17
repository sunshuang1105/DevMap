import { domainTopics } from '../domainTopics'

export const reactNativeTopics = domainTopics('client-react-native', ['P2','中等',30], `
react-native|React Native 架构|React Native Architecture|client-cross-platform,react-fn|React Native 使用 React 描述界面并协调原生平台组件，宿主不是普通 DOM。具体架构特性按使用版本核对。|比较浏览器 React 与原生平台控件;画出 JS 与原生分工|共享业务表单逻辑并使用平台输入组件|hooks,flutter
rn-components|React Native 原生组件与布局|React Native Components and Layout|react-native|View、Text 等组件对应平台界面能力，布局支持类 Flexbox 约束并存在与 Web 不同的默认值。|用基本组件做可滚动表单;验证不同屏幕及文字缩放|实现手机端双列学习统计|client-ui-layout
rn-navigation|React Navigation|React Navigation|react-native,client-navigation|React Navigation 管理移动端栈、标签和参数，路由恢复与深链接配置需对应应用状态。|测试前进、返回与深链接;处理未认证入口|点击通知时先完成登录再进入详情|client-deeplink
rn-native-modules|Native Module 与 Native Component|React Native Native Modules and Components|react-native|原生模块封装非界面能力，原生组件负责视图。绑定方式需按采用的架构和版本选择。|分别设计原生接口和原生视图;限制跨边界的数据|通过原生模块调用本地身份验证组件|rn-jsi,rn-fabric
rn-jsi|JSI 与 JavaScript 原生通信|React Native JSI|react-native|JSI 定义 JavaScript 引擎与宿主 C++ 对象交互接口，是新版架构的基础之一。|定位 JavaScript 与原生的边界;区分运行时接口与业务权限|解释原生模块返回结构化状态的路径|rn-turbomodules
rn-fabric|Fabric|React Native Fabric Renderer|react-native|Fabric 是 React Native 新架构的渲染系统，负责组织视图更新和平台提交。|区分 React 计算、提交与原生挂载;按项目版本核对配置|分析复杂列表的渲染阶段|client-ui-rendering
rn-turbomodules|TurboModules|React Native TurboModules|rn-jsi|TurboModules 属于新架构的模块系统，常借助类型约定和代码生成连接原生实现。|说明模块接口与平台实现;验证缺少实现时的错误|为不同系统实现统一的偏好读取接口|rn-native-modules
rn-hermes|Hermes|Hermes JavaScript Engine|react-native|Hermes 是面向 React Native 的 JavaScript 引擎。是否启用与产物特征需看版本和构建配置。|区分引擎、渲染器和原生接口;核对启动与调试配置|比较不同构建下的启动记录|rn-jsi
expo|Expo|Expo|react-native|Expo 提供 React Native 的开发工具、库和构建服务，使用原生能力时要核对运行环境。|区分通用开发容器和项目开发构建;验证所用原生模块可运行|为需要原生扩展的应用选择合适的开发构建|rn-build
rn-data|React Native 网络与本地存储|React Native Networking and Storage|react-native,http|移动端请求要处理网络切换和取消。本地存储按数据结构与敏感度选择适合的实现。|让请求可取消并处理错误;区分缓存和凭据|保存一份用户偏好并重新请求最新数据|client-storage,client-storage-security
rn-build|React Native 应用打包|React Native Packaging|react-native|打包组合 JavaScript 资源与目标平台原生产物，仍需分别处理签名、设备版本与分发。|比较 Android 和 iOS 产物;验证生产构建的原生模块|用候选版本回归登录和返回导航|android-apk-aab,ios-release
`)

export const flutterTopics = domainTopics('client-flutter', ['P2','中等',30], `
dart|Dart|Dart Fundamentals||Dart 使用静态类型和空安全表达数据。Future 与 Stream 描述单次或多次异步结果。|为列表建立数据模型;测试异步调用抛错与空值|将响应 JSON 解析为有类型的记录|flutter
flutter|Flutter 架构|Flutter Architecture|client-cross-platform,dart|Flutter 通过 Dart widget 描述界面，框架和引擎负责布局与绘制，平台嵌入层连接操作系统。|画出 widget 到系统窗口的边界;比较 Flutter 与原生组件映射方案|用同一 Dart 页面显示跨平台学习进度|react-native,flutter-rendering
flutter-widgets|Widget 与 Widget Tree|Flutter Widgets and Widget Tree|flutter|Widget 是不可变的配置描述，通过组合构成界面树。实际元素和渲染对象各有职责。|绘制小界面的 widget 树;解释状态变化如何触发重建|将计数展示和按钮拆成小 widget|flutter-stateful
flutter-stateful|StatelessWidget 与 StatefulWidget|Stateless and Stateful Widgets|flutter-widgets|两者都用配置描述视图，StatefulWidget 通过独立的 State 持有可变状态和生命周期。|区分 widget 与 State;演示两种组件适用的输入|为输入框和只读标签分别选用组件|flutter-state
flutter-context|BuildContext|Flutter BuildContext|flutter-widgets|BuildContext 代表 widget 在树中的位置，可访问祖先提供的主题和依赖。异步等待后应检查上下文仍有效。|定位祖先查找范围;处理页面退出后异步返回|在正确的导航层打开对话框|flutter-navigation
flutter-layout|Flutter 布局|Flutter Layout Constraints|flutter-widgets|父层传递约束，子层返回尺寸，父层决定位置。约束不适配会导致溢出或无限尺寸错误。|手绘约束流;修复滚动容器内的尺寸冲突|在窄屏让表单和工具按钮换行|client-ui-layout
flutter-state|Flutter 状态管理|Flutter State Management|flutter-stateful|局部状态可由 State 管理。共享状态应定义所有权和订阅范围，再选择适配方案。|把筛选条件从行组件提到页面;避免无关节点重建|多个标签共享学习过滤条件|client-ui-state
flutter-navigation|Flutter 路由|Flutter Navigation|flutter-widgets,client-navigation|Flutter 支持以栈管理页面或用路由状态描述导航，复杂应用需处理深链接与返回恢复。|为详情页定义稳定参数;验证系统返回|从外部有效链接打开任务详情|client-deeplink
flutter-rendering|Flutter 渲染机制|Flutter Rendering|flutter-widgets|框架把配置转换为实际界面结构并完成布局、绘制和合成。分析帧前先分辨构建和渲染耗时。|区分 widget、element 和 render object;定位重绘来源|用性能工具检查滚动时重建范围|client-ui-rendering
flutter-channel|Platform Channel 与原生能力|Flutter Platform Channels|flutter|平台通道在 Dart 和宿主之间传递消息或事件，应用需约定数据、错误和权限。|定义参数与返回契约;验证两个平台的实现差异|调用系统提供的安全文件选择能力|ipc,client-picker
flutter-build|Flutter 应用打包|Flutter App Packaging|flutter|打包将 Dart 应用和宿主整合为目标平台产物，仍需处理签名、资源和平台版本。|用不同构建模式核对性能;安装产物验证原生插件|对 Android、iOS 分别跑冒烟测试|client-packaging
`)

export const hybridTopics = domainTopics('client-hybrid-platforms', ['P3','基础',25], `
capacitor|Capacitor|Capacitor|client-hybrid|Capacitor 将 Web 应用放入原生宿主并以插件连接系统能力，开发仍需平台工具链。|画出 WebView 和插件边界;验证无插件时的降级|为已有 Web 表单接入系统相机选择|client-camera
uni-app|uni-app|uni-app|client-cross-platform|uni-app 用共享源码面向多个目标，组件、运行时 API 与平台差异需要按目标环境验证。|找出需要条件适配的能力;在两个目标上检查同一页面|将活动页部署到 Web 与小程序入口|mini-program
mini-program|小程序开发基础|Mini Program Development|client-cross-platform|小程序依附平台容器运行，开发者按平台组件、生命周期与受控 API 组织交互。|区分容器、业务页面与后端;核对权限和应用内导航|用小程序容器提供轻量预约入口|client-lifecycle
mobile-framework-choice|跨平台移动框架选型|Mobile Framework Selection|client-cross-platform|选型应对照 UI 机制、原生集成需求、团队技能和发布成本，用同一功能原型验证风险。|比较 React Native、Flutter、Capacitor 与 PWA;为场景写下放弃其他方案的原因|为需弱网拍照的现场应用选技术路线|react-native,flutter,capacitor,client-pwa
`)
