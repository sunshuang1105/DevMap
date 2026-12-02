import { defineTopics } from '../defineTopics'
export const operations = defineTopics('operations', ['P1','中等',35], `
junit|JUnit|JUnit|java-compile,unit-testing|JUnit 为 Java 提供测试发现、运行、断言与参数化等能力。|为服务方法编写测试;区分断言失败和测试启动失败
mockito|Mockito|Mockito|junit,java-interface|Mockito 生成测试替身以控制依赖行为并验证必要交互。|替换外部仓储依赖;避免过度模拟实现细节
integration-test|集成测试|Integration Testing|unit-testing|集成测试检查多个真实组件、配置或依赖是否能按接口约定协作。|设计数据库与应用集成用例;隔离测试数据并清理
api-testing|接口测试|API Testing|api-contract|接口测试验证状态码、数据结构、认证、边界与失败情况。|设计成功、无效入参和无权限用例;核对契约
postman|Postman|Postman|api-testing|Postman 可发送 HTTP 请求、组织集合和环境、验证响应。|保存可复用请求;使用测试环境变量隔离凭据
api-test-automation|接口自动化测试|Automated API Testing|api-testing|接口自动化将请求和断言纳入可重复执行的测试流程。|组织测试数据和环境;在 CI 中运行关键用例
load-testing|压力测试|Load and Stress Testing|api-testing|压力测试在受控环境逐步增加负载，以观察容量、延迟和失败行为。|定义负载模型与成功阈值;区分吞吐测试和稳定性测试|P2,中等,45
jmeter|JMeter|Apache JMeter|load-testing|JMeter 使用线程组、采样器和断言描述负载实验，应避免以图形界面承担正式负载。|创建本机练习接口的测试计划;用非 GUI 输出结果|P2,进阶,45
log-analysis|日志分析|Log Analysis|logging-framework|日志分析使用时间、等级、请求 ID 和上下文还原故障顺序。|按请求 ID 串联异常链;区别症状日志与根因
performance-metrics|后端性能指标|Backend Performance Metrics|server-program|吞吐、延迟、失败率和资源使用共同描述服务行为。|设计容量观察面板;对齐采样窗口和统计口径
qps|QPS|Queries per Second|performance-metrics|QPS 衡量每秒查询或请求数，需说明计数对象及窗口。|计算并观察峰值;区分入口请求和下游查询
tps|TPS|Transactions per Second|performance-metrics|TPS 衡量每秒完成的业务或数据库事务，需先约定事务边界。|定义一次订单事务;区分吞吐与请求数
response-time|响应时间|Response Time|request-response|响应时间由排队、处理、网络和依赖耗时组成，应明确测量起止点。|分辨客户端和服务端计时;定位慢请求在哪一层
latency-percentiles|P95 / P99|Latency Percentiles|response-time|P95 和 P99 反映样本中多数请求的延迟上界，比均值更能揭示尾延迟。|解释百分位含义;验证样本来源与聚合口径
jvm-profiling|JVM 性能分析|JVM Profiling|jvm-memory,performance-metrics|JVM 性能分析结合线程、堆、GC 和 CPU 诊断性能或资源问题。|从症状选择采样工具;在受控环境观察堆和线程|P3,进阶,50
slow-query|数据库慢查询|Slow Queries|sql-explain|慢查询日志记录超过阈值的 SQL，需结合实际次数、数据量和执行计划定位。|筛出关键慢查询;跟踪优化前后耗时
linux|Linux|Linux|process-thread|Linux 提供服务器常用的进程、文件、权限、网络和服务管理能力。|查询进程和监听端口;理解运行用户与权限边界|P0,基础,45
shell|Shell|Shell|linux|Shell 解释命令并通过环境变量、管道和退出状态组合操作。|安全处理路径及引号;使用管道读取服务日志
docker-compose|Docker Compose|Docker Compose|docker|Compose 用配置描述多个容器、网络和卷，适合本地开发和特定部署场景。|连接应用、数据库和 Redis;验证持久卷与启动依赖
health-check|服务健康检查|Service Health Checks|http-service|健康检查用来判断存活或就绪，必要时纳入关键依赖状态。|区分 liveness 与 readiness;防止重启代替依赖恢复
prometheus|Prometheus|Prometheus Metrics|performance-metrics|Prometheus 采集时间序列指标并用标签和查询语言聚合。|核对采集目标和标签基数;区分计数器、仪表和直方图|P2,进阶,45
grafana|Grafana|Grafana Dashboards|performance-metrics|Grafana 将指标数据源组织成仪表盘，用于观察趋势和异常。|组织服务运行面板;在图表中标注单位与时间范围|P2,中等,35
monitoring|服务监控|Service Monitoring|performance-metrics|服务监控持续观察可用性、性能和依赖，以发现偏离目标的状态。|规划可用性与延迟指标;联系用户体验和服务信号
alerting|告警|Alerting|monitoring|告警将持续异常转成可执行通知，需要避免抖动和无效噪声。|设置持续阈值和严重度;为告警指定处理动作
rollback|版本回滚|Deployment Rollback|deploy|回滚恢复既有版本或流量路径，数据库变更和依赖兼容性必须提前考虑。|演练恢复旧产物;判断何时需要前滚修复
`)
