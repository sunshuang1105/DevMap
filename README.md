# DevMap · 全栈技术知识地图

DevMap 是一个本地运行的学习工具。你可以在知识图谱里查看前置依赖，按阶段制定学习计划，再在知识学习工作台阅读讲解、向 AI 导师追问、做练习和记录笔记。

## 功能与页面

| 功能 | 入口 | 用途 |
| --- | --- | --- |
| 知识图谱 | `#/map`、`#/backend-map`、`#/client-map`、`#/agent-map`、`#/fullstack-map` | 展开知识簇、搜索节点、查看依赖，在全局探索、阶段路线和专注学习之间切换 |
| 知识清单与统计 | `#/topics`、`#/overview`、`#/progress`、`#/activity` | 按条件筛选知识点，查看掌握进度与学习记录 |
| 系统运行流程 | `#/system-flow` | 查看 Web 全栈业务、Electron 文件读取、移动端登录、Agent 工具调用与任务流、MCP、Coding Agent 及 RAG 问答 |
| 学习计划 | `#/study-plan` | 创建计划、按可用时间排期、查看今日任务、记录反馈和安排复习 |
| AI 用量与设置 | `#/ai-settings` | 查看模型配置状态、用量和每日预算，控制自动生成及深度讲解 |

点击任意知识点可打开**知识学习工作台**。其中有四种讲解模式（快速概览、系统讲解、深度学习、面试专项），还可选中文本向导师追问、生成练习并将回答或错题追加到 Markdown 笔记。完成任务时可单独选择是否更新知识掌握状态。右上角可以切换全站深浅主题。

客户端提供 Electron、Tauri、Android、iOS、React Native 和 Flutter 路线。Agent 开发提供从聊天到 Agent、Coding Agent 和个人自动化助手路线。在「学习路线」页面可直接按该路线生成计划。两张地图共享通用节点及其学习状态；版本敏感的知识可在工作台的「官方资料与版本」核对适用范围。

## 本地启动

需要 **Node.js 24** 和 npm。以下命令以 Windows PowerShell 为例，macOS 和 Linux 可以使用 `npm`。

```powershell
npm.cmd ci
```

开发时分别在两个终端运行以下命令。

```powershell
# 终端 1 · API，默认监听 127.0.0.1:8787
npm.cmd run dev:api
```

```powershell
# 终端 2 · 前端，默认监听 127.0.0.1:5173
npm.cmd run dev
```

