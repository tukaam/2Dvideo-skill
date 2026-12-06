param(
  [Parameter(Mandatory=$true)][string]$Manifest,
  [Parameter(Mandatory=$true)][string]$OutDir
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Speech

if ([System.IO.Path]::IsPathRooted($Manifest)) { $Manifest = [System.IO.Path]::GetFullPath($Manifest) }
else { $Manifest = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $Manifest)) }
if ([System.IO.Path]::IsPathRooted($OutDir)) { $OutDir = [System.IO.Path]::GetFullPath($OutDir) }
else { $OutDir = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $OutDir)) }
if (-not (Test-Path $OutDir)) { New-Item -ItemType Directory -Path $OutDir -Force | Out-Null }

$log = Join-Path $OutDir "_synth.log"
"Manifest: $Manifest" | Out-File -FilePath $log -Encoding UTF8
"OutDir:   $OutDir"   | Out-File -FilePath $log -Append -Encoding UTF8

$rawJson = Get-Content -Path $Manifest -Raw -Encoding UTF8
$mf = $rawJson | ConvertFrom-Json
"Lines:    $(@($mf.lines).Count)" | Out-File -FilePath $log -Append -Encoding UTF8

$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices = @($synth.GetInstalledVoices() | ForEach-Object { $_.VoiceInfo.Name })
"Voices:   $($voices -join ', ')" | Out-File -FilePath $log -Append -Encoding UTF8

foreach ($ln in $mf.lines) {
  try {
    $voice = if ($ln.speaker -eq "MEERA") { "Microsoft Zira Desktop" } else { "Microsoft David Desktop" }
    if ($voices -notcontains $voice) { $voice = $voices[0] }
    $synth.SelectVoice($voice)
    $synth.Rate = if ($ln.speaker -eq "MEERA") { 2 } else { -1 }

    $enPath = Join-Path $OutDir ("en_" + $ln.id + ".wav")
    $hiPath = Join-Path $OutDir ("hi_" + $ln.id + ".wav")

    $synth.SetOutputToWaveFile($enPath)
    $synth.Speak([string]$ln.enText)
    $synth.SetOutputToWaveFile($hiPath)
    $synth.Speak([string]$ln.hiText)

    $sz = (Get-Item $enPath).Length
    "OK $($ln.id) $($voice) en=$sz" | Out-File -FilePath $log -Append -Encoding UTF8
  } catch {
    "ERR $($ln.id): $($_.Exception.Message)" | Out-File -FilePath $log -Append -Encoding UTF8
  }
}

$synth.SetOutputToNull()
$synth.Dispose()
"DONE" | Out-File -FilePath $log -Append -Encoding UTF8
Get-Content $log
