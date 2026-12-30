# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

The changelog is maintained in English as the primary language. Translations
live under `docs/CHANGELOG.<lang>.md` (one file per language).

## [0.2.0] - 2026-12-30

### Changed
- **Universal, agent-agnostic design.** The task-isolation logic now lives in a
  single shared core `plugin/smalltask-core.js` (config load, off-project
  detection, slug, workspace create). Per-agent adapters are thin and isolated:
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    (`session.userQuery.pre`), re-exported via `plugin/smalltask-workspace.js`.
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    (`ctx.session.hook("prompt")` + `ctx.location.directory`).
  - `plugin/claude-code.js` — Claude Code `UserPromptSubmit` hook (stdin JSON,
    emits the workspace context line as additional context).
- **Fixed a real regression:** the original CommonJS plugin draft
  (`module.exports = {id, server}` + `process.stdout.write()`) did not match
  any host SDK and broke new MiMoCode session starts. All adapters are now
  rewritten against each host's real module surface; MiMoCode sessions boot
  cleanly again (verified via `mimo run`).
- Docs (12 languages) updated from "MiMoCode-only" to "MiMoCode / OpenCode /
  Claude Code + any agent via PS1 fallback"; README adds per-agent install
  wiring and a "how to add a new agent" FAQ.

### Added
- Per-agent wiring instructions in SKILL.md + README (MiMoCode, OpenCode
  `plugins[]`, Claude Code `UserPromptSubmit` hook, universal PS1 fallback).

### Notes
- The universal PS1 fallback (`scripts/new-smalltask.ps1 <slug>`) is unchanged
  and remains the portable path for any agent without a wired hook.
- The Windows ESM drive-letter fix: `smalltask-core.js` now normalizes
  `new URL(import.meta.url).pathname` (`/Y:/…` → `Y:\…`) so Node-on-Windows
  resolves the real skill root.

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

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
