# 📦 small-task-workspace

Agent-скілл, який кожному **off-project / ad-hoc** MiMoCode-сесии дає власну ізольовану папку задачі під налаштовуваным коренем (типово `<rootDir>\<slug>\`), щоб плани, тимчасові файли, завантаження, скрипти та фікстури не втекали в `AppData`, `C:\Users\*` або чужі кореневі папки проєктів.

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ Що робить

- ⚡ **Одна передбачувана папка на задачу** — кожна off-project сесія отримує `<rootDir>\<slug>\` із готовими `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, `artifacts/`.
- 🎯 **Повністю налаштовується** — один `smalltask.config.jsonc` керує коренем, правилами slug, шаблонами, індексом і тригерами. Перенесення на іншу машину = правка цього файлу, без змін коду.
- 🌐 **Універсально для агентів** — одне спільне, агент-агностичне ядро
  `plugin/smalltask-core.js` із тонкими по-агентними адаптерами:
  `mimo.js` (MiMoCode), `opencode.js` (OpenCode 2.x),
  `claude-code.js` (хук Claude Code `UserPromptSubmit`). Новий агент =
  один тонкий адаптер над тим самим ядром — без дублювання логіки.
- 🔍 **Авто-тригер** — нативна подія кожного агента сама створює
  workspace, коли cwd поза проєктом (без дублів в межах сесії).
- 🧪 **PS1 fallback для будь-якого агента** — `scripts/new-smalltask.ps1 <slug>`
  ідемпотентно робить те саме, коли хук не підключено.
- 🛑 **On-project = no-op** — якщо cwd всередині справжнього проєкту (`<offProjectRoots>\<Project>\`), скіл відмовляється створювати щось і каже працювати в проєкті.
- 📋 **Індекс** — кожна задача додає рядок у `<rootDir>\<indexFile>` (типово `<rootDir>\README.md`): `slug | created | status | cwd`.

## 📖 Як користуватися

```
"швидкий скрипт перевірити доступність моделей, я в Downloads" → авто: Other\check-model-availability\
"мала задача: конвертуй CSV в JSON, не в проєкті"             → авто: Other\csv-to-json\
/skill small-task-workspace                                     → ручний виклик, якщо хук вимкнено
powershell scripts\new-smalltask.ps1 <slug>                    → PS1 fallback, ідемпотентно
```

Агент: читає конфіг, виводить kebab-case slug з тексту задачі, створює папку + шаблони, індексує, друкує шлях і (за `memoryRule=auto`) пише в notes сесії.

## 🔧 Конфігурація

Редагуйте `smalltask.config.jsonc` (поруч із цим файлом):

| Поле | Типово | Керує |
|---|---|---|
| `rootDir` | `<rootDir>` | Батьківська папка для task-директорій |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | Обмеження довжини slug |
| `collisionSuffix` | `YYYYMMDD` | Додається при колізії slug |
| `templateDir` | `assets/templates` | Файли, що копіюються в кожну задачу |
| `indexFile` | `README.md` | Індексна таблиця всередині `rootDir` |
| `offProjectRoots` | `["<offProjectRoots>"]` | cwd поза цими коренями = off-project |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — писати шлях у notes.md |
| `autoHook` | `true` | Увімкнути auto-тригер плагіна |

## 🚀 Встановлення

**MiMoCode (локально, рекомендую):**

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

Або скопіюйте/сробіть symlink репо в `.mimocode/skills/` вашого проєкту.

Потім **зареєструйте плагін один раз** — MiMoCode 0.1.18 НЕ автовиявляє `.mimocode/skills/*/plugin/`:

```
mimo plugin "<шлях-до-скила>/plugin/smalltask-workspace"     # project-область
mimo plugin -g "<шлях-до-скила>/plugin/smalltask-workspace"  # глобально
```

Це записує запис в `.mimocode/mimocode.json`. Без цього кроку MiMoCode не завантажить адаптер, �� авто-тригер ніколи не спрацює. Після повторного встановлення / копіювання папки скила повторіть команду — реєстрація живе в `.mimocode/mimocode.json`, а не в папці.
Скіл дає `/small-task-workspace`; адаптер MiMoCode
(`plugin/smalltask-workspace.js` → `mimo.js`) авто-тригерить його.

**OpenCode:** вкажіть конфіг у каталог плагіна:

```jsonc
// ~/.config/opencode/opencode.jsonc
{ "plugins": [ { "package": "<path-to-this-skill>/plugin" } ] }
```

**Claude Code:** зареєструйте хук `UserPromptSubmit`:

```jsonc
// ~/.claude/settings.json (або .claude-plugin/plugin.json)
{ "hooks": { "UserPromptSubmit": [ { "hooks": [
  { "type": "command", "command": "node <path-to-this-skill>/plugin/claude-code.js", "timeout": 30 }
] } ] } }
```

**Будь-який агент / без хука:** `powershell scripts\new-smalltask.ps1 <slug>`.

## ❓ FAQ

**Чому тільки off-project?** Робота в проєкті має жити в її репо (історія, `.git`, тулінг). Скіл якраз зупиняє off-project сесії, що розкидають файли по профілю та чужих проєктах.

**Хук не спрацював.** Переконайтеся, що підключено адаптер вашого агента
(див. **Встановлення**). Інакше викликайте `/small-task-workspace` вручну
або `scripts\new-smalltask.ps1 <slug>`.

**Як додати нового агента (Cursor, Cline, …)?** Напишіть один тонкий
адаптер в `plugin/`, який мапить нативну подію/хук агента на
`smalltask-core.js` (`run(text, cwd, cfg)`). Жодних змін ядра чи
конфігу не потрібно.

**Ідемпотентно?** Так. Повторний запуск для існуючого slug лише оновлює рядок індексу; при колізії додається суфікс дати, без перезапису.

## 🤝 Внесок

- Баги/фічі — [GitHub Issues](https://github.com/retvil/small-task-workspace/issues).
- Переклади — у `docs/README.<lang>.md` і `docs/CHANGELOG.<lang>.md`.
- Dev/test/eval workflow — див. `CONTRIBUTING.md`.

## 💖 Автор і підтримка

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**Crypto:**

- ₿ BTC: `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON: `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20): `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20): `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL): `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 Ліцензія

MIT — див. [LICENSE](LICENSE).
