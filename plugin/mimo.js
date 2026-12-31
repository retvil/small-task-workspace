// small-task-workspace — MiMoCode plugin adapter (auto-trigger)
//
// SDK surface: @mimo-ai/plugin@0.1.6, but the LOADED plugin module is
// resolved by MiMoCode 0.1.18 as a PluginModule:
//
//   export default {
//     id?: string,
//     server: (input: PluginInput) => Promise<Hooks>
//   }
//
// The `server` function receives PluginInput:
//   { client, project, directory, worktree, experimental_workspace, serverUrl, $ }
//
// `input.directory` is the session's working directory (NOT process.cwd(),
// which in a worker process is the MiMoCode install dir).
//
// Hooks we register:
//   'session.userQuery.pre'  — fires before each LLM step; we dedupe per
//                              session and call core.run() on the first step.
//
// All real logic lives in ./smalltask-core.js (shared with OpenCode/Claude/…).

import { run, loadConfig } from './smalltask-core.js';

const seen = new Set(); // sessionIDs already handled this process

function registerEvents(events, input) {
  // input = PluginInput (the second arg to the server factory)
  const dir = input?.directory || process.cwd();

  events['session.userQuery.pre'] = async (hinput, _houtput) => {
    try {
      const cfg = loadConfig();
      if (!cfg.autoHook) return;
      const sessionID = hinput && hinput.sessionID;
      if (sessionID && seen.has(sessionID)) return;
      if (sessionID) seen.add(sessionID);
      const res = run(String((hinput && hinput.query) || ''), dir, cfg);
      void res;
    } catch {
      /* a plugin error must NEVER crash the host session */
    }
  };
}

// Export as a PluginModule (the format MiMoCode 0.1.18 loads from the
// plugin package's main entry).
const smallTaskWorkspaceMimoPlugin = {
  id: 'small-task-workspace',
  server: async (input) => {
    const hooks = {};
    registerEvents(hooks, input);
    return hooks;
  },
};

export default smallTaskWorkspaceMimoPlugin;
