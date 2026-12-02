import { defineTopics } from '../defineTopics'
export const mysql = defineTopics('mysql', ['P0','基础',35], `
database|数据库是什么|Database||数据库按数据模型组织持久化内容，并提供读取、修改和一致性管理。|区分数据库和普通文件;说明订单持久化为何需要约束
relational-db|关系型数据库|Relational Database|database|关系模型用表、行及列组织数据，并通过键、约束和查询关联记录。|用用户与订单建模;区分记录和关系
nonrelational-db|非关系型数据库|Non-relational Database|database|非关系型数据库包含键值、文档、图等多种模型，选型取决于访问模式。|比较关系模型和文档模型;说明非关系数据库并非一种统一能力|P2,中等,30
db-instance|数据库实例|Database Instance|database|数据库实例指运行中的数据库服务进程及配置，可能管理多个数据库。|区分实例、数据库和连接;定位端口与实例
db-table|数据库与数据表|Database and Table|relational-db|数据库可作为表和其他对象的命名空间，一张表定义同类记录结构。|定位实例下的数据库和表;设计订单表和用户表
db-row-column|行与列|Rows and Columns|db-table|行表示一条记录，列定义一个字段的名称、类型和可用约束。|读懂 SELECT 的行列结果;区分字段缺失和 NULL
sql-types|SQL 数据类型|SQL Data Types|db-row-column|字段类型约束可存数据并影响精度、范围和排序，金额常用定点类型。|比较 DECIMAL 与浮点数;为时间和文本选择可用类型
primary-key|主键|Primary Key|db-row-column|主键唯一且非空，用于稳定标识一行，可由单列或多列组成。|设计订单主键;对比自然键与代理键
foreign-key|外键|Foreign Key|primary-key|外键约束引用的记录必须存在，删除更新行为由约束策略决定。|构建订单对用户的引用;比较限制和级联
unique-constraint|唯一约束|Unique Constraint|db-row-column|唯一约束阻止重复键值，含 NULL 的行为需按数据库规则理解。|为用户名添加唯一约束;辨认应用校验与数据库保障
default-constraint|默认值|Default Value|sql-types|插入时未提供指定列，数据库可以按定义填充默认值。|测试缺失值和显式 NULL;选择状态字段默认值
not-null|非空约束|Not Null Constraint|db-row-column|非空约束禁止列存储 NULL，但不会自动禁止空字符串。|为必要字段声明约束;区分 NULL 和空值
normalization|数据库范式|Database Normalization|primary-key,foreign-key|范式通过函数依赖组织表结构，减少冗余和更新异常。|从重复地址示例拆表;解释反范式的读写权衡|P1,中等,40
sql-create|CREATE|SQL CREATE|db-table,sql-types|CREATE 创建数据库对象，例如带字段和约束的表。|创建样例表;读懂 DDL 的默认值和主键
sql-insert|INSERT|SQL INSERT|sql-create|INSERT 按字段列表为表新增一条或多条记录。|插入一条订单;识别唯一约束和字段类型错误
sql-select|SELECT|SQL SELECT|db-row-column|SELECT 按投影和来源生成查询结果，未指定排序时不应依赖结果顺序。|选择必要字段;使用列和表别名
sql-where|WHERE|SQL WHERE|sql-select|WHERE 在分组之前筛选行，比较 NULL 通常需要 IS NULL。|组合 AND、OR 与范围;测试空值过滤
sql-update|UPDATE|SQL UPDATE|sql-where|UPDATE 修改满足条件的行，缺少过滤条件可能影响整表。|先用相同条件查询影响范围;修改单条状态并核对
sql-delete|DELETE|SQL DELETE|sql-where|DELETE 删除匹配记录，关联约束可限制或触发级联行为。|在样例事务中验证条件删除;区分物理删除与软删除
sql-order|ORDER BY|SQL ORDER BY|sql-select|ORDER BY 明确结果排序，可添加唯一字段使同值时的顺序稳定。|实现时间逆序列表;用 ID 作为同值补充排序
sql-aggregate|SQL 聚合函数|SQL Aggregate Functions|sql-select|COUNT、SUM、AVG 等函数把多行值汇总成结果，可按组聚合。|对比 COUNT(*) 和 COUNT(列);计算订单总额
sql-group|GROUP BY|SQL GROUP BY|sql-aggregate|GROUP BY 使用键将行分组，输出每个分组的聚合统计。|统计每个用户的订单数量;解释非聚合列约束
sql-having|HAVING|SQL HAVING|sql-group|HAVING 用于过滤分组结果，例如保留总额超过阈值的分组。|区分 WHERE 和 HAVING;按聚合结果筛选
sql-limit|LIMIT|MySQL LIMIT|sql-order|MySQL 的 LIMIT 限制返回记录数，并可配合偏移量分页。|读取固定数量的结果;解释大偏移的代价
sql-inner-join|INNER JOIN|SQL INNER JOIN|sql-select,primary-key|INNER JOIN 返回满足连接条件的行组合，无法匹配的行不会进入结果。|查询用户及其订单;识别多对一带来的行数变化
sql-left-join|LEFT JOIN|SQL LEFT JOIN|sql-inner-join|LEFT JOIN 保留左表行，并用 NULL 填充未匹配的右表字段。|查找没有订单的用户;对比 ON 和 WHERE 条件
sql-right-join|RIGHT JOIN|SQL RIGHT JOIN|sql-left-join|RIGHT JOIN 保留右表行，可通过交换表顺序表达为 LEFT JOIN。|重写等价查询;验证未匹配行的 NULL 字段
sql-subquery|SQL 子查询|SQL Subquery|sql-select|子查询作为另一个语句的条件、表或标量输入，相关子查询依赖外层行。|对比 EXISTS 和连接;检查子查询结果的形状|P1,中等,40
sql-multitable|多表关联|Multi-table Joins|sql-inner-join,foreign-key|多表关联借助业务键组合多个实体，关系基数决定结果是否重复。|分析用户、订单和订单项的行数;防止错误关联键
sql-pagination|SQL 分页查询|SQL Pagination|sql-limit|分页可按偏移或游标读取分段结果，需要一致的排序规则。|比较偏移分页与游标;验证并发新增后的翻页结果
mysql|MySQL|MySQL|relational-db|MySQL 提供关系型数据管理、SQL 接口与可配置存储引擎。|连接指定实例并定位数据库;区分服务、引擎与客户端工具
mysql-engine|MySQL 存储引擎|MySQL Storage Engine|mysql|存储引擎决定表的底层存储、并发和事务等能力。|查看表使用的引擎;对比引擎与 SQL 接口|P2,中等,40
innodb|InnoDB|InnoDB|mysql-engine|InnoDB 支持事务与崩溃恢复，表记录按聚簇索引组织。|识别引擎的事务特性;区分数据页和索引页概念|P2,进阶,45
db-index|数据库索引|Database Index|sql-where|索引以空间与写入维护开销换取更高效的查找、排序或约束检查。|比较有索引和无索引的访问路径;识别过滤选择性|P1,中等,45
b-plus-tree|B+ 树|B+ Tree|db-index|B+ 树通过多路分支降低高度，叶节点的顺序组织适合范围查找。|绘制查找与范围扫描;比较二叉树和多路树|P2,进阶,45
clustered-index|InnoDB 聚簇索引|InnoDB Clustered Index|innodb,db-index|InnoDB 的聚簇索引叶节点保存整行，通常以主键作为聚簇键。|理解主键选择对记录组织的影响;区分行地址与主键|P2,进阶,45
secondary-index|InnoDB 二级索引|InnoDB Secondary Index|clustered-index|InnoDB 二级索引条目包含索引列与主键，可通过主键回到聚簇索引读取完整列。|解释回表发生在何时;比较索引列和查询投影|P2,进阶,45
composite-index|联合索引|Composite Index|db-index|联合索引按列顺序组合排序，列的顺序影响访问和排序能力。|针对典型查询选择索引列;根据条件验证是否使用索引|P1,中等,45
leftmost-prefix|最左前缀原则|Leftmost Prefix of Composite Index|composite-index|联合索引的前导列限制可直接定位的键范围，实际计划仍取决于优化器。|比较不同前导条件;通过 EXPLAIN 验证而不是机械背诵|P2,进阶,45
covering-index|索引覆盖|Covering Index|secondary-index|当索引包含查询所需的列时，某些查询可减少额外的行查找。|用相同过滤和不同投影对比;理解覆盖是一种查询与索引关系|P2,进阶,40
sql-explain|EXPLAIN|MySQL EXPLAIN|mysql,db-index|EXPLAIN 描述优化器选择的访问路径、连接顺序和估算，不等同于实测耗时。|读取 key、rows 和访问类型;用可复现数据验证差异|P1,中等,45
sql-optimize|SQL 性能优化|SQL Performance Tuning|sql-explain|SQL 优化从测量、执行计划和数据分布入手，改写查询或索引后需要复测。|找出昂贵的扫描和连接;验证延迟与写入影响|P2,进阶,55
db-transaction|数据库事务|Database Transaction|sql-insert,sql-update|事务将相关操作组合成一个提交或回滚的工作单元。|验证转账操作可同时完成或回滚;理解自动提交|P0,中等,45
acid|ACID|ACID Properties|db-transaction|ACID 从原子性、一致性、隔离性和持久性描述事务保障。|用转账解释四项性质;区分业务不变量与事务机制|P1,中等,40
db-isolation|事务隔离级别|Transaction Isolation Levels|acid|隔离级别影响事务间能够观察的变化，具体锁和快照行为取决于数据库。|用双连接复现读取差异;查询实际隔离设置|P1,进阶,50
dirty-read|脏读|Dirty Read|db-isolation|脏读指事务看见其他事务尚未提交的变动，后者可能回滚。|用双连接验证可见性;区分未提交与已经提交
nonrepeatable-read|不可重复读|Non-repeatable Read|db-isolation|同一事务重复读取同一条记录时，可能看见别的事务提交后的不同值。|构造两次读取;比较快照读与锁定读
phantom-read|幻读|Phantom Read|db-isolation|同一事务重复查询范围时，符合条件的行集合可能因其他事务操作而变化。|设计范围谓词验证场景;区分范围变化和同一行的值变化
mvcc|MVCC|Multi-version Concurrency Control|db-isolation,innodb|MVCC 允许读操作按可见性规则访问版本，降低读写冲突。|区分快照与当前读取;理解历史版本保留成本|P2,进阶,55
db-lock|数据库锁|Database Locks|db-transaction|锁协调并发访问，粒度和持有时间影响吞吐及等待。|定位阻塞事务;区别共享、排他和意向锁|P2,进阶,50
db-deadlock|数据库死锁|Database Deadlock|db-lock|事务循环等待彼此持有的资源时可能死锁，需要回滚和业务重试。|识别循环等待;按固定资源顺序减少死锁|P2,进阶,45
db-pool|数据库连接池|Database Connection Pool|db-instance|连接池复用数据库连接并约束并发，超时配置决定等待与失败边界。|观察借用和归还;区别连接超时与 SQL 超时|P1,中等,35
db-backup|数据库备份与恢复|Database Backup and Restore|db-instance|备份保留可恢复的数据副本，实测恢复才能确认覆盖范围和可用性。|比较逻辑与物理备份;用独立环境演练恢复|P2,进阶,45
mysql-replication|MySQL 主从复制|MySQL Replication|mysql,db-transaction|复制将主库变更传播到副本，异步复制可能出现延迟和读到旧值。|观察复制延迟;区分复制、副本读取和备份|P3,进阶,55
`)
