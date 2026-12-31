# 📦 small-task-workspace

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases) [![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE) [![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md) [![Clients](https://img.shields.io/badge/agents-MiMoCode%20%7C%20OpenCode%20%7C%20Claude%20Code%20%7C%20any-purple)](README.md)

**Agent skill that gives every off-project / ad-hoc coding session its own
isolated per-task folder, so plans, temp files, downloads, scripts, and
fixtures never leak into `AppData`, `C:\Users\*`, or unrelated project
roots.** Works across agents — MiMoCode, OpenCode, Claude Code (and any agent
via the universal PS1 fallback) — with one shared core and thin per-agent
adapters.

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
- 🧪 **Fallback for any agent** — `scripts/new-smalltask.ps1 <slug>`
  (Windows) or `bash scripts/new-smalltask.sh <slug>` (macOS/Linux) does the
  same job idempotently when no hook is connected.
- 🛑 **On-project is a no-op** — if the cwd is inside a real project
  (`<offProjectRoots>\<Project>\`, when configured), the skill declines to
  create anything and tells you to work in that project.
- 📋 **Indexed** — every task appends a row to `<rootDir>\<indexFile>`
  (default `<rootDir>\README.md`): `slug | created | status | cwd`.

## 📖 How to Use

```
"quick script to check model availability, I'm in Downloads"     → auto-creates <rootDir>\check-model-availability\
"мелкая задача: конвертируй CSV в JSON, не в проекте"            → auto-creates <rootDir>\csv-to-json\
/skill small-task-workspace            → manual invocation when the hook is off
powershell scripts\new-smalltask.ps1 <slug>   → PS1 fallback, idempotent
```

The agent will: read the config, derive a kebab-case slug from the task,
create the folder + templates, index it, announce the path, and record it in
session notes (when `memoryRule=auto`).

## 🗺️ Workflow

| Step | Name | What happens |
|---|---|---|
| 0 | Config | load `smalltask.config.jsonc` + `smalltask.config.local.jsonc` (local wins) |
| 1 | Detect | is the session cwd off-project? (inside `offProjectRoots` = no-op) |
| 2 | Slug | task text → kebab-case slug (max `slugMaxWords`, `slugMaxLen`) |
| 3 | Create | `mkdir <rootDir>\<slug>` + copy `assets/templates` (PLAN/PROGRESS/.skills/.tmp/artifacts) |
| 4 | Index | append `slug \| created \| status=open \| cwd` row to `<rootDir>\<indexFile>` |
| 5 | Announce | emit `OFF-PROJECT WORKSPACE: <rootDir>\<slug>\` so the session knows where to write |
| 6 | Memory | if `memoryRule=auto`, record `smalltask_workspace=<path>` in session notes |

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

## ❓ FAQ

**Q: Why only off-project?** A: project work belongs in its own repo where its
history, `.git`, and tooling live. The skill's whole point is to stop
off-project sessions from scattering files in the user profile and in
unrelated projects.

**Q: The hook didn't fire.** A: For MiMoCode, confirm the plugin is
**registered** (`mimo plugin …` → entry in `.mimocode/mimocode.json`); a
skill folder alone is not enough. For any agent, make sure the right adapter
is wired (see **Install**). Otherwise invoke `/small-task-workspace` manually
or run `scripts\new-smalltask.ps1 <slug>`.

**Q: How do I add support for a new agent (Cursor, Cline, …)?** A: Write one
thin adapter in `plugin/` that maps that agent's native hook/event onto
`smalltask-core.js` (`run(text, cwd, cfg)`). No core or config changes needed.

**Q: Is it idempotent?** A: Yes. Re-running for an existing slug only refreshes
the index row; a collision gets the date suffix instead of an overwrite.

**Q: It created a folder I didn't expect.** A: The slug is derived from the
task text. Delete the folder + its index row to reset; the next run recreates
it.

## 🚀 Install

**MiMoCode (local, recommended):**

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

or copy/symlink the repo into `.mimocode/skills/`. **Then register the plugin
once** (MiMoCode 0.1.18 does NOT auto-discover `.mimocode/skills/*/plugin/`):

```
mimo plugin "<path-to-installed>/plugin/smalltask-workspace"   # project scope
mimo plugin -g "<path-to-installed>/plugin/smalltask-workspace"  # global scope
```

This writes the registration into `.mimocode/mimocode.json` (`"plugin":
["…"]`). Without it the plugin loads nothing and the auto-trigger never
fires. The adapter (`plugin/smalltask-workspace.js` → `mimo.js`) exports the
`PluginModule` shape MiMoCode expects (`{ id, server: (input) => Hooks }`) and
auto-triggers on `session.userQuery.pre`, using `input.directory` as the
session cwd.

> **If you reinstall / re-copy the skill folder** (e.g. a fresh T17-style
> rebuild), re-run the `mimo plugin …` command — the registration lives in
> `.mimocode/mimocode.json`, not in the skill folder itself.

**OpenCode:** point the config at the plugin dir:

```jsonc
// ~/.config/opencode/opencode.json
{ "plugins": [ { "package": "<path-to-this-skill>/plugin" } ] }
```

(OpenCode 2.x discovers `server.js` in the package dir; rename/symlink
`opencode.js` → `server.js` for that layout.)

**Claude Code:** add the repo as a local marketplace + install:

```
claude plugin marketplace add <path-to-this-repo>
claude plugin install small-task-workspace
```

(Registers the `UserPromptSubmit` hook from `.claude-plugin/plugin.json`
automatically.)

**Any agent / no hook:** `powershell scripts\new-smalltask.ps1 <slug>`
(Windows) or `bash scripts/new-smalltask.sh <slug>` (macOS/Linux).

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
