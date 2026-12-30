# Dziennik zmian

Wszystkie istotne zmiany w tym projekcie są udokumentowane w tym pliku.

Format opiera się na [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/),
a projekt ten przestrzega [semantycznego wersjonowania](https://semver.org/).

Dziennik zmian prowadzony jest w języku angielskim jako głównym. Tłumaczenia
znajdują się w `docs/CHANGELOG.<lang>.md` (jeden plik na język).

## [0.1.0] - 2026-12-30

### Dodano
- Skill `small-task-workspace`: automatycznie tworzy izolowany folder zadania
  pod konfigurowalnym rdzeniem dla sesji poza projektem / ad-hoc MiMoCode.
- `smalltask.config.jsonc` (rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook).
- `assets/templates/` z PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/.
- `scripts/new-smalltask.ps1` (potęgowe rezerwa Windows).
- `plugin/small-task-workspace.js` (hook pluginu MiMoCode,
  automatyczny wyzwalacz `session.userQuery.pre`; zgodny w przód z 0.1.x).
- `evals/evals.json` (3 prompty + asercje), `evals/trigger_eval.json`
  (20 zapytań wyzwalaczy).
- Dokumentacja w 12 językach (README EN w rdzeniu + 11 w `docs/`),
  LICENSE (MIT), CONTRIBUTING, CI GitHub Actions.

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
