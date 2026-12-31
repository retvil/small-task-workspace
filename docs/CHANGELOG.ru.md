# Изменения

Все значимые изменения в этом проекте задокументированы в этом файле.

Формат основан на [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/),
и этот проект следует [семантическому версионированию](https://semver.org/).

Журнал изменений ведётся на английском языке как основном. Переводы
находятся в `docs/CHANGELOG.<lang>.md` (один файл на язык).


## [0.2.1] - 2026-12-31

### Исправлено
- **Экспорт PluginModule MiMoCode 0.1.18.** `plugin/mimo.js` экспортирует форму `PluginModule` (`{ id, server: (input) => Hooks }`) вместо старой формы `events`. Старая форма делала так, что MiMoCode загружал пакет, но хук `session.userQuery.pre` не срабатывал, и сессии вне проекта не создавали workspace.
- **CWD сессии MiMoCode.** Хук читает рабочий каталог сессии из `input.directory` (`PluginInput`), а не из `process.cwd()` — в worker-процессе MiMoCode это каталог установки MiMoCode.
- **Layout-agnostic `skillRoot()`** в `smalltask-core.js`: резолвит конфиг и в плоском пакете MiMoCode-плагина (`<pkg>/smalltask-core.js`), и в repo-layout (`<root>/plugin/`) через маркер-файлы.
- **Явная регистрация MiMoCode:** `mimo plugin "<path>/plugin/smalltask-workspace"` (записывает в `.mimocode/mimocode.json`). MiMoCode 0.1.18 не автообнаруживает `.mimocode/skills/*/plugin/`. Документация обновлена.

### Добавлено
- Кроссплатформенный shell-fallback `scripts/new-smalltask.sh` (bash + POSIX-инструменты), зеркалит PS1-fallback для macOS/Linux.

[0.2.1]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.1

## [0.2.0] - 2026-12-30

### Изменено
- **Универсальный, агент-агностичный дизайн.** Вся логика изоляции задачи
  теперь находится в одном общем ядре `plugin/smalltask-core.js`
  (чтение конфига, определение off-project, slug, создание workspace).
  Адаптеры для каждого агента тонкие и изолированные:
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    (`session.userQuery.pre`), реэкспортируется через
    `plugin/smalltask-workspace.js`.
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    (`ctx.session.hook("prompt")` + `ctx.location.directory`).
  - `plugin/claude-code.js` — хук Claude Code `UserPromptSubmit`
    (stdin JSON, отдаёт строку контекста workspace как additional context).
- **Исправлен реальный регресс:** исходный черновик CommonJS-плагина
  (`module.exports = {id, server}` + `process.stdout.write()`) не
  соответствовал ни одной хост-SDK и ломал запуск новых сессий MiMoCode.
  Все адаптеры переписаны под реальные модульные поверхности каждого хоста;
  сессии MiMoCode снова стартуют чисто (проверено через `mimo run`).
- Документация (12 языков) обновлена: вместо "только MiMoCode" —
  "MiMoCode / OpenCode / Claude Code + любой агент через PS1 fallback";
  в README добавлено подключение для каждого агента и FAQ "как добавить
  нового агента".

### Добавлено
- По-агентные инструкции подключения в SKILL.md + README (MiMoCode,
  OpenCode `plugins[]`, хук Claude Code `UserPromptSubmit`,
  универсальный PS1 fallback).

### Примечания
- Универсальный PS1 fallback (`scripts/new-smalltask.ps1 <slug>`)
  без изменений — остаётся переносимым путём для любого агента без
  подключённого хука.
- Фикс Windows ESM для буквенных дисков: `smalltask-core.js` теперь
  нормализует `new URL(import.meta.url).pathname` (`/Y:/…` → `Y:\…`),
  чтобы Node на Windows резолвил реальный корень скилла.

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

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
