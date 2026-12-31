# 📦 small-task-workspace

Ein Agent-Skill, der jeder **off-project / ad-hoc** MiMoCode-Session einen eigenen, isolierten Auftragsordner unter einem konfigurierbaren Stamm (Standard: `<rootDir>\<slug>\`) zuweist, damit Pläne, Temp-Dateien, Downloads, Skripte und Fixtures nicht in `AppData`, `C:\Users\*` oder fremden Projektwurzeln landen.

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ Was es tut

- ⚡ **Ein vorhersagbarer Ordner pro Aufgabe** — jede off-Project-Session bekommt `<rootDir>\<slug>\` mit fertigen `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, `artifacts/`.
- 🎯 **Voll konfigurierbar** — eine `smalltask.config.jsonc` steuert Wurzel, Slug-Regeln, Vorlagen, Index und Trigger. Umzug auf eine andere Maschine = Bearbeiten dieser Datei, kein Code.
- 🔍 **Auto-Trigger** — universelle Adapter für MiMoCode, OpenCode und
  Claude Code (`plugin/mimo.js`, `plugin/opencode.js`,
  `plugin/claude-code.js`) auf dem geteilten Kern
  `plugin/smalltask-core.js`; ein neuer Agent = ein dünner Adapter gegen
  denselben Kern.
- 🧪 **PS1-Universalfallback** — `scripts/new-smalltask.ps1 <slug>` tut
  dasselbe idempotent für jeden Agent ohne angeschlossenem Hook.
- 🛑 **On-Project = no-op** — ist das cwd in einem echten Projekt (`<offProjectRoots>\<Project>\`), verweigert der Skill jede Anlage und sagt, dort zu arbeiten.
- 📋 **Indexiert** — jede Aufgabe hängt eine Zeile an `<rootDir>\<indexFile>` (Standard `<rootDir>\README.md`): `slug | created | status | cwd`.

## 📖 Nutzung

```
"schnelles Skript zur Modellverfügbarkeit, ich bin in Downloads" → auto: Other\check-model-availability\
"kleine Aufgabe: CSV in JSON konvertieren, kein Projekt"         → auto: Other\csv-to-json\
/skill small-task-workspace                                      → manuell, wenn Hook aus
powershell scripts\new-smalltask.ps1 <slug>                      → PS1-Fallback, idempotent
```

Die Agentin liest die Konfiguration, leitet einen kebab-case-Slug aus dem Auftrags­text ab, legt Ordner + Vorlagen an, indexiert, gibt den Pfad aus und (bei `memoryRule=auto`) protokolliert ihn in den Notizen der Sitzung.

## 🔧 Konfiguration

`smalltask.config.jsonc` (neben dieser Datei) bearbeiten:

| Feld | Standard | Steuert |
|---|---|---|
| `rootDir` | `<rootDir>` | Elternerordner der Task-Ordner |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | Slug-Länge |
| `collisionSuffix` | `YYYYMMDD` | Bei Slug-Kollision angehängt |
| `templateDir` | `assets/templates` | Dateien, die in jede Aufgabe kopiert werden |
| `indexFile` | `README.md` | Index-Tabelle innerhalb von `rootDir` |
| `offProjectRoots` | `["<offProjectRoots>"]` | cwd außerhalb all dieser Wurzeln = off-project |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — Pfad in notes.md |
| `autoHook` | `true` | Plugin-Auto-Trigger aktivieren |

## 🚀 Installation

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

oder das Repo nach `.mimocode/skills/` kopieren/symlinken.

Danach **das Plugin einmalig registrieren** — MiMoCode 0.1.18 erkennt `.mimocode/skills/*/plugin/` NICHT automatisch:

```
mimo plugin "<pfad-zum-skill>/plugin/smalltask-workspace"     # Projekt-Bereich
mimo plugin -g "<pfad-zum-skill>/plugin/smalltask-workspace"  # global
```

Das schreibt den Eintrag in `.mimocode/mimocode.json`. Ohne diesen Schritt lädt MiMoCode den Adapter nicht und der Auto-Trigger feuert nie. Nach Neuinstallation / Neu-Kopieren der Skill-Mappe den Befehl wiederholen — die Registrierung lebt in `.mimocode/mimocode.json`, nicht in der Mappen.

## ❓ FAQ

**Warum nur off-project?** Projektarbeit gehört in ihr Repo (Historie, `.git`, Tooling). Der Skill stoppt off-Project-Sessions daran, Dateien im Profil und fremden Projekten zu verstreuen.

**Hook ist nicht gefeuert.** Universelle Adapter existieren für
MiMoCode/OpenCode/Claude Code und ein PS1-Universalfallback für alle
anderen. Rufe `/small-task-workspace` manuell auf oder führe
`scripts\new-smalltask.ps1 <slug>` aus.

**Idempotent?** Ja. Neustart für bestehenden Slug aktualisiert nur die Indexzeile; bei Kollision wird das Datumsuffix angehängt, nicht überschrieben.

## 🤝 Mitwirkung

- Bugs/Features — [GitHub Issues](https://github.com/retvil/small-task-workspace/issues).
- Übersetzungen — in `docs/README.<lang>.md` und `docs/CHANGELOG.<lang>.md`.
- Dev/test/eval-Workflow — siehe `CONTRIBUTING.md`.

## 💖 Autor & Support

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**Crypto:**

- ₿ BTC: `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON: `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20): `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20): `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL): `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 Lizenz

MIT — siehe [LICENSE](LICENSE).
