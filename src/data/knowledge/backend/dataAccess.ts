import { defineTopics } from '../defineTopics'
export const dataAccess = defineTopics('data-access', ['P1','中等',35], `
jdbc|JDBC|Java Database Connectivity|mysql,java-exceptions|JDBC 定义 Java 访问关系数据库的接口，具体协议由驱动实现。|从连接执行参数化查询;按顺序管理连接、语句和结果|P0,中等,45
jdbc-driver|数据库驱动|Database Driver|jdbc|驱动将 JDBC 调用转换成数据库协议并把结果映射回 Java 类型。|选择匹配数据库的驱动;检查连接 URL 和驱动依赖
jdbc-connection|Connection|JDBC Connection|jdbc-driver|Connection 代表一次数据库会话，管理事务与语句创建。|调用 commit、rollback 与 close;区分物理连接和池代理
jdbc-statement|Statement|JDBC Statement|jdbc-connection|Statement 执行固定 SQL；传递外部值时应采用参数化接口。|执行固定查询;比较 executeQuery 与 executeUpdate
jdbc-prepared|PreparedStatement|JDBC PreparedStatement|jdbc-statement|PreparedStatement 把 SQL 结构与绑定值分开，使值以数据身份进入查询。|为查询绑定参数;区分值占位和动态列名|P0,中等,40
jdbc-resultset|ResultSet|JDBC ResultSet|jdbc-statement|ResultSet 通过游标逐行读取结果，并以列名或位置访问字段。|读取对象字段;处理 SQL NULL 与 Java 类型
orm|ORM|Object–Relational Mapping|relational-db,data-modeling|ORM 在对象结构与表结构之间建立映射并提供持久化抽象。|比较对象关系与外键;识别额外查询和映射成本
mybatis|MyBatis|MyBatis SQL Mapper|jdbc,mapper-layer|MyBatis 让开发者维护 SQL，并将参数绑定与结果映射交给框架处理。|实现一条 Mapper 查询;区分 SQL 映射与完整 ORM|P0,中等,45
mybatis-plus|MyBatis-Plus|MyBatis-Plus|mybatis|MyBatis-Plus 为常见查询和写入提供扩展，复杂查询仍可维护自定义 SQL。|定位扩展依赖与映射规则;核对生成的查询
mapper-interface|Mapper 接口|MyBatis Mapper Interface|mybatis|Mapper 接口声明可调用的方法，代理根据命名空间和语句映射执行 SQL。|查找方法与语句的对应;定位无效绑定
mapper-xml|Mapper XML|MyBatis XML Mapper|mapper-interface|XML Mapper 将命名空间与 SQL 语句、参数和 ResultMap 配对。|配置查询 ID 与 resultMap;验证可选条件和参数绑定
sql-mapping|SQL 映射|SQL Mapping|mapper-interface|SQL 映射把方法参数、查询模板和返回类型绑定到一个可执行的数据访问操作。|从接口定位真实 SQL;区分参数绑定和字符串替换
base-mapper|BaseMapper|MyBatis-Plus BaseMapper|mybatis-plus|BaseMapper 按实体元数据提供常用单表数据访问方法。|使用主键读取和更新;检查条件不足的操作
crud|CRUD|Create, Read, Update and Delete|sql-select,sql-insert,sql-update,sql-delete|CRUD 概括业务数据的创建、读取、更新和删除操作。|为订单列出四类操作;区分 SQL 行为和业务约束|P0,基础,35
query-wrapper|QueryWrapper|MyBatis-Plus QueryWrapper|base-mapper|QueryWrapper 用条件组合器构建查询约束，字段名和条件值的处理方式不同。|构建安全的可选筛选;避免外部输入直接成为字段或 SQL 结构
lambda-wrapper|LambdaQueryWrapper|MyBatis-Plus LambdaQueryWrapper|query-wrapper|LambdaQueryWrapper 用方法引用表达实体属性，减少硬编码字段字符串。|将普通 Wrapper 改成属性引用;检查实体列映射
pagination-plugin|分页插件|MyBatis-Plus Pagination Plugin|mybatis-plus,sql-pagination|分页插件根据数据库方言改写分页 SQL，通常可另外查询记录总数。|核对方言和拦截器配置;验证复杂语句的总数统计
field-mapping|字段映射|Column-to-Property Mapping|jdbc-resultset,entity|字段映射解决列名、对象属性及空值类型之间的转换。|映射 snake_case 与 camelCase;处理枚举和空值
jpa|JPA 基础|Jakarta Persistence API|orm,entity|JPA 定义关系持久化规范，包括实体映射、查询和持久化上下文。|区分规范与实现;理解实体状态变化|P2,中等,45
hibernate|Hibernate 基础|Hibernate ORM|jpa|Hibernate 是常见持久化实现，管理脏检查、延迟加载和 SQL 生成。|核对真实 SQL;识别延迟加载和 N+1 查询|P2,进阶,45
hikari|HikariCP|HikariCP|db-pool,jdbc|HikariCP 实现 JDBC 连接复用，池容量和超时决定其与数据库的并发交互。|观察连接池等待;规划最大连接数与超时
sql-injection-defense|SQL 注入防护|SQL Injection Prevention|jdbc-prepared|参数化查询区分代码和数据，动态表名等结构部分需采用允许列表。|审查查询构造和绑定;为输入添加防御性测试
`)
