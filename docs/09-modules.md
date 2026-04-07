# HaJiMiCode (Claude Code Local) 功能模块分析

## 项目概述

HaJiMiCode 是 Claude Code 的本地化版本，是一个功能完备的 CLI 工具，基于 **Bun** 运行时和 **Ink** (React-based TUI) 框架开发。

**项目信息：**
- **名称：** claude-code-local
- **版本：** 999.0.0-local
- **运行时：** Bun
- **UI 框架：** Ink (React-based Terminal UI)

---

## 目录结构

```
HaJiMiCode/
├── bin/                    # 可执行入口脚本
├── src/                    # 源代码主目录
│   ├── entrypoints/        # CLI 入口点
│   ├── main.tsx           # 核心业务逻辑
│   ├── screens/           # TUI 界面
│   ├── tools/             # 工具系统 (40+ 工具)
│   ├── commands/          # 命令系统 (50+ 命令)
│   ├── services/         # 服务层
│   ├── plugins/          # 插件系统
│   ├── skills/           # 技能系统
│   ├── state/            # 状态管理
│   ├── ink/              # TUI 渲染引擎
│   ├── utils/            # 辅助工具 (~200+)
│   └── ...
└── docs/                  # 文档
```

---

## 入口文件层级

```
bin/claude-haha (shell脚本)
    │
    ▼
src/entrypoints/cli.tsx (命令行分发器)
    │
    ▼
src/main.tsx (核心业务逻辑)
    │
    ▼
src/replLauncher.jsx → src/screens/REPL.tsx (交互式REPL)
```

### CLI 入口点 (cli.tsx)

**职责：** 命令行分发器，提供多个快速路径以加速启动

| 快速路径 | 功能 |
|---------|------|
| `--version` / `-v` | 打印版本号（零模块加载） |
| `--dump-system-prompt` | 导出系统提示 |
| `--claude-in-chrome-mcp` | Chrome MCP 服务器 |
| `--chrome-native-host` | Chrome 原生主机 |
| `--computer-use-mcp` | 计算机使用 MCP |
| `--daemon-worker` | 守护进程工作线程 |
| `remote-control/rc/remote/sync/bridge` | 远程控制模式 |
| `daemon` | 守护进程 |
| `ps/logs/attach/kill` / `--bg` | 后台会话管理 |
| `new/list/reply` | 模板任务 |
| `environment-runner` | 环境运行器 |
| `self-hosted-runner` | 自托管运行器 |
| `--tmux --worktree` | tmux 工作树模式 |

---

## 功能模块清单

### 1. 核心运行时模块

| 模块 | 路径 | 功能描述 |
|------|------|----------|
| CLI 入口 | `src/entrypoints/cli.tsx` | 命令行分发器，处理各种快速路径 |
| 主入口 | `src/main.tsx` | 核心业务逻辑初始化 |
| REPL 启动器 | `src/replLauncher.tsx` | 启动交互式 REPL |
| REPL 界面 | `src/screens/REPL.tsx` | 主 TUI 交互界面 |
| 初始化 | `src/entrypoints/init.ts` | 应用初始化逻辑 |
| 设置 | `src/setup.ts` | 环境设置和配置 |
| 恢复 CLI | `src/localRecoveryCli.ts` | 恢复模式（简单 REPL） |

### 2. TUI 渲染引擎 (Ink)

位于 `src/ink/`

| 模块 | 路径 | 功能描述 |
|------|------|----------|
| 核心渲染 | `ink/ink.tsx` | Ink 核心渲染器 |
| 组件库 | `ink/components/` | Box, Button, Text, Link 等 UI 组件 |
| 事件系统 | `ink/events/` | 点击、输入、焦点事件处理 |
| 终端 IO | `ink/termio/` | ANSI, CSI, OSC, Parser 等终端协议 |
| Yoga 布局 | `ink/layout/yoga.ts` | Flexbox 布局引擎 |

**Ink 子模块详情：**

