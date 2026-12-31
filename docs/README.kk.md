# 📦 small-task-workspace

Agent-скілл, жəне **off-project / ad-hoc** MiMoCode-сессияларға оңайлау орнында (типі `<rootDir>\<slug>\`) жеке бөлекленген задача папкасын береді, жоспарлар, уақытша файлдар, жүктеулер, скриптілер мен фикстуралар `AppData`, `C:\Users\*` немесе басқа жобалардың негізгі папкаларына тарамауы үшін.

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ Не істеу

- ⚡ **Бір болжамды папка әр тапсырмаға** — әр off-project сессия `<rootDir>\<slug>\` алады, ішінде дайын `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, `artifacts/` бар.
- 🎯 **Толық реттеледі** — бір `smalltask.config.jsonc` негіз, slug ережелері, шаблондар, индекстер мен триггерлерді басқарады. Басқа машинаға көшіру = осы файлды Өзгерту, код өзгерісісіз.
- 🌐 **Барлық агентке универсалды** — бір ортақ, агентке тәуелсіз ядро
  `plugin/smalltask-core.js` жұқа агент бойынша адаптерлермен:
  `mimo.js` (MiMoCode), `opencode.js` (OpenCode 2.x),
  `claude-code.js` (Claude Code `UserPromptSubmit` хукі). Жаңа агент =
  сол ядро үстіндегі бір жұқа адаптер — логика қайталанбайды.
- 🔍 **Авто-триггер** — әр агенттің қонынды оқиғасы өз бетімен
  workspace жасайды, cwd жоба сыртында болса (сессия ішінде дубли
  жоқ).
- 🧪 **Кез келген агентке арналған PS1 fallback** — `scripts/new-smalltask.ps1 <slug>`
  хук қосылмаған кезде сол жұмысты идемпотентті орындайды.
- 🛑 **On-project = no-op** — cwd нақты жоба ішінде болса (`<offProjectRoots>\<Project>\`), скіл ештеңе жасамауды бас тартып, жобада жұмыс істеуді айтады.
- 📋 **Индекс** — әр тапсырма `<rootDir>\<indexFile>`-ға жол қосады (типі `<rootDir>\README.md`): `slug | created | status | cwd`.

## 📖 Қалай қолдану

```
"қолтаңба модельдер қолжетімділігін тексеретін скрипт, мен Downloads-тамын" → авто: Other\check-model-availability\
"кишігіш тапсырма: CSV-ны JSON-ға айналдыр, жоба емес"                      → авто: Other\csv-to-json\
/skill small-task-workspace                                                 → хук өшірулі болса қолмен шақыру
powershell scripts\new-smalltask.ps1 <slug>                                → PS1 fallback, идемпотентті
```

Агент: конфигурацияны оқид, тапсырма мәтінінен kebab-case slug шығарады, папка + шаблондарды жасайды, индекстайды, жолды басып шығарады және (`memoryRule=auto` болса) сессия notes-ына жазады.

## 🔧 Конфигура��ия

`smalltask.config.jsonc`-ті реттеңіз (осы файлда):

| Өріс | Типі | Басқарады |
|---|---|---|
| `rootDir` | `<rootDir>` | task-папкалардың ата папкасы |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | slug ұзындығы шектері |
| `collisionSuffix` | `YYYYMMDD` | slug қақтығысында қосылады |
| `templateDir` | `assets/templates` | әр тапсырмаға көшірілетін файлдар |
| `indexFile` | `README.md` | `rootDir` ішіндегі индекст кестесі |
| `offProjectRoots` | `["<offProjectRoots>"]` | осы негіздерден тыс cwd = off-project |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — notes.md-ға жазу |
| `autoHook` | `true` | плагин авто-триггерін қосу |

## 🚀 Орнату

**MiMoCode (локальды, ұсынылады):**

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

Немесе репоны жобаңыздың `.mimocode/skills/` ішіне көшіріңіз/symlink жасаңыз.

Содан соң **плагинді бір рет тіркеңіз** — MiMoCode 0.1.18 `.mimocode/skills/*/plugin/`-ді автоайқындамайды:

```
mimo plugin "<skill-ке-жол>/plugin/smalltask-workspace"     # ��оба аясы
mimo plugin -g "<skill-ке-жол>/plugin/smalltask-workspace"  # жаһантық
```

Бұл жазбаны `.mimocode/mimocode.json`-ға жазады. Бұл қадамсыз MiMoCode адаптерді жүктемейді және авто-триггер ешқашан іске қосылмайды. skill папасын қайта орнатып / көшірсеңіз, бұйрықты қайталаңыз — тіркеу `.mimocode/mimocode.json`-да, папада емес.
Скіл `/small-task-workspace` береді; MiMoCode адаптері
(`plugin/smalltask-workspace.js` → `mimo.js`) оны авто-триггерлейді.

**OpenCode:** конфигурацияны плагин папкасына бағыттаңыз:

```jsonc
// ~/.config/opencode/opencode.jsonc
{ "plugins": [ { "package": "<path-to-this-skill>/plugin" } ] }
```

**Claude Code:** `UserPromptSubmit` хукін тіркеңіз:

```jsonc
// ~/.claude/settings.json (немесе .claude-plugin/plugin.json)
{ "hooks": { "UserPromptSubmit": [ { "hooks": [
  { "type": "command", "command": "node <path-to-this-skill>/plugin/claude-code.js", "timeout": 30 }
] } ] } }
```

**Кез келген агент / хуксіз:** `powershell scripts\new-smalltask.ps1 <slug>`.

## ❓ FAQ

**Неге тек off-project?** Жоба ішіндегі жұмыс оның репосында (хроника, `.git`, тулинг) болуы керек. Скіл off-project сессиялардың файлдарды профиль мен басқа жобаларға таратып жібергенін тоқтатады.

**Хук іске қосылмады.** Өз агентіңіздің адаптері қосылғанына көз жеткізіңіз
(«Орнату»-ға қараңыз). Болмаса, `/small-task-workspace`-ті қолмен
шақырыңыз немесе `scripts\new-smalltask.ps1 <slug>` іріктіріңіз.

**Жаңа агент қалай қосамын (Cursor, Cline, …)?** `plugin/` ішінде
агенттің қонынды оқиғасы/хукін `smalltask-core.js`
(`run(text, cwd, cfg)`) өзіне салатын бір жұқа адаптер жазыңыз.
Ядроның немесе конфигурацияның өзгерісі қажет емес.

**Идемпотентті ме?** Иә. Жалпыдан келген slug үшін қайта орындау тек индекс жолын жаңарталады; қақтығыста күн сәуле қосылады, орынбаспайды.

## 🤝 Қатысу

- Кемшіліктер/функциялар — [GitHub Issues](https://github.com/retvil/small-task-workspace/issues).
- Аудармалар — `docs/README.<lang>.md` және `docs/CHANGELOG.<lang>.md` ішіне.
- Dev/test/eval workflow — `CONTRIBUTING.md` қараңыз.

## 💖 Автор және қолдау

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**Crypto:**

- ₿ BTC: `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON: `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20): `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20): `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL): `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 Лицензия

MIT — [LICENSE](LICENSE).
