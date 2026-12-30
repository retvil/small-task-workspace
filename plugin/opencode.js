// small-task-workspace — OpenCode plugin adapter (auto-trigger)
//
// SDK surface: @opencode/plugin (OpenCode 2.x, ESM, "type":"module", Effect-
// backed runtime). A local OpenCode plugin package lives in
// ~/.config/opencode/plugins/<name>/ with entry = server.js, registered via the
// "plugins" array in opencode.json. OpenCode loads each package's server.js and
// silently skips a package without one.
//
// Module contract (from @opencode/plugin@2.x dist/promise/plugin.d.ts):
//     { id: string, setup: (ctx) => Promise<void|Cleanup> }
//
// What we use from ctx:
//   - ctx.location.directory  → the session's cwd (AbsolutePath)
//   - ctx.session.hook(name, cb)  → subscribe to a session lifecycle hook
//
// The "prompt" session hook fires with { sessionID, messageID, prompt, ... }.
// NOTE: OpenCode's runtime is Effect-based — `prompt` (and other payload
// fields) may be a plain value OR an Effect value. We unwrap defensively so a
// non-string can never reach slugify and crash the host's SessionPrompt.
//
// The whole handler is wrapped in try/catch and ALWAYS swallows: a plugin bug
// must never take down a host session (the exact MiMoCode failure mode we
// already hit once).
//
// All real logic lives in ./smalltask-core.js (shared with MiMoCode/Claude/…).

import { run, loadConfig } from './smalltask-core.js';

const seen = new Set(); // sessionIDs handled this process

// OpenCode prompt payloads may be an Effect value. If the payload exposes a
// `.pipe` (Effect) we try to extract a string via runPromise + a fallback;
// otherwise treat it as a string. Returns a plain string, never undefined.
async function toText(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  // Effect values are functions with .pipe / _tag / [EffectSymbol]. Probe cheaply.
  if (typeof v === 'function') {
    try {
      const out = await v.runPromise ? v.runPromise() : null;
      return toText(out);
    } catch {
      return '';
    }
  }
  // Effect promise-wrapped objects: some builds expose .promise or .value.
  if (v.promise) {
    try { return toText(await v.promise); } catch { return ''; }
  }
  if (typeof v.text === 'string') return v.text;
  if (typeof v.value === 'string') return v.value;
  try { return JSON.stringify(v); } catch { return ''; }
}

function makePlugin() {
  return {
    id: 'small-task-workspace',
    async setup(ctx) {
      let cfg;
      try { cfg = loadConfig(); } catch { return; }
      if (!cfg || !cfg.autoHook) return;

      // V2 surface: ctx.session.hook("prompt", cb)
      if (ctx?.session?.hook) {
        ctx.session.hook('prompt', async (payload) => {
          try {
            const p = payload || {};
            const sessionID = p.sessionID || p.sessionId;
            if (!sessionID || seen.has(sessionID)) return;
            seen.add(sessionID);
            const cwd = ctx?.location?.directory || process.cwd();
            const promptText = await toText(p.prompt ?? p.text ?? p.message ?? '');
            const res = run(promptText, cwd, cfg);
            void res;
          } catch {
            /* a plugin error must NEVER crash the host session */
          }
        });
        return;
      }

      // V1/legacy: subscribe to the event stream and watch for session.created
      if (ctx?.event?.subscribe) {
        try {
          for await (const ev of ctx.event.subscribe({ signal: new AbortController().signal })) {
            try {
              if (ev?.type === 'session.created' && ev?.properties?.sessionID) {
                const sid = ev.properties.sessionID;
                if (seen.has(sid)) continue;
                seen.add(sid);
                const cwd = ctx?.location?.directory || process.cwd();
                const props = ev.properties || {};
                const promptText = await toText(props.prompt || props.text || '');
                const res = run(promptText, cwd, cfg);
                void res;
              }
            } catch { /* swallow */ }
            break; // subscribe loop should not run forever in setup
          }
        } catch {
          /* a broken event stream must never crash OpenCode */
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
