param(
  [Parameter(Mandatory=$true)][string]$Manifest,
  [Parameter(Mandatory=$true)][string]$OutDir,
  [string]$Lang = "en"
)

# Synthesize voice lines with Windows SAPI (System.Speech).
#   -Lang en  -> English lines (spoken verbatim)
#   -Lang hi  -> Hindi lines, spoken as Hinglish transliteration
#                (most Windows installs only ship English voices).
# Aryan -> David (male), Meera -> Zira (female).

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
"Lang:     $Lang"     | Out-File -FilePath $log -Append -Encoding UTF8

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

    $text = if ($Lang -eq "hi") {
      if ($ln.PSObject.Properties.Name -contains "hiRoman" -and $ln.hiRoman) { [string]$ln.hiRoman } else { [string]$ln.hiText }
    } else { [string]$ln.enText }
    $path = Join-Path $OutDir ("{0}_{1}.wav" -f $Lang, $ln.id)

    $synth.SetOutputToWaveFile($path)
    $synth.Speak($text)

    $sz = (Get-Item $path).Length
    "OK $($ln.id) $($voice) lang=$Lang bytes=$sz" | Out-File -FilePath $log -Append -Encoding UTF8
  } catch {
    "ERR $($ln.id): $($_.Exception.Message)" | Out-File -FilePath $log -Append -Encoding UTF8
  }
}

$synth.SetOutputToNull()
$synth.Dispose()
"DONE" | Out-File -FilePath $log -Append -Encoding UTF8
Get-Content $log
