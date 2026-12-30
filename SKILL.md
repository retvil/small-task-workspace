---
name: small-task-workspace
description: >
  Create an isolated per-task workspace under a configurable root (default
  <home>/.small-task-workspace/<slug>, set via smalltask.config.jsonc) for
  off-project / ad-hoc sessions in ANY of the supported coding agents
  (MiMoCode, OpenCode, Claude Code), so that plans, temp files, downloads,
  scripts, and fixtures never leak into AppData, C:\Users\*, or foreign
  project roots. One shared core (plugin/smalltask-core.js) + thin per-agent
  adapters (mimo.js, opencode.js, claude-code.js) auto-trigger when the
  session cwd is outside any configured offProjectRoots (default [] = every
  cwd is off-project; set your project roots in
  smalltask.config.local.jsonc, which is gitignored, to make on-project
  sessions a no-op). Use this skill whenever the user starts a small task
  outside a real project, says "мелкая задача вне проекта", "ad-hoc",
  "вне проекта", "скрипт куда-нибудь временно", or when the session cwd is
  NOT under a configured project root. Falls back to the
  /small-task-workspace manual invocation or
  scripts\new-smalltask.ps1 <slug> if a hook is not connected.
---

# small-task-workspace

Isolate off-project work into a per-task folder so the session leaves no
junk in the user profile or in unrelated projects. Works across agents.

## Architecture (universal, agent-agnostic)

- **`plugin/smalltask-core.js`** — the ONE place that knows how to read the
  config, decide off-project, slug, and create the workspace. Agent-agnostic.
- **Thin per-agent adapters** that map each host's native surface onto the core:
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    (`session.userQuery.pre` → `core.run()`).
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    (`ctx.session.hook("prompt", …)` + `ctx.location.directory`).
  - `plugin/claude-code.js` — Claude Code `UserPromptSubmit` hook (stdin JSON).
- **Entry shims:** `plugin/smalltask-workspace.js` re-exports `mimo.js` so
  MiMoCode's existing plugin registration keeps working.
- **Windows fallback:** `scripts/new-smalltask.ps1 <slug>` — idempotent, works
  in every agent when no hook is wired.

Each host loads its own adapter; the adapters are isolated from each other, so
a bug in one can't take down a different agent.

## When to use / when NOT

