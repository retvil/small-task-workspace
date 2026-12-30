# small-task-workspace — PS1 fallback
#
# Idempotent: re-running for an existing slug only refreshes the index row.
# Usage:  powershell new-smalltask.ps1 <slug>
# Reads smalltask.config.jsonc (portable template) + smalltask.config.local.jsonc
# (machine-specific, gitignored) from the skill dir. The .local file, when
# present, overrides the template — same merge rule as plugin/smalltask-core.js.

param(
  [Parameter(Position=0)][string]$Slug
)

$ErrorActionPreference = 'Stop'
$skillDir = Split-Path -Parent $PSScriptRoot            # .../small-task-workspace
function Read-Jsonc([string]$Path) {
  $raw = Get-Content $Path -Raw -Encoding UTF8
  $noComments = [regex]::Replace($raw, '^\s*//.*', '', 'Multiline')
  $noComments = [regex]::Replace($noComments, '/\*[\s\S]*?\*/', '')
  return ($noComments | ConvertFrom-Json)
}
# Merge: template first, then local override (local wins, mirroring core JS).
$cfg = @{}
foreach ($name in @('smalltask.config.jsonc', 'smalltask.config.local.jsonc')) {
  $p = Join-Path $skillDir $name
  if (Test-Path $p) {
    $c = Read-Jsonc $p
    foreach ($k in $c.PSObject.Properties.Name) { $cfg[$k] = $c.$k }
  }
}
if (-not $cfg.ContainsKey('rootDir')) { throw "no config found in $skillDir" }
$rootDir  = $cfg.rootDir
$slug     = $Slug
if ([string]::IsNullOrWhiteSpace($slug)) {
  throw "Usage: new-smalltask.ps1 <slug>"
}
# normalize slug per slugStyle
$slug = $slug.ToLower()
if ($cfg.slugStyle -eq 'snake') { $slug = ($slug -replace '[\s\-]+','_') }
else { $slug = ($slug -replace '[\s]+','-' -replace '[^a-z0-9\-]','') }
$slug = $slug.Substring(0, [Math]::Min($cfg.slugMaxLen, $slug.Length))

$taskDir = Join-Path $rootDir $slug
$target  = $taskDir
if (Test-Path $target) {
  # collision → append date
  $suffix = (Get-Date).ToString('yyyyMMdd')
  $target = Join-Path $rootDir "$slug-$suffix"
  Write-Host "slug collision; using $target"
}
# ensure rootDir
if (-not (Test-Path $rootDir)) { New-Item -ItemType Directory -Path $rootDir -Force | Out-Null }
if (-not (Test-Path $target)) {
  New-Item -ItemType Directory -Path $target -Force | Out-Null
  # copy templates
  $tpl = Join-Path $skillDir $cfg.templateDir
  if (Test-Path $tpl) {
    Copy-Item -Path (Join-Path $tpl '*') -Destination $target -Recurse -Force
  }
}
# index row
$index = Join-Path $rootDir $cfg.indexFile
if (-not (Test-Path $index)) {
  "# Small-task index`n`n| slug | created | status | cwd |`n|---|---|---|---|`n" | Set-Content $index -Encoding utf8
}
$row = "| $slug | $(Get-Date -Format 'yyyy-MM-dd') | open | $(Get-Location) |"
Add-Content $index $row -Encoding utf8

Write-Output "OFF-PROJECT WORKSPACE: $target - plans/skills/temp files go here, not to AppData or project roots."
