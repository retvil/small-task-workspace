# 📦 small-task-workspace

Agent-скілл, жəне **off-project / ad-hoc** MiMoCode-сессияларға оңайлау орнында (типі `Y:\SDProject\Other\<slug>\`) жеке бөлекленген задача папкасын береді, жоспарлар, уақытша файлдар, жүктеулер, скриптілер мен фикстуралар `AppData`, `C:\Users\*` немесе басқа жобалардың негізгі папкаларына тарамауы үшін.

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ Не істеу

- ⚡ **Бір болжамды папка әр тапсырмаға** — әр off-project сессия `<rootDir>\<slug>\` алады, ішінде дайын `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, `artifacts/` бар.
- 🎯 **Толық реттеледі** — бір `smalltask.config.jsonc` негіз, slug ережелері, шаблондар, индекстер мен триггерлерді басқарады. Басқа машинаға көшіру = осы файлды Өзгерту, код өзгерісісіз.
- 🔍 **Авто-триггер** — MiMoCode плагин-хукі (`plugin/small-task-workspace.js`) `session.userQuery.pre` іспәсте іске қосылады, off-project cwd анықтайды, workspace жасайды және агентке контекст жолын береді.
- 🧪 **Windows fallback** — хук қосылмаған кезде (ескі MiMoCode) `scripts/new-smalltask.ps1 <slug>` сол жұмысты идемпотентті орындайды.
- 🛑 **On-project = no-op** — cwd нақты жоба ішінде болса (`Y:\SDProject\<Project>\`), скіл ештеңе жасамауды бас тартып, жобада жұмыс істеуді айтады.
- 📋 **Индекс** — әр тапсырма `<rootDir>\<indexFile>`-ға жол қосады (типі `Y:\SDProject\Other\README.md`): `slug | created | status | cwd`.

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
| `rootDir` | `Y:\SDProject\Other` | task-папкалардың ата папкасы |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | slug ұзындығы шектері |
| `collisionSuffix` | `YYYYMMDD` | slug қақтығысында қосылады |
| `templateDir` | `assets/templates` | әр тапсырмаға көшірілетін файлдар |
| `indexFile` | `README.md` | `rootDir` ішіндегі индекст кестесі |
| `offProjectRoots` | `["Y:\SDProject"]` | осы негіздерден тыс cwd = off-project |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — notes.md-ға жазу |
| `autoHook` | `true` | плагин авто-триггерін қосу |

## 🚀 Орнату

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

Немесе репоны жобаңыздың `.mimocode/skills/` ішіне көшіріңіз/symlink жасаңыз.

## ❓ FAQ

**Неге тек off-project?** Жоба ішіндегі жұмыс оның репосында (хроника, `.git`, тулинг) болуы керек. Скіл off-project сессиялардың файлдарды профиль мен басқа жобаларға таратып жібергенін тоқтатады.

**Хук іске қосылмады.** MiMoCode 0.1.x-те тек plugin-based hooks бар (file hooks 0.38.9 бастап). `/small-task-workspace`-ті қолмен шақырыңыз немесе `scripts\new-smalltask.ps1 <slug>` іріктіріңіз.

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