浏览器打开 [DevMap 开发地址](http://127.0.0.1:5173/)。端口被占用时，以终端实际输出为准。Vite 将同源 `/api` 请求代理给本机 Express。后端源码修改后，重启 `dev:api` 重新构建并加载。

初次体验可以先启动前端，使用图谱、计划与笔记。启动 API 但尚未填写模型配置时，AI 页面会提示模型未配置。「HTML 文档结构」「Electron IPC 通信」「Tool Calling」「Agent Loop」等节点有内置教程。

### 配置模型

首次配置时，从 [配置模板](.env.example) 创建 `.env`。已有 `.env` 时，直接编辑已有文件。

```powershell
Copy-Item .env.example .env
```

| 字段 | 填写内容 |
| --- | --- |
| `AI_BASE_URL` | 模型供应商提供的 OpenAI Compatible 基础地址，保留供应商要求的版本路径，服务端会追加 `/chat/completions` |
| `AI_API_KEY` | 模型服务密钥，仅填写在后端 `.env` |
| `AI_MODEL` | 供应商控制台显示的模型 ID |

保存后重启 API，在「AI 用量与设置」查看配置状态，再打开一个知识点验证讲解。配置状态表示后端已读取配置，生成成功后才能确认模型连通。密钥和本地数据库目录均已列入 Git 忽略规则。

- 设置 `AI_TOKEN_PARAMETER=omit` 可省略请求中的输出长度参数，由供应商决定输出上限。此时「最大输出」只用于本地预算预估。若供应商要求 `max_tokens`，设置 `AI_TOKEN_PARAMETER=max_tokens`。若流式接口无法返回用量，设置 `AI_STREAM_USAGE=false`。用 `AI_STREAM=false` 可改为完整响应。
- `AI_ENABLE_THINKING` 可覆盖支持该参数的模型设置。留空时，DevMap 对百炼业务空间的 `qwen3.7-plus` 默认关闭思考模式，给短讲解留出正文输出空间。
- 自动生成、最大输出、每日调用次数和 Token 预算可在「AI 用量与设置」调整。已知用量采用供应商返回的数据，未知用量按预留额度计入本地预算。实际费用以供应商账单为准。

### 构建并运行

```powershell
npm.cmd run build
npm.cmd start
```

构建会生成前端 `dist/` 和后端 `dist-server/`。Express 同源提供网站和 API，默认打开 [DevMap 构建版](http://127.0.0.1:8787/)。本项目面向本机个人使用，服务绑定回环地址，并校验 Host 和 Origin。公开部署需要添加身份认证、用户级数据隔离与用量控制。

## 数据与备份

| 数据 | 存储位置 | 备份方式 |
| --- | --- | --- |
| 学习状态、学习记录、知识笔记、计划与复习记录 | 浏览器 `localStorage` | 学习计划 → 学习数据 → 导出学习数据。需要恢复时，在目标地址导入 |
| 学习导航偏好、独立轮次反馈与主题 | 浏览器 `localStorage` | 平时使用同一浏览器和访问地址 |
| AI 讲解、对话、练习、答题记录、用量及设置 | `.devmap-data/learning.sqlite`，可通过 `DEVMAP_DB_PATH` 修改 | 先停止后端，再复制数据库文件 |

浏览器按来源保存数据。切换开发端口、构建端口，或在 `localhost` 和 `127.0.0.1` 之间切换时，浏览器会使用对应来源下的学习记录。

AI 讲解按知识点 ID、讲解模式、提示词版本和知识目录版本缓存。再次打开相同讲解会读取缓存，重新生成成功后才会替换旧内容。导师聊天按知识点保存，发给模型的上下文包含当前主题、讲解片段、选区及有限的近期消息。

## 项目结构

前端使用 Vue 3、TypeScript、Vite、Vue Router、Pinia 和 D3 Force。后端使用 Node.js、Express 和 SQLite。

| 路径 | 内容 |
| --- | --- |
| [`src/data/knowledge/`](src/data/knowledge/) | 知识注册中心、图谱分组和业务场景 |
| [`src/engines/`](src/engines/) | 前置依赖排序、学习推荐、排期和复习引擎 |
| [`src/components/knowledge/workbench/`](src/components/knowledge/workbench/) | 讲解、导师对话、练习和反馈组件 |
| [`src/services/`](src/services/) | 前端 API 客户端和学习数据持久化 |
| [`server/ai/`](server/ai/) | 模型调用、提示词、预算与 SQLite 存储 |
| [`tests/`](tests/) | 知识目录、学习计划与 AI 接口测试 |

### 扩充知识目录

1. 在 [知识目录](src/data/knowledge/) 中补充条目。后端、共用主题和 AI 目录由 `defineTopics.ts` 解析，新目录文件需加入 `registry.ts`。
2. 在 `src/data/modules.ts` 添加模块，在 `memberships.ts` 和 `mapDefinitions.ts` 配置图谱归属。跨图谱共享知识点时引用同一个稳定 ID，笔记和计划也用该 ID 关联。
3. 将强前置知识写入知识点定义，方向为「前置知识 → 当前知识」。在 `relations.ts` 配置推荐、关联或组成关系，在 `scenarios.ts` 编排业务步骤。
4. 如需调整学习阶段和完成标准，编辑 [`learningRoutes.ts`](src/data/learningRoutes.ts)。更新后运行测试，检查知识 ID、关系引用和前置循环。

## 检查命令

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
```

自动化测试覆盖知识点与依赖校验、路线推荐、计划排期、学习数据迁移，以及 AI 流式输出、缓存、取消、练习判分和 SQLite 持久化。AI 测试使用本地兼容接口，运行测试无需 API 密钥。

