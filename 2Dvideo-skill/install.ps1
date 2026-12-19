param(
  [switch]$SkipTTS
)

# Install the /createv skill and its named presets (/createv-ukiyoe, /createv-myth, …)
# into the global agent skills directory (Windows PowerShell).
# Also installs the Kitten TTS 2 Pico voice engine unless -SkipTTS is passed.
$ErrorActionPreference = "Stop"

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$src  = Join-Path $here "createv"
$skillsRoot = Join-Path $env:USERPROFILE ".agents\skills"
$dest = Join-Path $skillsRoot "createv"

if (-not (Test-Path $src)) {
  Write-Error "Could not find skill source at: $src"
  exit 1
}

New-Item -ItemType Directory -Path $skillsRoot -Force | Out-Null

if (Test-Path $dest) {
  Write-Host "Removing existing skill at $dest"
  Remove-Item -Recurse -Force $dest
}

Copy-Item -Recurse -Force $src $dest
Write-Host "Installed /createv -> $dest"

# Named preset skills (thin SKILL.md files that pin one look or one story shape).
$subSrc = Join-Path $here "subskills"
$installedSubs = 0
if (Test-Path $subSrc) {
  $wanted = @()
  foreach ($dir in Get-ChildItem -Directory $subSrc | Where-Object { $_.Name -like "createv-*" }) {
    if (-not (Test-Path (Join-Path $dir.FullName "SKILL.md"))) { continue }
    $target = Join-Path $skillsRoot $dir.Name
    if (Test-Path $target) { Remove-Item -Recurse -Force $target }
    Copy-Item -Recurse -Force $dir.FullName $target
    $wanted += $dir.Name
    $installedSubs++
  }
  # Remove stale presets from earlier installs.
  foreach ($existing in Get-ChildItem -Directory $skillsRoot | Where-Object { $_.Name -like "createv-*" }) {
    if ($wanted -notcontains $existing.Name) {
      Remove-Item -Recurse -Force $existing.FullName
    }
  }
  Write-Host ("Installed {0} named presets -> {1}\createv-*" -f $installedSubs, $skillsRoot)
} else {
  Write-Host "! subskills folder missing - only the main /createv skill was installed."
}

if ($SkipTTS) {
  Write-Host "Skipping voice engine (-SkipTTS). Voiceovers will use Windows SAPI."
  Write-Host ""
  Write-Host ("Check the install: node `"{0}\scripts\doctor.mjs`"" -f $dest)
  exit 0
}

$py = $null
foreach ($candidate in @("python", "py")) {
  if (Get-Command $candidate -ErrorAction SilentlyContinue) { $py = $candidate; break }
}

if (-not $py) {
  Write-Host "! Python not found - skipping Kitten TTS. Voiceovers will use Windows SAPI."
  Write-Host ("Check the install: node `"{0}\scripts\doctor.mjs`"" -f $dest)
  exit 0
}

# Runs from the installed copy so the skill is self-sufficient.
$voiceScript = Join-Path $dest "scripts\install_voice.ps1"
if (Test-Path $voiceScript) {
  & powershell -NoProfile -ExecutionPolicy Bypass -File $voiceScript -Python $py
} else {
  Write-Host "! Voice installer missing at $voiceScript"
}

Write-Host ("Check the install: node `"{0}\scripts\doctor.mjs`"" -f $dest)
