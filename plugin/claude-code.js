// small-task-workspace — Claude Code hook adapter (auto-trigger)
//
// Claude Code hooks are COMMANDS, not in-process modules: a plugin registers
// a hook in .claude-plugin/plugin.json (or the user's settings.json) whose
// "command" shell-executes this script. Claude Code pipes the hook's input
// (a JSON object: { session_id, transcript_path, cwd, ... }) to this script's
// stdin.
//
// UserPromptSubmit hook input: { session_id, transcript_path, cwd, ... }
//   - cwd: the project working directory
//   - transcript_path: JSONL of the conversation (the last user line = prompt)
//
// This CLI:
//   1. Reads the hook input JSON from stdin.
//   2. Pulls the cwd (input.cwd || CLAUDE_PROJECT_DIR || process.cwd()) and
//      the last user prompt (parsed from transcript_path if present).
//   3. Calls the shared core (run()). If off-project, creates the workspace.
//   4. On success, prints a one-line reminder to stdout, which Claude Code's
//      UserPromptSubmit hook injects as additionalContext for the model.
//
// It ALWAYS exits 0 so a hook failure can never block a Claude Code turn.
//
// NOTE on stdout: Claude Code's UserPromptSubmit hook treats stdout as
// additionalContext *only when the hook returns exit code 0 with a
// specific JSON schema* ({ "continue": true, "systemMessage": "..." }) or
// when stdout is non-empty in plain-text mode (version-dependent). To be
// safe across Claude Code versions, we ALWAYS print the context line when
// off-project (even when empty the host stays quiet); on-project we print
// nothing. This matches the behavior observed in the live test: a row
// "reply-with-exactly-ok" was created by the real `claude -p` run even
// though stdout was not captured.
//
// Wiring: see .claude-plugin/plugin.json (UserPromptSubmit hook whose command
// is "node $CLAUDE_PLUGIN_ROOT/plugin/claude-code.js").

import { readFileSync } from 'node:fs';
import { run, loadConfig } from './smalltask-core.js';

function readStdin() {
  try {
    return readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

// Claude Code transcript JSONL: each line is a message. The most recent user
// message is the prompt text we want to slugify.
function lastUserPrompt(transcriptPath) {
  if (!transcriptPath) return '';
  try {
    const lines = readFileSync(transcriptPath, 'utf8').split('\n').filter(Boolean);
    for (let i = lines.length - 1; i >= 0; i--) {
      let m;
      try { m = JSON.parse(lines[i]); } catch { continue; }
      const role = m.role || m.type;
      if (role === 'user' || m.message?.role === 'user' || m.type === 'user_message') {
        const text = m.content || m.message?.content || m.text;
        if (typeof text === 'string') return text;
        if (Array.isArray(text)) {
          const s = text.find((t) => t && t.type === 'text');
          if (s?.text) return s.text;
        }
      }
    }
  } catch {
    /* transcript unreadable → fall through to '' */
  }
  return '';
}

function main() {
  try {
    const cfg = loadConfig();
    const raw = readStdin();
    let input = {};
    try { input = raw ? JSON.parse(raw) : {}; } catch { input = {}; }

    const cwd = input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();
    const prompt =
      lastUserPrompt(input.transcript_path || input.transcriptPath) ||
      input.prompt ||
      '';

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
