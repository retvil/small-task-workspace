// small-task-workspace — MiMoCode plugin hook (auto-trigger)
//
// SDK surface: @mimo-ai/plugin@0.1.6 (ESM, "type":"module").
// A plugin is an exported async function: (ctx) => ({ events: { ... } }).
//   "session.userQuery.pre": (input, output) => void
//     input:  { sessionID, agentID, step, messageID, query }
//     output: { cancel?, cancelReason? }   // query fires per LLM STEP, not per user message
//
// STATUS: DISABLED / NO-OP (2026-12-30)
//
// The original draft used a CommonJS `module.exports = { id, server: { ... } }`
// shape + `process.stdout.write()` for context injection, which does NOT match
// this SDK. That mismatch broke new MiMoCode session starts, so the hook is
// neutralized to an explicit no-op.
//
// The skill still works via:
//   - manual /small-task-workspace invocation
//   - scripts\new-smalltask.ps1 <slug> fallback
//
// Re-implementation TODO (see GitHub issue):
//   1. Read offProjectRoots + rootDir from smalltask.config.jsonc (strip JSONC
//      comments before JSON.parse, UTF-8).
//   2. Detect off-project cwd from ctx (the real 0.1.6 ctx shape is not yet
//      documented; fall back to process.cwd() behind a config flag).
//   3. Create the workspace via the same makeWorkspace() as the PS1 fallback.
//   4. Append one line to the session's notes.md (best-effort, swallow errors).

import { mkdirSync, existsSync, cpSync, appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';

const skillRoot = dirname(dirname(new URL(import.meta.url).pathname)); // .../small-task-workspace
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

// The exported plugin: a no-op passthrough. Kept so MiMoCode's plugin loader
// still resolves this file (a missing export would be a different kind of
// breakage). The auto-trigger logic is intentionally not wired up yet.
export const smallTaskWorkspacePlugin = async (_ctx) => {
  return {
    events: {
      'session.userQuery.pre': async (_input, _output) => {
        // Intentional no-op. TODO: re-implement off-project detection here
        // using _input.query + a real cwd accessor from ctx.
      },
    },
  };
};
export default smallTaskWorkspacePlugin;
