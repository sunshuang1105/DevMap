import { defineTopics } from '../defineTopics'
export const redis = defineTopics('redis', ['P1','中等',35], `
cache-concept|缓存是什么|Caching|database|缓存暂存更便宜或更快获取的数据副本，降低重复计算与存储压力。|比较浏览器缓存和服务缓存;说明命中率、新鲜度和成本
memory-disk|内存与磁盘|Memory and Persistent Storage||内存通常提供较低延迟但断电易失，持久存储用于长期保留数据。|比较访问延迟与持久性;解释为何缓存与持久化可以共存
redis|Redis|Redis In-memory Data Store|cache-concept,memory-disk|Redis 提供以键访问的内存数据结构，可配置持久化、复制与高可用。|通过客户端读写测试数据;区分 Redis 存储和 MySQL 业务主存储
redis-key|Redis Key 与 Value|Redis Key and Value|redis|Redis 键命名定位记录，值可选字符串、集合和其他数据结构。|设计带业务前缀的键;检查键类型和生命周期
redis-string|Redis String|Redis String|redis-key|String 保存字节序列，可用于缓存序列化内容和支持整数计数。|存取 JSON 片段;比较原子增量和读改写
redis-list|Redis List|Redis List|redis-key|List 保存有顺序的字符串，可从两端加入或取出成员。|构建最近列表;明确与持久消息系统的差异
redis-hash|Redis Hash|Redis Hash|redis-key|Hash 为同一个键保存字段到值的映射，适合局部读取对象字段。|读取单个字段;比较 Hash 与整体 JSON 的更新粒度
redis-set|Redis Set|Redis Set|redis-key|Set 保存不重复的成员，并支持交集、并集等集合操作。|实现标签交集;区分集合与有序列表
redis-zset|Redis Sorted Set|Redis Sorted Set|redis-set|Sorted Set 为每个成员维护分数，可排序和按分数区间读取。|设计排行榜;处理相同分数的成员
redis-ttl|TTL|Redis Time to Live|redis-key|TTL 指键的剩余存活时间，到期后该键不再作为有效数据返回。|检验设置和读取过期时间;约定缓存过期边界
redis-expiration|Redis 过期策略|Redis Expiration Strategy|redis-ttl|Redis 通过访问时检查和后台主动检查清理过期键。|区分逻辑到期与物理回收;观察过期行为|P2,进阶,40
redis-eviction|内存淘汰策略|Redis Eviction Policy|redis|当内存达到限制时，策略决定回收哪些键、是否只针对有过期时间的键。|对比 LRU 与 LFU 的目的;检查 maxmemory 配置|P2,进阶,40
redis-persistence|Redis 持久化|Redis Persistence|redis|持久化保存 Redis 状态以便重启后恢复，持久化策略影响恢复时间和可丢失窗口。|区分 RDB 快照与 AOF;结合应用可用性选择|P2,中等,40
rdb|RDB|Redis Database Snapshot|redis-persistence|RDB 将某一时刻的数据写成快照，适合备份和快速传输。|识别快照间隔造成的数据窗口;理解后台保存成本|P2,进阶,40
aof|AOF|Redis Append Only File|redis-persistence|AOF 记录对数据产生变更的操作，并可通过重写压缩历史。|对比同步策略和恢复窗口;区分追加与重写|P2,进阶,45
cache-aside|Cache Aside 缓存模式|Cache-Aside Pattern|redis,mysql|应用先查缓存，未命中时查询数据源，再按策略回填缓存。|画出命中与未命中分支;理解写入后失效和并发窗口
cache-penetration|缓存穿透|Cache Penetration|cache-aside|不存在的数据反复绕过缓存访问数据库，会增加无效请求负载。|评估短期空值缓存;在应用入口校验有效参数|P2,中等,35
cache-breakdown|缓存击穿|Cache Stampede for a Hot Key|cache-aside|热点键到期时大量请求同时查询数据源，形成瞬时压力。|识别热点和并发窗口;比较请求合并与后台刷新|P2,进阶,45
cache-avalanche|缓存雪崩|Cache Avalanche|cache-aside|大量缓存键集中失效或缓存服务不可用时，数据源可能同时承受大量请求。|给过期时间加入分散策略;规划降级和限流|P2,进阶,45
cache-consistency|数据库与缓存一致性|Database–Cache Consistency|cache-aside,db-transaction|缓存与数据库独立更新，存在短暂不一致窗口，需要按业务定义容忍范围。|比较写后失效和回填竞争;验证失败时的补偿|P2,进阶,55
redis-lock|Redis 分布式锁|Redis Distributed Lock|redis-ttl,distributed-lock|Redis 锁通常需要租约、唯一所有者和原子释放，网络暂停可能破坏业务假设。|分析过期后的旧持有者;识别适用范围和 fencing 思路|P2,进阶,50
redis-session|Session 存储|Redis Session Storage|redis,session|把会话存入 Redis 后，多台应用实例可以按会话标识访问共享状态。|设置会话过期;验证登出和多实例会话一致性
redis-code|验证码存储|Verification Code Storage|redis-ttl|验证码使用短生命周期、尝试计数和一次性消费约束，避免重复验证。|设计键和过期时间;核对原子消费和错误次数
redis-token|Redis Token 管理|Redis Token Management|redis-ttl,token|Redis 可记录令牌撤销状态或刷新凭据元数据，生命周期应与认证策略匹配。|设计撤销记录的时限;区分有状态校验和签名校验
rate-limit|API 限流|Rate Limiting|api-contract|限流按调用方或资源限制一定时间内的请求，保护依赖并提供明确拒绝策略。|比较固定窗口和令牌桶;验证并发下的限额
redis-replication|Redis 主从复制|Redis Replication|redis|Redis 可将数据变化复制到副本，异步复制存在延迟和故障切换丢失窗口。|对比主副读写路径;区分复制与备份|P2,进阶,45
redis-sentinel|Sentinel|Redis Sentinel|redis-replication|Sentinel 监控主副状态并协调故障切换，主要解决非分片 Redis 的高可用。|识别监控、仲裁与客户端发现;验证故障后的连接|P3,进阶,50
redis-cluster|Redis Cluster|Redis Cluster|redis-replication|Redis Cluster 用哈希槽分片，并为分片提供复制与故障处理。|理解键与槽的映射;识别跨槽操作限制|P3,进阶,55
`)
