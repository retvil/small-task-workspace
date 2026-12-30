# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

The changelog is maintained in English as the primary language. Translations
live under `docs/CHANGELOG.<lang>.md` (one file per language).

## [0.1.0] - 2026-12-30

### Added
- Skill `small-task-workspace`: auto-creates an isolated per-task workspace
  under a configurable root for off-project / ad-hoc MiMoCode sessions.
- `smalltask.config.jsonc` (rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook).
- `assets/templates/` with PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/.
- `scripts/new-smalltask.ps1` (Windows idempotent fallback).
- `plugin/smalltask-workspace.js` (MiMoCode plugin hook,
  `session.userQuery.pre` auto-trigger; forward-compatible with 0.1.x).
- `evals/evals.json` (3 prompts + assertions), `evals/trigger_eval.json`
  (20 trigger queries).
- 12-language docs (EN root README + 11 in `docs/`), LICENSE (MIT),
  CONTRIBUTING, GitHub Actions CI.

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
