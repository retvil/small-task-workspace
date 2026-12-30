// small-task-workspace — MiMoCode plugin hook (auto-trigger)
//
// NOTE: MiMoCode 0.1.x ships plugin-based hooks only (no .ts file-hooks,
// which land in 0.38.9+ per GitHub XiaomiMiMo/MiMo-Code#1949). This module
// targets the @mimo-ai/plugin @0.1.6 surface. If the host version cannot
// attach this hook, the skill still works via manual invocation
// (/small-task-workspace) or the PS1 fallback (scripts/new-smalltask.ps1).
// This file is therefore forward-compatible: worst case it is a no-op.

const fs = require('fs');
const path = require('path');

const skillDir = __dirname;                       // .../small-task-workspace/plugin
const skillRoot = path.dirname(skillDir);          // .../small-task-workspace

function loadConfig() {
  const p = path.join(skillRoot, 'smalltask.config.jsonc');
  const raw = fs.readFileSync(p, 'utf8');
  // JSONC: strip line + block comments, then parse.
  const json = raw
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  return JSON.parse(json);
}

function slugify(text, style, maxWords, maxLen) {
  const words = (text || '')
    .toLowerCase()
    .split(/[\s\-_]+/)
    .filter(Boolean)
    .slice(0, maxWords);
  let slug = style === 'snake' ? words.join('_') : words.join('-');
  slug = slug.replace(/[^a-z0-9\-_]/g, '');
  if (slug.length > maxLen) slug = slug.slice(0, maxLen);
  return slug;
}

function isOffProject(cwd, offProjectRoots) {
  const norm = (s) => s.replace(/\\/g, '/').toLowerCase();
  const c = norm(cwd || '');
  return offProjectRoots.every((root) => {
    const r = norm(root);
    // off-project = cwd is NOT under <root>/<something>
    // (i.e. not root/<name>/... and not root itself being a project marker)
    return !(c.startsWith(r + '/') && c !== r);
  });
}

function makeWorkspace(cfg, slug, cwd) {
  const taskDir = path.join(cfg.rootDir, slug);
  fs.mkdirSync(path.join(cfg.rootDir), { recursive: true });
  if (!fs.existsSync(taskDir)) {
    fs.mkdirSync(taskDir, { recursive: true });
    const tpl = path.join(skillRoot, cfg.templateDir);
    if (fs.existsSync(tpl)) {
      for (const entry of fs.readdirSync(tpl)) {
        const src = path.join(tpl, entry);
        const dest = path.join(taskDir, entry);
        fs.cpSync(src, dest, { recursive: true });
      }
    }
  }
  // index row
  const index = path.join(cfg.rootDir, cfg.indexFile);
  const marker = `| ${slug} |`;
  let line = fs.existsSync(index) ? fs.readFileSync(index, 'utf8') : '';
  if (!line.includes(marker)) {
    if (!fs.existsSync(index)) {
      fs.writeFileSync(index,
        '# Small-task index\n\n| slug | created | status | cwd |\n|---|---|---|---|\n');
      line = fs.readFileSync(index, 'utf8');
    }
    const row = `| ${slug} | ${new Date().toISOString().slice(0,10)} | open | ${cwd} |\n`;
    fs.appendFileSync(index, row);
  }
  return taskDir;
}

module.exports = {
  id: 'small-task-workspace',
  server: {
    // Fires before the first user query of a turn; gives us `query` text + session.
    'session.userQuery.pre': async ({ sessionID, query, trajectory }) => {
      let cfg;
      try { cfg = loadConfig(); } catch (e) { return; }
      if (!cfg.autoHook) return;
      const cwd = (trajectory && trajectory.cwd) || process.cwd();
      if (!isOffProject(cwd, cfg.offProjectRoots)) return;   // on-project → no-op
      const slug = slugify(query, cfg.slugStyle, cfg.slugMaxWords, cfg.slugMaxLen);
      if (!slug) return;
      const taskDir = makeWorkspace(cfg, slug, cwd);
      // stdout at exit 0 is appended to the agent's context on this event.
      process.stdout.write(
        `OFF-PROJECT WORKSPACE: ${taskDir} — plans/skills/temp files go here, not to AppData or project roots.\n`);
      if (cfg.memoryRule === 'auto' && sessionID) {
        // best-effort notes.md record; ignore failure.
        try {
          const notes = path.join(
            process.env.LOCALAPPDATA || '', 'mimocode', 'memory', 'sessions', sessionID, 'notes.md');
          if (fs.existsSync(notes)) {
            fs.appendFileSync(notes, `\n- smalltask_workspace=${taskDir}\n`);
          }
        } catch (_) { /* no-op */ }
      }
    },
  },
};
