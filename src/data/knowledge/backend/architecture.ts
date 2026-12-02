import { defineTopics } from '../defineTopics'
export const architecture = defineTopics('be-architecture', ['P2','进阶',45], `
monolith|单体应用|Monolithic Application|server-program|单体将应用作为一个可部署单元运行，内部仍可清晰分层和模块化。|辨认可部署边界;分析单体的事务与运维优势
layered-architecture|分层架构|Layered Architecture|backend-roles|分层为协议、业务规则与基础设施划定职责和依赖方向。|检查层间依赖;辨认三层架构与分层设计的关系
modular-monolith|模块化单体|Modular Monolith|monolith,modular|模块化单体保持单一部署，但用明确接口隔离领域模块。|为订单和账户划分模块;检测跨模块直接读取内部表
microservices|微服务|Microservices|modular-monolith|微服务以独立部署能力组织服务，网络往返和数据一致性带来额外成本。|比较独立部署与调用开销;评估何时保持单体|P3,进阶,55
service-splitting|服务拆分|Service Decomposition|microservices|服务拆分应围绕业务边界与独立变化频率，避免切成相互强依赖的小服务。|梳理领域与依赖;验证独立发布和数据所有权
rpc|RPC|Remote Procedure Call|api-contract|RPC 用远程方法契约访问其他进程，调用仍可能遭遇延迟、失败与超时。|对比 RPC 与资源型接口;为跨进程调用配置超时
service-discovery|服务注册与发现|Service Registration and Discovery|microservices,ip-port|实例上报地址和健康状态，调用方或代理发现当前可用实例。|解释注册、心跳和下线;分析缓存的发现结果
api-gateway|API Gateway|API Gateway|api-contract,reverse-proxy|网关统一处理入口路由、部分认证、限流与可观测性，业务规则仍归应用。|设计外部入口与内部路由;辨别网关故障影响
config-center|配置中心|Centralized Configuration|environment-config,microservices|集中配置管理多个实例的配置版本和发布过程，敏感值应单独受控。|理解动态变更的风险;设计回滚配置和审计
load-balancing|负载均衡|Load Balancing|ip-port|负载均衡将请求分配给多个实例，常结合健康检测和会话策略。|比较轮询与按负载分配;验证实例下线后的流量迁移
circuit-breaker|服务熔断|Circuit Breaker|timeouts-retries|熔断在依赖持续失败时暂时拒绝调用，并在探测成功后逐步恢复。|解释关闭、打开和半开状态;区分熔断与超时
service-degradation|服务降级|Graceful Degradation|server-program|系统在资源不足或依赖不可用时舍弃非核心能力，以保护关键链路。|为推荐信息设计后备结果;规定降级开关与恢复条件
timeouts-retries|超时与重试|Timeouts and Retries|request-response,idempotence|超时给调用设等待上限，重试需要退避和预算，且应结合操作幂等性。|分配端到端超时预算;防止嵌套重试放大负载
idempotence|幂等性|Idempotency|api-contract|同一操作重复执行时系统效果保持一致，但响应并不一定完全相同。|为支付提交设计幂等键;防止检查和写入之间的竞态
distributed-lock|分布式锁|Distributed Lock|concurrency|分布式锁协调多个进程竞争共享资源，租约和故障模型决定保证。|识别过期、暂停与旧持有者风险;比较锁与数据库约束
distributed-transaction|分布式事务|Distributed Transaction|db-transaction,data-consistency|跨多个独立资源的事务需要协议或补偿，通常比单数据库事务更昂贵。|对比两阶段提交与 Saga 思路;明确隔离和补偿边界|P3,进阶,55
data-consistency|数据一致性|Data Consistency|db-transaction|一致性描述状态是否满足业务约束，以及不同读者在不同时间看到什么。|区分业务不变量和副本可见性;明确容忍的不一致窗口
cap|CAP 理论|CAP Theorem|data-consistency|网络分区发生时，系统不能同时保证严格意义的一致性和可用性。|说明三个术语的具体定义;避免把 CAP 当成静态三选二|P3,进阶,45
base|BASE 理论|BASE Design Heuristic|eventual-consistency|BASE 强调基本可用、软状态与最终一致性，是分布式设计思路。|描述可容忍的暂时状态;对比系统保证和业务补偿|P3,进阶,40
high-availability|高可用|High Availability|load-balancing|高可用关注故障时仍能提供服务，依赖冗余、故障切换和可验证目标。|制定可用性指标;区分服务可用和数据可恢复
horizontal-scale|水平扩展|Horizontal Scaling|load-balancing|水平扩展通过增加实例提升处理能力，需要处理共享状态和数据瓶颈。|识别能独立复制的层;验证负载是否真正分散
vertical-scale|垂直扩展|Vertical Scaling|server-program|垂直扩展提高单机或进程使用的 CPU、内存等资源，有成本和上限。|对比升级机器与增加实例;以瓶颈指标验证结果
spring-cloud|Spring Cloud|Spring Cloud|spring-boot,microservices|Spring Cloud 提供用于分布式 Spring 应用的集成，具体组件取决于版本与架构。|从场景选择配置、发现和网关能力;检查版本兼容矩阵|P3,进阶,50
dubbo|Dubbo|Apache Dubbo|rpc,service-discovery|Dubbo 提供 RPC 与服务治理能力，可在 Java 服务间定义和管理远程调用。|区分服务接口和通信协议;配置超时与发现|P3,进阶,50
distributed-tracing|分布式链路追踪|Distributed Tracing|observability|追踪用 Trace 和 Span 记录跨服务请求的因果关系与用时。|从慢请求定位依赖段;理解采样和上下文传播
`)
