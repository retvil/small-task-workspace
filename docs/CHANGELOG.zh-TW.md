# 變更日誌

本專案的重大變更均記錄在此檔案中。

格式基於 [Keep a Changelog](https://keepachangelog.com/zh_TW/1.1.0/)，
本專案遵循 [語意化版本](https://semver.org/lang/zh-TW/)。

變更日誌以英文為主語言。翻譯位於 `docs/CHANGELOG.<lang>.md`（每種語言一個檔案）。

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
