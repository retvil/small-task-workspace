# Änderungsprotokoll

Alle bemerkenswerten Änderungen an diesem Projekt sind in dieser Datei dokumentiert.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/)
und dieses Projekt hält sich an [Semantisches Versioning](https://semver.org/).

Das Änderungsprotokoll wird auf Englisch als Primärsprache geführt.
Übersetzungen liegen unter `docs/CHANGELOG.<lang>.md` (eine Datei pro Sprache).

## [0.2.0] - 2026-12-30

### Geändert
- **Universelles, agenten-agnostisches Design.** Die Task-Isolierungslogik
  lebt jetzt in einem einzigen geteilten Kern `plugin/smalltask-core.js`
  (Config laden, Off-Project-Erkennung, Slug, Workspace anlegen). Die
  Agent-Adapter sind dünn und isoliert:
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    (`session.userQuery.pre`), per `plugin/smalltask-workspace.js`
    weitergeleitet.
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    (`ctx.session.hook("prompt")` + `ctx.location.directory`).
  - `plugin/claude-code.js` — Claude-Code-`UserPromptSubmit`-Hook
    (stdin-JSON, gibt die Workspace-Kontextzeile als zusätzlichen
    Kontext aus).
- **Einen echten Regression behoben:** der ursprüngliche CommonJS-Plugin-
  Entwurf (`module.exports = {id, server}` + `process.stdout.write()`)
  passte zu keiner Host-SDK und hat den Start neuer MiMoCode-Sessions
  gebrochen. Alle Adapter wurden jetzt gegen die echte Moduloberfläche
  des jeweiligen Hosts neu geschrieben; MiMoCode-Sessions starten wieder
  sauber (per `mimo run` verifiziert).
- Doku (12 Sprachen) von „nur MiMoCode" auf „MiMoCode / OpenCode /
  Claude Code + jeder Agent per PS1-Fallback" aktualisiert; README mit
  Install-Anleitung pro Agent und einer „neuen Agent hinzufügen"-FAQ.

### Hinzugefügt
- Agent-spezifische Anschlussanweisungen in SKILL.md + README
  (MiMoCode, OpenCode `plugins[]`, Claude Code `UserPromptSubmit`-Hook,
  universeller PS1-Fallback).

### Hinweise
- Der universelle PS1-Fallback (`scripts/new-smalltask.ps1 <slug>`) ist
  unverändert und bleibt der portierbare Pfad für jeden Agent ohne
  angeschlossenem Hook.
- Windows-ESM-Laufwerksbuchstaben-Fix: `smalltask-core.js` normalisiert
  jetzt `new URL(import.meta.url).pathname` (`/Y:/…` → `Y:\…`), damit
  Node auf Windows die echte Skill-Wurzel auflöst.

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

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
