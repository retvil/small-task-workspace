# 变更日志

本项目的重大变更均记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh_CN/1.1.0/)，
本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

变更日志以英文为主要语言。翻译位于 `docs/CHANGELOG.<lang>.md`（每种语言一个文件）。


## [0.2.1] - 2026-12-31

### 修正
- **MiMoCode 0.1.18 PluginModule 导出。** `plugin/mimo.js` 现在导出 `PluginModule` 形式（`{ id, server: (input) => Hooks }`）而非旧的 `events` 形式。旧形式下 MiMoCode 会加载包，但 `session.userQuery.pre` hook 从未触发，项目外的 session 不会创建 workspace。
- **MiMoCode session CWD。** hook 从 `input.directory`（`PluginInput`）而非 `process.cwd()` 读取 session 工作目录 — 在 MiMoCode worker 进程中，那是 MiMoCode 安装目录。
- **Layout-agnostic `skillRoot()`** 于 `smalltask-core.js`：通过标记文件同时解决平坦 MiMoCode 插件包（`<pkg>/smalltask-core.js`）与 repo 布局（`<root>/plugin/`）的配置。
- **MiMoCode 显式注册：** `mimo plugin "<path>/plugin/smalltask-workspace"`（写入 `.mimocode/mimocode.json`）。MiMoCode 0.1.18 不自动发现 `.mimocode/skills/*/plugin/`。文档已更新。

### 新增
- 跨平台 shell fallback `scripts/new-smalltask.sh`（bash + POSIX 工具），为 macOS/Linux 镜像 PS1 fallback。

[0.2.1]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.1

## [0.2.0] - 2026-12-30

### 变更
- **通用、代理无关设计。** 任务隔离逻辑现集中于单一共享核心
  `plugin/smalltask-core.js`（配置读取、项目外检测、slug、workspace 创建）。
  各代理的适配器是薄而独立的一层：
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    （`session.userQuery.pre`），经 `plugin/smalltask-workspace.js` 再导出。
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    （`ctx.session.hook("prompt")` + `ctx.location.directory`）。
  - `plugin/claude-code.js` — Claude Code `UserPromptSubmit` 钩子（stdin JSON，
    将 workspace 上下文行作为附加上下文输出）。
- **修复了一个真实回归：** 最初的 CommonJS 插件草案
  （`module.exports = {id, server}` + `process.stdout.write()`）与任何宿主
  SDK 都不匹配，破坏了新的 MiMoCode 会话启动。所有适配器已按各宿主的真实
  模块接口重写；MiMoCode 会话再次干净启动（已通过 `mimo run` 验证）。
- 文档（12 种语言）从「仅 MiMoCode」更新为「MiMoCode / OpenCode /
  Claude Code + 任意代理（经 PS1 回退）」；README 增加了按代理的安装接线
  与「如何添加新代理」FAQ。

### 新增
- SKILL.md + README 中按代理的接线说明（MiMoCode、OpenCode `plugins[]`、
  Claude Code `UserPromptSubmit` 钩子、通用 PS1 回退）。

### 备注
- 通用 PS1 回退（`scripts/new-smalltask.ps1 <slug>`）未变，仍是无钩子代理
  的可移植路径。
- Windows ESM 盘符修复：`smalltask-core.js` 现会规范化
  `new URL(import.meta.url).pathname`（`/Y:/…` → `Y:\…`），使 Windows 上的
  Node 解析到真实技能根目录。

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

## [0.1.0] - 2026-12-30

### 新增
- 技能 `small-task-workspace`：为项目外 / 临时 MiMoCode 会话在可配置根目录下
  自动创建隔离的任务文件夹。
- `smalltask.config.jsonc`（rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook）。
- `assets/templates/`（含 PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/）。
- `scripts/new-smalltask.ps1`（Windows 幂等回退）。
- `plugin/small-task-workspace.js`（MiMoCode 插件钩子，
  `session.userQuery.pre` 自动触发；与 0.1.x 前向兼容）。
- `evals/evals.json`（3 个提示 + 断言），`evals/trigger_eval.json`（20 个触发器查询）。
- 12 语言文档（根 EN README + `docs/` 中 11 种），LICENSE（MIT），
  CONTRIBUTING，GitHub Actions CI。

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
