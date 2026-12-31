# 📦 small-task-workspace

Agent-skill, który przyznaje każdej sesji **poza projektem / ad-hoc** MiMoCode własną izolowaną folderem zadania pod konfigurowalnym rdzeniem (domyślnie `<rootDir>\<slug>\`), dzięki czemu plany, pliki tymczasowe, pobrania, skrypty i fixture'y nie wyciekają do `AppData`, `C:\Users\*` ani korzeni obcych projektów.

[![Release](https://img.shields.io/github/v-release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ Co robi

- ⚡ **Jeden przewidywalny folder na zadanie** — każda sesja poza projektem otrzymuje `<rootDir>\<slug>\` z gotowymi `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, `artifacts/`.
- 🎯 **W pełni konfigurowalny** — jeden `smalltask.config.jsonc` steruje rdzeniem, regułami sluga, szablonami, indeksem i wyzwalaczami. Przeniesienie na inną maszynę = edycja tego pliku, bez zmian w kodzie.
- 🔍 **Wyzwalacz automatyczny** — uniwersalne adaptery dla MiMoCode,
  OpenCode i Claude Code (`plugin/mimo.js`, `plugin/opencode.js`,
  `plugin/claude-code.js`) na wspólnym rdzeniu
  `plugin/smalltask-core.js`; nowy agent = cienki adapter na tym samym
  rdzeniu.
- 🧪 **Uniwersalna rezerwa PS1** — `scripts/new-smalltask.ps1 <slug>`
  robi to samo potęgowo dla dowolnego agenta bez podłączonego hooka.
- 🛑 **W projekcie = brak działania** — gdy cwd jest w prawdziwym projekcie (`<offProjectRoots>\<Project>\`), skill odmawia tworzenia cokolwiek i każe pracować w tym projekcie.
- 📋 **Indeksowane** — każde zadanie dopisuje wiersz do `<rootDir>\<indexFile>` (domyślnie `<rootDir>\README.md`): `slug | created | status | cwd`.

## 📖 Jak używać

```
"szybki skrypt sprawdzający dostępność modeli, jestem w Downloads" → auto: Other\check-model-availability\
"małe zadanie: przekonwertuj CSV do JSON, poza projektem"         → auto: Other\csv-to-json\
/skill small-task-workspace                                        → wywołanie ręczne, gdy hook wyłączony
powershell scripts\new-smalltask.ps1 <slug>                        → rezerwa PS1, potęgowo
```

Agent: odczytuje konfigurację, wyprowadza kebab-case slug z tekstu zadania, tworzy folder + szablony, indeksuje, wypisuje ścieżkę i (przy `memoryRule=auto`) zapisuje ją w notatkach sesji.

## 🔧 Konfiguracja

Edytuj `smalltask.config.jsonc` (obok tego pliku):

| Pole | Domyślnie | Steruje |
|---|---|---|
| `rootDir` | `<rootDir>` | Folder nadrzędny folderów zadań |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | Limity długości sluga |
| `collisionSuffix` | `YYYYMMDD` | Dołączany przy kolizji sluga |
| `templateDir` | `assets/templates` | Pliki kopiowane do każdego zadania |
| `indexFile` | `README.md` | Tabela indeksu wewnątrz `rootDir` |
| `offProjectRoots` | `["<offProjectRoots>"]` | cwd poza tymi rdzeniami = poza projektem |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — zapisuj ścieżkę w notes.md |
| `autoHook` | `true` | Włącz automatyczny wyzwalacz pluginu |

## 🚀 Instalacja

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

albo skopiuj/utwórz symlink repo do `.mimocode/skills/` Twojego projektu.

Następnie **zarejestruj wtyczkę raz** — MiMoCode 0.1.18 NIE wykrywa automatycznie `.mimocode/skills/*/plugin/`:

```
mimo plugin "<sciezka-do-skill>/plugin/smalltask-workspace"     # zakres projektu
mimo plugin -g "<sciezka-do-skill>/plugin/smalltask-workspace"  # globalny
```

Zapisuje to wpis w `.mimocode/mimocode.json`. Bez tego kroku MiMoCode nie wczyta adaptora, a auto-wyzwalacz nigdy się nie uruchomi. Po ponownej instalacji / skopiowaniu folderu skill powtórz komendę — rejestracja żyje w `.mimocode/mimocode.json`, nie w folderze.

## ❓ FAQ

**Dlaczego tylko poza projektem?** Praca projektowa należy do jej repo (historia, `.git`, narzędzia). Skill zapobiega rozrzucaniu plików przez sesje poza projektem w profilu i obcych projektach.

**Hook się nie odpalił.** Dostępne są uniwersalne adaptery dla
MiMoCode/OpenCode/Claude Code oraz uniwersalna rezerwa PS1 dla
pozostałych. Wywołaj `/small-task-workspace` ręcznie lub uruchom
`scripts\new-smalltask.ps1 <slug>`.

**Czy idempotentny?** Tak. Ponowne uruchomienie dla istniejącego sluga odświeża tylko wiersz indeksu; przy kolizji dołączany jest sufiks daty, bez nadpisania.

## 🤝 Wkład

- Błędy / funkcje — [GitHub Issues](https://github.com/retvil/small-task-workspace/issues).
- Tłumaczenia — w `docs/README.<lang>.md` i `docs/CHANGELOG.<lang>.md`.
- Dev/test/eval workflow — patrz `CONTRIBUTING.md`.

## 💖 Autor i wsparcie

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**Crypto:**

- ₿ BTC: `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON: `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20): `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20): `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL): `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 Licencja

MIT — patrz [LICENSE](LICENSE).
