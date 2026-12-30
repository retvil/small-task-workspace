// small-task-workspace — MiMoCode plugin ENTRY POINT
//
// MiMoCode's skill loader resolves this filename. It's a thin re-export of the
// real MiMoCode adapter (./mimo.js), which delegates to the shared,
// agent-agnostic core (./smalltask-core.js) that OpenCode/Claude-Code adapters
// also use. Keeping this stable filename means MiMoCode's existing plugin
// registration keeps working without re-registration.

export { smallTaskWorkspaceMimoPlugin as default, smallTaskWorkspaceMimoPlugin } from './mimo.js';
