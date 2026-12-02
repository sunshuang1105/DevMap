import { defineTopics } from '../defineTopics'
export const messaging = defineTopics('messaging', ['P2','中等',40], `
message-queue|消息队列|Message Queue|server-async|消息系统在生产者与消费者之间缓冲事件，允许双方按各自速率处理。|画出订单事件传递;解释同步 API 和队列的差别
producer-consumer|生产者与消费者|Producer and Consumer|message-queue|生产者发布消息，消费者接收并执行业务逻辑，二者通过消息契约协作。|设计事件载荷;区分发送成功和业务成功
pubsub|发布订阅|Publish and Subscribe|producer-consumer|发布订阅按主题将事件交给多个订阅方，订阅处理进度可以彼此独立。|设计订单事件的两个订阅方;区分广播和竞争消费者
ack|消息确认|Message Acknowledgement|producer-consumer|确认将处理结果交还给消息系统，可影响重投、删除或偏移量提交。|选择确认时机;分析处理前和处理后确认
message-persistence|消息持久化|Message Persistence|message-queue|消息持久化在服务失败后保留可恢复事件，实际保证依赖确认和复制配置。|辨认内存与磁盘存储边界;核对恢复行为
message-retry|消息重试|Message Retry|ack|可重试失败通过退避等策略再次处理，永久错误不宜无限重试。|分类临时和永久错误;设置最大重试次数
dlq|死信队列|Dead Letter Queue|message-retry|死信队列隔离超过重试限制或无法处理的消息，以便审查、修复和重放。|定义进入死信条件;设计有权限的人工重放
message-order|消息顺序|Message Ordering|producer-consumer|顺序保证通常限定于队列、分区或业务键，消费者并行可能改变实际处理顺序。|比较全局和分区顺序;针对订单 ID 规划处理
message-idempotence|消息幂等|Idempotent Message Processing|message-retry,idempotence|重复投递可能发生，消费者需要通过业务唯一约束或去重记录保持结果稳定。|以订单事件 ID 去重;检查数据库提交与消息确认窗口
rabbitmq|RabbitMQ|RabbitMQ|message-queue|RabbitMQ 通过交换机、绑定和队列路由消息，支持确认与持久化配置。|绘出交换机与队列;选择 direct、topic 等路由类型
kafka|Kafka|Apache Kafka|pubsub|Kafka 以分区日志保存事件，消费者通过偏移量跟踪读取位置。|区分分区、消费组和偏移量;设计分区键|P2,进阶,50
rocketmq|RocketMQ|Apache RocketMQ|message-queue|RocketMQ 提供消息投递与消费能力，可用于异步业务及事件传递。|梳理主题与消费组;理解选型时应验证可靠性与生态|P3,进阶,40
async-jobs|异步任务|Asynchronous Jobs|server-async|后台任务将长耗时处理从请求响应路径移出，并用状态反馈处理结果。|设计任务 ID 和进度查询;处理失败与取消
job-queue|任务队列|Job Queue|async-jobs,message-queue|任务队列用等待、执行、重试和结束等状态管理工作负载。|为图片处理设计队列;限制并发和避免任务重复执行
peak-shaving|流量削峰|Traffic Peak Shaving|message-queue|队列吸收短时突发，消费者按可承受速率处理，过载时仍需限制积压。|计算入口和消费速率;选择积压告警与降级策略
service-decoupling|服务解耦|Service Decoupling|pubsub|发布事件可以降低上游对下游在线状态的依赖，但事件契约仍需要维护。|梳理事件边界和版本;识别隐式业务耦合
eventual-consistency|最终一致性|Eventual Consistency|data-consistency|允许多个副本或服务状态在一段时间后收敛，期间用户可能观察到暂时差异。|设计待同步状态;分析重试和补偿如何收敛
`)
