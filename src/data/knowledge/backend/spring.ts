import { defineTopics } from '../defineTopics'
export const spring = defineTopics('spring', ['P1','中等',35], `
spring-framework|Spring Framework|Spring Framework|java-interface,java-annotations|Spring Framework 提供容器、事务及 Web 等基础能力，Spring Boot 基于它提供应用启动约定。|区分 Spring Framework、MVC 和 Boot;识别容器与 Web 模块|P0,基础,35
ioc|IoC 控制反转|Inversion of Control|spring-framework|IoC 将对象创建和装配交给外部容器，组件只声明自身需要的依赖。|比较对象自建依赖与容器装配;追踪控制权的转移|P0,中等,40
di|DI 依赖注入|Dependency Injection|ioc,java-constructor|DI 通过构造器等入口提供对象依赖，是 IoC 在应用装配中的常见方式。|使用构造器注入接口;用替身依赖验证可测试性|P0,中等,40
spring-bean|Bean|Spring Bean|ioc|Bean 是受 Spring 容器管理的对象，容器使用定义和作用域决定创建方式。|定位 Bean 注册来源;区分 new 出来的对象和容器对象
bean-lifecycle|Bean 生命周期|Spring Bean Lifecycle|spring-bean|容器创建、注入、初始化并在适用时销毁 Bean，生命周期回调可扩展这些节点。|辨别初始化回调和构造器时机;理解单例与原型销毁差异|P2,进阶,45
spring-container|Spring 容器|ApplicationContext|spring-bean,di|Spring 容器保存 Bean 定义并负责依赖解析，应用上下文还提供事件与资源访问。|解释组件扫描如何形成定义;分析同类型 Bean 冲突
spring-aop|AOP 面向切面编程|Spring Aspect-Oriented Programming|spring-container|AOP 用切点和通知分离日志、事务等横切行为，Spring AOP 通常借助代理。|解释代理边界与自调用;为公共方法设置切点|P2,进阶,45
spring-mvc|Spring MVC|Spring Web MVC|spring-framework,http-service|Spring MVC 处理 Servlet Web 请求，DispatcherServlet 负责委派路由、参数绑定及响应。|追踪请求从前端控制器到处理器;区分 MVC 能力与 Boot 自动配置|P0,中等,50
spring-boot|Spring Boot|Spring Boot|spring-framework,java-layout|Spring Boot 用依赖约定、自动配置和启动机制简化 Spring 应用运行。|区分 Framework 基础能力与 Boot 配置约定;启动一个最小应用|P0,基础,40
boot-structure|Spring Boot 项目结构|Spring Boot Project Structure|spring-boot|业务代码通常按领域或职责分包，启动类位置影响默认扫描范围。|定位启动类、业务目录、配置和测试;避免扫描包范围错误
boot-starter|Starter|Spring Boot Starter|spring-boot,maven-deps|Starter 聚合常见能力所需的依赖，减少手动选择兼容构件的成本。|识别 Web 与测试 Starter;查找实际传递依赖
boot-autoconfig|Spring Boot 自动配置|Spring Boot Auto-configuration|spring-boot,spring-bean|自动配置根据类路径、配置和已有 Bean 等条件补充应用组件。|解释显式配置覆盖默认行为;查看条件匹配报告|P2,进阶,45
boot-main|Spring Boot 启动类|Spring Boot Main Class|spring-boot,java-compile|启动类通常调用 SpringApplication.run 来创建上下文并启动应用。|理解入口方法与容器启动;确认启动包和扫描根
embedded-server|内嵌 Web 服务器|Embedded Web Server|spring-boot,http-service|可执行 Web 应用可在同一进程启动内嵌容器，常见实现取决于 Web 技术栈。|确认实际端口和 Web 容器;比较独立部署与 WAR
controller|Controller|Spring MVC Controller|spring-mvc,api-contract|Controller 接收 HTTP 请求，将传输入参交给业务层，再转换为 HTTP 响应。|实现按 ID 查询的接口;辨别参数绑定和业务校验|P0,中等,45
service-layer|Service|Service Layer|java-interface|Service 承载业务用例、规则和协作，常作为应用事务的边界。|用订单取消说明业务条件;隔离 HTTP 与数据库细节|P0,中等,45
repository-layer|Repository|Repository Layer|java-interface|Repository 隐藏数据存取细节，并以领域对象和查询契约供业务层使用。|区分 Repository 抽象和 Mapper 机制;定义可替换的数据访问接口
mapper-layer|Mapper 层|Data Mapper Layer|java-interface|Mapper 在数据库记录与程序对象之间映射，不负责决定业务规则。|画出数据映射边界;比对输入参数、SQL 与输出对象|P0,中等,40
entity|Entity|Persistence Entity|java-classes|持久化实体表达具有标识的对象及数据库映射，不一定适合作为外部接口响应。|识别主键与字段映射;判断哪些字段不应暴露
dto|DTO|Data Transfer Object|java-classes|DTO 将调用边界所需字段封装成传输对象，常用于请求输入或服务间交换。|设计创建用户请求字段;将外部参数与 Entity 解耦
vo|VO|View Object|dto|此处 VO 指给前端展示的 View Object，与领域驱动设计中的 Value Object 含义不同。|设计列表展示模型;区分展示对象与持久化对象
three-tier|三层架构|Three-Tier Application Layers|controller,service-layer,mapper-layer|表现层、业务层、数据访问层分别管理输入协议、用例规则和持久化访问。|追踪 Controller 到 Service、Mapper 的一次调用;测试每层失败的返回边界|P0,中等,45
springbootapplication|@SpringBootApplication|SpringBootApplication Annotation|boot-main|该组合注解整合应用配置、自动配置启用和组件扫描等启动约定。|理解组合注解来源;核对包扫描边界
restcontroller|@RestController|RestController Annotation|controller|RestController 结合控制器注册与响应体处理，方法返回值通常转换为响应内容。|比较返回 JSON 和视图名;定位消息转换失败
controller-annotation|@Controller|Controller Annotation|controller|Controller 将类标记为 MVC 控制器，返回值如何处理取决于方法签名和注解。|比较视图控制器与 JSON 接口;识别 ResponseBody 的作用
service-annotation|@Service|Service Annotation|service-layer,spring-bean|Service 是用于业务组件的构造型注解，可由组件扫描发现。|核对服务是否注册;区分注解与实际业务职责
repository-annotation|@Repository|Repository Annotation|repository-layer,spring-bean|Repository 标识数据访问组件，并可参与持久化异常转换机制。|识别数据访问组件;分析原始数据库异常与转换异常
component-annotation|@Component|Component Annotation|spring-bean|Component 标识可被扫描注册的通用组件，具体是否注册取决于扫描配置。|给通用组件标注角色;检查不同包的扫描边界
autowired|@Autowired|Autowired Annotation|di|Autowired 指定由容器注入依赖，构造器注入有助于明确必需依赖。|在多个实现中识别歧义;比较构造器注入和字段注入
requestmapping|@RequestMapping|RequestMapping Annotation|spring-mvc|RequestMapping 以路径、方法或其他条件匹配处理器，可组合类级和方法级路径。|检查路由匹配条件;定位重复映射
getmapping|@GetMapping|GetMapping Annotation|requestmapping|GetMapping 将处理器限制为 GET 请求，常用于读取资源。|实现带查询参数的读取;区分路径与查询参数
postmapping|@PostMapping|PostMapping Annotation|requestmapping|PostMapping 将处理器限制为 POST 请求，常用于创建资源或提交处理。|实现创建请求;选择正确响应状态和响应体
requestbody|@RequestBody|RequestBody Annotation|controller,json|RequestBody 通过消息转换器把 HTTP 请求体映射到方法参数。|绑定 JSON 到 DTO;检查 Content-Type 与反序列化错误
requestparam|@RequestParam|RequestParam Annotation|controller|RequestParam 绑定请求参数，可声明必填、默认值和目标类型。|读取分页参数;诊断类型转换和缺参失败
pathvariable|@PathVariable|PathVariable Annotation|requestmapping|PathVariable 将 URI 模板的路径变量绑定为方法参数。|从资源路径提取 ID;分辨路径变量与查询参数
transactional|@Transactional|Transactional Annotation|spring-aop,db-transaction|Transactional 声明事务边界和传播行为，默认代理模式下需注意调用是否经过代理。|验证跨方法的事务传播;检查回滚规则与自调用|P1,进阶,55
valid-annotation|@Valid|Bean Validation Valid Annotation|java-annotations|Valid 触发对目标对象的级联约束校验，配合框架参数校验使用。|验证嵌套 DTO 字段;区分结构约束和业务规则
spring-parameters|Spring 请求参数接收|Spring Request Parameter Binding|controller,requestbody,requestparam,pathvariable|请求参数可能来自路径、查询、请求体或 multipart，需根据接口契约选择绑定方式。|针对同一用例选择绑定注解;识别缺参与空值
spring-validation|Spring 参数校验|Spring Request Validation|spring-parameters,valid-annotation|入口参数校验检查字段格式和范围，跨字段或数据库约束仍需业务规则处理。|验证订单数量边界;统一校验失败返回
response-envelope|统一响应结构|API Response Envelope|api-contract,json|接口约定响应字段表达业务状态、信息和数据，同时保留合适的 HTTP 状态。|约定错误码与数据字段;避免所有错误返回 200
result-success|Result.success|Project Result Success Factory|response-envelope|Result.success 通常是项目自定义的成功响应工厂，并非 Spring 内置方法。|追踪业务对象如何封装;核对客户端读取字段
result-error|Result.error|Project Result Error Factory|response-envelope|Result.error 通常是项目自定义的失败响应工厂，负责标准化业务错误。|设计客户端可区分的错误码;避免暴露内部异常
spring-errors|统一异常处理|Spring MVC Exception Handling|spring-mvc,java-exceptions|全局异常处理可以把校验错误和业务异常转换为一致的响应。|为不同异常映射 HTTP 状态;为未知异常保留日志
spring-pagination|Spring 接口分页查询|Spring API Pagination|controller,sql-pagination|列表接口将页码或游标从请求传递到查询层，并返回列表和分页元数据。|约定 page、size 和 total;验证排序稳定性
scheduled-task|定时任务|Scheduled Jobs|server-program|调度器按时间规则启动任务，多个实例并行运行时需要明确重复执行策略。|对比固定周期和 Cron;验证重叠和失败时行为
spring-transactions|Spring 事务管理|Spring Transaction Management|db-transaction,spring-framework|Spring 用事务管理器协调资源提交和回滚，业务层常声明事务边界。|为订单写入选择事务边界;理解跨数据库和远程调用限制
openapi|Swagger / OpenAPI|OpenAPI Specification|rest-api|OpenAPI 用机器可读文档描述 HTTP 接口，Swagger 是围绕规范的工具生态。|为接口声明请求和响应模型;识别文档与实现偏差
api-docs|接口文档|API Documentation|api-contract|接口文档面向调用方说明认证、参数、错误与示例，可采用 OpenAPI 或可读文档。|编写列表查询示例;为兼容性变更标注影响
actuator|Spring Boot Actuator|Spring Boot Actuator|spring-boot|Actuator 提供用于观察应用运行状态的管理端点，可配置暴露范围与访问控制。|检查健康端点;区分应用健康和单个业务接口可用
`)
