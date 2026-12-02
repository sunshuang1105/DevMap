import { defineTopics } from '../defineTopics'
export const security = defineTopics('auth', ['P1','中等',35], `
authentication|身份认证|Authentication|client-server|认证验证请求方宣称的身份或它持有的有效凭据。|画出凭据验证流程;区分无身份和无权限|P0,基础,35
authorization|权限授权|Authorization|authentication|授权根据身份、资源与请求操作，判断是否允许访问。|区分认证与授权决策;验证服务端资源级权限|P0,中等,40
session|Session|Server-side Session|cookie,authentication|Session 将身份和会话状态存放在服务端，客户端通常只保存会话标识。|解释会话固定与轮换;验证过期和登出
jwt|JWT|JSON Web Token|token,json|JWT 按 JSON 结构表达声明，常用签名保证完整性；签名本身不隐藏内容。|检查签名、时效和受众;区分令牌格式和授权协议
access-token|Access Token|Access Token|token|访问令牌表示访问受保护资源的权限，通常具有较短有效期。|解释作用域和受众;避免访问令牌进入日志
refresh-token|Refresh Token|Refresh Token|access-token|刷新令牌用于获取新访问令牌，应采用更谨慎的保存和撤销策略。|区分刷新操作和资源访问;理解轮换和复用检测
login-session|登录与登出|Sign-in and Sign-out|authentication|登录验证凭据并建立认证状态，登出根据方案结束会话或撤销可管理凭据。|画出成功与失败分支;对比 Cookie 会话和令牌登出
login-state|登录状态管理|Authentication State Management|login-session|客户端状态用于展示和导航，服务端校验决定请求是否真的具备有效身份。|验证刷新后状态恢复;避免把前端状态当授权来源
token-renewal|Token 过期与续期|Token Expiration and Renewal|access-token,refresh-token|令牌过期后应重新认证或受控刷新，多个并发失败请求需要协调重试。|处理刷新失败;避免无限重试与刷新竞态
rbac|RBAC 权限模型|Role-Based Access Control|authorization|RBAC 通过角色聚合权限，并通过角色分配为用户授权。|建立用户角色权限表;识别资源归属等额外规则
spring-security|Spring Security|Spring Security|spring-boot,authentication,authorization|Spring Security 在请求链中建立安全上下文并执行认证和授权策略。|跟踪认证过滤器和权限决策;验证受保护接口访问测试
oauth2|OAuth 2.0|OAuth 2.0 Authorization Framework|authorization,https|OAuth 2.0 让客户端在用户授权范围内访问资源，本身不是通用登录协议。|分辨客户端与资源服务器;理解授权码和 PKCE 的职责|P2,进阶,50
oidc|OpenID Connect|OpenID Connect|oauth2|OIDC 在 OAuth 2.0 上增加身份层，ID Token 用于传递认证结果。|区分 ID Token 与访问令牌;核对发行者与受众|P2,进阶,45
password-security|密码安全|Password Security|authentication|密码安全涉及传输、存储、暴力尝试限制和安全重置。|为登录和重置设边界;区分哈希存储与可恢复加密
password-hash|密码哈希|Password Hashing|password-security|密码哈希使用带盐且耗成本的算法进行不可逆验证，避免明文保存。|比较密码哈希与通用摘要;理解验密时的比对流程
bcrypt|BCrypt|bcrypt Password Hashing|password-hash|BCrypt 使用盐与工作因子计算密码摘要，可在登录时验证而无需还原密码。|核对摘要格式和工作因子;评估安全性与验证开销
salt|Salt|Cryptographic Salt|password-hash|盐作为每条凭据独立的输入，减少相同密码产生相同摘要的风险。|说明盐可与摘要一起保存;区分盐与需要保密的附加密钥
symmetric-crypto|对称加密|Symmetric Encryption||对称加密使用同一秘密密钥保护数据，实际方案还要处理随机数、完整性和密钥管理。|区分加密、认证和哈希;理解 AEAD 适用场景|P2,中等,35
asymmetric-crypto|非对称加密|Asymmetric Cryptography||非对称密码技术使用公钥和私钥组成的密钥对，可用于签名或密钥协商等目的。|区分签名验证与加密解密;理解公钥可信来源|P2,中等,40
tls|TLS|Transport Layer Security|http,asymmetric-crypto|TLS 在通信双方之间提供加密和完整性，客户端通常通过证书认证服务端。|画出验证证书和建立会话密钥的边界;区分 TLS 和应用层认证
sql-injection|SQL 注入|SQL Injection|sql-where|当外部输入被解释成 SQL 结构时，可能改变查询或写入语义。|识别危险的拼接边界;核验参数化和动态字段允许列表
endpoint-authz|接口权限校验|Server-side Endpoint Authorization|authorization,api-contract|服务端在每次敏感请求校验主体、动作和目标资源，避免仅依赖页面导航控制。|为资源属主写权限测试;区分接口角色和数据访问范围
input-validation|参数校验|Input Validation|api-contract|参数校验在可信边界验证数据类型、格式、数量和业务允许范围。|划分输入约束与业务不变量;为错误路径设计一致响应
upload-security|文件上传安全|Secure File Upload|file-transfer,endpoint-authz|上传校验应结合文件大小和内容、命名、访问控制及存储隔离。|设计限制和隔离流程;验证上传后静态资源访问策略
secret-protection|敏感信息保护|Sensitive Information Protection||敏感信息需要在采集、存储、传输和日志记录阶段分别控制。|分类密码、令牌和个人信息;为日志配置脱敏策略
api-key|API Key 管理|API Key Management|secret-protection|API Key 应存放在服务端受控配置中，按用途限制权限并支持轮换和撤销。|区分服务密钥和用户凭据;验证密钥不进入前端构建产物
audit-log|操作审计|Audit Logging|authorization|审计记录主体、操作、目标和结果，用于追踪关键访问和数据变更。|选择审计事件和保留期限;避免包含凭据明文
`)
