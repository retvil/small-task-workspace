# 变更日志

本项目的重大变更均记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh_CN/1.1.0/)，
本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

变更日志以英文为主要语言。翻译位于 `docs/CHANGELOG.<lang>.md`（每种语言一个文件）。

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
