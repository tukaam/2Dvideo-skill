param(
  [switch]$SkipTTS
)

# Install the /createv skill into the global agent skills directory (Windows PowerShell)
# Also installs the Kitten TTS 2 Pico voice engine unless -SkipTTS is passed.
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
$dest = Join-Path $env:USERPROFILE ".agents\skills\createv"
Write-Host "Installed /createv -> $dest"

if ($SkipTTS) {
  Write-Host "Skipping voice engine (-SkipTTS). Voiceovers will use Windows SAPI."
  exit 0
}

$py = $null
foreach ($candidate in @("python", "py")) {
  if (Get-Command $candidate -ErrorAction SilentlyContinue) { $py = $candidate; break }
}

if (-not $py) {
  Write-Host "! Python not found - skipping Kitten TTS. Voiceovers will use Windows SAPI."
  exit 0
}

# Runs from the installed copy so the skill is self-sufficient.
$voiceScript = Join-Path $dest "scripts\install_voice.ps1"
if (Test-Path $voiceScript) {
  & powershell -NoProfile -ExecutionPolicy Bypass -File $voiceScript -Python $py
} else {
  Write-Host "! Voice installer missing at $voiceScript"
}

Write-Host ("Verify SKILL.md: Get-Content '{0}\SKILL.md' -TotalCount 5" -f $dest)
