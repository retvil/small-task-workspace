// small-task-workspace — shared core (agent-agnostic)
//
// This is the ONE place that knows how to:
//   1. read smalltask.config.jsonc (JSONC-tolerant)
//   2. decide whether a cwd is "off-project"
//   3. derive a slug
//   4. create the per-task workspace (folder + templates + index row)
//
// Every per-agent plugin adapter (MiMoCode, OpenCode, Claude Code, Cline, ...)
// imports from this file and maps its OWN native event/context onto these
// functions. Adapters stay thin; this file stays universal.
//
// ESM. No top-level side effects, no console noise, no throws on the hot path
// — every public function is defensive so a plugin loader can never crash a
// host agent because of us.

import {
  mkdirSync, existsSync, cpSync, appendFileSync, readFileSync, writeFileSync,
} from 'node:fs';
import { join, dirname } from 'node:path';

// Skill root = parent of the plugin/ dir that contains this file's sibling.
// Resolved lazily + defensively so the import itself never throws.
function resolveWin(p) {
  // Node ESM URL-to-path on Windows drops the drive-letter colon (file:///C:/...
  // → /C:/...). Re-add it so fs calls hit the real Windows path.
  if (/^\/[a-zA-Z]:/.test(p)) return p.slice(1);
  return p;
}

// The core is shipped inside the skill's `plugin/` dir in the repo/skill
// layout (<root>/plugin/smalltask-core.js), but a registered MiMoCode plugin
// package (mimo plugin <path>) copies it to the package ROOT
// (<pkg>/smalltask-core.js). Probe both so config resolution is layout-
// agnostic: the skill root is the first of these two dirs that actually
// contains the skill's marker file (SKILL.md or smalltask.config.jsonc).
const SKILL_MARKERS = ['SKILL.md', 'smalltask.config.jsonc'];

function skillRoot() {
  const base = resolveWin(dirname(new URL(import.meta.url).pathname));
  const candidates = [base, dirname(base)];
  for (const dir of candidates) {
    for (const marker of SKILL_MARKERS) {
      try {
        if (existsSync(join(dir, marker))) return dir;
      } catch {
        /* keep probing */
      }
    }
  }
  return base;
}

const CONFIG_CANDIDATES = ['smalltask.config.jsonc', 'smalltask.config.local.jsonc'];

// Defaults mirror smalltask.config.jsonc. If the config is missing or corrupt,
// the core still works with sane, portable values instead of throwing.
//
// Portability note: rootDir resolves to <home>/.small-task-workspace and
// offProjectRoots defaults to [] — meaning EVERY cwd is treated as
// off-project, so the workspace is always created. On a specific machine, put
// your real project root(s) in `smalltask.config.local.jsonc` (gitignored; it
// overrides the portable template `smalltask.config.jsonc`) so that on-project
// cwds are a no-op. When neither file is present, these defaults apply.
import { homedir } from 'node:os';
import { join as _join } from 'node:path';

const DEFAULTS = {
  rootDir: _join(homedir(), '.small-task-workspace'),
  slugStyle: 'kebab-case',
  slugMaxWords: 5,
  slugMaxLen: 30,
  collisionSuffix: 'YYYYMMDD',
  templateDir: 'assets/templates',
  indexFile: 'README.md',
  offProjectRoots: [],
  memoryRule: 'auto',
  autoHook: true,
};

