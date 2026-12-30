// small-task-workspace — OpenCode plugin adapter (auto-trigger)
//
// SDK surface: @opencode/plugin (OpenCode 2.x, ESM, "type":"module").
// A local OpenCode plugin package lives in ~/.config/opencode/plugins/<name>/
// with entry = server.js, and is registered via the "plugins" array in
// opencode.jsonc. OpenCode 2.x loads each package dir's server.js and silently
// SKIPS a package that has no server.js.
//
// Module contract (from @opencode/plugin@2.x dist/promise/plugin.d.ts):
//     export const Plugin = { id: string, setup: (ctx) => Promise<void|Cleanup> }
//     (default-exported via define())
//
// The ctx we need:
//   - ctx.location.directory  → the session's cwd (AbsolutePath)
//   - ctx.session.hook(name, cb)  → subscribe to a session lifecycle hook
//
// For OpenCode 2.x the right hook is the "prompt" session hook, which fires
// with { sessionID, messageID, prompt } — that's our "first user message".
// We dedupe per sessionID so we only create the workspace once.
//
// All real logic lives in ./smalltask-core.js (shared with MiMoCode/Claude/…).

import { run, loadConfig } from './smalltask-core.js';

const seen = new Set(); // sessionIDs handled this process

function makePlugin() {
  return {
    id: 'small-task-workspace',
    async setup(ctx) {
      const cfg = loadConfig();
      if (!cfg.autoHook) return;

      // Prefer the V2 session.hook("prompt") surface; fall back to V1 event
      // subscribe if the host is a 2.x build that only exposes events.
      if (ctx?.session?.hook) {
        ctx.session.hook('prompt', async ({ sessionID, prompt }) => {
          if (!sessionID || seen.has(sessionID)) return;
          seen.add(sessionID);
          const cwd = ctx?.location?.directory || process.cwd();
          const res = run(prompt || '', cwd, cfg);
          void res;
        });
        return;
      }

      // V1/legacy: subscribe to the event stream and watch for session.created
      if (ctx?.event?.subscribe) {
        try {
          for await (const ev of ctx.event.subscribe({ signal: new AbortController().signal })) {
            if (ev?.type === 'session.created' && ev?.properties?.sessionID) {
              const sid = ev.properties.sessionID;
              if (seen.has(sid)) continue;
              seen.add(sid);
              const cwd = ctx?.location?.directory || process.cwd();
              const res = run(ev.properties.prompt || ev.properties.text || '', cwd, cfg);
              void res;
            }
          }
        } catch {
          /* swallow — a broken event stream must never crash OpenCode */
        }
      }
      // No usable surface → silent no-op. The skill still works via
      // /small-task-workspace or scripts\new-smalltask.ps1.
    },
  };
}

const smallTaskWorkspaceOpenCodePlugin = makePlugin();
export default smallTaskWorkspaceOpenCodePlugin;
export { smallTaskWorkspaceOpenCodePlugin };
