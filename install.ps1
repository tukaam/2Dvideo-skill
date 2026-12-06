param(
  [switch]$SkipTTS
)

# Install the /createv skill into the global agent skills directory (Windows PowerShell)
# Also installs the Kitten TTS 2 Pico voice engine (KittenML/kitten-tts-2-pico)
# unless -SkipTTS is passed.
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

if ($SkipTTS) {
  Write-Host "Skipping voice engine (-SkipTTS). Voiceovers will use Windows SAPI."
  exit 0
}

# ---- Kitten TTS 2 Pico voice engine -----------------------------------------
$py = $null
foreach ($candidate in @("python", "py")) {
  if (Get-Command $candidate -ErrorAction SilentlyContinue) { $py = $candidate; break }
}

if (-not $py) {
  Write-Host "! Python not found - skipping Kitten TTS. Voiceovers will use Windows SAPI."
  exit 0
}

Write-Host "Installing voice engine: pip install kittenml soundfile ..."
& $py -m pip install --disable-pip-version-check kittenml soundfile
if ($LASTEXITCODE -ne 0) {
  Write-Host "! pip install failed - voiceovers will fall back to Windows SAPI."
  exit 0
}

Write-Host "Downloading model KittenML/kitten-tts-2-pico (~8 MB, cached by Hugging Face) ..."
& $py -c "from kittenml import KittenTTS; KittenTTS('KittenML/kitten-tts-2-pico'); print('Kitten TTS 2 Pico ready')"
if ($LASTEXITCODE -ne 0) {
  Write-Host "! Model download failed - voiceovers will fall back to Windows SAPI."
} else {
  Write-Host "Voice engine ready (English + Hindi voices)."
}

Write-Host ("Verify SKILL.md: Get-Content '{0}\SKILL.md' -TotalCount 5" -f $dest)
