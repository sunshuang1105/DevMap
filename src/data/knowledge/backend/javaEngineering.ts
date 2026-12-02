import { defineTopics } from '../defineTopics'
export const javaEngineering = defineTopics('java-build', ['P1','中等',35], `
maven|Maven|Apache Maven|java-compile|Maven 用项目模型和标准生命周期解析依赖、运行测试并生成产物。|从源码执行构建;区分 Maven 依赖和 Java 运行时|P0,基础,40
gradle|Gradle|Gradle|java-compile|Gradle 使用任务图和声明式配置组织可增量执行的构建。|区分任务和依赖配置;通过 Wrapper 运行一致版本|P2,中等,35
pom|pom.xml|Project Object Model|maven|POM 声明项目坐标、依赖、插件与模块，可继承父 POM 的约定。|读取 groupId、artifactId 与 version;比较插件配置和依赖
maven-deps|Maven 依赖管理|Maven Dependency Management|pom|作用域控制依赖在编译、测试及运行阶段的可见性，传递依赖会参与解析。|查看依赖树;区分 BOM 和显式依赖
maven-lifecycle|Maven 生命周期|Maven Build Lifecycle|maven|Maven 从验证、编译和测试推进到打包与发布，插件目标绑定到阶段执行。|比较 package 与 install;定位测试失败发生的阶段
maven-repos|Maven 仓库|Maven Repositories|maven-deps|Maven 根据坐标在本地和远程仓库查找构件并缓存下载结果。|区分本地仓库和镜像;识别仓库解析与依赖冲突
maven-multimodule|Maven 多模块项目|Maven Multi-module Projects|pom,maven-deps|聚合 POM 统一构建多个模块，父 POM 则共享配置，两种关系可以分开。|按依赖顺序构建模块;区分 modules 和 parent
jar|JAR|Java Archive|java-compile|JAR 将字节码和资源打包，是否可直接运行取决于清单与打包方式。|查看 JAR 内容和主类;对比普通 JAR 与可执行包
war|WAR|Web Application Archive|jar|WAR 是可部署到 Servlet 容器的 Web 应用归档，常见于既有外置容器部署。|识别 WEB-INF 结构;比较外置容器部署与可执行 JAR|P3,中等,30
java-layout|Java 项目目录结构|Java Project Layout|java-access|常见约定将主代码、资源和测试分别放入 src/main 与 src/test。|区分包路径和源码根目录;定位配置、测试与产物
app-properties|application.properties|Spring Properties Configuration|java-layout|properties 用扁平键值描述服务端配置，Spring 可将其绑定到应用配置。|定位端口与数据源配置;区分项目默认值和外部配置
app-yaml|application.yml|Spring YAML Configuration|java-layout|YAML 通过层级缩进表达配置映射和序列，Spring 可将其映射为属性键。|将层级配置转换为属性键;检查缩进和列表语义
environment-config|环境配置|Environment Configuration||环境配置将地址和凭据等部署差异从代码中抽离。|划分可提交和敏感配置;验证启动时读取的配置来源
deployment-environments|开发、测试与生产环境|Development, Test and Production|environment-config|不同环境承担验证或真实服务职责，数据库等依赖应隔离。|区分测试数据与生产数据;为部署检查环境和权限
logging-framework|日志框架|Logging Framework|server-program|日志框架提供级别、格式、输出目标和上下文。|选择日志级别;将请求 ID 贯穿日志
slf4j|SLF4J|Simple Logging Facade for Java|logging-framework|SLF4J 是日志门面，应用依赖统一接口并选择运行期实现。|区分门面和绑定;识别重复日志实现
logback|Logback|Logback|slf4j|Logback 是可作为 SLF4J 后端的实现，提供过滤、输出和滚动策略。|配置控制台和文件输出;避免日志文件无限增长
lombok|Lombok|Project Lombok|java-annotations|Lombok 在编译时通过注解生成部分 Java 代码，可影响 IDE 与编译流程。|理解生成的方法;检查 equals 和 toString 对实体的影响|P2,中等,30
`)
