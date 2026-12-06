# Install the /createv skill into the global agent skills directory (Windows PowerShell)
$ErrorActionPreference = "Stop"

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$src  = Join-Path $here "createv"
$dest = Join-Path $env:USERPROFILE ".agents\skills\createv"

if (-not (Test-Path $src)) {
  Write-Error "Could not find skill source at: $src"
  exit 1
}

New-Item -ItemType Directory -Path (Split-Path -Parent $dest) -Force | Out-Null

if (Test-Path $dest) {
  Write-Host "Removing existing skill at $dest"
  Remove-Item -Recurse -Force $dest
}

Copy-Item -Recurse -Force $src $dest
Write-Host "Installed /createv -> $dest"
Write-Host ("Verify SKILL.md: Get-Content '{0}\SKILL.md' -TotalCount 5" -f $dest)
