# Node.js Process 对象详解

## 目录

1. [什么是 process](#1-什么是-process)
2. [核心属性和方法](#2-核心属性和方法)
3. [命令行参数 argv](#3-命令行参数-argv)
4. [环境变量 env](#4-环境变量-env)
5. [在 cli.tsx 中的应用](#5-在-clitstsx-中的应用)
6. [Browser vs Node.js](#6-browser-vs-nodejs)

---

## 1. 什么是 process

### 基本概念

`process` 是 **Node.js 的全局对象**，代表当前运行的进程。不需要导入，直接使用。

```typescript
// process 是 Node.js 提供给我们的"进程控制面板"
console.log(process.versions.node)  // '20.0.0'
```

### 图解 process 在 Node.js 中的位置

```
┌─────────────────────────────────────────────────────────────┐
│                        Node.js 运行时                        │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐     │
│  │                    全局对象                          │     │
│  │                                               │     │
│  │   process ──────────────────────────────── ▶ 当前进程信息 │
│  │                                               │     │
│  │   console ────────────────────────────────── ▶ 控制台   │
│  │                                               │     │
│  │   setTimeout / setInterval ──────────────── ▶ 定时器    │
│  │                                               │     │
│  └─────────────────────────────────────────────────────┘     │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐     │
│  │                    模块作用域                         │     │
│  │                                               │     │
│  │   require() ──────────────────────────────── ▶ 模块加载  │
│  │   module / exports ──────────────────────── ▶ 模块导出  │
│  │                                               │     │
│  └─────────────────────────────────────────────────────┘     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### process 与 global 的关系

```typescript
// process 是 global 的一个属性
console.log(process === global.process)  // true

// 所以可以简写为
process.exit(0)
// 等价于
global.process.exit(0)
```

---

## 2. 核心属性和方法

| 属性/方法 | 说明 | 示例 |
|-----------|------|------|
| `argv` | 命令行参数数组 | `process.argv` |
| `env` | 环境变量对象 | `process.env.NODE_ENV` |
| `cwd()` | 返回当前工作目录 | `process.cwd()` |
| `exit()` | 退出进程 | `process.exit(1)` |
| `uptime()` | 进程运行时间（秒） | `process.uptime()` |
| `memoryUsage()` | 内存使用情况 | `process.memoryUsage()` |
| `version` | Node.js 版本 | `process.version` |
| `platform` | 运行平台 | `process.platform` |
| `nextTick()` | 下次事件循环执行 | `process.nextTick(() => {})` |
| `on()` | 监听事件 | `process.on('exit', () => {})` |

### 使用示例

```typescript
// 获取 Node.js 版本
console.log(process.version)  // '20.0.0'

// 获取当前工作目录
console.log(process.cwd())  // '/home/user/project'

// 获取内存使用情况
console.log(process.memoryUsage())
// {
//   rss: 2848363264,
//   heapTotal: 267694080,
//   heapUsed: 226408768,
//   external: 6379823,
//   arrayBuffers: 13979475
// }

// 进程运行时间
console.log(process.uptime())  // 12345.67 秒

// 监听进程退出事件
process.on('exit', (code) => {
  console.log(`进程即将退出，退出码: ${code}`)
})
```

---

## 3. 命令行参数 argv

### argv 是什么

`argv` 是 "argument values" 的缩写，包含所有命令行参数。

### 原理解析

```typescript
// 执行: node cli.js --version -v
const args = process.argv.slice(2)

/*
process.argv 的完整结构:
[
  'node.exe',           // [0] Node.js 可执行文件路径
  '/path/to/cli.js',    // [1] 正在执行的脚本路径
  '--version',          // [2] 第一个参数
  '-v'                  // [3] 第二个参数
]

args.slice(2) 的值:
['--version', '-v']
*/
```

### 流程图解

```
执行命令: node cli.js --version -v
          │
          ▼
┌─────────────────────────────────┐
│  process.argv 数组              │
├─────────────────────────────────┤
│ [0] 'node.exe'     - Node 路径  │
│ [1] '/path/cli.js' - 脚本路径   │
│ [2] '--version'    - 参数1      │  ◀── 我们想要的
│ [3] '-v'           - 参数2      │  ◀── 我们想要的
└─────────────────────────────────┘
          │
          ▼ slice(2)
┌─────────────────────────────────┐
│  ['--version', '-v']           │
└─────────────────────────────────┘
```

### cli.tsx 中的实际应用

```typescript
// cli.tsx 第 33 行
const args = process.argv.slice(2)

// 解析后: ['--version', '-v']
```

### 参数解析模式

```typescript
// 简单模式：检查参数是否存在
if (args.includes('--version')) {
  console.log('需要显示版本')
}

// 复杂模式：检查参数和值
const index = args.indexOf('--model')
const model = index !== -1 ? args[index + 1] : 'default'
```

---

## 4. 环境变量 env

### 什么是环境变量？

**环境变量 = 运行环境中的"全局配置"**

```
┌─────────────────────────────────────────────────────────────┐
│                    你的电脑（环境）                          │
│                                                             │
│   ┌─────────────────────────────────────────┐              │
│   │  环境变量（系统级别的配置）               │              │
│   │                                         │              │
│   │  HOME = /home/user        （用户目录）  │              │
│   │  PATH = /usr/bin:/...     （命令路径）  │              │
│   │  NODE_ENV = production    （运行环境）  │              │
│   │  CLAUDE_CODE_REMOTE = true （自定义）   │              │
│   │                                         │              │
│   └─────────────────────────────────────────┘              │
│                           │                                 │
│                           ▼                                 │
│                    所有程序都可以读取                         │
└─────────────────────────────────────────────────────────────┘
```

### 环境变量的作用

| 作用 | 例子 |
|------|------|
| **检测运行环境** | `NODE_ENV=production` 标识生产环境 |
| **开关功能** | `DEBUG=1` 开启调试模式 |
| **存储密钥** | `API_KEY=xxx` 存储 API 密钥 |
| **配置路径** | `HOME=/home/user` 用户目录 |

### 环境变量的常见用途

#### 1. 运行环境配置

| 变量 | 作用 | 例子 |
|------|------|------|
| `NODE_ENV` | 区分开发/生产环境 | `development` / `production` |
| `DEBUG` | 开启调试模式 | `*` / `myapp:*` |

```bash
# 生产环境运行
$ NODE_ENV=production node app.js

# 开发环境运行
$ NODE_ENV=development node app.js

# 开启调试
$ DEBUG=myapp:* node app.js
```

#### 2. 认证/密钥

```bash
# 设置 API 密钥
$ OPENAI_API_KEY=sk-xxx claude

# 设置访问令牌
$ GITHUB_TOKEN=xxx claude
```

#### 3. 功能开关

```bash
# 开启实验功能
$ CLAUDE_CODE_SIMPLE=1 claude

# 禁用某个功能
$ DISABLE_BACKGROUND_TASKS=1 claude
```

#### 4. 路径配置

```bash
# 设置配置文件路径
$ CLAUDE_CONFIG=/path/to/config claude

# 设置缓存目录
$ XDG_CACHE_HOME=~/.cache claude
```

### 设置和读取环境变量

```typescript
// 读取环境变量
console.log(process.env.NODE_ENV)  // 'development'
console.log(process.env.HOME)      // '/home/user'

// 设置环境变量
process.env.MY_VAR = 'hello'
console.log(process.env.MY_VAR)  // 'hello'

// 删除环境变量
delete process.env.MY_VAR
```

### 环境变量的生效时机

| 设置方式 | 什么时候读取到 | 例子 |
|---------|--------------|------|
| **系统环境变量** | 进程启动时 | `HOME`, `USER` |
| **容器启动时** | 进程启动时 | `CLAUDE_CODE_REMOTE=true` |
| **命令行设置** | 命令执行时 | `DEBUG=1 claude` |
| **代码中设置** | 设置时立即生效 | `process.env.XXX = '1'` |
| **配置文件** | 程序启动后 | `.env` 文件 |

---

## 5. 在 cli.tsx 中的应用

### 环境变量流动图解

```
┌─────────────────────────────────────────────────────────────────────┐
│                        环境变量流动过程                              │
│                                                                     │
│   1. 系统/用户设置环境变量                                           │
│      ┌─────────────────────────────────────────────────────────┐    │
│      │  ~/.bashrc: export CLAUDE_CODE_SIMPLE=1                │    │
│      │  容器启动: CLAUDE_CODE_REMOTE=true                      │    │
│      │  命令行: CLAUDE_CODE_SIMPLE=1 claude --bare            │    │
│      └─────────────────────────────────────────────────────────┘    │
│                              │                                     │
│                              ▼                                     │
│   2. Node.js 进程读取环境变量                                       │
│      ┌─────────────────────────────────────────────────────────┐    │
│      │  process.env.CLAUDE_CODE_SIMPLE  // '1'                │    │
│      │  process.env.CLAUDE_CODE_REMOTE   // 'true'            │    │
│      └─────────────────────────────────────────────────────────┘    │
│                              │                                     │
│                              ▼                                     │
│   3. 程序根据环境变量调整行为                                        │
│      ┌─────────────────────────────────────────────────────────┐    │
│      │  if (process.env.CLAUDE_CODE_SIMPLE === '1') {         │    │
│      │    // 使用简洁模式                                       │    │
│      │  }                                                      │    │
│      │                                                          │    │
│      │  if (process.env.CLAUDE_CODE_REMOTE === 'true') {       │    │
│      │    // 增加内存限制                                       │    │
│      │  }                                                      │    │
│      └─────────────────────────────────────────────────────────┘    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### cli.tsx 中的环境变量使用

#### 用法一：检测远程环境（内存优化）

```typescript
// cli.tsx 第 11-16 行
if (process.env.CLAUDE_CODE_REMOTE === 'true') {
  // 在远程（容器）环境中，设置更大的内存限制
  const existing = process.env.NODE_OPTIONS || ''
  process.env.NODE_OPTIONS = existing
    ? `${existing} --max-old-space-size=8192`  // 在现有选项后追加
    : '--max-old-space-size=8192'              // 直接设置
}
```

**什么时候起作用？**
```
用户在容器中运行 Claude Code
         ↓
容器环境自动设置 CLAUDE_CODE_REMOTE=true
         ↓
Claude Code 读取到这个变量
         ↓
知道自己运行在远程环境
         ↓
自动设置更大的内存限制（8GB）
```

#### 用法二：实验性功能开关

```typescript
// cli.tsx 第 26-31 行
if (feature('ABLATION_BASELINE') && process.env.CLAUDE_CODE_ABLATION_BASELINE) {
  // 开启实验性功能：禁用多个特性
  for (const k of [
    'CLAUDE_CODE_SIMPLE',
    'CLAUDE_CODE_DISABLE_THINKING',
    'DISABLE_INTERLEAVED_THINKING',
    // ...
  ]) {
    process.env[k] ??= '1'
  }
}
```

**什么时候起作用？**
```bash
# 用户在命令行设置环境变量
$ CLAUDE_CODE_ABLATION_BASELINE=1 claude

# 或者在 ~/.bashrc 中永久设置
$ echo 'export CLAUDE_CODE_ABLATION_BASELINE=1' >> ~/.bashrc
```

#### 用法三：命令行参数转换为环境变量

```typescript
// cli.tsx 第 232 行
if (args.includes('--bare')) {
  // 将命令行参数转换为环境变量
  // 这样其他模块也可以读取到这个配置
  process.env.CLAUDE_CODE_SIMPLE = '1'
}
```

**什么时候起作用？**
```bash
# 用户传入 --bare 参数
$ claude --bare

# CLI 程序把这个参数转换为环境变量
# 然后其他模块读取这个环境变量就知道要简洁模式
```

### 代码位置对照表

| 行号 | 环境变量 | 作用 |
|------|---------|------|
| 11 | `process.env.CLAUDE_CODE_REMOTE` | 检测远程环境，设置内存 |
| 26 | `process.env.CLAUDE_CODE_ABLATION_BASELINE` | 实验性功能开关 |
| 232 | `process.env.CLAUDE_CODE_SIMPLE` | 简洁模式（由 --bare 设置） |

### 其他项目的常见用法

```typescript
// 数据库连接
const dbUrl = process.env.DATABASE_URL || 'sqlite://localhost/db'

// API 密钥
const apiKey = process.env.API_KEY
if (!apiKey) throw new Error('需要设置 API_KEY')

// 端口号
const port = parseInt(process.env.PORT || '3000', 10)

// 调试模式
if (process.env.DEBUG) {
  console.log('调试信息...')
}

// 生产/开发环境判断
if (process.env.NODE_ENV === 'production') {
  // 使用生产环境配置
} else {
  // 使用开发环境配置
}
```

---

## 6. Browser vs Node.js

### Node.js 有完整的 process

```typescript
// Node.js 环境 - 正常工作
process.versions.node    // '20.0.0'
process.env.NODE_ENV    // 'development'
process.argv            // ['node', 'script.js', '--flag']
```

### Browser 没有原生 process

```typescript
// 浏览器环境 - 没有原生 process
console.log(process)  // ReferenceError: process is not defined
```

### 浏览器中的 polyfill

为了在浏览器中使用，很多项目会做 polyfill：

```typescript
// webpack 或其他打包工具会做类似处理
// 将 process.env.NODE_ENV 替换为静态字符串
if (process.env.NODE_ENV === 'production') {
  // 生产环境代码
}

// 打包后会变成
if ('production' === 'production') {
  // 生产环境代码
}
```

### 安全的浏览器检测

```typescript
// 检测是否在 Node.js 环境中
const isNode = typeof process !== 'undefined' && process.versions?.node

// 或者检测浏览器
const isBrowser = typeof window !== 'undefined'
```

---

## 总结

| 维度 | 说明 |
|------|------|
| **是什么** | Node.js 全局对象，代表当前进程 |
| **需要导入吗** | 不需要，直接使用 |
| **用途** | 访问进程信息、环境变量、命令行参数 |
| **重要属性** | `argv`、`env`、`cwd()`、`exit()` |
| **安全注意** | 浏览器中没有原生 process |

### 环境变量总结

| 维度 | 说明 |
|------|------|
| **是什么** | 运行环境的"全局配置" |
| **存在哪** | 操作系统/容器/用户配置中 |
| **谁能读取** | 所有程序 |
| **cli.tsx 中用在哪** | 检测远程环境、功能开关、简洁模式 |
| **什么时候起作用** | 程序运行时读取并做出响应 |

**简单理解**：
- `process` = Node.js 的"进程控制面板"
- `process.argv` = 命令行参数（用户输入）
- `process.env` = 环境变量（运行环境配置）

**环境变量**：就是程序的"说明书"，告诉程序"我现在运行在什么环境里"、"该怎么配置"！
