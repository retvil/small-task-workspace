# Изменения

Все значимые изменения в этом проекте задокументированы в этом файле.

Формат основан на [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/),
и этот проект следует [семантическому версионированию](https://semver.org/).

Журнал изменений ведётся на английском языке как основном. Переводы
находятся в `docs/CHANGELOG.<lang>.md` (один файл на язык).

## [0.1.0] - 2026-12-30

### Добавлено
- Скилл `small-task-workspace`: автоматически создаёт изолированную папку
  задачи под настраиваемым корнем для off-project / ad-hoc сессий MiMoCode.
- `smalltask.config.jsonc` (rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook).
- `assets/templates/` с PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/.
- `scripts/new-smalltask.ps1` (идемпотентный Windows fallback).
- `plugin/smalltask-workspace.js` (MiMoCode plugin hook,
  auto-триггер `session.userQuery.pre`; совместим вперёд с 0.1.x).
- `evals/evals.json` (3 промпта + assertions), `evals/trigger_eval.json`
  (20 запросов триггеров).
- 12 языков документации (EN README в корне + 11 в `docs/`), LICENSE (MIT),
  CONTRIBUTING, GitHub Actions CI.

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
