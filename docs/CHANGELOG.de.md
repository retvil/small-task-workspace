# Änderungsprotokoll

Alle bemerkenswerten Änderungen an diesem Projekt sind in dieser Datei dokumentiert.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/)
und dieses Projekt hält sich an [Semantisches Versioning](https://semver.org/).

Das Änderungsprotokoll wird auf Englisch als Primärsprache geführt.
Übersetzungen liegen unter `docs/CHANGELOG.<lang>.md` (eine Datei pro Sprache).

## [0.1.0] - 2026-12-30

### Hinzugefügt
- Skill `small-task-workspace`: erstellt automatisch einen isolierten
  Auftragsordner unter einem konfigurierbaren Stamm für off-Project / ad-hoc
  MiMoCode-Sessions.
- `smalltask.config.jsonc` (rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook).
- `assets/templates/` mit PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/.
- `scripts/new-smalltask.ps1` (idempotenter Windows-Fallback).
- `plugin/smalltask-workspace.js` (MiMoCode-Plugin-Hook,
  `session.userQuery.pre`-Auto-Trigger; forward-kompatibel mit 0.1.x).
- `evals/evals.json` (3 Prompts + Assertions), `evals/trigger_eval.json`
  (20 Trigger-Queries).
- 12-Sprachen-Dokumentation (EN-README im Stamm + 11 in `docs/`),
  LICENSE (MIT), CONTRIBUTING, GitHub-Actions-CI.

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
