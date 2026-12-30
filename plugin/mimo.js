// small-task-workspace — MiMoCode plugin adapter (auto-trigger)
//
// SDK surface: @mimo-ai/plugin@0.1.6 (ESM, "type":"module").
// A MiMoCode plugin is an exported async factory:
//     (ctx) => ({ events: { 'session.userQuery.pre': (input, output) => void } })
//   input:  { sessionID, agentID, step, messageID, query }
//   output: { cancel?, cancelReason? }
//   NOTE: "session.userQuery.pre" fires on EVERY LLM step, not just the first
//   user message. We dedupe per session (by sessionID) so we only create the
//   workspace once per session.
//
// All real logic lives in ./smalltask-core.js (shared with OpenCode/Claude/…).
// This adapter only translates MiMoCode's event into a core.run() call.
//
// STATUS: ENABLED (2026-12-30) — re-implemented against the real 0.1.6
// surface after the original CommonJS draft broke session starts.

import { run, loadConfig } from './smalltask-core.js';

const seen = new Set(); // sessionIDs already handled this process

export const smallTaskWorkspaceMimoPlugin = async (_ctx) => {
  return {
    events: {
      'session.userQuery.pre': async (input, _output) => {
        try {
          const cfg = loadConfig();
          if (!cfg.autoHook) return;
          const sessionID = input && input.sessionID;
          // Fire only on the FIRST user query of a session (dedupe).
          if (sessionID && seen.has(sessionID)) return;
          if (sessionID) seen.add(sessionID);

          // MiMoCode 0.1.6 input does not expose cwd; process.cwd() is the
          // host's launch dir, which for a TUI session equals the session cwd.
          const cwd = process.cwd();
          const res = run(String((input && input.query) || ''), cwd, cfg);
          // The MiMoCode 0.1.6 event's "output" is {cancel, cancelReason}
          // only — no stdout injection. The workspace is discoverable via the
          // index row + notes.md; the agent can also act on it manually.
          void res;
        } catch {
          /* a plugin error must NEVER crash the host session */
        }
      },
    },
  };
};
export default smallTaskWorkspaceMimoPlugin;
