param(
  [switch]$All,
  [string]$Voice = 'Charon',
  [string]$Style = 'Deep, warm, majestic cosmic bass-baritone narrator like a serene celestial Akashvani from the heavens; unhurried, reverent, resonant, compassionate gravitas, crystal-clear Sanskrit and Hindi pronunciation, calm measured pauses between sacred phrases',
  [switch]$NoReverb
)

$ErrorActionPreference = 'Stop'
$apiKey = $env:GEMINI_API_KEY
if ([string]::IsNullOrWhiteSpace($apiKey)) {
  $apiKey = [Environment]::GetEnvironmentVariable('GEMINI_API_KEY', 'User')
}
if ([string]::IsNullOrWhiteSpace($apiKey)) {
  Write-Error "GEMINI_API_KEY is not set. Set it via: [Environment]::SetEnvironmentVariable('GEMINI_API_KEY', 'YOUR_KEY', 'User') and restart your terminal."
  exit 1
}

$outDir = Join-Path $PSScriptRoot 'audio\narration'
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir -Force | Out-Null }

$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source

$clips = @(
  @{
    key = 'cosmos-overview_en'
    text = 'Behold the three cosmic realms revealed in Virat Pat Darshan: perishable Kshar Purush with its fourteen Lokas governed by Brahma’s three hundred eleven point zero four trillion year Mahapralaya cycle, imperishable Akshar Purush with its fourfold Chatushpad Vibhuti, and eternal Aksharateet Paramdham beyond all dissolution.'
  },
  @{
    key = 'ks-all_en'
    text = 'Kshar Purush, the perishable cosmic egg emanating beneath Apar Pranav, houses all fourteen planetary planes from tripartite Satya Lok down to jewel-lit Patal, anchored by Sheshshayi Narayan. Kshar Purush is bound by Lord Brahma’s one hundred year cosmic lifespan — three hundred eleven point zero four trillion human years, spanning thirty-six thousand Kalpas and thirty-six million Chaturyugas. Every four point three two billion year Kalpa brings Naimittik Pralay; every one hundred Brahma years brings Prakritik Mahapralay, dissolving and rebuilding the entire Brahmanda. We currently stand in Brahma’s fifty-first year, Shveta-Varaha Kalpa, seventh Manvantara, twenty-eighth Chaturyuga, Kali Yuga. Above Brahma, Kshar itself is the dream-play of Avyakrit Akshar Brahma, dissolving in Atyantika Mahapralay while eternal Aksharateet Paramdham remains untouched by time.'
  },
  @{
    key = 'ks-all_hi'
    text = 'क्षर पुरुष का ब्रह्मांड ब्रह्मा जी के सौ वर्षों — अर्थात तीन सौ ग्यारह दशमलव शून्य चार ट्रिलियन मानव वर्षों और छत्तीस हजार कल्पों की समय-सीमा से बंधा है। प्रत्येक चार दशमलव तीन दो अरब वर्ष के कल्प के अंत में नैमित्तिक प्रलय और सौ ब्रह्म वर्षों के पूर्ण होने पर प्राकृत महाप्रलय होता है, और अंततः अक्षर ब्रह्म के स्वप्न-संकल्प के समेटने पर संपूर्ण क्षर लय हो जाता है; जबकि अक्षरातीत परमधाम सदैव अखंड और कालातीत है।'
  }
)

if (-not $All) {
  $clips = $clips | Select-Object -First 2
}

$uri = 'https://generativelanguage.googleapis.com/v1beta/interactions'
$headers = @{
  'x-goog-api-key' = $apiKey
  'Content-Type'   = 'application/json'
}

foreach ($c in $clips) {
  Write-Host "Generating $($c.key) via gemini-3.8-flash-tts (voice=$Voice)..."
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
              @{
                type  = 'speech_metadata'
                style = $Style
              }
            )
          }
        )
      }
    )
    response_format = @{ type = 'audio' }
    generation_config = @{
      speech_config = @(
        @{ voice = $Voice }
      )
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

  if (-not $audioB64) {
    throw "No audio payload returned for $($c.key)"
  }

  $wavPath = Join-Path $outDir "$($c.key).wav"
  $mp3Path = Join-Path $outDir "$($c.key).mp3"
  [System.IO.File]::WriteAllBytes($wavPath, [Convert]::FromBase64String($audioB64))

  if ($ffmpeg) {
    # Subtle warm bass + celestial cathedral resonance + clean MP3 encoding
    $af = if ($NoReverb) {
      'loudnorm=I=-16:TP=-1.5:LRA=11'
    } else {
      'equalizer=f=110:t=q:w=1.1:g=2.5,aecho=0.8:0.88:55|110:0.22|0.12,loudnorm=I=-16:TP=-1.5:LRA=11'
    }
    & $ffmpeg -y -hide_banner -loglevel error -i $wavPath -af $af -b:a 128k $mp3Path
    Remove-Item $wavPath -Force -ErrorAction SilentlyContinue
    Write-Host "Saved $mp3Path"
  } else {
    Write-Host "Saved $wavPath (ffmpeg not found for mp3 conversion)"
  }
}

Write-Host "Done! Reload http://localhost:8080/ and click Listen to hear the Paramdham voice."
