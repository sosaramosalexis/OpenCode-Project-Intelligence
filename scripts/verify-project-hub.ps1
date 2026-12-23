$ErrorActionPreference = "Stop"
$hub = Join-Path $PSScriptRoot "..\apps\project-hub"
$hub = [System.IO.Path]::GetFullPath($hub)
foreach ($tool in @("git", "node", "npm", "cargo", "rustc")) {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "Required tool '$tool' was not found on PATH." }
}
Push-Location $hub
try {
    Write-Host "==> Installing frontend dependencies"
    npm install
    if ($LASTEXITCODE -ne 0) { throw "npm install failed with exit code $LASTEXITCODE" }
    Write-Host "==> Running TypeScript/Vite build and Rust tests"
    npm run check
    if ($LASTEXITCODE -ne 0) { throw "Project Hub checks failed with exit code $LASTEXITCODE" }
    Write-Host "==> Building the native Tauri application"
    npm run tauri build
    if ($LASTEXITCODE -ne 0) { throw "Tauri build failed with exit code $LASTEXITCODE" }
    Write-Host "Project Hub verification and native build completed successfully." -ForegroundColor Green
}
finally { Pop-Location }
