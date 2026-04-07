# 学习笔记目录

本文档目录收录了从代码分析中提取的学习资料。

## 现有笔记

| 文件                                                   | 内容                                               | 难度        |
| ------------------------------------------------------ | -------------------------------------------------- | ----------- |
| [cli-entrypoint-design.md](./cli-entrypoint-design.md) | CLI 入口点设计模式：动态导入、快速路径、懒加载优化 | ⭐⭐⭐ 中级 |
| [process.md](./process.md)                             | Node.js Process 对象详解：argv、env、进程控制      | ⭐⭐ 初级   |

## 学习指南

### 推荐阅读顺序

#### 入门阶段

1. [process.md](./process.md) - 先了解 Node.js 基础概念
2. [cli-entrypoint-design.md](./cli-entrypoint-design.md) - 再学习高级模式

### CLI 入口点设计模式

**核心知识点**：

1. **动态导入 + 解构重命名**：`const { main: cliMain } = await import('../main.js')`
2. **快速路径设计**：优先处理简单命令，提前 `return`
3. **懒加载优化**：按需加载模块，减少启动时间

### Node.js Process 对象

**核心知识点**：

1. **process.argv**：命令行参数数组
2. **process.env**：环境变量对象
3. **进程控制**：exit、uptime、memoryUsage 等

**适合读者**：

- 想了解大型 CLI 项目架构的开发者
- 对性能优化感兴趣的工程师
- 希望学习现代 JavaScript 异步导入模式的同学
