// small-task-workspace — Claude Code hook adapter (auto-trigger)
//
// Claude Code hooks are COMMANDS, not in-process modules: a plugin registers
// a hook in .claude-plugin/plugin.json (or the user's settings.json) whose
// "command" shell-executes this script. Claude Code passes the hook's input
// (including the prompt text + cwd/project dir) as a JSON object on stdin.
//
// This CLI:
//   1. Reads the hook input JSON from stdin.
//   2. Pulls the cwd (field "cwd" or CLAUDE_PROJECT_DIR) + the user prompt.
//   3. Calls the shared core (run()). If off-project, creates the workspace.
//   4. On success, prints a one-line reminder to stdout, which Claude Code's
//      UserPromptSubmit hook injects into the next context (additionalContext).
//
// It ALWAYS exits 0 so a hook failure can never block a Claude Code turn.
//
// Wiring (see SKILL.md / docs): register this file as a UserPromptSubmit hook:
//   "UserPromptSubmit": [{ "hooks": [{ "type":"command",
//     "command":"node <skill-dir>/plugin/claude-code.js", "timeout":30 }] }]

import { readFileSync } from 'node:fs';
import { run, loadConfig } from './smalltask-core.js';

function readStdin() {
  try {
    return readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  try {
    const cfg = loadConfig();
    const raw = readStdin();
    let input = {};
    try { input = raw ? JSON.parse(raw) : {}; } catch { input = {}; }

    // Claude Code hook inputs: { cwd, transcript_path, session_id, ... }
    // For UserPromptSubmit the prompt text is on the hook's stdin payload or in
    // the session transcript; fall back to CLAUDE_PROJECT_DIR + cwd.
    const cwd = input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();
    // The user prompt: Claude Code exposes it via the "prompt" field on
    // UserPromptSubmit stdin; if absent, derive a slug from the cwd name so we
    // still isolate the session.
    const prompt = input.prompt || input.last_message || cwd.split(/[\\/]/).pop() || '';

    const res = run(prompt, cwd, cfg);
    if (res.offProject && res.context) {
      // UserPromptSubmit stdout → additionalContext, shown to the model.
      process.stdout.write(res.context + '\n');
    }
    // else: on-project or nothing to do → silent no-op.
  } catch {
    /* never block the host */
  }
  process.exitCode = 0;
}

main();