function readJsonc(path) {
  const raw = readFileSync(path, 'utf8');
  const stripped = raw
    .replace(/\/\*[\s\S]*?\*\//g, '')          // block comments
    .replace(/^\s*\/\/.*$/gm, '');              // line comments
  return JSON.parse(stripped);
}

/**
 * Load + merge config. Never throws; returns at least DEFAULTS.
 *
 * The skill ships a portable template (smalltask.config.jsonc) with generic
 * placeholders. On a specific machine, create smalltask.config.local.jsonc
 * (gitignored) with your real paths — it overrides the template. If neither
 * exists, the portable DEFAULTS apply.
 */
export function loadConfig() {
  let merged = {};
  for (const name of CONFIG_CANDIDATES) {
    try {
      const p = join(skillRoot(), name);
      if (existsSync(p)) merged = { ...merged, ...readJsonc(p) };
    } catch {
      /* skip unreadable files */
    }
  }
  const cfg = { ...DEFAULTS, ...merged };
  // Expand home-dir placeholders ("~" or "<HOME>") in path-bearing fields so
  // the portable template works as-is on macOS/Linux AND on Windows.
  cfg.rootDir = expandHome(cfg.rootDir);
  if (Array.isArray(cfg.offProjectRoots)) {
    cfg.offProjectRoots = cfg.offProjectRoots.map(expandHome);
  }
  return cfg;
}

/** Replace a leading "~/" or "<HOME>/" with the user's home directory. */
function expandHome(p) {
  if (typeof p !== 'string' || !p) return p;
  if (p.startsWith('~')) return _join(homedir(), p.slice(1).replace(/^[/\\]/, ''));
  const m = p.match(/^<HOME>[/\\]?/i);
  if (m) return _join(homedir(), p.slice(m[0].length).replace(/^[/\\]/, ''));
  return p;
}

const norm = (s) => (s || '').replace(/\\/g, '/').toLowerCase();

/**
 * A cwd is "off-project" when it is NOT under any <root>/<something>.
 * i.e. it is not inside offProjectRoots/<Project>/... and not the bare root
 * itself being a project marker. Mirrors the PS1 fallback + prior draft.
 */
export function isOffProject(cwd, cfg = loadConfig()) {
  const c = norm(cwd);
  if (!c) return false;
  const roots = Array.isArray(cfg.offProjectRoots) ? cfg.offProjectRoots : DEFAULTS.offProjectRoots;
  return roots.every((root) => {
    const r = norm(root);
    return !(c.startsWith(r + '/') && c !== r);
  });
}

/** Derive a slug from task text per the config's slug rules. */
export function slugify(text, cfg = loadConfig()) {
  const words = String(text ?? '')
    .toLowerCase()
    .split(/[\s\-_]+/)
    .filter(Boolean)
    .slice(0, cfg.slugMaxWords || DEFAULTS.slugMaxWords);
  let slug = cfg.slugStyle === 'snake' ? words.join('_') : words.join('-');
  slug = slug.replace(/[^a-z0-9\-_]/g, '');
  if (slug.length > (cfg.slugMaxLen || DEFAULTS.slugMaxLen)) {
    slug = slug.slice(0, cfg.slugMaxLen || DEFAULTS.slugMaxLen);
  }
  return slug;
}

function todayYmd() {
  return new Date().toISOString().slice(0, 10).replace(/-/g, '');
}

/**
 * Create the per-task workspace (idempotent): mkdir rootDir + <slug> (with
 * collision suffix if taken), copy templates, append an index row.
 * Returns the created taskDir path, or null on any failure.
 */
export function createWorkspace(slug, cwd = process.cwd(), cfg = loadConfig()) {
  if (!slug) return null;
  try {
    const root = cfg.rootDir;
    let taskDir = join(root, slug);
    if (existsSync(taskDir)) {
      const suffix = cfg.collisionSuffix === 'YYYYMMDD'
        ? todayYmd()
        : String(cfg.collisionSuffix || todayYmd());
      taskDir = join(root, `${slug}-${suffix}`);
    }
    mkdirSync(root, { recursive: true });
    if (!existsSync(taskDir)) {
      mkdirSync(taskDir, { recursive: true });
      const tpl = join(skillRoot(), cfg.templateDir || DEFAULTS.templateDir);
      if (existsSync(tpl)) cpSync(tpl, taskDir, { recursive: true });
    }
    // index row
    const index = join(root, cfg.indexFile || DEFAULTS.indexFile);
    const marker = `| ${slug} |`;
    let body = existsSync(index) ? readFileSync(index, 'utf8') : '';
    if (!body.includes(marker)) {
      if (!existsSync(index)) {
        writeFileSync(index,
          '# Small-task index\n\n| slug | created | status | cwd |\n|---|---|---|---|\n');
        body = readFileSync(index, 'utf8');
      }
      appendFileSync(index, `| ${slug} | ${new Date().toISOString().slice(0, 10)} | open | ${cwd} |\n`);
    }
    return taskDir;
  } catch {
    return null;
  }
}

/** One-line context reminder an agent can emit for the user/session. */
export function contextLine(taskDir) {
  return `OFF-PROJECT WORKSPACE: ${taskDir} — plans/skills/temp files go here, not to AppData or project roots.`;
}

/**
 * High-level entry for adapters: given a host-provided cwd + task text,
 * do the whole thing and return { slug, taskDir, context, offProject }.
 * No-op (offProject=false, taskDir=null) when cwd is inside a real project.
 */
export function run(taskText, cwd = process.cwd(), cfg = loadConfig()) {
  const off = isOffProject(cwd, cfg);
  if (!off || !cfg.autoHook) return { offProject: off, slug: null, taskDir: null, context: '' };
  const slug = slugify(taskText, cfg);
  if (!slug) return { offProject: off, slug: null, taskDir: null, context: '' };
  const taskDir = createWorkspace(slug, cwd, cfg);
  return {
    offProject: off,
    slug,
    taskDir,
    context: taskDir ? contextLine(taskDir) : '',
  };
}

export default {
  loadConfig, isOffProject, slugify, createWorkspace, contextLine, run,
};
