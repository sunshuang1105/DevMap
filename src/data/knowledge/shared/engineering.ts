import { defineTopics } from '../defineTopics'
export const systemDesign = defineTopics('system-design', ['P2','中等',35], `
feature-design|功能设计|Feature Design|requirements|功能设计将目标转成可用行为、状态转换、错误路径和验收条件。|为文件上传列出成功和失败分支;圈定最小可交付范围
data-flow|数据流|Data Flow|api-contract|数据流描述信息从产生、转换、存储到展示的过程，强调方向和边界。|画出列表查询的输入和输出;标注验证与持久化位置
system-boundary|系统边界|System Boundary|requirements|系统边界明确系统负责的能力、外部依赖、权限和信任边界。|区分内外部参与者;界定第三方失败时的责任
module-decomposition|模块划分|Module Decomposition|modular,system-boundary|模块划分用职责和变化原因组织代码，减少共享内部细节。|按领域拆分订单与库存;定义模块输入输出
api-design|API 设计|API Design|api-contract|API 设计将功能转成可消费的操作，并约定错误、权限、兼容性与演进。|设计订单列表契约;处理分页和版本演进
database-design|数据库设计|Database Design|data-modeling,normalization|数据库设计根据业务不变量和访问方式确定约束、关系与辅助索引。|从订单模型落到表结构;核对完整性和写入成本
design-patterns|设计模式|Design Patterns|modular|设计模式总结常见设计问题的可复用解法，需根据约束选择而非机械套用。|比较策略与适配器;说明引入抽象的成本
event-architecture|事件驱动架构|Event-Driven Architecture|pubsub|事件驱动架构用已发生事实连接模块，通过异步处理实现扩展和解耦。|区分事件和命令;处理重复、顺序和版本|P2,进阶,45
scalability|可扩展性|Scalability|performance-metrics|可扩展性描述负载增加时系统如何扩充容量并保持可接受性能。|定义增长情景;找出状态和资源瓶颈
disaster-recovery|容灾|Disaster Recovery|high-availability,db-backup|容灾通过备份、冗余和切换流程降低重大故障后的中断和数据损失。|设定 RTO 和 RPO;在演练中验证恢复流程|P3,进阶,45
tech-selection|技术选型|Technology Selection|system-boundary|选型比较功能、团队能力、风险和运行成本，再验证关键假设。|为小型项目比较单体和微服务;记录可逆决策和退出方案
system-diagram|系统架构图|System Architecture Diagram|system-boundary,data-flow|架构图展示组件、部署边界和交互方向，应针对读者选择抽象层次。|标明请求路径和信任边界;区别组件图与时序图
`)
export const delivery = defineTopics('delivery', ['P1','中等',35], `
github|GitHub|GitHub|git|GitHub 提供 Git 仓库托管、评审和协作界面，Git 本身管理版本历史。|发起包含验证信息的 PR;区分远端平台和 Git 命令
cloud-server|云服务器|Cloud Server|linux,ip-port|云服务器提供可配置计算资源，应用需管理系统权限、网络边界和部署。|解释实例、防火墙和存储;验证公网与内网访问
domain-name|域名|Domain Name|client-server|域名提供稳定的分层名称，通过 DNS 解析到服务地址等记录。|区分域名注册与 DNS 配置;选择应用访问入口
ssl-certificate|SSL / TLS 证书|TLS Certificate|tls,domain-name|TLS 证书将公钥与域名等标识绑定，客户端需核对信任链和有效期。|识别证书链和域名匹配;监控证书到期
image-registry|镜像仓库|Container Image Registry|docker|镜像仓库按名称、标签或摘要保存容器镜像，可实施访问与版本控制。|区分 tag 和 digest;设计构建产物访问权限
kubernetes|Kubernetes|Kubernetes|docker,health-check|Kubernetes 声明式编排容器工作负载，通过控制器持续对齐期望状态。|区分 Pod、Deployment、Service;评估小型项目的编排成本|P3,进阶,55
log-management|日志管理|Log Management|logging-framework|日志管理覆盖采集、结构、检索、存储期限和敏感字段控制。|关联同一请求日志;设置分级和保留策略
service-restart|自动重启|Supervised Restart|health-check|进程管理器可在失败时重启服务，应配置退避并避免循环掩盖根因。|区分崩溃和未就绪;观察重启次数及故障日志
canary-release|灰度发布|Canary Release|deploy,monitoring|灰度发布把新版本先交给部分流量，通过指标验证后逐步放量。|定义中止和回滚阈值;区分版本灰度与功能开关|P2,进阶,45
`)
export const secureEngineering = defineTopics('secure-engineering', ['P1','中等',35], `
crypto-vs-hash|加密与哈希|Encryption and Hashing||加密旨在让授权方恢复明文，哈希产生摘要用于比较和完整性，密码存储另需专用算法。|区分密钥、摘要与签名;按用途选择机制
ssrf|SSRF 防护|Server-Side Request Forgery Prevention|api-proxy,endpoint-authz|服务端代发请求时，应防止外部输入越过出站访问和信任边界。|为外部资源 URL 设计允许列表;验证重定向和网络出口限制
api-security|API 安全|API Security|api-contract,endpoint-authz|API 安全覆盖认证授权、输入校验、输出约束、传输和异常保护。|为接口列出关键检查点;验证权限和错误响应
least-privilege|最小权限原则|Principle of Least Privilege|authorization|主体只获得执行任务必需的权限和有效期，降低错误或凭据泄露的影响。|为运行账号划分读写权限;区分临时和长期授权
data-privacy|数据隐私|Data Privacy|secret-protection|数据隐私要求限制收集目的、访问范围、保存期限与输出内容。|识别可减少采集的数据;核对删除与日志处理
dependency-security|依赖安全|Dependency Security|npm|依赖安全关注组件来源、权限、已知风险与升级可控性。|审查依赖及锁文件变更;验证可重复构建和升级结果
`)
export const softwareQuality = defineTopics('software-quality', ['P1','中等',35], `
sdlc|软件开发生命周期|Software Development Life Cycle|requirements|生命周期覆盖需求、设计、实现、验证、发布与维护，可在迭代中重复。|定位当前交付所在阶段;为每阶段明确产物
requirements-management|需求管理|Requirements Management|requirements|需求管理追踪来源、验收标准和变更影响，使实现与目标可核对。|把业务目标转成可测试验收条件;记录变更理由
project-management|项目管理|Project Management|requirements-management|项目管理协调范围、时间、依赖与风险，并维护能验证的交付目标。|拆分里程碑和依赖;识别阻塞与交付风险
agile|敏捷开发|Agile Software Development|sdlc|敏捷通过短反馈周期交付增量价值，根据实践结果调整计划。|建立验收与回顾节奏;区分敏捷原则与仪式
coding-standards|代码规范|Coding Standards|modular|代码规范为命名、结构、可读性和静态检查形成团队约定。|区分格式工具和逻辑规则;在 CI 中验证约定
solid|SOLID 原则|SOLID Principles|design-patterns|SOLID 用五条原则分析职责与依赖，应用时应以变化成本和可读性为依据。|通过接口替换示例理解依赖反转;识别过度抽象|P2,中等,40
code-review|代码审查|Code Review|git,requirements|代码审查核对实现正确性、测试、边界与维护成本，并记录可执行反馈。|复核需求和改动范围;提出可验证的修改意见
git-workflow|Git 工作流|Git Workflow|git|Git 工作流约定分支、提交、评审、合并和发布方式。|为小团队设计分支规则;处理冲突并保留可理解历史
e2e-test|E2E 测试|End-to-End Testing|integration-test|端到端测试从用户入口验证多个组件跨边界协作，成本通常高于局部测试。|选择关键用户旅程;为测试隔离数据和依赖
automated-testing|自动化测试|Automated Testing|unit-testing|自动化用可重复断言验证行为，可覆盖单元、集成及端到端。|按反馈速度和覆盖面分层测试;定位不稳定用例
technical-docs|技术文档|Technical Documentation|requirements|技术文档记录运行方式、架构决策、变更影响与排查步骤。|写出可复现的启动验证;区分规范与已验证事实
refactoring|重构|Refactoring|automated-testing|重构在保持既有外部行为的条件下改进内部设计，并用测试确认边界。|拆分职责过大的函数;以测试保护异常路径
maintainability|可维护性|Maintainability|coding-standards|可维护性关注修改时能否快速定位、验证并控制影响范围。|评估模块边界和测试覆盖;识别变更频率与耦合
`)
