# 📦 small-task-workspace

Agent skill that gives every **off-project / ad-hoc** session its own
isolated per-task folder under a configurable root (default
`<rootDir>\<slug>\`, where `<rootDir>` is set in `smalltask.config.jsonc` —
out of the box it's `<home>/.small-task-workspace`), so plans, temp files,
downloads, scripts, and fixtures never leak into `AppData`, `C:\Users\*`,
or unrelated project roots.

Works across agents: **MiMoCode, OpenCode, Claude Code** (and any agent via
the universal PS1 fallback). One shared core + thin per-agent adapters.

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/agents-MiMoCode%20%7C%20OpenCode%20%7C%20Claude%20Code%20%7C%20any-purple)](SKILL.md)

## About

`small-task-workspace` stops ad-hoc / off-project coding sessions from
scattering files into `AppData`, `C:\Users\*`, or unrelated project roots.
Every such session gets its own `<rootDir>\<slug>\` with `PLAN.md`,
`PROGRESS.md`, templates, and an index row — and nothing else leaks.

- **Universal core, thin adapters.** One agent-agnostic
  `plugin/smalltask-core.js`; add a new coding agent by writing one thin
  adapter against the same core. No logic duplication.
- **Works with:** MiMoCode, OpenCode 2.x, Claude Code, and any agent via the
  idempotent Windows PS1 fallback (`scripts\new-smalltask.ps1 <slug>`).
- **One config file to move it.** All machine-specific paths live in
  `smalltask.config.jsonc` (`rootDir`, `offProjectRoots`). Edit that file to
  relocate the skill to another machine — no code changes.
- **On-project is a no-op.** If the cwd is inside a real project, the skill
  declines to create anything and tells you to work in that project.
- **MIT licensed.** Free to use, fork, and adapt.

**🇬🇧 English** | [🇷🇺 Русский](docs/README.ru.md) | [🇺🇦 Українська](docs/README.uk.md) | [🇰🇿 Қазақша](docs/README.kk.md) | [🇩🇪 Deutsch](docs/README.de.md) | [🇫🇷 Français](docs/README.fr.md) | [🇪🇸 Español](docs/README.es.md) | [🇯🇵 日本語](docs/README.ja.md) | [🇵🇱 Polski](docs/README.pl.md) | [🇹🇷 Türkçe](docs/README.tr.md) | [🇨🇳 中文](docs/README.zh.md) | [🇹🇼 繁體中文](docs/README.zh-TW.md)

## ✨ What it does

- ⚡ **One predictable folder per task** — every off-project session gets
  `<rootDir>\<slug>\` with `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, and
  `artifacts/` ready to use.
- 🎯 **Fully configurable** — one `smalltask.config.jsonc` drives the root,
  slug rules, templates, index, and triggers. Move the skill to another
  machine by editing that file; no code changes.
- 🌐 **Universal across agents** — one shared, agent-agnostic core
  (`plugin/smalltask-core.js`) with thin per-agent adapters:
  `mimo.js` (MiMoCode), `opencode.js` (OpenCode 2.x), `claude-code.js`
  (Claude Code `UserPromptSubmit` hook). Add a new agent by writing one
  thin adapter against the same core — no logic duplication.
- 🔍 **Auto-trigger** — each agent's native event auto-creates the workspace
  when the cwd is off-project (deduped per session).
- 🧪 **Windows fallback for any agent** — `scripts/new-smalltask.ps1 <slug>`
  does the same job idempotently when no hook is connected.
- 🛑 **On-project is a no-op** — if the cwd is inside a real project
  (`<offProjectRoots>\<Project>\`, when configured), the skill declines to
  create anything and tells you to work in that project.
- 📋 **Indexed** — every task appends a row to `<rootDir>\<indexFile>`
  (default `<rootDir>\README.md`): `slug | created | status | cwd`.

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
| `rootDir` | `<home>/.small-task-workspace` | Parent folder for per-task dirs (template default) |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | Slug length limits |
| `collisionSuffix` | `YYYYMMDD` | Appended on slug collision |
| `templateDir` | `assets/templates` | Files copied into each task |
| `indexFile` | `README.md` | Index table inside `rootDir` |
| `offProjectRoots` | `[]` | cwd outside all of these = off-project; empty array = always off-project |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — record path in notes.md |
| `autoHook` | `true` | enable the plugin auto-trigger |

> **Machine-specific setup:** the committed `smalltask.config.jsonc` is a
> portable template. To point the skill at your real project roots, create
> `smalltask.config.local.jsonc` (gitignored) with e.g.
> `{ "rootDir": "D:\\Projects\\Other", "offProjectRoots": ["D:\\Projects"] }`.
> That file overrides the template; the code has no hardcoded paths.

## 🚀 Install

**MiMoCode (local, recommended):**

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

or copy/symlink the repo into `.mimocode/skills/`. The installed folder
exposes `/small-task-workspace`; the MiMoCode adapter
(`plugin/smalltask-workspace.js` → `mimo.js`) auto-triggers with it.

**OpenCode:** point the config at the plugin dir:

```jsonc
// ~/.config/opencode/opencode.jsonc
{ "plugins": [ { "package": "<path-to-this-skill>/plugin" } ] }
```

(OpenCode 2.x discovers `server.js` in the package dir; rename/symlink
`opencode.js` → `server.js` for that layout.)

**Claude Code:** register a `UserPromptSubmit` hook:

```jsonc
// ~/.claude/settings.json (or a plugin manifest's .claude-plugin/plugin.json)
{ "hooks": { "UserPromptSubmit": [ { "hooks": [
  { "type": "command", "command": "node <path-to-this-skill>/plugin/claude-code.js", "timeout": 30 }
] } ] } }
```

**Any agent / no hook:** `powershell scripts\new-smalltask.ps1 <slug>`.

## ❓ FAQ

**Q: Why only off-project?** A: project work belongs in its own repo where its
history, `.git`, and tooling live. The skill's whole point is to stop
off-project sessions from scattering files in the user profile and in
unrelated projects.

**Q: The hook didn't fire.** A: Make sure the right adapter is wired for your
agent (see **Install**). Otherwise invoke `/small-task-workspace` manually or
run `scripts\new-smalltask.ps1 <slug>`.

**Q: How do I add support for a new agent (Cursor, Cline, …)?** A: Write one
thin adapter in `plugin/` that maps that agent's native hook/event onto
`smalltask-core.js` (`run(text, cwd, cfg)`). No core or config changes needed.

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
