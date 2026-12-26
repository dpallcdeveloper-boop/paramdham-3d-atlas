$ErrorActionPreference = 'Stop'
$srcDir = $PSScriptRoot
$outFile = Join-Path (Split-Path $PSScriptRoot -Parent) 'Paramdham_Akshar_Kshar_3D_Atlas.html'

$html = [System.IO.File]::ReadAllText((Join-Path $srcDir 'index.html'), [System.Text.Encoding]::UTF8)

# 1. Build single-instance base64 data-URI asset dictionary (ZERO duplication, keeps full single-file delivery!)
$assetDict = [ordered]@{}
foreach ($sub in @('avatars', 'plates', 'fauna-flora', 'shared-arch', 'kshar-tex', 'akshar-tex', 'paramdham-tex', 'cosmic-tex', 'models')) {
  $subDir = Join-Path $srcDir $sub
  if (Test-Path $subDir) {
    Get-ChildItem $subDir -File | Where-Object { $_.Extension -notin @('.md', '.txt') } | Sort-Object Name | ForEach-Object {
      $bytes = [System.IO.File]::ReadAllBytes($_.FullName)
      $b64 = [Convert]::ToBase64String($bytes)
      $ext = $_.Extension.ToLowerInvariant()
      $mime = if ($ext -eq '.png') { 'image/png' } elseif ($ext -eq '.webp') { 'image/webp' } elseif ($ext -eq '.glb') { 'model/gltf-binary' } elseif ($ext -eq '.gltf') { 'model/gltf+json' } else { 'image/jpeg' }
      $assetDict["./$sub/$($_.Name)"] = "data:$mime;base64,$b64"
    }
  }
}

$sb = New-Object System.Text.StringBuilder
[void]$sb.Append("<script>window.__ATLAS_ASSETS__={`n")
$first = $true
foreach ($k in $assetDict.Keys) {
  if (-not $first) { [void]$sb.Append(",`n") }
  $first = $false
  [void]$sb.Append("`"$k`":`"$($assetDict[$k])`"")
}
[void]$sb.Append("`n};</script>")
$assetsScript = $sb.ToString()

function Rewrite-JsAssets([string]$js) {
  foreach ($k in $assetDict.Keys) {
    $bare = $k.Substring(2)
    $expr = "window.__ATLAS_ASSETS__[`"$k`"]"
    $js = $js.Replace("'$k'", $expr).Replace("`"$k`"", $expr)
    $js = $js.Replace("'$bare'", $expr).Replace("`"$bare`"", $expr)
  }
  return $js
}

# 2. Inline cached vendor CDN libraries from vendor/ for 100% Airplane-Mode offline standalone HTML!
$vendorMap = [ordered]@{
  'https://cdn.tailwindcss.com/3.4.17'                                             = 'vendor\tailwindcss-3.4.17.js'
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'              = 'vendor\three-r128.min.js'
  'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'   = 'vendor\GLTFLoader-r128.js'
  'https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js'                        = 'vendor\lucide-0.460.0.min.js'
}
foreach ($url in $vendorMap.Keys) {
  $vPath = Join-Path $srcDir $vendorMap[$url]
  if (Test-Path $vPath) {
    $vJs = [System.IO.File]::ReadAllText($vPath, [System.Text.Encoding]::UTF8).Replace('</script>', '<\/script>')
    $tag = "<script src=`"$url`"></script>"
    if ($html.Contains($tag)) {
      $html = $html.Replace($tag, "<script>`n$vJs`n</script>")
    }
  }
}

# 3. Automatically discover & inline ALL local <script src="./*.js(?v=...)"></script> tags (zero manual ?v= edits!)
$rx = [regex]'<script\s+src="\./([^"?]+\.js)(?:\?[^"]*)?"\s*></script>'
$injectedTable = $false
$html = $rx.Replace($html, {
  param($m)
  $fileName = $m.Groups[1].Value
  $filePath = Join-Path $srcDir $fileName
  if (-not (Test-Path $filePath)) { throw "Missing local script: $filePath" }
  $js = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
  $js = Rewrite-JsAssets $js
  $js = $js.Replace('</script>', '<\/script>')
  $prefix = ""
  if (-not $script:injectedTable) {
    $script:injectedTable = $true
    $prefix = "$assetsScript`n  "
  }
  return "$prefix<script>`n$js`n</script>"
})

# Also rewrite any JS string references inside index.html's inline script
$html = Rewrite-JsAssets $html

[System.IO.File]::WriteAllText($outFile, $html, [System.Text.Encoding]::UTF8)
$fi = Get-Item $outFile
Write-Output "Built optimized standalone HTML: $($fi.FullName) ($([Math]::Round($fi.Length / 1MB, 2)) MB)"
