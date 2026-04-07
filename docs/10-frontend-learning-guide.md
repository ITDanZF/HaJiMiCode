# 前端工程师 AI 学习指南

## 背景

HaJiMiCode (Claude Code Local) 是一个基于 **Bun** 运行时和 **Ink** (React-based TUI) 框架开发的 AI CLI 工具。作为前端工程师，你可以从这个世界级项目中学习 AI 开发的核心概念。

---

## 推荐学习顺序

### 1. Ink (TUI 渲染引擎) ⭐⭐⭐⭐⭐

**难度：** ⭐⭐☆☆☆（入门友好）

**为什么优先学：**

- Ink 本质上是 **"终端版的 React"**
- 组件化开发模式与 React 完全一致
- 事件系统、布局引擎概念可迁移

**核心概念对照：**

| Ink 概念             | React 对应 | 说明                 |
| -------------------- | ---------- | -------------------- |
| `ink.tsx`            | React DOM  | 核心渲染引擎         |
| `ink/components/`    | React 组件 | Box, Text, Button 等 |
| `ink/events/`        | 事件系统   | onClick, onFocus 等  |
| `ink/layout/yoga.ts` | Flexbox    | Yoga 布局引擎        |

**源码位置：** [src/ink/](file:///f:/OpenSourceCode/HaJiMiCode/src/ink/)

**学习示例：**

```typescript
// Ink 组件示例（与 React 极其相似）
import { Box, Text } from 'ink';

// Box 组件 - 相当于 div
// Text 组件 - 相当于 span
const MyComponent = () => (
  <Box flexDirection="column">
    <Text bold>标题</Text>
    <Text dimColor>描述文字</Text>
  </Box>
);
```

**子模块详情：**

```
src/ink/
├── ink.tsx                 # 核心渲染器（类似 ReactDOM）
├── reconciler.ts          # 调和器（类似 React 的协调器）
├── components/            # UI 组件库
│   ├── Box.tsx            # 容器组件（Flexbox）
│   ├── Text.tsx           # 文本组件
│   ├── Button.tsx         # 按钮组件
│   └── Link.tsx           # 链接组件
├── events/                # 事件系统
│   ├── click-event.ts     # 点击事件
│   ├── focus-event.ts     # 焦点事件
│   └── input-event.ts     # 输入事件
└── layout/                # 布局引擎
    └── yoga.ts           # Flexbox 布局
```

---

### 2. 工具系统 (Tools) ⭐⭐⭐⭐

**难度：** ⭐⭐⭐☆☆（理解 Agent 核心）

**为什么学：**

- 理解 **AI Agent 如何使用工具** 是 AI 开发的核心
- Tool = AI 可以调用的动作
- Agent = 调用工具的 AI 实例

**核心概念：**

```
User → Agent → Tools (工具列表)
            ↓
         Tool 1 (BashTool)
         Tool 2 (FileEditTool)
         Tool 3 (WebSearchTool)
            ↓
         执行结果返回给 Agent
            ↓
         Agent 决定下一步
```

**源码位置：** [src/tools/](file:///f:/OpenSourceCode/HaJiMiCode/src/tools/)

**工具分类：**

| 类别           | 工具                 | 功能            |
| -------------- | -------------------- | --------------- |
| **文件操作**   | FileReadTool         | 读取文件        |
|                | FileWriteTool        | 写入文件        |
|                | FileEditTool         | 编辑文件        |
|                | GlobTool             | 模式匹配        |
|                | GrepTool             | 文本搜索        |
| **Shell 执行** | BashTool             | 执行 Bash 命令  |
|                | PowerShellTool       | 执行 PowerShell |
| **AI 代理**    | AgentTool            | 创建子代理      |
|                | TaskCreateTool       | 创建任务        |
|                | TaskListTool         | 任务列表        |
| **Web**        | WebSearchTool        | 网络搜索        |
|                | WebFetchTool         | 获取网页        |
| **MCP**        | MCPTool              | MCP 协议工具    |
|                | ListMcpResourcesTool | 列出资源        |

**Tool 基类结构：**

```typescript
// 每个 Tool 都继承 Tool 基类
class Tool {
  name: string // 工具名称
  description: string // 工具描述
  inputSchema: JSONSchema // 输入参数定义

  // 核心方法：AI 调用时执行
  async execute(input: any): Promise<ToolResult> {
    // 具体实现
  }
}
```

---

### 3. QueryEngine (查询引擎) ⭐⭐⭐⭐

**难度：** ⭐⭐⭐⭐☆（核心概念较复杂）

**为什么学：**

- 理解 **LLM 对话处理核心**
- 消息流、Token 管理、上下文窗口

**源码位置：** [src/QueryEngine.ts](file:///f:/OpenSourceCode/HaJiMiCode/src/QueryEngine.ts)

**ReAct 模式 (Reason + Act)：**

```
┌─────────────────────────────────────────────┐
│           QueryEngine 主循环                  │
├─────────────────────────────────────────────┤
│                                             │
│  1. User Message                            │
│         ↓                                   │
│  2. Send to LLM (Claude API)                │
│         ↓                                   │
│  3. LLM 返回:                               │
│     - Text Response (直接回复)                │
│     - Tool Use (调用工具)                    │
│         ↓                                   │
│  4. 如果是 Tool Use:                        │
│     - 执行工具                               │
│     - 将结果返回给 LLM                       │
│     - 回到步骤 3                            │
│         ↓                                   │
│  5. 最终返回 Text Response 给用户            │
│                                             │
└─────────────────────────────────────────────┘
```

**核心功能：**

- `query()` - 处理用户消息
- `executeTool()` - 执行工具
- `buildMessages()` - 构建消息历史
- `manageContextWindow()` - 管理上下文窗口

---

### 4. Hooks 系统 ⭐⭐⭐

**难度：** ⭐⭐⭐☆☆（概念与 React Hooks 类似）

**为什么学：**

- 概念与 **React Hooks** 类似，容易理解
- 是状态管理和副作用处理的核心

**源码位置：** [src/hooks/](file:///f:/OpenSourceCode/HaJiMiCode/src/hooks/)

**核心 Hooks 对照：**

| HaJiMiCode Hook       | React 对应         | 功能         |
| --------------------- | ------------------ | ------------ |
| `useMainLoopModel.ts` | useState           | 主循环状态   |
| `useMergedTools.ts`   | useMemo            | 工具合并缓存 |
| `useInputBuffer.ts`   | useRef             | 输入缓冲     |
| `useCancelRequest.ts` | useAbortController | 取消请求     |
| `useSettings.ts`      | useContext         | 设置管理     |
| `useTasksV2.ts`       | useReducer         | 任务状态     |

**示例：**

```typescript
// 类似于 React 的自定义 Hook
function useInputBuffer() {
  const bufferRef = useRef('')

  const append = useCallback((input: string) => {
    bufferRef.current += input
  }, [])

  const clear = useCallback(() => {
    bufferRef.current = ''
  }, [])

  return { buffer: bufferRef.current, append, clear }
}
```

---

### 5. Services 层 ⭐⭐⭐

**难度：** ⭐⭐⭐☆☆

**为什么学：**

- 理解 **AI API 调用方式**
- MCP (Model Context Protocol) 协议

**源码位置：** [src/services/](file:///f:/OpenSourceCode/HaJiMiCode/src/services/)

**API 服务结构：**

```
src/services/
├── api/                    # API 调用层
│   ├── claude.ts         # Claude API 客户端
│   ├── client.ts         # 通用 HTTP 客户端
│   ├── errors.ts         # 错误处理
│   └── withRetry.ts      # 重试机制
├── mcp/                   # Model Context Protocol
│   ├── client.ts         # MCP 客户端
│   ├── config.ts         # MCP 配置
│   └── types.ts          # 类型定义
└── oauth/                 # OAuth 认证
```

**API 调用示例：**

```typescript
// Claude API 调用简化流程
const response = await claude.createMessage({
  model: 'claude-sonnet-4-6',
  messages: [{ role: 'user', content: 'Hello!' }],
  max_tokens: 1024,
  tools: availableTools // 可用工具列表
})
```

---

## MCP (Model Context Protocol)

**重要程度：** ⭐⭐⭐⭐⭐

**为什么学：**

- MCP 是 AI 与外部世界交互的 **标准协议**
- 类似于 AI 时代的 "USB 接口"

**协议架构：**

```
┌─────────────┐     MCP      ┌─────────────┐
│   Claude    │◄───────────►│ MCP Server  │
│   Client    │             │  (工具宿主)   │
└─────────────┘             └─────────────┘
     │                            │
     │   Standard JSON-RPC        │
     │◄─ tools/list ─────────────►│
     │◄─ tools/call ─────────────►│
     │◄─ resources/list ─────────►│
     │◄─ resources/read ─────────►│
```

**源码位置：** [src/services/mcp/](file:///f:/OpenSourceCode/HaJiMiCode/src/services/mcp/)

---

## 权限系统

**重要程度：** ⭐⭐⭐⭐

**为什么学：**

- 理解 **AI 安全执行** 概念
- Bash 命令分类和风险评估

**源码位置：** [src/utils/permissions/](file:///f:/OpenSourceCode/HaJiMiCode/src/utils/permissions/)

**权限模式：**

| 模式       | 说明             | 风险   |
| ---------- | ---------------- | ------ |
| **auto**   | 自动批准安全命令 | 低     |
| **bypass** | 绕过所有检查     | 高     |
| **deny**   | 拒绝所有命令     | 无风险 |

**危险命令检测：**

```typescript
// 危险模式示例
const DANGEROUS_PATTERNS = [
  /rm\s+-rf\s+\//, // 删除根目录
  /curl.*\|.*sh/, // 管道执行
  /wget.*\|.*sh/, // 下载执行
  /;\s*rm\s+/ // 命令注入
]
```

---

## 状态管理

**重要程度：** ⭐⭐⭐⭐

**为什么学：**

- 理解 **Redux-like 状态管理**
- 单向数据流

**源码位置：** [src/state/](file:///f:/OpenSourceCode/HaJiMiCode/src/state/)

**状态结构：**

```
src/state/
├── AppStateStore.ts        # 主状态存储
├── AppState.tsx            # 应用状态定义
├── store.ts                # Store 核心
├── selectors.ts            # 状态选择器
└── onChangeAppState.ts     # 状态变更监听
```

**类 Redux 模式：**

```typescript
// Store 创建
const store = createStore({
  messages: [],
  currentAgent: null,
  tools: [],
  settings: {}
})

// 选择器
const selectMessages = state => state.messages

// 状态更新
store.dispatch({
  type: 'ADD_MESSAGE',
  payload: { role: 'user', content: 'Hello' }
})
```

---

## Agent 多代理系统

**重要程度：** ⭐⭐⭐⭐⭐

**为什么学：**

- 理解 **Multi-Agent 协作** 是 AI 开发前沿

**源码位置：** [src/tools/AgentTool/](file:///f:/OpenSourceCode/HaJiMiCode/src/tools/AgentTool/)

**Agent 架构：**

```
┌─────────────────────────────────────────┐
│          Main Agent (Leader)             │
│  - 理解用户意图                          │
│  - 分解任务                             │
│  - 协调子 Agent                         │
└─────────────────┬───────────────────────┘
                  │
    ┌─────────────┼─────────────┐
    ▼             ▼             ▼
┌─────────┐  ┌─────────┐  ┌─────────┐
│ Agent 1 │  │ Agent 2 │  │ Agent 3 │
│ (规划)  │  │ (执行)  │  │ (验证)  │
└─────────┘  └─────────┘  └─────────┘
```

**内置 Agent：**

| Agent                  | 路径      | 功能                 |
| ---------------------- | --------- | -------------------- |
| `claudeCodeGuideAgent` | built-in/ | Claude Code 使用指南 |
| `exploreAgent`         | built-in/ | 代码探索             |
| `planAgent`            | built-in/ | 任务规划             |
| `verificationAgent`    | built-in/ | 结果验证             |

---

## 学习路线总结

```
┌──────────────────────────────────────────────────────────┐
│                    前端工程师 AI 学习路线                  │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  第1步: Ink (1-2天)                                       │
│  ├─ 理解 TUI = 终端版 React                               │
│  ├─ 组件化开发模式                                        │
│  └─ 事件和状态管理                                        │
│              ↓                                           │
│  第2步: Tool 系统 (2-3天)                                  │
│  ├─ AI Agent 如何调用工具                                  │
│  ├─ 工具定义和执行                                        │
│  └─ 常用工具实现                                          │
│              ↓                                           │
│  第3步: QueryEngine (3-5天)                               │
│  ├─ ReAct 模式                                           │
│  ├─ 消息流处理                                            │
│  └─ 上下文窗口管理                                        │
│              ↓                                           │
│  第4步: Hooks + Services (2-3天)                          │
│  ├─ 状态管理 (类 Redux)                                   │
│  ├─ API 调用                                             │
│  └─ MCP 协议                                              │
│              ↓                                           │
│  第5步: Agent 系统 (持续学习)                               │
│  ├─ Multi-Agent 协作                                     │
│  └─ 高级架构设计                                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

## 实操建议

### 1. 运行项目

```bash
cd f:/OpenSourceCode/HaJiMiCode
bun run ./bin/claude-haha
```

### 2. 阅读源码顺序

1. 先看 [src/ink/components/Box.tsx](file:///f:/OpenSourceCode/HaJiMiCode/src/ink/components/Box.tsx) - 理解组件
2. 再看 [src/screens/REPL.tsx](file:///f:/OpenSourceCode/HaJiMiCode/src/screens/REPL.tsx) - 理解组合
3. 然后看 [src/tools/BashTool/](file:///f:/OpenSourceCode/HaJiMiCode/src/tools/BashTool/) - 理解工具
4. 最后看 [src/QueryEngine.ts](file:///f:/OpenSourceCode/HaJiMiCode/src/QueryEngine.ts) - 理解核心

### 3. 练手项目建议

- 修改 REPL 界面的某个组件样式
- 添加一个新的简单命令
- 为现有 Tool 添加一个小功能

---

## 相关文档

- [模块总览](09-modules.md) - 项目完整模块列表
- [架构图](../docs/01-overall-architecture.png) - 整体架构
- [工具系统](../docs/03-tool-system.png) - 工具设计

---

_文档生成时间：2026-04-07_
