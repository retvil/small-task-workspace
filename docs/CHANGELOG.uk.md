# Зміни

Усі значущі зміни в цьому проєкті задокументовано в цьому файлі.

Формат базується на [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
і цей проєкт дотримується [семантичного версіювання](https://semver.org/).

Журнал змін ведеться англійською як основною мовою. Переклади
розташовані в `docs/CHANGELOG.<lang>.md` (один файл на мову).


## [0.2.1] - 2026-12-31

### Виправлено
- **Експорт PluginModule MiMoCode 0.1.18.** `plugin/mimo.js` експортує форму `PluginModule` (`{ id, server: (input) => Hooks }`) замість старої форми `events`. Стара форма робила так, що MiMoCode заряджав пакет, але хук `session.userQuery.pre` не спрацьовував, і сесії поза проєктом не створювали workspace.
- **CWD сесії MiMoCode.** Хук читає робочий каталог сесії з `input.directory` (`PluginInput`), а не з `process.cwd()` — у worker-процесі MiMoCode це каталог встановлення MiMoCode.
- **Layout-agnostic `skillRoot()`** у `smalltask-core.js`: резолвить конфіг і в плоскому пакеті MiMoCode-плагіна (`<pkg>/smalltask-core.js`), і в repo-layout (`<root>/plugin/`) через маркер-файли.
- **Явна реєстрація MiMoCode:** `mimo plugin "<path>/plugin/smalltask-workspace"` (записує в `.mimocode/mimocode.json`). MiMoCode 0.1.18 не автовиявляє `.mimocode/skills/*/plugin/`. Документацію оновлено.

### Додано
- Кросплатформний shell-fallback `scripts/new-smalltask.sh` (bash + POSIX-інструменти), дзеркалить PS1-fallback для macOS/Linux.

[0.2.1]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.1

## [0.2.0] - 2026-12-30

### Змінено
- **Універсальний, агент-агностичний дизайн.** Уся логіка ізоляції
  завдання тепер живе в одному спільному ядрі `plugin/smalltask-core.js`
  (зчитування конфіга, визначення off-project, slug, створення workspace).
  Адаптери для кожного агента тонкі та ізольовані:
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    (`session.userQuery.pre`), реекспортований через
    `plugin/smalltask-workspace.js`.
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    (`ctx.session.hook("prompt")` + `ctx.location.directory`).
  - `plugin/claude-code.js` — хук Claude Code `UserPromptSubmit`
    (stdin JSON, видає рядок контексту workspace як additional context).
- **Виправлено реальний регрес:** оригінальний CommonJS-чернетковий плагін
  (`module.exports = {id, server}` + `process.stdout.write()`) не
  відповідав жодному хост-SDK і ламав запуск нових сесій MiMoCode.
  Усі адаптери переписані під реальні модульні поверхні кожного хоста;
  сесії MiMoCode знову стартують чисто (перевірено через `mimo run`).
- Документація (12 мов) оновлена: замість "тільки MiMoCode" —
  "MiMoCode / OpenCode / Claude Code + будь-який агент через PS1 fallback";
  в README додано підключення для кожного агента та FAQ "як додати
  нового агента".

### Додано
- По-агентні інструкції підключення в SKILL.md + README (MiMoCode,
  OpenCode `plugins[]`, хук Claude Code `UserPromptSubmit`,
  універсальний PS1 fallback).

### Примітки
- Універсальний PS1 fallback (`scripts/new-smalltask.ps1 <slug>`)
  без змін — лишається переносним шляхом для будь-якого агента без
  підключеного хука.
- Фікс Windows ESM для буквених дисків: `smalltask-core.js` тепер
  нормалізує `new URL(import.meta.url).pathname` (`/Y:/…` → `Y:\…`),
  щоб Node на Windows резолвить справжній корінь скіла.

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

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
