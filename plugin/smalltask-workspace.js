# small-task-workspace — MiMoCode plugin hook (auto-trigger)
#
# STATUS: DISABLED / NO-OP (2026-12-30)
#
# The original draft used a CommonJS `module.exports = { id, server: { ... } }`
# shape + `process.stdout.write()` for context injection, which does NOT match
# the @mimo-ai/plugin@0.1.6 SDK surface:
#   - SDK is ESM ("type":"module"); plugins are exported async functions
#   - The "session.userQuery.pre" event fires per LLM STEP, input is
#     { sessionID, agentID, step, messageID, query } — NO trajectory.cwd
#   - Context injection is via output.cancel / output.cancelReason, not stdout
#
# That mismatch broke new MiMoCode session starts, so the hook is neutralized
# to an explicit no-op. The skill still works via:
#   - manual /small-task-workspace invocation
#   - scripts\new-smalltask.ps1 <slug> fallback
#
# Re-implementation TODO (see GitHub issue):
#   1. Read offProjectRoots + rootDir from smalltask.config.jsonc (strip JSONC
#      comments before JSON.parse, UTF-8).
#   2. Detect off-project cwd from ctx (the real 0.1.6 ctx shape is not yet
#      documented; fall back to process.cwd() behind a config flag).
#   3. Create the workspace via the same makeWorkspace() as the PS1 fallback.
#   4. Append one line to the session's notes.md (best-effort, swallow errors).

import { mkdirSync, existsSync, cpSync, appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));         // .../plugin
const skillRoot = dirname(here);                                // .../small-task-workspace
const CONFIG_PATH = join(skillRoot, 'smalltask.config.jsonc');

function loadConfig() {
  try {
    const raw = readFileSync(CONFIG_PATH, 'utf8');
    const json = raw
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function makeWorkspace(cfg, slug, cwd) {
  const taskDir = join(cfg.rootDir, slug);
  mkdirSync(cfg.rootDir, { recursive: true });
  if (!existsSync(taskDir)) {
    mkdirSync(taskDir, { recursive: true });
    const tpl = join(skillRoot, cfg.templateDir);
    if (existsSync(tpl)) cpSync(tpl, taskDir, { recursive: true });
  }
  const index = join(cfg.rootDir, cfg.indexFile);
  const marker = `| ${slug} |`;
  let line = existsSync(index) ? readFileSync(index, 'utf8') : '';
  if (!line.includes(marker)) {
    if (!existsSync(index)) {
      writeFileSync(index, '# Small-task index\n\n| slug | created | status | cwd |\n|---|---|---|---|\n');
    }
    appendFileSync(index, `| ${slug} | ${new Date().toISOString().slice(0,10)} | open | ${cwd} |\n`);
  }
  return taskDir;
}

// The exported plugin: a no-op passthrough. Kept so MiMoCode's plugin loader
// still resolves this file (a missing export would be a different kind of
// breakage). Real auto-trigger logic lands behind `cfg.autoHook && offProject`.
export const smallTaskWorkspacePlugin = async (ctx) => {
  return {
    events: {
      'session.userQuery.pre': async (input, output) => {
        const cfg = loadConfig();
        if (!cfg || !cfg.autoHook) return;              // off → no-op
        const cwd = process.cwd();                       // 0.1.6 ctx has no documented cwd accessor yet
        const isOff = cfg.offProjectRoots.every((root) => !(cwd.replace(/\\/g,'/').toLowerCase().startsWith(root.replace(/\\/g,'/').toLowerCase() + '/')));
        if (!isOff) return;                               // on-project → no-op
        const slug = (input.query || '').toLowerCase().split(/[\s\-_]+/).filter(Boolean)
          .slice(0, cfg.slugMaxWords || 5).join('-').replace(/[^a-z0-9-]/g, '').slice(0, cfg.slugMaxLen || 30);
        if (!slug) return;
        const taskDir = makeWorkspace(cfg, slug, cwd);
        // Intentionally do NOT write to stdout (SDK does not treat stdout as
        // context injection). The workspace dir is discoverable via the index
        // row + notes.md; the user can `/small-task-workspace` to act on it.
      },
    },
  };
};
export default smallTaskWorkspacePlugin;
