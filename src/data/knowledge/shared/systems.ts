import { defineTopics } from '../defineTopics'
export const systems = defineTopics('cs-fundamentals', ['P1','基础',30], `
computer-organization|计算机组成基础|Computer Organization||计算机通过处理器、内存、存储与输入输出设备协同执行程序。|沿一条指令追踪数据流;辨认处理器、内存与设备的角色
cpu|CPU|Central Processing Unit|computer-organization|CPU 按指令处理运算、控制与数据移动，核心和缓存影响并发与延迟。|区分核心与线程;解释缓存和内存层次
memory|内存|Main Memory|computer-organization|主存保存程序运行中的指令和数据，速度和持久性与磁盘不同。|辨别数据从磁盘加载到内存;比较容量与访问延迟
disk|磁盘|Persistent Storage Device|computer-organization|持久存储在断电后保留数据，连续访问与随机访问的性能依介质而异。|理解块与文件的关系;区分硬盘和固态存储
os|操作系统|Operating System|computer-organization|操作系统调度进程、管理内存和设备，并通过系统调用提供受控访问。|解释用户态与内核态;观察进程和文件资源
memory-management|内存管理|Memory Management|os,memory|内存管理分配、映射和保护进程地址空间，常以虚拟内存抽象物理内存。|区分虚拟地址与物理地址;理解分页和缺页|P2,进阶,45
file-system|文件系统|File System|os,disk|文件系统将底层存储组织成文件、目录、元数据与权限。|从目录定位文件;理解权限与持久化写入
data-structures|数据结构|Data Structures||数据结构以不同布局支持访问、更新和遍历，选择取决于操作分布。|比较数组、链表和哈希表;按访问需求选结构
algorithms|算法|Algorithms||算法描述求解问题的有限步骤，可通过正确性、复杂度和边界案例比较。|写出输入与输出契约;用小数据验证算法步骤
programming-language|编程语言|Programming Language||编程语言用语法和语义表达计算与抽象，其工具链负责转换并运行程序。|区分语言规范和具体实现;比较静态与动态类型
compilation-interpretation|编译与解释|Compilation and Interpretation|programming-language|编译将程序转换到另一种表示，解释器直接推进表示的执行，实际实现可以组合两者。|比较字节码、解释执行和即时编译;避免按语言名称推断唯一机制
runtime-environment|运行时环境|Runtime Environment|compilation-interpretation|运行时提供执行、内存、库或宿主 API 等能力，决定程序可以访问哪些资源。|比较 JVM、浏览器与 Node.js;区分语言和宿主 API
`)
export const network = defineTopics('system-network', ['P1','中等',35], `
tcp-ip|TCP/IP|Internet Protocol Suite|ip-port,tcp-udp|TCP/IP 是互联通信协议族，IP 负责跨网络传送数据，TCP 等提供传输语义。|沿 HTTP 请求划分协议层;定位 IP、端口和连接
graphql|GraphQL|GraphQL|api-contract|GraphQL 通过类型 schema 定义可查询字段，客户端声明需要的响应形状。|编写查询并读取选择集;评估解析成本和授权边界|P2,中等,40
grpc|gRPC|gRPC|rpc,http|gRPC 使用服务定义和生成的客户端进行远程调用，常通过 HTTP/2 支持多种流式方式。|阅读服务和消息定义;对比单请求与流式 RPC|P2,进阶,45
forward-proxy|正向代理|Forward Proxy|client-server|正向代理代表客户端访问远端服务，通常由客户端或其网络配置选择。|识别请求从哪里发出;对比网络出口代理和服务入口代理
reverse-proxy|反向代理|Reverse Proxy|http-service|反向代理作为服务入口接收请求，再按路径、主机或负载策略交给上游。|从代理日志定位上游状态;核对转发路径与请求头
cdn|CDN|Content Delivery Network|cache,dns|CDN 通过分布式边缘站点交付资源，并按缓存规则回源。|解释缓存命中和回源;验证缓存失效与版本化资源
network-debugging|网络排查|Network Troubleshooting|dns,ip-port,http-status|网络排查应依次验证解析、连接、TLS 和 HTTP/应用响应。|区分解析失败和端口不可达;用可授权的测试环境定位错误层
`)
export const storage = defineTopics('storage-products', ['P2','中等',35], `
data-modeling|数据建模|Data Modeling|database|数据建模从业务概念出发确定实体、关系、约束和访问模式。|为用户与订单建模;用查询需求检验模型
postgresql|PostgreSQL|PostgreSQL|relational-db|PostgreSQL 是关系数据库产品，提供事务、索引、扩展类型等能力。|与 MySQL 比较类型和事务语义;按需求评估扩展生态
document-db|文档数据库|Document Database|nonrelational-db|文档数据库围绕文档持久化数据，常允许嵌套字段和灵活结构。|比较嵌入和引用;验证更新与查询边界
mongodb|MongoDB|MongoDB|document-db|MongoDB 使用集合存储 BSON 文档，选择索引和结构应基于访问模式。|读取过滤结果;为订单快照设计文档
sqlite|SQLite|SQLite|relational-db|SQLite 以嵌入式库方式读写数据库文件，无需独立数据库服务。|比较嵌入与客户端服务器;识别并发写入限制
elasticsearch|Elasticsearch|Elasticsearch|database|Elasticsearch 使用索引组织文档，擅长全文检索和聚合，通常与业务主存储配合。|区分索引和事务主库;检查分词与索引更新延迟
graph-db|图数据库|Graph Database|nonrelational-db|图数据库用节点和关系表达实体网络，适合关系遍历和路径查询。|建模依赖网络;判断图模型与关系表的取舍
neo4j|Neo4j|Neo4j|graph-db|Neo4j 是属性图数据库，可用 Cypher 匹配节点、关系和路径。|查询一条知识依赖链;区分图数据库和前端图渲染
vector-db|向量数据库|Vector Database|database|向量数据库或向量索引存储高维表示，并支持相似度搜索。|选择距离度量;理解召回率与延迟的取舍
object-storage|对象存储|Object Storage|database|对象存储通过桶和对象键访问二进制内容及元数据，不提供普通文件系统的全部语义。|保存上传文件与元数据;设计权限和生命周期
oss|OSS|Object Storage Service|object-storage|OSS 在此指对象存储服务产品，提供对象访问、签名链接和存储策略。|区分对象存储概念与供应商 API;核对授权链接有效期
`)
