import { feature } from 'bun:bundle'

// 修复 corepack 自动固定版本的问题，该问题会将 yarnpkg 添加到用户的 package.json 中
// eslint-disable-next-line custom-rules/no-top-level-side-effects
process.env.COREPET_ENABLE_AUTO_PIN = '0'

// 在 CCR 环境中设置子进程的最大堆内存大小（容器有 16GB 内存）
// eslint-disable-next-line custom-rules/no-top-level-side-effects, custom-rules/no-process-env-top-level, custom-rules/safe-env-boolean-check
if (process.env.CLAUDE_CODE_REMOTE === 'true') {
  // eslint-disable-next-line custom-rules/no-top-level-side-effects, custom-rules/no-process-env-top-level
  const existing = process.env.NODE_OPTIONS || ''
  // eslint-disable-next-line custom-rules/no-top-level-side-effects, custom-rules/no-process-env-top-level
  process.env.NODE_OPTIONS = existing ? `${existing} --max-old-space-size=8192` : '--max-old-space-size=8192'
}

// Harness-science L0 消融基线。在此内联（而非 init.ts）是因为
// BashTool/AgentTool/PowerShellTool 在模块导入时就将 DISABLE_BACKGROUND_TASKS 捕获到模块级常量中
// — init() 运行太晚了。feature() 门控会在外部构建中通过 DCE（死代码消除）移除整个代码块。
// eslint-disable-next-line custom-rules/no-top-level-side-effects, custom-rules/no-process-env-top-level
if (feature('ABLATION_BASELINE') && process.env.CLAUDE_CODE_ABLATION_BASELINE) {
  for (const k of ['CLAUDE_CODE_SIMPLE', 'CLAUDE_CODE_DISABLE_THINKING', 'DISABLE_INTERLEAVED_THINKING', 'DISABLE_COMPACT', 'DISABLE_AUTO_COMPACT', 'CLAUDE_CODE_DISABLE_AUTO_MEMORY', 'CLAUDE_CODE_DISABLE_BACKGROUND_TASKS']) {
    // eslint-disable-next-line custom-rules/no-top-level-side-effects, custom-rules/no-process-env-top-level
    process.env[k] ??= '1'
  }
}

/**
 * 引导入口点 - 在加载完整 CLI 之前检查特殊标志。
 * 所有导入都是动态的，以最大限度地减少快速路径上的模块评估。
 * --version 的快速路径除了本文件外没有其他导入。
 */
