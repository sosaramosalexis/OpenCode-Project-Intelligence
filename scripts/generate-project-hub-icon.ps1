$ErrorActionPreference = "Stop"

$repoRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot ".."))
$iconDirectory = Join-Path $repoRoot "apps\project-hub\src-tauri\icons"
$iconPath = Join-Path $iconDirectory "icon.ico"

if (Test-Path $iconPath) {
    Write-Host "Project Hub icon already exists: $iconPath"
    exit 0
}

New-Item -ItemType Directory -Force -Path $iconDirectory | Out-Null
Add-Type -AssemblyName System.Drawing

$bitmap = New-Object System.Drawing.Bitmap(256, 256)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$font = $null
$brush = $null
$icon = $null
$stream = $null

try {
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.Clear([System.Drawing.Color]::FromArgb(18, 28, 48))
    $font = New-Object System.Drawing.Font("Arial", 150, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(65, 190, 255))
    $graphics.DrawString("P", $font, $brush, 48, 24)

    $handle = $bitmap.GetHicon()
    $icon = [System.Drawing.Icon]::FromHandle($handle)
    $stream = [System.IO.File]::Create($iconPath)
    $icon.Save($stream)
    Write-Host "Generated Project Hub icon: $iconPath" -ForegroundColor Green
}
finally {
    if ($stream) { $stream.Dispose() }
    if ($icon) { $icon.Dispose() }
    if ($brush) { $brush.Dispose() }
    if ($font) { $font.Dispose() }
    if ($graphics) { $graphics.Dispose() }
    if ($bitmap) { $bitmap.Dispose() }
}