**Use** when the session is **off-project**: the working directory is NOT
inside any `offProjectRoots\<Project>\` (by default `offProjectRoots` is
empty, so every cwd is off-project; set it in `smalltask.config.local.jsonc`
to declare your project roots and make those a no-op).
This is an ad-hoc, "small task" session — a script to throw away, a one-off
scrape, a plan that has no owning repo.

**Do NOT use** when the work belongs to a real project (cwd is under one of
your `offProjectRoots`): do the work there, where its
history, its `.git`, and its tooling live. Creating a stray `<rootDir>`
folder for project work fragments that project's state.

**Why the split matters:** the failure mode this skill prevents is the agent
silently dropping caches, models, temp files, and plans into
`C:\Users\...\AppData` or into the root of some project. Every artifact of an
off-project session goes to one predictable, per-task folder instead.

## Three levels (auto → manual → fallback)

1. **Auto (preferred, per-agent):** the host's adapter fires on its native
   event (MiMoCode `session.userQuery.pre`, OpenCode `prompt` session hook,
   Claude Code `UserPromptSubmit`). If the cwd is off-project and `autoHook`
   is true, it creates the workspace. Deduped per session so it only runs
   once per session.
2. **Manual:** invoke this skill directly (`/small-task-workspace`). It
   performs the same steps through the shared core.
3. **Fallback:** `powershell <skill-dir>\scripts\new-smalltask.ps1 <slug>` —
   reads the same config, creates the folder + templates + index row. Works
   regardless of which agent is running.

Pick the highest level available; never all three.

## Configuration

All knobs live in `smalltask.config.jsonc` next to this file. The defaults
suit this machine; change them to move the skill to another environment —
the code has no hardcoded paths.

| Field | Default | What it controls |
|---|---|---|
| `rootDir` | `<home>/.small-task-workspace` | Folder that receives one subfolder per task |
| `slugStyle` | `kebab-case` | How the task name is slugged (`kebab-case` \| `snake`) |
| `slugMaxWords` | `5` | Max words kept in the slug (2..N) |
| `slugMaxLen` | `30` | Max slug length |
| `collisionSuffix` | `YYYYMMDD` | Appended when `<rootDir>\<slug>` already exists |
| `templateDir` | `assets/templates` | Files copied into each new task folder |
| `indexFile` | `README.md` | Index table inside `rootDir` listing all tasks |
| `offProjectRoots` | `[]` | cwd outside every `<root>\<Project>` is off-project; empty = always off-project |
| `memoryRule` | `auto` | `auto` writes `smalltask_workspace=<path>` to notes.md; `manual`/`off` skip |
| `autoHook` | `true` | Enable the plugin-hook auto-trigger |

Read this file first in every workflow; it is the single source of truth.
The committed `smalltask.config.jsonc` is a portable template; create a
machine-specific `smalltask.config.local.jsonc` (gitignored) to set your real
`rootDir` / `offProjectRoots` — that file overrides the template.

## Workflow

1. **Read config.** Load `smalltask.config.jsonc` to resolve `rootDir`,
   slug rules, `templateDir`, `indexFile`, `offProjectRoots`, `memoryRule`.
2. **Derive the slug** from the task text: keep the 2..`slugMaxWords` most
   meaningful words, join per `slugStyle`, trim to `slugMaxLen`. Do not use
   the literal `rootDir` from the config in any user-facing text — refer to
   it as `<rootDir>` so the skill stays portable. If `<rootDir>\<slug>`
   already exists, append `collisionSuffix` (the date) to make it unique.
3. **Create the workspace:** `mkdir <rootDir>\<slug>\` and copy every entry
   from `templateDir` into it (files as-is, `null`-style entries as empty
   dirs with a `.gitkeep`).
4. **Index it:** append one row to `<rootDir>\<indexFile>` — a table with
   columns `slug | created | status=open | cwd`.
5. **Announce it:** print the context line
   `OFF-PROJECT WORKSPACE: <rootDir>\<slug>\ — plans/skills/temp files go
   here, not to AppData or project roots.` so the rest of the session knows
   where to write.
6. **Memory (if `memoryRule=auto`):** record
   `smalltask_workspace=<rootDir>\<slug>` in the session notes so the path
   survives compaction/restart.

All subsequent plans, scripts, downloads, fixtures, and temp files for this
session go inside that folder.

## Verification

After step 3: the folder exists with `PLAN.md` and `PROGRESS.md`. After
step 4: the new row is in `<rootDir>\<indexFile>`. After step 5: the context
line has been emitted. For the **on-project** case, verify that a new folder
was **not** created under `rootDir` — the skill must be a no-op there.

## Per-agent wiring

- **MiMoCode:** the plugin is the skill's `plugin/` dir; `smalltask-workspace.js`
  re-exports `mimo.js`. Nothing to register — it's loaded with the skill.
- **OpenCode:** add to `~/.config/opencode/opencode.jsonc`:
  `"plugins": [{ "package": "<path-to-this-skill>/plugin" }]` and name the
  entry file `server.js` (OpenCode 2.x discovers `server.js`; see `opencode.js`).
- **Claude Code:** register a `UserPromptSubmit` hook in
  `~/.claude/settings.json` (or a plugin manifest) whose `command` is
  `node <this-skill>/plugin/claude-code.js`. The adapter reads the hook's
  stdin JSON and emits the workspace context line as additional context.
- **Any agent (fallback):** `scripts\new-smalltask.ps1 <slug>`.

## Fallback command

`powershell <skill-dir>\scripts\new-smalltask.ps1 <slug>` — run this when no
hook is connected. It reads the same `smalltask.config.jsonc`, creates the
folder, copies templates, and updates the index. It is idempotent:
re-running for an existing slug only refreshes the index row.

## Bundled resources

- Templates live in `assets/templates/` (`PLAN.md`, `PROGRESS.md`,
  `.skills/`, `.tmp/`, `artifacts/`) — referenced, not duplicated here.
- The Windows fallback is `scripts/new-smalltask.ps1`.
- The universal core is `plugin/smalltask-core.js`.
- Per-agent adapters: `plugin/mimo.js`, `plugin/opencode.js`,
  `plugin/claude-code.js`.
- The config is `smalltask.config.jsonc` in this directory.