async function main(): Promise<void> {
  const args = process.argv.slice(2)

  // --version/-v 的快速路径：无需加载任何模块
  if (args.length === 1 && (args[0] === '--version' || args[0] === '-v' || args[0] === '-V')) {
    // MACRO.VERSION 在构建时被内联
    // biome-ignore lint/suspicious/noConsole:: intentional console output
    console.log(`${MACRO.VERSION} (Claude Code)`)
    return
  }

  // 对于其他所有路径，加载启动性能分析器
  const { profileCheckpoint } = await import('../utils/startupProfiler.js')
  profileCheckpoint('cli_entry')

  // --dump-system-prompt 的快速路径：输出渲染后的系统提示并退出。
  // 用于提示敏感度评估，以在特定提交处提取系统提示。
  // 仅限 Ant：通过特性标志从外部构建中消除。
  if (feature('DUMP_SYSTEM_PROMPT') && args[0] === '--dump-system-prompt') {
    profileCheckpoint('cli_dump_system_prompt_path')
    const { enableConfigs } = await import('../utils/config.js')
    enableConfigs()
    const { getMainLoopModel } = await import('../utils/model/model.js')
    const modelIdx = args.indexOf('--model')
    const model = (modelIdx !== -1 && args[modelIdx + 1]) || getMainLoopModel()
    const { getSystemPrompt } = await import('../constants/prompts.js')
    const prompt = await getSystemPrompt([], model)
    // biome-ignore lint/suspicious/noConsole:: intentional console output
    console.log(prompt.join('\n'))
    return
  }

  // 处理 --claude-in-chrome-mcp 标志：启动 Chrome MCP 服务器
  if (process.argv[2] === '--claude-in-chrome-mcp') {
    profileCheckpoint('cli_claude_in_chrome_mcp_path')
    const { runClaudeInChromeMcpServer } = await import('../utils/claudeInChrome/mcpServer.js')
    await runClaudeInChromeMcpServer()
    return
  } else if (process.argv[2] === '--chrome-native-host') {
    // 处理 --chrome-native-host 标志：启动 Chrome 原生主机
    profileCheckpoint('cli_chrome_native_host_path')
    const { runChromeNativeHost } = await import('../utils/claudeInChrome/chromeNativeHost.js')
    await runChromeNativeHost()
    return
  } else if (feature('CHICAGO_MCP') && process.argv[2] === '--computer-use-mcp') {
    // 处理 --computer-use-mcp 标志：启动计算机使用 MCP 服务器（需要 CHICAGO_MCP 特性开启）
    profileCheckpoint('cli_computer_use_mcp_path')
    const { runComputerUseMcpServer } = await import('../utils/computerUse/mcpServer.js')
    await runComputerUseMcpServer()
    return
  }

  // --daemon-worker=<kind> 的快速路径（内部使用 — 由 supervisor 生成）。
  // 必须放在 daemon 子命令检查之前：因为每个 worker 都会生成一次，所以对性能敏感。
  // 此层不调用 enableConfigs()，也不使用分析接收器 — worker 是精简的。
  // 如果某个 worker 类型需要 configs/auth（assistant 会需要），它会在自己的 run() 函数中调用。
  if (feature('DAEMON') && args[0] === '--daemon-worker') {
    const { runDaemonWorker } = await import('../daemon/workerRegistry.js')
    await runDaemonWorker(args[1])
    return
  }

  // claude remote-control 的快速路径（也接受旧版 claude remote / claude sync / claude bridge）：
  // 将本地机器作为桥接环境提供服务。
  // feature() 必须保持内联以进行构建时死代码消除；
  // isBridgeEnabled() 检查运行时 GrowthBook 门控。
  if (feature('BRIDGE_MODE') && (args[0] === 'remote-control' || args[0] === 'rc' || args[0] === 'remote' || args[0] === 'sync' || args[0] === 'bridge')) {
    profileCheckpoint('cli_bridge_path')
    const { enableConfigs } = await import('../utils/config.js')
    enableConfigs()
    const { getBridgeDisabledReason, checkBridgeMinVersion } = await import('../bridge/bridgeEnabled.js')
    const { BRIDGE_LOGIN_ERROR } = await import('../bridge/types.js')
    const { bridgeMain } = await import('../bridge/bridgeMain.js')
    const { exitWithError } = await import('../utils/process.js')

    // 身份验证检查必须在 GrowthBook 门控检查之前进行 — 因为没有身份验证，
    // GrowthBook 没有用户上下文，会返回过时的/默认的 false。
    // getBridgeDisabledReason 会等待 GB 初始化，所以返回的值是新鲜的
    // （不是过时的磁盘缓存），但初始化仍然需要 auth headers 才能工作。
    const { getClaudeAIOAuthTokens } = await import('../utils/auth.js')
    if (!getClaudeAIOAuthTokens()?.accessToken) {
      exitWithError(BRIDGE_LOGIN_ERROR)
    }
    const disabledReason = await getBridgeDisabledReason()
    if (disabledReason) {
      exitWithError(`Error: ${disabledReason}`)
    }
    const versionError = checkBridgeMinVersion()
    if (versionError) {
      exitWithError(versionError)
    }

    // Bridge 是一个远程控制功能 - 检查策略限制
    const { waitForPolicyLimitsToLoad, isPolicyAllowed } = await import('../services/policyLimits/index.js')
    await waitForPolicyLimitsToLoad()
    if (!isPolicyAllowed('allow_remote_control')) {
      exitWithError("Error: Remote Control is disabled by your organization's policy.")
    }
    await bridgeMain(args.slice(1))
    return
  }

  // claude daemon [子命令] 的快速路径：长期运行的 supervisor。
  if (feature('DAEMON') && args[0] === 'daemon') {
    profileCheckpoint('cli_daemon_path')
    const { enableConfigs } = await import('../utils/config.js')
    enableConfigs()
    const { initSinks } = await import('../utils/sinks.js')
    initSinks()
    const { daemonMain } = await import('../daemon/main.js')
    await daemonMain(args.slice(1))
    return
  }

  // claude ps|logs|attach|kill 和 --bg/--background 的快速路径。
  // 针对 ~/.claude/sessions/ 注册表进行会话管理。
  // 标志字面量是内联的，所以 bg.js 只在实际分派时才会加载。
  if (feature('BG_SESSIONS') && (args[0] === 'ps' || args[0] === 'logs' || args[0] === 'attach' || args[0] === 'kill' || args.includes('--bg') || args.includes('--background'))) {
    profileCheckpoint('cli_bg_path')
    const { enableConfigs } = await import('../utils/config.js')
    enableConfigs()
    const bg = await import('../cli/bg.js')
    switch (args[0]) {
      case 'ps':
        await bg.psHandler(args.slice(1))
        break
      case 'logs':
        await bg.logsHandler(args[1])
        break
      case 'attach':
        await bg.attachHandler(args[1])
        break
      case 'kill':
        await bg.killHandler(args[1])
        break
      default:
        await bg.handleBgFlag(args)
    }
    return
  }

  // 模板作业命令的快速路径。
  if (feature('TEMPLATES') && (args[0] === 'new' || args[0] === 'list' || args[0] === 'reply')) {
    profileCheckpoint('cli_templates_path')
    const { templatesMain } = await import('../cli/handlers/templateJobs.js')
    await templatesMain(args)
    // 使用 process.exit（而非 return）— 因为 mountFleetView 的 Ink TUI 可能留下
    // 阻止自然退出的事件循环句柄。
    // eslint-disable-next-line custom-rules/no-process-exit
    process.exit(0)
  }

  // claude environment-runner 的快速路径：无头 BYOC 运行器。
  // feature() 必须保持内联以进行构建时死代码消除。
  if (feature('BYOC_ENVIRONMENT_RUNNER') && args[0] === 'environment-runner') {
    profileCheckpoint('cli_environment_runner_path')
    const { environmentRunnerMain } = await import('../environment-runner/main.js')
    await environmentRunnerMain(args.slice(1))
    return
  }

  // claude self-hosted-runner 的快速路径：针对 SelfHostedRunnerWorkerService API
  // 的无头自托管运行器（register + poll；poll 就是心跳）。
  // feature() 必须保持内联以进行构建时死代码消除。
  if (feature('SELF_HOSTED_RUNNER') && args[0] === 'self-hosted-runner') {
    profileCheckpoint('cli_self_hosted_runner_path')
    const { selfHostedRunnerMain } = await import('../self-hosted-runner/main.js')
    await selfHostedRunnerMain(args.slice(1))
    return
  }

  // --worktree --tmux 的快速路径：在加载完整 CLI 之前执行到 tmux
  const hasTmuxFlag = args.includes('--tmux') || args.includes('--tmux=classic')
  if (hasTmuxFlag && (args.includes('-w') || args.includes('--worktree') || args.some(a => a.startsWith('--worktree=')))) {
    profileCheckpoint('cli_tmux_worktree_fast_path')
    const { enableConfigs } = await import('../utils/config.js')
    enableConfigs()
    const { isWorktreeModeEnabled } = await import('../utils/worktreeModeEnabled.js')
    if (isWorktreeModeEnabled()) {
      const { execIntoTmuxWorktree } = await import('../utils/worktree.js')
      const result = await execIntoTmuxWorktree(args)
      if (result.handled) {
        return
      }
      // 如果未处理（例如出错），则继续执行普通 CLI
      if (result.error) {
        const { exitWithError } = await import('../utils/process.js')
        exitWithError(result.error)
      }
    }
  }

  // 将常见的更新标志错误重定向到 update 子命令
  if (args.length === 1 && (args[0] === '--update' || args[0] === '--upgrade')) {
    process.argv = [process.argv[0]!, process.argv[1]!, 'update']
  }

  // --bare：尽早设置 SIMPLE，以便在模块评估 / commander
  // 选项构建期间触发门控（而不仅仅是在动作处理程序内部）。
  if (args.includes('--bare')) {
    process.env.CLAUDE_CODE_SIMPLE = '1'
  }

  // 未检测到特殊标志，加载并运行完整 CLI
  const { startCapturingEarlyInput } = await import('../utils/earlyInput.js')
  startCapturingEarlyInput()
  profileCheckpoint('cli_before_main_import')
  const { main: cliMain } = await import('../main.js')
  profileCheckpoint('cli_after_main_import')
  await cliMain()
  profileCheckpoint('cli_after_main_complete')
}

// eslint-disable-next-line custom-rules/no-top-level-side-effects
void main()
