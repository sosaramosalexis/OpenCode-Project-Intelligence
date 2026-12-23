$ErrorActionPreference = "Stop"
$hub = Join-Path $PSScriptRoot "..\apps\project-hub"
$hub = [System.IO.Path]::GetFullPath($hub)
$repoRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot ".."))
$previousCargoTargetDir = $env:CARGO_TARGET_DIR

foreach ($tool in @("git", "node", "npm", "cargo", "rustc")) {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "Required tool '$tool' was not found on PATH." }
}

try {
    # Keep all Rust build artifacts inside this project, regardless of inherited machine settings.
    $env:CARGO_TARGET_DIR = Join-Path $hub "src-tauri\target"

    Write-Host "==> Ensuring the Project Hub Windows icon exists"
    & (Join-Path $repoRoot "scripts\generate-project-hub-icon.ps1")
    if (-not (Test-Path (Join-Path $hub "src-tauri\icons\icon.ico"))) {
        throw "Project Hub icon generation did not produce icons\icon.ico."
    }

    Push-Location $hub
    try {
        Write-Host "==> Cargo target directory: $env:CARGO_TARGET_DIR"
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
    finally {
        Pop-Location
    }
}
finally {
    $env:CARGO_TARGET_DIR = $previousCargoTargetDir
}
