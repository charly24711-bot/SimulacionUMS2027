param(
  [string]$Json = "$PSScriptRoot\narracion.json",
  [string]$OutDir = "$env:TEMP\tutorial-audio"
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech

$cfg = Get-Content $Json -Raw -Encoding UTF8 | ConvertFrom-Json
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voz = $cfg.voz
$instaladas = $synth.GetInstalledVoices() | ForEach-Object { $_.VoiceInfo.Name }
if ($instaladas -contains $voz) { $synth.SelectVoice($voz) } else { Write-Warning "Voz '$voz' no disponible; se usa la predeterminada." }
$synth.Rate = [int]$cfg.ritmo
$synth.Volume = 100

$i = 0
$salida = @()
foreach ($seg in $cfg.segmentos) {
  $i++
  $file = Join-Path $OutDir ("seg-{0:D2}.wav" -f $i)
  $synth.SetOutputToWaveFile($file)
  $synth.Speak([string]$seg.texto)
  $synth.SetOutputToNull()

  $dur = & ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 $file
  $salida += [pscustomobject]@{
    id      = $seg.id
    titulo  = $seg.titulo
    subtitulo = $seg.subtitulo
    archivo = $file
    dur     = [double]$dur
  }
  Write-Host ("{0,-10} {1,6:N1} s  {2}" -f $seg.id, [double]$dur, $seg.titulo)
}

$synth.Dispose()

$jsonOut = Join-Path $OutDir 'duraciones.json'
$salida | ConvertTo-Json -Depth 4 | Set-Content -Path $jsonOut -Encoding UTF8
Write-Host "`nDuraciones: $jsonOut"
