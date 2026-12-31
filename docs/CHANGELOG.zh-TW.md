# 變更日誌

本專案的重大變更均記錄在此檔案中。

格式基於 [Keep a Changelog](https://keepachangelog.com/zh_TW/1.1.0/)，
本專案遵循 [語意化版本](https://semver.org/lang/zh-TW/)。

變更日誌以英文為主語言。翻譯位於 `docs/CHANGELOG.<lang>.md`（每種語言一個檔案）。


## [0.2.1] - 2026-12-31

### 修正
- **MiMoCode 0.1.18 PluginModule 匯出。** `plugin/mimo.js` 現在匯出 `PluginModule` 形式（`{ id, server: (input) => Hooks }`）而非舊的 `events` 形式。舊形式下 MiMoCode 會載入套件，但 `session.userQuery.pre` hook 從未觸發，專案外的 session 不會建立 workspace。
- **MiMoCode session CWD。** hook 從 `input.directory`（`PluginInput`）而非 `process.cwd()` 讀取 session 工作目錄 — 在 MiMoCode worker 进程中，那是 MiMoCode 安裝目錄。
- **Layout-agnostic `skillRoot()`** 於 `smalltask-core.js`：透過標記檔案，同時解決平坦 MiMoCode 插件套件（`<pkg>/smalltask-core.js`）與 repo 佈局（`<root>/plugin/`）的配置。
- **MiMoCode 顯式註冊：** `mimo plugin "<path>/plugin/smalltask-workspace"`（寫入 `.mimocode/mimocode.json`）。MiMoCode 0.1.18 不自動偵測 `.mimocode/skills/*/plugin/`。文件已更新。

### 新增
- 跨平台 shell fallback `scripts/new-smalltask.sh`（bash + POSIX 工具），為 macOS/Linux 鏡像 PS1 fallback。

[0.2.1]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.1

## [0.2.0] - 2026-12-30

### 變更
- **通用、代理無關設計。** 任務隔離邏輯現集中於單一共享核心
  `plugin/smalltask-core.js`（設定讀取、專案外偵測、slug、workspace 建立）。
  各代理的適配器是薄而獨立的一層：
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    （`session.userQuery.pre`），經 `plugin/smalltask-workspace.js` 重新匯出。
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    （`ctx.session.hook("prompt")` + `ctx.location.directory`）。
  - `plugin/claude-code.js` — Claude Code `UserPromptSubmit` 鉤子（stdin JSON，
    將 workspace 上下文列作為附加上下文輸出）。
- **修復一個真實回歸：** 最初的 CommonJS 外掛草案
  （`module.exports = {id, server}` + `process.stdout.write()`）與任何宿主
  SDK 都不相符，破壞了新的 MiMoCode 工作階段啟動。所有適配器已依各宿主的
  真實模組介面重寫；MiMoCode 工作階段再次乾淨啟動（已透過 `mimo run` 驗證）。
- 文件（12 種語言）由「僅 MiMoCode」更新為「MiMoCode / OpenCode /
  Claude Code + 任意代理（經 PS1 後備）」；README 增加按代理的安裝接線
  與「如何新增代理」常見問題。

### 新增
- SKILL.md + README 中按代理的接線說明（MiMoCode、OpenCode `plugins[]`、
  Claude Code `UserPromptSubmit` 鉤子、通用 PS1 後備）。

### 備註
- 通用 PS1 後備（`scripts/new-smalltask.ps1 <slug>`）未變，仍是無鉤子代理
  的可攜式路徑。
- Windows ESM 磁碟符修復：`smalltask-core.js` 現會正規化
  `new URL(import.meta.url).pathname`（`/Y:/…` → `Y:\…`），使 Windows 上的
  Node 解析到真實技能根目錄。

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

## [0.1.0] - 2026-12-30

### 新增
- 技能 `small-task-workspace`：為專案外 / 臨時 MiMoCode 工作階段在可設定根目錄下
  自動建立隔離的任務資料夾。
- `smalltask.config.jsonc`（rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook）。
- `assets/templates/`（含 PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/）。
- `scripts/new-smalltask.ps1`（Windows 冪等後備）。
- `plugin/small-task-workspace.js`（MiMoCode 外掛鉤子，
  `session.userQuery.pre` 自動觸發；與 0.1.x 向後相容）。
- `evals/evals.json`（3 個提示 + 斷言），`evals/trigger_eval.json`（20 個觸發器查詢）。
- 12 語言文件（根 EN README + `docs/` 中 11 種），LICENSE（MIT），
  CONTRIBUTING，GitHub Actions CI。

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
