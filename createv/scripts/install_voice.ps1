param(
  [string]$Python = "python"
)

# Install the Kitten TTS 2 Pico voice engine for /createv.
# ASCII-only on purpose: Windows PowerShell 5.1 reads .ps1 as ANSI.
$ErrorActionPreference = "Continue"

Write-Host "== /createv voice engine: Kitten TTS 2 Pico =="

Write-Host "[1/4] pip install kittenml soundfile"
& $Python -m pip install --disable-pip-version-check kittenml soundfile

# kittenml 0.9.9 is required for kitten-tts-2-pico ("KITTEN2_TINY").
# Its metadata asks for misaki>=0.9.4, which is not on PyPI, so pip backtracks
# to 0.9.7 (no Pico support). Installing 0.9.9 without deps fixes that.
Write-Host "[2/4] pip install --no-deps kittenml==0.9.9"
& $Python -m pip install --disable-pip-version-check --no-deps "kittenml==0.9.9"

Write-Host "[3/4] pip install misaki num2words spacy"
& $Python -m pip install --disable-pip-version-check misaki num2words spacy

Write-Host "[4/4] downloading model + smoke test (KittenML/kitten-tts-2-pico)"
& $Python -c "from kittenml import KittenTTS; m = KittenTTS('KittenML/kitten-tts-2-pico'); print('voices:', m.available_voices)"

if ($LASTEXITCODE -eq 0) {
  Write-Host "Voice engine ready (English: Eleanor/Otis, Hindi: Priya/Arjun)."
} else {
  Write-Host "! Voice engine not ready - /createv will fall back to Windows SAPI."
}
exit $LASTEXITCODE
