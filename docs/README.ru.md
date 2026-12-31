# 📦 small-task-workspace

Agent-скилл, который даёт каждой **off-project / ad-hoc** сессии MiMoCode свою изолированную папку задачи под настраиваемым корнем (по умолчанию `<rootDir>\<slug>\`), чтобы планы, темп-файлы, загрузки, скрипты и фикстуры не утекали в `AppData`, `C:\Users\*` или чужие корневые папки проектов.

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ Что делает

- ⚡ **Одна предсказуемая папка на задачу** — каждая off-project сессия получает `<rootDir>\<slug>\` с готовыми `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, `artifacts/`.
- 🎯 **Полностью настраивается** — один `smalltask.config.jsonc` управляет корнем, правилами slug, шаблонами, индексом и триггерами. Перенос на другую машину = правка этого файла, без изменений кода.
- 🌐 **Универсально для агентов** — один общий, агент-агностичный
  ядро `plugin/smalltask-core.js` с тонкими по-агентными адаптерами:
  `mimo.js` (MiMoCode), `opencode.js` (OpenCode 2.x),
  `claude-code.js` (хук Claude Code `UserPromptSubmit`). Новый агент =
  один тонкий адаптер над тем же ядром — без дублирования логики.
- 🔍 **Авто-триггер** — нативное событие каждого агента само создаёт
  workspace, когда cwd вне проекта (без дублей в рамках сессии).
- 🧪 **PS1 fallback для любого агента** — `scripts/new-smalltask.ps1 <slug>`
  идемпотентно делает то же самое, когда хук не подключён.
- 🛑 **On-project = no-op** — если cwd внутри реального проекта (`<offProjectRoots>\<Project>\`), скилл отказывается создавать что-либо и говорит работать в проекте.
- 📋 **Индекс** — каждая задача добавляет строку в `<rootDir>\<indexFile>` (по умолчанию `<rootDir>\README.md`): `slug | created | status | cwd`.

## 📖 Как пользоваться

```
"быстрый скрипт проверить доступность моделей, я в Downloads"  → авто: Other\check-model-availability\
"мелкая задача: конвертируй CSV в JSON, не в проекте"          → авто: Other\csv-to-json\
/skill small-task-workspace                                    → ручной вызов, если хук выключен
powershell scripts\new-smalltask.ps1 <slug>                    → PS1 fallback, идемпотентно
```

Агент: читает конфиг, извлекает kebab-case slug из текста задачи, создаёт папку + шаблоны, индексирует, печатает путь и (при `memoryRule=auto`) пишет в notes сессии.

## 🔧 Конфигурация

Правьте `smalltask.config.jsonc` (рядом с этим файлом):

| Поле | По умолчанию | Управляет |
|---|---|---|
| `rootDir` | `<rootDir>` | Родительская папка для task-директорий |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | Лимиты длины slug |
| `collisionSuffix` | `YYYYMMDD` | Прибавляется при коллизии slug |
| `templateDir` | `assets/templates` | Файлы, копируемые в каждую задачу |
| `indexFile` | `README.md` | Индексная таблица внутри `rootDir` |
| `offProjectRoots` | `["<offProjectRoots>"]` | cwd вне всех этих корней = off-project |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — писать путь в notes.md |
| `autoHook` | `true` | Включить auto-триггер плагина |

## 🚀 Установка

**MiMoCode (локально, рекомендуется):**

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

Или скопируйте/сделайте symlink репо в `.mimocode/skills/` вашего проекта.

Затем **зарегистрируйте плагин один раз** — MiMoCode 0.1.18 НЕ автообнаруживает `.mimocode/skills/*/plugin/`:

```
mimo plugin "<путь-к-скиллу>/plugin/smalltask-workspace"     # project-область
mimo plugin -g "<путь-к-скиллу>/plugin/smalltask-workspace"  # глобально
```

Это записывает запись в `.mimocode/mimocode.json`. Без этого шага MiMoCode не загрузит адаптер и авто-триггер никогда не сработает. После переустановки / повторного копирования папки скилла повторите команду — регистрация живёт в `.mimocode/mimocode.json`, а не в папке.
Скилл даёт `/small-task-workspace`; адаптер MiMoCode
(`plugin/smalltask-workspace.js` → `mimo.js`) авто-триггерит его.

**OpenCode:** укажите конфиг в каталог плагина:

```jsonc
// ~/.config/opencode/opencode.jsonc
{ "plugins": [ { "package": "<path-to-this-skill>/plugin" } ] }
```

**Claude Code:** зарегистрируйте хук `UserPromptSubmit`:

```jsonc
// ~/.claude/settings.json (или .claude-plugin/plugin.json)
{ "hooks": { "UserPromptSubmit": [ { "hooks": [
  { "type": "command", "command": "node <path-to-this-skill>/plugin/claude-code.js", "timeout": 30 }
] } ] } }
```

**Любой агент / без хука:** `powershell scripts\new-smalltask.ps1 <slug>`.

## ❓ FAQ

**Почему только off-project?** Работа в проекте должна жить в её репо (история, `.git`, тулинг). Скилл как раз останавливает off-project сессии, разбрасывающие файлы по профилю и чужим проектам.

**Хук не сработал.** Проверьте, что подключён адаптер вашего агента
(см. **Установка**). Иначе вызывайте `/small-task-workspace` вручную
или `scripts\new-smalltask.ps1 <slug>`.

**Как добавить нового агента (Cursor, Cline, …)?** Напишите один тонкий
адаптер в `plugin/`, который мапит нативное событие/хук агента на
`smalltask-core.js` (`run(text, cwd, cfg)`). Изменений ядра или
конфига не требуется.

**Идемпотентно?** Да. Повторный запуск для существующего slug только обновляет строку индекса; при коллизии добавляется суффикс даты, без перезаписи.

## 🤝 Вклад

- Баги/фичи — [GitHub Issues](https://github.com/retvil/small-task-workspace/issues).
- Переводы — в `docs/README.<lang>.md` и `docs/CHANGELOG.<lang>.md`.
- Dev/test/eval workflow — см. `CONTRIBUTING.md`.

## 💖 Автор и поддержка

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**Crypto:**

- ₿ BTC: `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON: `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20): `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20): `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL): `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 Лицензия

MIT — см. [LICENSE](LICENSE).
