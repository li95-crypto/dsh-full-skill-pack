param(
  [ValidateSet('on','off','status')]
  [string]$Action = 'status',
  [string]$StateFile = ''
)
$ErrorActionPreference = 'Stop'
if (-not $StateFile) {
  $homeDir = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $HOME '.dsh' }
  $StateFile = Join-Path $homeDir 'skill-packs\dsh-full-skill-pack.state.json'
}
function Read-State {
  if (-not (Test-Path -LiteralPath $StateFile)) { return $null }
  try { return (Get-Content -LiteralPath $StateFile -Raw -Encoding UTF8 | ConvertFrom-Json) } catch { return $null }
}
switch ($Action) {
  'on' {
    $dir = Split-Path -Parent $StateFile
    if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    $s = @{ enabled = $true; pack = 'dsh-full-skill-pack'; updatedAt = (Get-Date).ToString('o') } | ConvertTo-Json -Compress
    [IO.File]::WriteAllText($StateFile, $s, (New-Object System.Text.UTF8Encoding($false)))
    Write-Output "dsh-full-skill-pack: ON ($StateFile)"
  }
  'off' {
    $dir = Split-Path -Parent $StateFile
    if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    $s = @{ enabled = $false; pack = 'dsh-full-skill-pack'; updatedAt = (Get-Date).ToString('o') } | ConvertTo-Json -Compress
    [IO.File]::WriteAllText($StateFile, $s, (New-Object System.Text.UTF8Encoding($false)))
    Write-Output "dsh-full-skill-pack: OFF ($StateFile)"
  }
  default {
    $cur = Read-State
    if ($null -eq $cur) { Write-Output "dsh-full-skill-pack: state file missing => OFF ($StateFile)" }
    else { Write-Output ("dsh-full-skill-pack: enabled={0} updatedAt={1} ({2})" -f $cur.enabled, $cur.updatedAt, $StateFile) }
  }
}
