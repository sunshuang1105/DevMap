import { defineTopics } from '../defineTopics'
export const java = defineTopics('java', ['P1','基础',35], `
jdk-jre-jvm|JDK、JRE、JVM|JDK, JRE and JVM||JVM 执行字节码，运行环境还提供类库，JDK 增加编译器等开发工具。|识别 javac 与 java 的职责;区分历史 JRE 分发与模块化运行时|P0,基础,35
java-compile|Java 程序编译与运行|Java Compilation and Execution|jdk-jre-jvm|源文件通常编译为 class 字节码，JVM 加载类后从入口方法启动。|用 javac 与 java 运行最小示例;定位编译错误与运行时异常|P0,基础,35
java-primitives|Java 基本数据类型|Java Primitive Types|java-compile|Java 基本类型包括整数、浮点数、字符与布尔值，各有固定语义和转换规则。|区分 int 和 long 溢出;理解浮点舍入和自动装箱|P0,基础,30
java-reference|Java 引用数据类型|Java Reference Types|java-compile|对象、数组和接口变量保存引用，null 表示它当前不引用对象。|比较引用相等和对象相等;追踪赋值后的共享引用|P0,基础,30
java-variables|Java 变量与常量|Java Variables and Constants|java-primitives|变量有作用域和类型，局部变量使用前需赋值。|声明局部与成员变量;分辨 final 引用与对象是否可变
java-operators|Java 运算符|Java Operators|java-variables|运算符规定如何运算、比较和连接条件，整数与浮点除法结果不同。|验证整数除法;验证 && 短路与副作用
java-control-flow|Java 流程控制|Java Control Flow|java-operators|分支选择路径，循环按条件或集合遍历重复操作。|用循环遍历订单;识别提前返回、break 和 continue|P0,基础,35
java-arrays|Java 数组|Java Arrays|java-reference,java-control-flow|数组长度固定且由下标访问，元素类型在运行时也有约束。|创建与遍历数组;解释数组越界和二维数组
java-string|Java String|Java String|java-reference|String 表示不可变文本，可共享实例，但文本比较应使用内容相等。|对比 equals 和 ==;解释子串与拼接
java-stringbuilder|StringBuilder|StringBuilder|java-string|StringBuilder 用可变缓冲区累积字符，适合在同一线程中进行多次拼接。|将循环拼接改为 append;区分 String 和 StringBuilder
java-access|包与访问修饰符|Java Packages and Access Modifiers|java-compile|包为类提供命名空间，访问修饰符划分 API 与实现边界。|区分 public、protected、默认与 private;解释 import 不复制代码
java-classes|Java 类与对象|Classes and Objects|java-reference|类描述字段与行为，对象是运行期创建的实例。|为订单创建类型和实例;区分实例身份与内容|P0,基础,40
java-constructor|构造方法|Java Constructors|java-classes|构造方法在创建对象时初始化状态，可通过 this 或 super 委托。|定义构造器保持对象有效;验证默认构造器何时存在
java-members|成员变量与成员方法|Fields and Methods|java-classes|成员变量保存状态，成员方法读取或更新该状态并表达对象的行为。|区分局部变量和字段;为订单定义可验证的方法
java-static|Java static|Static Members|java-members|静态成员属于类，可在没有实例时访问。|区分类级和实例级状态;避免在静态对象中保存请求数据
java-final|Java final|Final Modifier|java-members|final 对变量限制再次赋值，对方法或类限制重写或继承。|解释 final 引用仍可指向可变对象;比较三种使用位置
java-inheritance|Java 继承|Java Inheritance|java-classes|子类扩展父类的状态或行为，同时受访问权限与单继承约束。|为共享行为设计父类;判断何时组合比继承合适|P0,基础,35
java-this-super|this 与 super|This and Super|java-constructor,java-inheritance|this 指向当前实例，super 用于访问父类成员或调用父类构造器。|区分字段遮蔽与父类方法调用;追踪对象初始化顺序
java-encapsulation|Java 封装|Encapsulation|java-members,java-access|封装限制外部对状态的修改，让对象通过约定的方法维护业务约束。|避免提供无条件的 setter;保护订单状态迁移
java-polymorphism|Java 多态|Java Polymorphism|java-inheritance|父类或接口引用调用可重写方法时，实例类型决定实际行为。|编写两个支付策略实现;解释运行时方法分派|P0,中等,40
java-overload-override|方法重载与重写|Overloading and Overriding|java-polymorphism|重载由参数签名区分，重写替换继承的实例方法实现。|判断编译期重载选取;使用 Override 检查签名
java-interface|Java 接口|Java Interface|java-classes|接口声明调用方可以依赖的能力，实现类提供具体行为。|用接口隔离服务实现;解释默认方法和抽象方法|P0,基础,40
java-abstract|Java 抽象类|Abstract Classes|java-inheritance|抽象类可共享实现和状态，但不能直接实例化。|比较抽象类和接口;为模板方法选择合适抽象
java-generics|Java 泛型|Java Generics|java-reference|泛型用类型参数表达容器或方法约束，能在编译期发现多数类型误用。|用 List 的类型参数避免强转;解释通配符读写边界|P0,中等,45
java-enum|Java 枚举|Java Enum|java-classes|枚举表示有限且具名的值集合，也可包含字段和方法。|建模订单状态;避免依赖 ordinal 作为持久化契约
java-annotations|Java 注解|Java Annotations|java-classes|注解将元数据附着到声明或类型，处理时机由保留策略和使用方决定。|理解 Target 和 Retention;区分标注与执行逻辑
java-reflection|Java 反射|Java Reflection|java-classes|反射在运行期检查类、字段、注解和方法，可支持框架装配。|查看类的元数据;理解访问限制和运行时错误|P2,中等,45
java-lambda|Lambda 表达式|Java Lambda Expressions|java-interface|Lambda 用简短语法提供函数式接口的实现，捕获的局部变量需实际不可变。|将比较器改写成 Lambda;识别目标类型
java-stream|Stream API|Java Stream API|java-lambda,java-collection|Stream 把集合等数据源转换成惰性处理流水线，由终止操作触发。|组合 filter、map 与 collect;区分集合和流
java-optional|Optional|Optional|java-generics|Optional 在返回值中显式表示可能缺失，便于组合默认值和异常处理。|比较 orElse 与 orElseGet;避免盲目调用 get
java-exceptions|Java 异常处理|Java Exception Handling|java-compile|异常沿调用栈传播，catch、finally 与资源语句用于处理失败及清理。|区分受检和非受检异常;设计可定位的错误信息|P0,中等,40
java-io|Java IO|Java I/O|java-exceptions|输入输出围绕字节、字符与流组织，缓冲可以减少底层读写次数。|选择字节流与字符流;使用 try-with-resources
java-files|Java 文件操作|Java File Operations|java-io|Path 与 Files 提供路径操作、读写和文件属性查询。|读取配置文本;显式处理编码和文件关闭
java-serialization|Java 序列化与反序列化|Java Serialization and Deserialization|java-io|序列化将对象状态转换为可传输或持久化的表示。|比较 JSON 与原生对象序列化;避免反序列化不可信对象流|P2,中等,40
java-collection|Collection|Java Collection|java-generics|Collection 定义一组元素的常见操作，List 与 Set 扩展不同语义。|选择顺序集合与去重集合;区分 Collection 和 Collections|P0,基础,35
java-list|List|Java List|java-collection|List 保持相对位置，通常允许重复元素，并提供按下标访问。|比较按下标读取和迭代;用接口接收具体实现
java-arraylist|ArrayList|Java ArrayList|java-list,java-arrays|ArrayList 以可扩展数组存储元素，尾部追加通常比中间插入便宜。|解释扩容与摊还成本;选择适合随机读取的列表
java-linkedlist|LinkedList|Java LinkedList|java-list,linked-list|LinkedList 以双向链表实现 List 和 Deque，按下标定位通常需要遍历。|比较随机访问与两端操作;区分定位节点和修改链接
java-set|Java Set|Java Set|java-collection|Set 以集合语义去重，不承诺所有实现都按插入顺序返回。|按需求选择有序和无序实现;定义重复的判断方式
java-hashset|HashSet|Java HashSet|java-set,hash-map|HashSet 依靠哈希和相等关系避免重复元素。|为值对象实现 equals 与 hashCode;避免在集合中修改参与哈希的字段
java-map|Java Map|Java Map|java-generics|Map 保存键到值的映射，键唯一，Map 不继承 Collection。|按业务 ID 建索引;区分读取不存在键和读取 null
java-hashmap|HashMap|Java HashMap|java-map,hash-map|HashMap 根据键的哈希定位桶，再用相等规则识别键，不提供线程安全保证。|解释哈希冲突;验证修改键对象的影响|P1,中等,40
java-concurrenthashmap|ConcurrentHashMap|ConcurrentHashMap|java-hashmap,java-threads|ConcurrentHashMap 支持并发读写，并提供原子复合操作。|用 computeIfAbsent 替代检查后写入;理解快照和遍历语义|P2,进阶,45
java-iterator|Iterator|Java Iterator|java-collection|Iterator 通过 hasNext 和 next 逐个读取元素，部分实现允许通过迭代器删除。|安全遍历并删除元素;避免遍历期间任意修改源集合
java-collection-sort|集合排序|Java Collection Sorting|java-list,java-lambda|比较器定义列表中对象的顺序，可组合多个字段和空值规则。|排序分页结果示例;验证比较器的传递性
jvm-memory|JVM 内存结构|JVM Runtime Data Areas|jdk-jre-jvm|JVM 运行时区分线程共享和线程私有的运行数据区。|识别堆、栈和方法区概念;区分 JVM 规范与 HotSpot 实现|P2,中等,45
jvm-heap-stack|JVM 堆与栈|JVM Heap and Stack|jvm-memory|堆通常容纳对象，虚拟机栈保存每次方法调用的栈帧。|追踪方法调用和引用;区分栈溢出与堆内存不足|P2,中等,35
jvm-class-loading|类加载机制|JVM Class Loading|java-compile|类通过加载、链接和初始化进入运行时，类加载器身份参与类型标识。|判断触发初始化的操作;理解类加载委派|P3,进阶,45
jvm-gc|垃圾回收|JVM Garbage Collection|jvm-memory|垃圾回收根据可达性回收不再使用的对象，具体停顿与算法依实现而异。|识别 GC Roots;结合日志区分回收频率与停顿|P2,进阶,50
java-threads|Java 多线程|Java Multithreading|java-classes,process-thread|Java 提供线程与并发库，用于在共享数据环境中执行多个任务。|对比 start 与 run;验证并发写入共享变量的风险|P2,中等,45
java-synchronized|synchronized|Synchronized Monitor|java-threads|synchronized 使用监视器提供互斥及相关的内存可见性保证。|选择正确锁对象;解释同步范围影响|P2,中等,35
java-volatile|volatile|Volatile Fields|java-threads|volatile 为读写提供可见性与次序保证，但通常不使复合操作原子化。|用停止标志演示可见性;对比 i++ 的原子性|P2,进阶,40
java-lock|Java Lock|Java Lock|java-threads|Lock 提供显式加锁、解锁以及可选的尝试或可中断获取。|在 finally 中释放锁;比较显式锁与监视器|P2,进阶,45
java-thread-pool|Java 线程池|Java Thread Pool|java-threads|线程池复用并限制线程数，队列和拒绝策略控制拥塞行为。|区分有界队列和无界队列;为 I/O 任务设计拒绝策略|P2,进阶,50
java-completable|CompletableFuture|CompletableFuture|java-thread-pool,java-lambda|CompletableFuture 表达可组合的异步任务与异常完成。|组合独立任务;指定执行器与异常处理|P2,进阶,45
java-threadlocal|ThreadLocal|ThreadLocal|java-threads|ThreadLocal 为每个线程保存独立值，在复用线程时需明确清理。|验证不同线程的隔离;避免跨请求上下文残留|P3,进阶,40
`)
