# Compatibility launcher only. Lifecycle business rules live in marp-slide.mjs.
[CmdletBinding()]
param(
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]] $CliArguments
)

$ErrorActionPreference = 'Stop'
$scriptPath = Join-Path $PSScriptRoot 'marp-slide.mjs'
$pluginRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
$workspace = (Get-Location).Path
$forwardedArguments = [System.Collections.Generic.List[string]]::new()
for ($index = 0; $index -lt $CliArguments.Count; $index += 1) {
  if ($CliArguments[$index] -eq '--root') {
    if ($index + 1 -ge $CliArguments.Count) {
      Write-Error 'Option --root requires a value.'
      exit 1
    }
    $workspace = (Resolve-Path -LiteralPath $CliArguments[$index + 1]).Path
    $index += 1
  } else {
    $forwardedArguments.Add($CliArguments[$index])
  }
}

if ($CliArguments[0] -in 'render', 'chart') {
  $dockerArguments = (Get-Content (Join-Path $PSScriptRoot 'render.args')) + 'marp-slide-renderer' + $forwardedArguments.ToArray()
  Push-Location -LiteralPath $workspace
  try { & docker @dockerArguments } finally { Pop-Location }
  exit $LASTEXITCODE
}

# Skip runtime startup for an unscoped manual gate.
if ($CliArguments.Count -gt 0 -and $CliArguments[0] -eq 'gate') {
  $statePath = Join-Path $workspace '.slide-work/run-state.json'
  if (-not (Test-Path -LiteralPath $statePath -PathType Leaf)) {
    exit 0
  }
}

if ($nodeCommand) {
  & $nodeCommand.Source $scriptPath @CliArguments
  exit $LASTEXITCODE
}

$dockerCommand = Get-Command docker -ErrorAction SilentlyContinue
if (-not $dockerCommand) {
  Write-Error 'marp-slide requires either Node.js or Docker with the marp-slide-renderer image.'
  exit 1
}

$workspaceMode = if ($CliArguments.Count -gt 0 -and $CliArguments[0] -eq 'gate') { 'ro' } else { 'rw' }
$templateArgs = @()
if ($CliArguments[0] -eq 'apply-template') {
  $library = Join-Path $HOME '.marp-slide/templates'
  if (Test-Path -LiteralPath $library -PathType Container) {
    $templateArgs = @('-e', 'HOME=/templates-home', '-v', "$($library):/templates-home/.marp-slide/templates:ro")
  }
}
$dockerArguments = @('run', '--rm') + $templateArgs + @(
  '--read-only',
  '--network', 'none',
  '--cap-drop', 'ALL',
  '--security-opt', 'no-new-privileges',
  '--tmpfs', '/tmp:rw,nosuid,nodev,noexec,size=64m',
  '-e', 'CLAUDE_CODE_SESSION_ID', '-e', 'CODEX_THREAD_ID', '--entrypoint', 'node',
  '-v', "$($pluginRoot):/plugin:ro",
  '-v', "$($workspace):/workspace:$workspaceMode",
  '-w', '/workspace',
  'marp-slide-renderer',
  '/plugin/scripts/marp-slide.mjs'
) + $forwardedArguments.ToArray() + @('--root', '/workspace')

& $dockerCommand.Source @dockerArguments
exit $LASTEXITCODE
