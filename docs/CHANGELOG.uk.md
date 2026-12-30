# Зміни

Усі значущі зміни в цьому проєкті задокументовано в цьому файлі.

Формат базується на [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
і цей проєкт дотримується [семантичного версіювання](https://semver.org/).

Журнал змін ведеться англійською як основною мовою. Переклади
розташовані в `docs/CHANGELOG.<lang>.md` (один файл на мову).

## [0.1.0] - 2026-12-30

### Додано
- Скйл `small-task-workspace`: автоматично створює ізольовану папку завдання
  під налаштовуваним коренем для off-project / ad-hoc сесій MiMoCode.
- `smalltask.config.jsonc` (rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook).
- `assets/templates/` з PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/.
- `scripts/new-smalltask.ps1` (ідемпотентний Windows fallback).
- `plugin/smalltask-workspace.js` (MiMoCode plugin hook,
  авто-тригер `session.userQuery.pre`; сумісний впереду з 0.1.x).
- `evals/evals.json` (3 промпти + assertions), `evals/trigger_eval.json`
  (20 запитувальників тригерів).
- 12 мов документації (EN README в корені + 11 в `docs/`), LICENSE (MIT),
  CONTRIBUTING, GitHub Actions CI.

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
