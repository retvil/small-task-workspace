// small-task-workspace — Claude Code hook adapter (auto-trigger)
//
// Claude Code hooks are COMMANDS, not in-process modules: a plugin registers
// a hook in .claude-plugin/plugin.json whose "command" shell-executes this
// script. Claude Code pipes the hook's input as a JSON object on this
// script's stdin.
//
// UserPromptSubmit hook input (the event we subscribe to):
//   {
//     "session_id":  "…",
//     "transcript_path": "/path/to/transcript.jsonl",
//     "cwd":          "<project working directory>",
//     "prompt":       "the user's prompt text"     // present in current
//                                                       // Claude Code builds
//   }
//
// This CLI:
//   1. Reads the hook input JSON from stdin.
//   2. Pulls the cwd (input.cwd || CLAUDE_PROJECT_DIR || process.cwd()) and
//      the prompt (input.prompt, else the last user line of transcript_path).
//   3. Calls the shared core run(). If the cwd is off-project, it creates the
//      per-task workspace (folder + templates + index row).
//   4. Emits exactly one JSON line to stdout (the documented UserPromptSubmit
//      schema) when it acted; a single "{}" when it did not. stdout must
//      ALWAYS be valid JSON for this event, so we never emit the plain-text
//      context line here.
//
// It ALWAYS exits 0 so a hook failure can never block a Claude Code turn.
//
// Wiring: .claude-plugin/plugin.json → UserPromptSubmit hook whose command is
//   node "$CLAUDE_PLUGIN_ROOT/plugin/claude-code.js"

import { readFileSync } from 'node:fs';
import { run, loadConfig } from './smalltask-core.js';

function readStdin() {
  try {
    return readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

// Claude Code transcript JSONL: each line is a message record. Walk backwards
// to the most recent user message and return its text (string or a text block
// inside a content array). Returns '' when nothing is found.
function lastUserPrompt(transcriptPath) {
  if (!transcriptPath) return '';
  try {
    const lines = readFileSync(transcriptPath, 'utf8').split('\n').filter(Boolean);
    for (let i = lines.length - 1; i >= 0; i--) {
      let m;
      try { m = JSON.parse(lines[i]); } catch { continue; }
      const isUser =
        m.type === 'user' ||
        m.role === 'user' ||
        m.message?.role === 'user' ||
        m.type === 'user_message';
      if (isUser) {
        const text = m.content || m.message?.content || m.text;
        if (typeof text === 'string' && text.trim()) return text;
        if (Array.isArray(text)) {
          const s = text.find((t) => t && t.type === 'text' && t.text);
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
      (typeof input.prompt === 'string' && input.prompt) ||
      lastUserPrompt(input.transcript_path || input.transcriptPath) ||
      '';

    const res = run(prompt, cwd, cfg);
    // UserPromptSubmit stdout contract: emit a JSON object. When we acted
    // (created / found a workspace), surface the context line as the
    // "additional context" field so the model is told where to write. When
    // on-project (no-op), emit a neutral "{}" so the host stays quiet.
    if (res.offProject && res.context) {
      process.stdout.write(
        JSON.stringify({ continue: true, suppressOutput: false, context: res.context }) + '\n',
      );
    } else {
      process.stdout.write('{}\n');
    }
  } catch {
    // Even on an unexpected error, emit a valid no-op so the hook contract
    // (valid JSON) is never broken and the host is never blocked.
    process.stdout.write('{}\n');
  }
  process.exitCode = 0;
}

main();
