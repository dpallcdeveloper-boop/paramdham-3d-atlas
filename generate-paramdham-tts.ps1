param(
  [ValidateSet('gemini', 'local')]
  [string]$Engine = 'gemini',
  [ValidateSet('en', 'hi', 'all')]
  [string]$Lang = 'en',
  [switch]$All,
  [string]$Only = '',
  [switch]$Force,
  [string]$Voice = 'Charon',
  [string]$Style = 'Deep, warm, majestic cosmic bass-baritone narrator like a serene celestial Akashvani from the heavens; unhurried, reverent, resonant, compassionate gravitas, crystal-clear Sanskrit and Hindi pronunciation, calm measured pauses between sacred phrases',
  [switch]$NoReverb
)

$ErrorActionPreference = 'Stop'

$manifestPath = Join-Path $PSScriptRoot 'audio\narration-scripts.json'
if (-not (Test-Path $manifestPath)) {
  Write-Error "Missing canonical script manifest: $manifestPath"
  exit 1
}
$manifest = [System.IO.File]::ReadAllText($manifestPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json

$outDir = Join-Path $PSScriptRoot 'audio\narration'
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir -Force | Out-Null }
$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source

$apiKey = $null
if ($Engine -eq 'gemini') {
  $apiKey = $env:GEMINI_API_KEY
  if ([string]::IsNullOrWhiteSpace($apiKey)) {
    $apiKey = [Environment]::GetEnvironmentVariable('GEMINI_API_KEY', 'User')
  }
  if ([string]::IsNullOrWhiteSpace($apiKey)) {
    Write-Error "GEMINI_API_KEY is not set. Set it via Windows Environment Variables (or run with -Engine local for an immediate offline SAPI preview)."
    exit 1
  }
}

$langs = if ($Lang -eq 'all') { @('en', 'hi') } else { @($Lang) }
$entries = $manifest.entries
if (-not [string]::IsNullOrWhiteSpace($Only)) {
  $entries = $entries | Where-Object { $_.id -eq $Only }
} elseif (-not $All) {
  # Default test preview: Cosmos Overview + Kshar Purush Cosmic Time & Pralaya
  $entries = $entries | Where-Object { $_.id -in @('cosmos-overview', 'ks-all') }
}

$clips = @()
foreach ($e in $entries) {
  foreach ($l in $langs) {
    $txt = $e.$l
    if (-not [string]::IsNullOrWhiteSpace($txt)) {
      $clips += @{ key = "$($e.id)_$l"; text = $txt; lang = $l }
    }
  }
}

if ($clips.Count -eq 0) {
  Write-Warning "No matching clips found."
  exit 0
}

Write-Host "Engine=$Engine | Voice=$Voice | Clips=$($clips.Count) | Manifest=$manifestPath"

$uri = 'https://generativelanguage.googleapis.com/v1beta/interactions'
$headers = if ($apiKey) { @{ 'x-goog-api-key' = $apiKey; 'Content-Type' = 'application/json' } } else { @{} }

$synth = $null
if ($Engine -eq 'local') {
  Add-Type -AssemblyName System.Speech
  $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
  $synth.Rate = -2
  $maleVoice = $synth.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Name -match 'David|George|Mark|Ravi' } | Select-Object -First 1
  if ($maleVoice) { $synth.SelectVoice($maleVoice.VoiceInfo.Name) }
}

$done = 0
foreach ($c in $clips) {
  $wavPath = Join-Path $outDir "$($c.key).wav"
  $mp3Path = Join-Path $outDir "$($c.key).mp3"
  if ((-not $Force) -and (Test-Path $mp3Path)) {
    Write-Host "Skipping existing $mp3Path (pass -Force to regenerate)"
    continue
  }

  Write-Host "[$($done + 1)/$($clips.Count)] Generating $($c.key)..."
  if ($Engine -eq 'gemini') {
    $bodyObj = @{
      model = 'gemini-3.8-flash-tts'
      input = @(
        @{
          type = 'user_input'
          content = @(
            @{
              type = 'text'
              text = $c.text
              annotations = @(
                @{ type = 'speech_metadata'; style = $Style }
              )
            }
          )
        }
      )
      response_format = @{ type = 'audio' }
      generation_config = @{
        speech_config = @( @{ voice = $Voice } )
      }
    }
    $json = $bodyObj | ConvertTo-Json -Depth 10 -Compress
    $resp = Invoke-RestMethod -Uri $uri -Method Post -Headers $headers -Body ([System.Text.Encoding]::UTF8.GetBytes($json))

    $audioB64 = $null
    foreach ($step in @($resp.outputs, $resp.steps)) {
      if (-not $step) { continue }
      foreach ($item in $step) {
        if ($item.content) {
          foreach ($part in $item.content) {
            if ($part.data) { $audioB64 = $part.data; break }
          }
        }
        if ($audioB64) { break }
      }
      if ($audioB64) { break }
    }
    if (-not $audioB64) { throw "No audio payload returned for $($c.key)" }
    [System.IO.File]::WriteAllBytes($wavPath, [Convert]::FromBase64String($audioB64))
  } else {
    $synth.SetOutputToWaveFile($wavPath)
    $synth.Speak($c.text)
    $synth.SetOutputToNull()
  }

  if ($ffmpeg) {
    $af = if ($NoReverb) {
      'loudnorm=I=-16:TP=-1.5:LRA=11'
    } else {
      'equalizer=f=110:t=q:w=1.1:g=2.5,aecho=0.8:0.88:55|110:0.22|0.12,loudnorm=I=-16:TP=-1.5:LRA=11'
    }
    & $ffmpeg -y -hide_banner -loglevel error -i $wavPath -af $af -b:a 128k $mp3Path
    Remove-Item $wavPath -Force -ErrorAction SilentlyContinue
  }
  $done++
}

if ($synth) { $synth.Dispose() }
Write-Host "Complete ($done generated). Reload http://localhost:8081/ and click Listen anywhere in the Atlas!"
