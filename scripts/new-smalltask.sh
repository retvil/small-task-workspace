#!/usr/bin/env bash
# small-task-workspace — cross-platform shell fallback (macOS / Linux)
#
# Idempotent: re-running for an existing slug only refreshes the index row.
# Usage:  bash new-smalltask.sh <slug>
# Reads smalltask.config.jsonc (portable template) + smalltask.config.local.jsonc
# (machine-specific, gitignored) from the skill dir. The .local file, when
# present, overrides the template — same merge rule as plugin/smalltask-core.js.
#
# Mirrors the behavior of new-smalltask.ps1 (Windows). No external deps beyond
# bash + POSIX tools (mkdir, cp, date, printf, awk, grep).
#
# The config parser below handles the skill's flat JSONC schema: top-level
# string / number / boolean values and single-level string arrays, with // and
# /* */ comments. It is deliberately simple — the skill never stores nested
# objects in its config.
#
# Path values are JSON-unescaped (\\" -> " , \\\\ -> \) so that Windows-style
# backslash paths in the config resolve to real paths on the host.

set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"   # .../small-task-workspace

# ---------------------------------------------------------------------------
# read_jsonc PATH → KEY=VALUE lines (values JSON-unescaped; later keys in the
# same file overwrite earlier ones; the caller merges two files with awk).
# ---------------------------------------------------------------------------
read_jsonc() {
  local file="$1"
  awk '
    function flush() {
      if (key != "") {
        # normalize the key
        sub(/^[[:space:]]*"/, "", key)
        sub(/"[[:space:]]*$/, "", key)
        sub(/^[[:space:]]+/, "", key); sub(/[[:space:]]+$/, "", key)
        # normalize the value
        v = val
        sub(/^[[:space:]]*"/, "", v)
        sub(/"[[:space:]]*[,}]?[[:space:]]*$/, "", v)
        sub(/^[[:space:]]*[\[]/, "", v)
        sub(/[\]][[:space:]]*[,}]?[[:space:]]*$/, "", v)
        # JSON string unescape — only what this config schema can contain:
        #   \\"  ->  "     (literal quote)
        #   \\\\  ->  \\    (literal backslash)
        # Use two-character placeholders so the substitutions cannot collide.
        gsub(/\\"/,  "\001", v)   # \"  -> \001
        gsub(/\\\\/, "\002", v)    # \\  -> \002
        gsub(/\002/,  "\\\\", v)   # \002 -> \
        gsub(/\001/,  "\"",  v)    # \001 -> "
        # strip outer whitespace + trailing commas
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", v)
        gsub(/,/, "", v)
        if (key != "") print key "=" v
      }
      key = ""; val = ""
    }
    BEGIN { key = ""; val = "" }
    /^[[:space:]]*\/\*?/  { next }   # comment line (/* or //)
    /^[[:space:]]*$/      { next }
    /^[[:space:]]*[{][[:space:]]*$/ { next }   # opening brace
    /^[[:space:]]*[}]/    { next }   # closing brace
    /:/ {
      flush()
      line = $0
      sub(/^[[:space:]]*/, "", line)
      eq = index(line, ":")
      key = substr(line, 1, eq - 1)
      val = substr(line, eq + 1)
    }
    END { flush() }
  ' "$file"
}

# Merge two sets of KEY=VALUE lines: later file's keys win.
merge_kv() {
  awk -F= '
    { last[$1] = $0 }
    END { for (k in last) print last[k] }
  '
}

cfg_get() {
  local key="$1"
  local line
  line="$(printf '%s\n' "$CFG" | grep -E "^${key}=" | tail -n1 || true)"
  printf '%s' "${line#*=}"
}

# ---------------------------------------------------------------------------
# load + merge config (template first, then machine-specific local override)
# ---------------------------------------------------------------------------
CFG=""
for name in smalltask.config.jsonc smalltask.config.local.jsonc; do
  p="$SKILL_DIR/$name"
  if [[ -f "$p" ]]; then
    CFG="$(printf '%s\n%s\n' "$CFG" "$(read_jsonc "$p")" | merge_kv)"
  fi
done

ROOT_DIR="$(cfg_get rootDir)"
if [[ -z "$ROOT_DIR" ]]; then
  ROOT_DIR="$HOME/.small-task-workspace"   # portable default (mirrors core JS)
fi
SLUG_STYLE="$(cfg_get slugStyle)";          SLUG_STYLE="${SLUG_STYLE:-kebab-case}"
SLUG_MAX_WORDS="$(cfg_get slugMaxWords)";   SLUG_MAX_WORDS="${SLUG_MAX_WORDS:-5}"
SLUG_MAX_LEN="$(cfg_get slugMaxLen)";       SLUG_MAX_LEN="${SLUG_MAX_LEN:-30}"
COLLISION_SUFFIX="$(cfg_get collisionSuffix)"
COLLISION_SUFFIX="${COLLISION_SUFFIX:-YYYYMMDD}"
TEMPLATE_DIR="$(cfg_get templateDir)";       TEMPLATE_DIR="${TEMPLATE_DIR:-assets/templates}"
INDEX_FILE="$(cfg_get indexFile)";           INDEX_FILE="${INDEX_FILE:-README.md}"

# ---------------------------------------------------------------------------
# slug
# ---------------------------------------------------------------------------
SLUG="${1:-}"
if [[ -z "$SLUG" || ! "$SLUG" =~ [^[:space:]] ]]; then
  echo "Usage: new-smalltask.sh <slug>" >&2
  exit 2
fi

SLUG="$(printf '%s' "$SLUG" | tr 'A-Z' 'a-z')"
SLUG="$(printf '%s' "$SLUG" | awk -v n="$SLUG_MAX_WORDS" \
  '{ out = ""; for (i = 1; i <= NF && i <= n; i++) out = out (i > 1 ? "-" : "") $i; print out }')"
if [[ "$SLUG_STYLE" == "snake" ]]; then
  SLUG="$(printf '%s' "$SLUG" | sed -E 's/[^a-z0-9]+/_/g; s/__+/_/g; s/^_+|_+$//g')"
else
  SLUG="$(printf '%s' "$SLUG" | sed -E 's/[^a-z0-9]+/-/g; s/--+/-/g; s/^-+|-+$//g')"
fi
if [[ ${#SLUG} -gt "$SLUG_MAX_LEN" ]]; then
  SLUG="${SLUG:0:$SLUG_MAX_LEN}"
fi

# ---------------------------------------------------------------------------
# task dir (with collision suffix)
# ---------------------------------------------------------------------------
TARGET="$ROOT_DIR/$SLUG"
if [[ -d "$TARGET" ]]; then
  if [[ "$COLLISION_SUFFIX" == "YYYYMMDD" ]]; then
    suffix="$(date +%Y%m%d)"
  else
    suffix="$COLLISION_SUFFIX"
  fi
  TARGET="$ROOT_DIR/${SLUG}-${suffix}"
  echo "slug collision; using $TARGET"
fi

mkdir -p "$ROOT_DIR"
if [[ ! -d "$TARGET" ]]; then
  mkdir -p "$TARGET"
  TPL="$SKILL_DIR/$TEMPLATE_DIR"
  if [[ -d "$TPL" ]]; then
    cp -R "$TPL/." "$TARGET/"
  fi
fi

# ---------------------------------------------------------------------------
# index row (idempotent)
# ---------------------------------------------------------------------------
INDEX="$ROOT_DIR/$INDEX_FILE"
if [[ ! -f "$INDEX" ]]; then
  {
    echo "# Small-task index"
    echo ""
    echo "| slug | created | status | cwd |"
    echo "|---|---|---|---|"
  } > "$INDEX"
fi
if ! grep -qF "| $SLUG |" "$INDEX"; then
  echo "| $SLUG | $(date +%Y-%m-%d) | open | $(pwd) |" >> "$INDEX"
fi

echo "OFF-PROJECT WORKSPACE: $TARGET - plans/skills/temp files go here, not to AppData or project roots."
