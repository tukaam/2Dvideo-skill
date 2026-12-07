param(
  [string]$Python = "python"
)

# Install the Kitten TTS 2 Pico voice engine for /createv.
# ASCII-only on purpose: Windows PowerShell 5.1 reads .ps1 as ANSI.
$ErrorActionPreference = "Continue"

$Req = Join-Path $PSScriptRoot "requirements.txt"
if (-not (Test-Path $Req)) { $Req = Join-Path (Split-Path $PSScriptRoot -Parent) "requirements.txt" }

Write-Host "== /createv voice engine: Kitten TTS 2 Pico =="

# Step 1 pulls kittenml 0.9.7 + its whole dependency tree (torch, transformers,
# onnxruntime, librosa...). That tree is what 0.9.9 needs but does not declare.
Write-Host "[1/4] pip install kittenml soundfile (dependency tree, ~1 GB)"
& $Python -m pip install --disable-pip-version-check kittenml soundfile

# kittenml 0.9.9 is required for kitten-tts-2-pico ("KITTEN2_TINY").
# Its metadata asks for misaki>=0.9.4, which is not on PyPI, so pip backtracks
# to 0.9.7 (no Pico support). Installing 0.9.9 without deps fixes that.
Write-Host "[2/4] pip install --no-deps kittenml==0.9.9"
& $Python -m pip install --disable-pip-version-check --no-deps "kittenml==0.9.9"

# Pin the versions that are actually verified (misaki 0.7.4 is the highest that
# exists; the G2P code works against it).
Write-Host "[3/4] pip install -r requirements.txt"
if (Test-Path $Req) {
  & $Python -m pip install --disable-pip-version-check -r $Req
} else {
  & $Python -m pip install --disable-pip-version-check misaki==0.7.4 num2words spacy numpy soundfile
}

Write-Host "[4/4] downloading model + smoke test (KittenML/kitten-tts-2-pico)"
& $Python -c "from kittenml import KittenTTS; m = KittenTTS('KittenML/kitten-tts-2-pico'); print('voices:', m.available_voices)"

if ($LASTEXITCODE -eq 0) {
  Write-Host "Voice engine ready (English: Eleanor/Otis, Hindi: Priya/Arjun)."
} else {
  Write-Host "! Voice engine not ready - /createv will fall back to Windows SAPI."
}
exit $LASTEXITCODE