- **ink/components/** - UI 组件
  - `App.tsx` - 应用组件
  - `Box.tsx` - 容器组件
  - `Button.tsx` - 按钮组件
  - `Link.tsx` - 链接组件
  - `Spacer.tsx` - 间距组件
  - `Text.tsx` - 文本组件

- **ink/events/** - 事件系统
  - `click-event.ts` - 点击事件
  - `dispatcher.ts` - 事件分发
  - `emitter.ts` - 事件发射
  - `event.ts` - 事件基类
  - `focus-event.ts` - 焦点事件
  - `input-event.ts` - 输入事件

- **ink/termio/** - 终端协议
  - `ansi.ts` - ANSI 转义序列
  - `csi.ts` - 控制序列
  - `dec.ts` - DEC 私有序列
  - `esc.ts` - 转义序列
  - `osc.ts` - 操作系统命令
  - `parser.ts` - 解析器
  - `sgr.ts` - 选择图形再现
  - `tokenize.ts` - 分词器

- **ink/layout/** - 布局引擎
  - `engine.ts` - 布局引擎
  - `geometry.ts` - 几何计算
  - `node.ts` - 布局节点
  - `yoga.ts` - Yoga 布局库绑定

### 3. 命令系统 (Commands)

位于 `src/commands/`，共 **50+ 命令**：

| 命令 | 功能描述 |
|------|----------|
| `/add-dir` | 添加目录到允许列表 |
| `/agents` | 管理 AI 代理 |
| `/branch` | Git 分支操作 |
| `/btw` | 添加备注注释 |
| `/chrome` | Chrome 浏览器集成 |
| `/clear` | 清除缓存或终端 |
| `/color` | 设置颜色主题 |
| `/compact` | 压缩上下文 |
| `/config` | 配置管理 |
| `/context` | 上下文管理 |
| `/copy` | 复制内容到剪贴板 |
| `/cost` | 显示 API 使用成本 |
| `/diff` | Git 差异对比查看 |
| `/doctor` | 诊断环境和问题 |
| `/effort` | 设置任务努力级别 |
| `/env` | 管理环境变量 |
| `/exit` | 退出程序 |
| `/export` | 导出会话记录 |
| `/fast` | 启用快速模式 |
| `/files` | 文件浏览器 |
| `/help` | 显示帮助信息 |
| `/hooks` | 钩子管理 |
| `/ide` | IDE 集成设置 |
| `/login` | 用户登录认证 |
| `/logout` | 用户登出 |
| `/mcp` | MCP 服务器管理 |
| `/memory` | 记忆/历史管理 |
| `/model` | AI 模型选择 |
| `/passes` | 上下文传递 |
| `/plan` | 进入计划模式 |
| `/plugin` | 插件管理 |
| `/rename` | 重命名会话 |
| `/resume` | 恢复之前的会话 |
| `/rewind` | 回溯会话历史 |
| `/session` | 会话管理 |
| `/share` | 分享会话 |
| `/skills` | 技能管理 |
| `/stats` | 统计数据查看 |
| `/status` | 显示当前状态 |
| `/summary` | 生成会话摘要 |
| `/tag` | 会话标签管理 |
| `/tasks` | 任务列表管理 |
| `/theme` | 终端主题设置 |
| `/teleport` | 远程会话传输 |
| `/upgrade` | 检查更新升级 |
| `/usage` | API 使用量查看 |
| `/version` | 显示版本信息 |
| `/vim` | Vim 模式支持 |
| `/voice` | 语音功能控制 |

### 4. 工具系统 (Tools)

位于 `src/tools/`，共 **40+ 工具**，分为以下类别：

#### 4.1 文件操作工具

| 工具 | 功能描述 |
|------|----------|
| **FileReadTool** | 读取文件内容，支持图片处理 |
| **FileWriteTool** | 创建或覆盖文件 |
| **FileEditTool** | 编辑文件（替换、插入、删除） |
| **GlobTool** | 文件模式匹配 (glob) |
| **GrepTool** | 文本内容搜索 |
| **NotebookEditTool** | Jupyter 笔记本编辑 |

#### 4.2 Shell 执行工具

| 工具 | 功能描述 |
|------|----------|
| **BashTool** | 执行 Bash/Shell 命令 |
| **PowerShellTool** | 执行 PowerShell 命令（Windows） |
| **REPLTool** | 交互式 REPL 工具 |

#### 4.3 AI 代理工具

| 工具 | 功能描述 |
|------|----------|
| **AgentTool** | 创建子代理执行复杂任务 |
| **TaskCreateTool** | 创建新任务 |
| **TaskListTool** | 列出所有任务 |
| **TaskGetTool** | 获取任务详情 |
| **TaskUpdateTool** | 更新任务状态 |
| **TaskStopTool** | 停止运行中的任务 |
| **TaskOutputTool** | 获取任务输出 |

#### 4.4 团队协作工具

| 工具 | 功能描述 |
|------|----------|
| **TeamCreateTool** | 创建多代理团队 |
| **TeamDeleteTool** | 删除团队 |
| **SendMessageTool** | 向团队成员发送消息 |
| **EnterPlanModeTool** | 进入计划模式 |
| **ExitPlanModeTool** | 退出计划模式 |
| **EnterWorktreeTool** | 进入工作树模式 |
| **ExitWorktreeTool** | 退出工作树模式 |

#### 4.5 MCP 相关工具 (Model Context Protocol)

| 工具 | 功能描述 |
|------|----------|
| **MCPTool** | 调用 MCP 服务器工具 |
| **ListMcpResourcesTool** | 列出 MCP 资源 |
| **ReadMcpResourceTool** | 读取 MCP 资源内容 |
| **McpAuthTool** | MCP 认证管理 |

#### 4.6 Web 工具

| 工具 | 功能描述 |
|------|----------|
| **WebSearchTool** | 执行网络搜索 |
| **WebFetchTool** | 获取网页内容 |

#### 4.7 其他工具

| 工具 | 功能描述 |
|------|----------|
| **TodoWriteTool** | 创建和管理待办事项 |
| **AskUserQuestionTool** | 向用户提问获取信息 |
| **BriefTool** | 生成会话摘要 |
| **ConfigTool** | 读取/修改配置 |
| **LSPTool** | 语言服务器协议工具 |
| **SkillTool** | 调用技能 |
| **SleepTool** | 延迟执行 |
| **ScheduleCronTool** | 定时任务调度 |
| **ToolSearchTool** | 搜索可用工具 |
| **SyntheticOutputTool** | 合成输出工具 |
| **RemoteTriggerTool** | 远程触发工具 |
| **TungstenTool** | 性能监控工具 |

**内置代理 (Built-in Agents)：**

位于 `src/tools/AgentTool/built-in/`

- `claudeCodeGuideAgent.ts` - Claude Code 使用指南
- `exploreAgent.ts` - 代码探索代理
- `generalPurposeAgent.ts` - 通用代理
- `planAgent.ts` - 计划代理
- `verificationAgent.ts` - 验证代理

### 5. 服务层 (Services)

位于 `src/services/`

#### 5.1 API 服务

| 服务 | 路径 | 功能描述 |
|------|------|----------|
| **claude.ts** | `services/api/claude.ts` | Anthropic Claude API 调用客户端 |
| **client.ts** | `services/api/client.ts` | 通用 HTTP API 请求 |
| **bootstrap.ts** | `services/api/bootstrap.ts` | 启动引导数据获取 |
| **filesApi.ts** | `services/api/filesApi.ts` | 文件操作 API |
| **grove.ts** | `services/api/grove.ts` | Grove 服务集成 |
| **logging.ts** | `services/api/logging.ts` | 日志记录服务 |
| **usage.ts** | `services/api/usage.ts` | API 使用量追踪 |
| **referral.ts** | `services/api/referral.ts` | 推荐系统 |
| **withRetry.ts** | `services/api/withRetry.ts` | 重试机制 |
| **errors.ts** | `services/api/errors.ts` | API 错误处理 |

#### 5.2 MCP 服务 (Model Context Protocol)

| 服务 | 路径 | 功能描述 |
|------|------|----------|
| **client.ts** | `services/mcp/client.ts` | MCP 协议客户端实现 |
| **config.ts** | `services/mcp/config.ts` | MCP 服务器配置管理 |
| **auth.ts** | `services/mcp/auth.ts` | MCP 认证管理 |
| **oauthPort.ts** | `services/mcp/oauthPort.ts` | OAuth 端口处理 |
| **xaa.ts** | `services/mcp/xaa.ts` | 扩展代理访问 (XAA) |
| **claudeai.ts** | `services/mcp/claudeai.ts` | Claude.ai MCP 集成 |
| **utils.ts** | `services/mcp/utils.ts` | MCP 工具函数 |
| **types.ts** | `services/mcp/types.ts` | MCP 类型定义 |

#### 5.3 OAuth 服务

| 服务 | 路径 | 功能描述 |
|------|------|----------|
| **client.ts** | `services/oauth/client.ts` | OAuth 认证流程客户端 |
| **crypto.ts** | `services/oauth/crypto.ts` | OAuth 加密工具 |

#### 5.4 LSP 服务 (Language Server Protocol)

| 服务 | 路径 | 功能描述 |
|------|------|----------|
| **LSPClient.ts** | `services/lsp/LSPClient.ts` | LSP 协议客户端 |
| **manager.ts** | `services/lsp/manager.ts` | LSP 服务器管理器 |
| **config.ts** | `services/lsp/config.ts` | LSP 配置 |

#### 5.5 分析服务

| 服务 | 路径 | 功能描述 |
|------|------|----------|
| **analytics/sink.ts** | 分析收集器 | 事件数据收集 |
| **growthbook.js** | 特性开关服务 | GrowthBook 功能开关 |
| **analytics/** | 分析相关 | 事件追踪 |

#### 5.6 其他服务

| 服务 | 路径 | 功能描述 |
|------|------|----------|
| **awaySummary.ts** | 离开摘要服务 | 离开时生成摘要 |
| **notifier.ts** | 通知服务 | 系统通知 |
| **vcr.ts** | VCR 服务 | 视频/会话录制 |

### 6. 插件系统 (Plugins)

位于 `src/plugins/` 和 `src/utils/plugins/`

| 模块 | 功能描述 |
|------|----------|
| **插件加载器** | `utils/plugins/pluginLoader.ts` - 插件发现和加载 |
| **内置插件** | `plugins/bundled/` - 内置插件 |
| **LSP 集成** | `lspPluginIntegration.ts` - LSP 插件支持 |
| **MCP 集成** | `mcpPluginIntegration.ts` - MCP 插件支持 |
| **插件市场** | `marketplaceManager.ts` - 插件市场管理 |
| **官方插件** | `officialMarketplace.ts` - 官方插件列表 |

**插件管理命令：** `/plugin`

### 7. 技能系统 (Skills)

位于 `src/skills/`

| 技能 | 功能描述 |
|------|----------|
| **verify** | 代码验证技能 |
| **claudeApi** | Claude API 调用技能 |
| **claudeApiContent** | Claude API 内容处理 |
| **claudeInChrome** | Chrome 浏览器集成技能 |
| **debug** | 调试助手技能 |
| **loop** | 循环执行技能 |
| **remember** | 记忆存储技能 |
| **scheduleRemoteAgents** | 远程代理调度技能 |
| **simplify** | 内容简化技能 |
| **skillify** | 技能化工具 |
| **stuck** | 卡住处理技能 |
| **updateConfig** | 配置更新技能 |
| **verifyContent** | 内容验证技能 |
| **batch** | 批处理技能 |
| **keybindings** | 快捷键技能 |

**技能目录：** `skills/bundled/`

### 8. 桥接/远程模式 (Bridge)

位于 `src/bridge/`

| 模块 | 功能描述 |
|------|----------|
| **bridgeMain.ts** | 桥接主逻辑 |
| **bridgeApi.ts** | 桥接 API 接口 |
| **bridgeConfig.ts** | 桥接配置管理 |
| **bridgeMessaging.ts** | 桥接消息传递 |
| **replBridge.ts** | REPL 桥接 |
| **sessionRunner.ts** | 远程会话运行器 |
| **initReplBridge.ts** | REPL 桥接初始化 |
| **bridgeUI.ts** | 桥接 UI |
| **bridgeDebug.ts** | 桥接调试 |
| **bridgeEnabled.ts** | 桥接启用检查 |
| **bridgePointer.ts** | 桥接指针 |
| **codeSessionApi.ts** | 代码会话 API |
| **createSession.ts** | 创建会话 |
| **inboundMessages.ts** | 入站消息处理 |
| **pollConfig.ts** | 配置轮询 |
| **jwtUtils.ts** | JWT 工具 |
| **workSecret.ts** | 工作密钥 |
| **trustedDevice.ts** | 信任设备管理 |

**CLI 命令：** `claude bridge` / `claude remote` / `claude rc`

### 9. 远程/协作模式

位于 `src/remote/` 和 `src/server/`

| 模块 | 路径 | 功能描述 |
|------|------|----------|
| **RemoteSessionManager.ts** | `remote/RemoteSessionManager.ts` | 远程会话管理器 |
| **SessionsWebSocket.ts** | `remote/SessionsWebSocket.ts` | WebSocket 连接 |
| **createDirectConnectSession.ts** | `server/createDirectConnectSession.ts` | 直接连接创建 |
| **sdkMessageAdapter.ts** | `remote/sdkMessageAdapter.ts` | SDK 消息适配器 |
| **remotePermissionBridge.ts** | `remote/remotePermissionBridge.ts` | 远程权限桥接 |

### 10. 状态管理

位于 `src/state/` 和 `src/bootstrap/`

| 模块 | 路径 | 功能描述 |
|------|------|----------|
| **AppStateStore** | `state/AppStateStore.ts` | 全局应用状态存储 |
| **AppState** | `state/AppState.tsx` | 应用状态组件 |
| **onChangeAppState** | `state/onChangeAppState.ts` | 状态变更处理 |
| **store.ts** | `state/store.ts` | 状态存储核心 |
| **selectors.ts** | `state/selectors.ts` | 状态选择器 |
| **bootstrap/state.ts** | `bootstrap/state.ts` | 引导阶段状态管理 |

### 11. 查询/对话引擎

| 模块 | 路径 | 功能描述 |
|------|------|----------|
| **QueryEngine** | `QueryEngine.ts` | AI 查询处理引擎 |
| **Task** | `Task.ts` | 任务执行引擎 |
| **Tool** | `Tool.ts` | 工具定义基类 |
| **context** | `context.ts` | 对话上下文管理 |

### 12. 权限系统

位于 `src/utils/permissions/`

| 模块 | 功能描述 |
|------|----------|
| **permissionSetup.ts** | 权限设置和初始化 |
| **PermissionMode.ts** | 权限模式定义 (auto, bypass, deny) |
| **bashClassifier.ts** | Bash 命令分类和风险评估 |
| **yoloClassifier.ts** | YOLO 模式分类器 |
| **permissions.ts** | 权限检查核心逻辑 |
| **permissionsLoader.ts** | 权限配置加载 |
| **pathValidation.ts** | 路径验证 |
| **shellRuleMatching.ts** | Shell 规则匹配 |
| **classifierDecision.ts** | 分类器决策 |
| **dangerousPatterns.ts** | 危险模式检测 |
| **denialTracking.ts** | 拒绝追踪 |
| **bypassPermissionsKillswitch.ts** | 权限绕过保护 |

**权限模式：**
- **auto** - 自动批准安全命令
- **bypass** - 绕过所有权限检查
- **deny** - 拒绝所有命令

### 13. 钩子系统 (Hooks)

位于 `src/utils/hooks/` 和 `src/schemas/hooks.ts`

| 模块 | 功能描述 |
|------|----------|
| **sessionHooks.ts** | 会话生命周期钩子 |
| **execAgentHook.ts** | 代理执行钩子 |
| **execHttpHook.ts** | HTTP 执行钩子 |
| **execPromptHook.ts** | 提示执行钩子 |
| **fileChangedWatcher.ts** | 文件变更监视 |
| **hookEvents.ts** | 钩子事件定义 |
| **hookHelpers.ts** | 钩子辅助函数 |
| **hooksConfigManager.ts** | 钩子配置管理 |
| **hooksSettings.ts** | 钩子设置 |
| **registerSkillHooks.ts** | 技能钩子注册 |
| **registerFrontmatterHooks.ts** | Frontmatter 钩子注册 |
| **postSamplingHooks.ts** | 采样后钩子 |
| **skillImprovement.ts** | 技能改进 |
| **ssrfGuard.ts** | SSRF 防护 |

**钩子类型：**
- SessionStart - 会话开始
- Setup - 设置
- SessionEnd - 会话结束
- BeforeTool - 工具执行前
- AfterTool - 工具执行后
- BeforeExecut - 执行前
- AfterExecute - 执行后

### 14. 辅助工具 (Utils)

位于 `src/utils/`，约 **200+** 个工具文件：

#### 14.1 Git 操作

| 模块 | 功能描述 |
|------|----------|
| **git.ts** | Git 基本操作 |
| **gitDiff.ts** | Git 差异对比 |
| **gitignore.ts** | .gitignore 处理 |
| **gitConfigParser.ts** | Git 配置解析 |
| **gitFilesystem.ts** | Git 文件系统 |
| **ghPrStatus.ts** | GitHub PR 状态 |

#### 14.2 模型管理

| 模块 | 功能描述 |
|------|----------|
| **model/model.ts** | 模型定义 |
| **model/aliases.ts** | 模型别名 |
| **model/providers.ts** | 模型提供商 |
| **model/bedrock.ts** | AWS Bedrock 集成 |
| **model/validateModel.ts** | 模型验证 |
| **model/modelCapabilities.ts** | 模型能力 |
| **model/deprecation.ts** | 模型废弃 |

#### 14.3 认证

| 模块 | 功能描述 |
|------|----------|
| **auth.ts** | 认证核心 |
| **aws.ts** | AWS 认证 |
| **authPortable.ts** | 便携式认证 |
| **authFileDescriptor.ts** | 文件描述符认证 |

#### 14.4 Bash/Shell

| 模块 | 功能描述 |
|------|----------|
| **bash/bashParser.ts** | Bash 解析器 |
| **bash/commands.ts** | Shell 命令 |
| **bash/shellCompletion.ts** | Shell 自动补全 |
| **bash/ast.ts** | Bash AST |
| **bash/registry.ts** | 命令注册表 |

#### 14.5 深度链接

| 模块 | 功能描述 |
|------|----------|
| **deepLink/protocolHandler.ts** | 协议处理器 |
| **deepLink/parseDeepLink.ts** | 深度链接解析 |
| **deepLink/banner.ts** | 深度链接横幅 |

#### 14.6 Claude in Chrome

| 模块 | 功能描述 |
|------|----------|
| **claudeInChrome/setup.ts** | Chrome 集成设置 |
| **claudeInChrome/mcpServer.ts** | Chrome MCP 服务器 |
| **claudeInChrome/chromeNativeHost.ts** | Chrome 原生主机 |

#### 14.7 其他工具

| 类别 | 示例模块 |
|------|----------|
| **文件操作** | file.ts, fileRead.ts, glob.ts |
| **配置管理** | config.ts, settings/ |
| **加密安全** | crypto.ts, caCerts.ts |
| **日志记录** | log.ts, diagLogs.ts |
| **进程管理** | gracefulShutdown.ts, abortController.ts |
| **网络请求** | http.ts, api.ts |
| **JSON 处理** | json.ts, jsonRead.ts |
| **日期时间** | mcp/dateTimeParser.ts |
| **并发控制** | ConcurrentSessions.ts |

### 15. 组件库 (Components)

位于 `src/components/`

| 组件 | 功能描述 |
|------|----------|
| **App.tsx** | 主应用组件 |
| **Messages.tsx** | 消息列表组件 |
| **Message.tsx** | 单条消息组件 |
| **MessageRow.tsx** | 消息行组件 |
| **Markdown.tsx** | Markdown 渲染 |
| **TextInput.tsx** | 文本输入组件 |
| **SearchBox.tsx** | 搜索框组件 |
| **Spinner.tsx** | 加载动画 |
| **StatusLine.tsx** | 状态栏组件 |
| **TagTabs.tsx** | 标签页组件 |
| **TaskListV2.tsx** | 任务列表组件 |
| **ExitFlow.tsx** | 退出流程组件 |
| **Feedback.tsx** | 反馈组件 |
| **Onboarding.tsx** | 入门向导 |
| **ResumeTask.tsx** | 恢复任务组件 |

---

## 模块依赖关系图

```
┌─────────────────────────────────────────────────────────┐
│                    bin/claude-haha                      │
└─────────────────────────┬───────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────┐
│              src/entrypoints/cli.tsx                     │
│         (命令行分发器 - 快速路径判断)                       │
└─────────────────────────┬───────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    src/main.tsx                         │
│              (核心业务逻辑初始化)                          │
└─────────┬───────────────────────────────────────┬───────┘
          ▼                                       ▼
┌─────────────────────┐                 ┌─────────────────────┐
│  src/setup.ts       │                 │   src/commands.ts   │
│  (环境配置)          │                 │   (命令注册)          │
└─────────┬───────────┘                 └──────────┬──────────┘
          ▼                                      ▼
┌─────────────────────────────────────────────────────────┐
│              src/replLauncher.tsx                        │
│                   (启动 REPL)                            │
└─────────────────────────┬───────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────┐
│                  src/screens/REPL.tsx                    │
│                  (主 TUI 界面)                            │
└─────────────────────────┬───────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    src/ink.tsx                          │
│              (Ink 渲染引擎)                              │
└─────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│   Tools      │   │  Commands   │   │   Hooks     │
│ (40+ 工具)   │   │  (50+ 命令)  │   │  (钩子系统)  │
└──────┬───────┘   └──────┬───────┘   └──────┬───────┘
       │                  │                  │
       └──────────────────┼──────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    Services 层                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │  API      │  │  MCP      │  │  OAuth   │  │  LSP   │ │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘ │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                  Claude API (外部)                        │
└─────────────────────────────────────────────────────────┘
```

---

## 特性开关 (Feature Flags)

项目使用 GrowthBook 进行特性开关管理，支持以下特性：

| 特性 | 功能 |
|------|------|
| `COORDINATOR_MODE` | 协调者模式 |
| `KAIROS` | 助手模式 |
| `DIRECT_CONNECT` | 直接连接 |
| `SSH_REMOTE` | SSH 远程连接 |
| `BG_SESSIONS` | 后台会话 |
| `BRIDGE_MODE` | 桥接模式 |
| `DAEMON` | 守护进程 |
| `TEMPLATES` | 模板 |
| `BYOC_ENVIRONMENT_RUNNER` | BYOC 环境运行器 |
| `SELF_HOSTED_RUNNER` | 自托管运行器 |
| `TRANSCRIPT_CLASSIFIER` | 转录分类器 |
| `CHICAGO_MCP` | Chicago MCP |
| `LODESTONE` | 深链接支持 |

---

## 总结

这是一个功能完备的 **Claude Code CLI 本地版本**，包含：

- **40+ 工具**：文件操作、Shell 执行、AI 代理、Web 搜索等
- **50+ 命令**：会话管理、配置、插件、技能等
- **完整的 TUI 界面**：基于 Ink (React) 的终端用户界面
- **插件系统**：支持第三方扩展
- **技能系统**：内置多种技能（verify, debug, remember 等）
- **MCP 支持**：Model Context Protocol 集成
- **远程协作**：桥接模式、远程会话、SSH 连接、直接连接
- **权限管理**：Bash 命令分类、多种权限模式
- **钩子系统**：会话生命周期钩子
- **200+ 辅助工具**：Git、模型、认证、Bash 等

---

*文档生成时间：2026-04-07*
