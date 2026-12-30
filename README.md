# 📦 small-task-workspace

Agent skill that gives every **off-project / ad-hoc** MiMoCode session its own
isolated per-task folder under a configurable root (default
`Y:\SDProject\Other\<slug>\`), so plans, temp files, downloads, scripts, and
fixtures never leak into `AppData`, `C:\Users\*`, or unrelated project roots.

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

**🇬🇧 English** | [🇷🇺 Русский](docs/README.ru.md) | [🇺🇦 Українська](docs/README.uk.md) | [🇰🇿 Қазақша](docs/README.kk.md) | [🇩🇪 Deutsch](docs/README.de.md) | [🇫🇷 Français](docs/README.fr.md) | [🇪🇸 Español](docs/README.es.md) | [🇯🇵 日本語](docs/README.ja.md) | [🇵🇱 Polski](docs/README.pl.md) | [🇹🇷 Türkçe](docs/README.tr.md) | [🇨🇳 中文](docs/README.zh.md) | [🇹🇼 繁體中文](docs/README.zh-TW.md)

## ✨ What it does

- ⚡ **One predictable folder per task** — every off-project session gets
  `<rootDir>\<slug>\` with `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, and
  `artifacts/` ready to use.
- 🎯 **Fully configurable** — one `smalltask.config.jsonc` drives the root,
  slug rules, templates, index, and triggers. Move the skill to another
  machine by editing that file; no code changes.
- 🔍 **Auto-trigger** — a MiMoCode plugin hook
  (`plugin/smalltask-workspace.js`) fires on `session.userQuery.pre`, detects
  off-project cwd, creates the workspace, and drops a context line for the
  agent.
- 🧪 **Windows fallback** — `scripts/new-smalltask.ps1 <slug>` does the same
  job idempotently when the hook is not connected (older MiMoCode).
- 🛑 **On-project is a no-op** — if the cwd is inside a real project
  (`Y:\SDProject\<Project>\`), the skill declines to create anything and tells
  you to work in that project.
- 📋 **Indexed** — every task appends a row to `<rootDir>\<indexFile>`
  (default `Y:\SDProject\Other\README.md`): `slug | created | status | cwd`.

## 📖 How to use

```
"quick script to check model availability, I'm in Downloads"     → auto-creates Other\check-model-availability\
"мелкая задача: конвертируй CSV в JSON, не в проекте"            → auto-creates Other\csv-to-json\
/skill small-task-workspace            → manual invocation when the hook is off
powershell scripts\new-smalltask.ps1 <slug>   → PS1 fallback, idempotent
```

The agent will: read the config, derive a kebab-case slug from the task,
create the folder + templates, index it, announce the path, and record it in
session notes (when `memoryRule=auto`).

## 🔧 Configure

Edit `smalltask.config.jsonc` (next to this file):

| Field | Default | Controls |
|---|---|---|
| `rootDir` | `Y:\SDProject\Other` | Parent folder for per-task dirs |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | Slug length limits |
| `collisionSuffix` | `YYYYMMDD` | Appended on slug collision |
| `templateDir` | `assets/templates` | Files copied into each task |
| `indexFile` | `README.md` | Index table inside `rootDir` |
| `offProjectRoots` | `["Y:\SDProject"]` | cwd outside all of these = off-project |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — record path in notes.md |
| `autoHook` | `true` | enable the plugin auto-trigger |

## 🚀 Install

**Local (recommended):**

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

or copy/symlink the repo into your project's `.mimocode/skills/`:

```
# the skill core is everything EXCEPT docs/, .github/, CHANGELOG.md, CONTRIBUTING.md
```

The installed folder exposes `/small-task-workspace`; the auto-hook and PS1
fallback come with it.

## ❓ FAQ

**Q: Why only off-project?** A: project work belongs in its own repo where its
history, `.git`, and tooling live. The skill's whole point is to stop
off-project sessions from scattering files in the user profile and in
unrelated projects.

**Q: The hook didn't fire.** A: MiMoCode 0.1.x ships plugin-based hooks only
(file hooks land in 0.38.9+). Invoke `/small-task-workspace` manually or run
`scripts\new-smalltask.ps1 <slug>`.

**Q: Is it idempotent?** A: Yes. Re-running for an existing slug only refreshes
the index row; a collision gets the date suffix instead of an overwrite.

**Q: It created a folder I didn't expect.** A: The slug is derived from the
task text. Delete the folder + its index row to reset; the next run recreates
it.

## 🤝 Contributing

- Report bugs / feature requests via [GitHub Issues](https://github.com/retvil/small-task-workspace/issues).
- Contribute translations to `docs/README.<lang>.md` and `docs/CHANGELOG.<lang>.md`.
- See `CONTRIBUTING.md` for the dev/test/eval workflow.

## 💖 Author & support

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**Crypto:**

- ₿ BTC: `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON: `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20): `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20): `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL): `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 License

MIT — see [LICENSE](LICENSE).
