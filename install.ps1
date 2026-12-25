# Automatic Windows bootstrap for the Bewerbungs-Toolkit.
# Installs portable Node.js (LTS, with npm) and Typst when missing, then runs scripts/install.mjs.
# No administrator rights are required. Tools are installed under LocalAppData by default.
#
# Usage:
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -WithBun
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -ToolsDir "C:\Tools\bewerbungs-toolkit"
[CmdletBinding()]
param(
    [string]$ToolsDir = '',
    [switch]$WithBun,
    [switch]$NoPersistPath
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

if (-not $ToolsDir) {
    if ($env:LOCALAPPDATA) {
        $ToolsDir = Join-Path $env:LOCALAPPDATA 'BewerbungsToolkit\tools'
    } elseif ($env:USERPROFILE) {
        $ToolsDir = Join-Path $env:USERPROFILE '.bewerbungs-toolkit\tools'
    } else {
        $ToolsDir = Join-Path $Root '.tools'
    }
}
$DownloadDir = Join-Path $ToolsDir 'downloads'

function Write-Step([string]$Message) {
    Write-Host ''
    Write-Host "==> $Message"
}

function Add-SessionPath([string]$Dir) {
    if (-not $Dir -or -not (Test-Path -LiteralPath $Dir)) { return }
    $parts = $env:Path -split ';'
    if ($parts -notcontains $Dir) {
        $env:Path = "$Dir;$env:Path"
    }
}

function Add-UserPath([string]$Dir) {
    if ($NoPersistPath) { return }
    $current = [Environment]::GetEnvironmentVariable('Path', 'User')
    $parts = @()
    if ($current) { $parts = $current -split ';' }
    if ($parts -notcontains $Dir) {
        if ($current) {
            [Environment]::SetEnvironmentVariable('Path', $current.TrimEnd(';') + ';' + $Dir, 'User')
        } else {
            [Environment]::SetEnvironmentVariable('Path', $Dir, 'User')
        }
        Write-Host "Added to user PATH: $Dir"
    }
}

function Invoke-Download([string]$Url, [string]$OutFile) {
    New-Item -ItemType Directory -Force -Path $DownloadDir | Out-Null
    Write-Host "Downloading $Url"
    Invoke-WebRequest -Uri $Url -OutFile $OutFile -UseBasicParsing -TimeoutSec 600
}

function Get-Sha256([string]$Path) {
    return (Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash.ToLowerInvariant()
}

function Assert-Hash([string]$Path, [string]$Expected, [string]$What) {
    if (-not $Expected) {
        Write-Warning "No checksum available for $What; continuing without verification."
        return
    }
    $actual = Get-Sha256 $Path
    if ($actual -ne $Expected.ToLowerInvariant()) {
        throw "Checksum mismatch for $What. Expected $Expected, got $actual."
    }
    Write-Host "Checksum OK: $What"
}

function Get-NodeExe() {
    foreach ($name in @('node.exe', 'node')) {
        $cmd = Get-Command $name -ErrorAction SilentlyContinue
        if ($cmd) {
            $version = & $cmd.Source --version 2>$null
            if ($version -match '^v(\d+)\.' -and [int]$Matches[1] -ge 20) {
                return $cmd.Source
            }
        }
    }
    return $null
}

function Get-TypstExe() {
    foreach ($name in @('typst.exe', 'typst')) {
        $cmd = Get-Command $name -ErrorAction SilentlyContinue
        if ($cmd) {
            $version = & $cmd.Source --version 2>$null
            if ($version -match '(\d+)\.(\d+)\.(\d+)') {
                $major = [int]$Matches[1]
                $minor = [int]$Matches[2]
                if ($major -gt 0 -or $minor -ge 14) {
                    return $cmd.Source
                }
            }
        }
    }
    return $null
}

function Get-BunExe() {
    foreach ($name in @('bun.exe', 'bun')) {
        $cmd = Get-Command $name -ErrorAction SilentlyContinue
        if ($cmd) { return $cmd.Source }
    }
    return $null
}

function Get-Arch() {
    if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64' -or $env:PROCESSOR_ARCHITEW6432 -eq 'ARM64') {
        return 'arm64'
    }
    return 'x64'
}

function Install-Node() {
    Write-Step 'Installing portable Node.js LTS'
    $index = Invoke-RestMethod -Uri 'https://nodejs.org/dist/index.json' -TimeoutSec 120
    $lts = $index | Where-Object { $_.lts -and $_.lts -ne $false } | Select-Object -First 1
    if (-not $lts) { throw 'Could not determine the current Node.js LTS version.' }

    $version = $lts.version
    $arch = Get-Arch
    $zipName = "node-$version-win-$arch.zip"
    $baseUrl = "https://nodejs.org/dist/$version"
    $zipPath = Join-Path $DownloadDir $zipName
    Invoke-Download "$baseUrl/$zipName" $zipPath

    $sumsPath = Join-Path $DownloadDir 'node-SHASUMS256.txt'
    Invoke-Download "$baseUrl/SHASUMS256.txt" $sumsPath
    $expected = $null
    foreach ($line in Get-Content -LiteralPath $sumsPath) {
        $parts = $line -split '\s+', 2
        if ($parts.Count -eq 2 -and $parts[1].TrimStart('*') -eq $zipName) {
            $expected = $parts[0]
            break
        }
    }
    Assert-Hash $zipPath $expected $zipName

    $extract = Join-Path $DownloadDir 'node-extract'
    if (Test-Path -LiteralPath $extract) { Remove-Item -LiteralPath $extract -Recurse -Force }
    Expand-Archive -LiteralPath $zipPath -DestinationPath $extract -Force
    $folder = Join-Path $extract ("node-$version-win-$arch")
    $nodeExe = Join-Path $folder 'node.exe'
    if (-not (Test-Path -LiteralPath $nodeExe)) { throw 'The Node.js archive did not contain node.exe.' }

    $target = Join-Path $ToolsDir 'node'
    if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force }
    Move-Item -LiteralPath $folder -Destination $target
    Add-SessionPath $target
    Add-UserPath $target
    Write-Host "Installed Node.js $version in $target"
    return (Join-Path $target 'node.exe')
}

function Install-Typst() {
    Write-Step 'Installing portable Typst'
    $headers = @{ 'User-Agent' = 'bewerbungs-toolkit-installer'; 'Accept' = 'application/vnd.github+json' }
    $release = Invoke-RestMethod -Uri 'https://api.github.com/repos/typst/typst/releases/latest' -Headers $headers -TimeoutSec 120
    $archName = 'x86_64'
    if ((Get-Arch) -eq 'arm64') { $archName = 'aarch64' }
    $assetName = "typst-$archName-pc-windows-msvc.zip"
    $asset = $release.assets | Where-Object { $_.name -eq $assetName } | Select-Object -First 1
    if (-not $asset) { throw "No Typst release asset named $assetName was found." }

    $zipPath = Join-Path $DownloadDir $assetName
    Invoke-Download $asset.browser_download_url $zipPath
    $expected = $null
    if ($asset.digest -and $asset.digest -match '^sha256:([0-9a-fA-F]+)$') {
        $expected = $Matches[1]
    }
    Assert-Hash $zipPath $expected $assetName

    $extract = Join-Path $DownloadDir 'typst-extract'
    if (Test-Path -LiteralPath $extract) { Remove-Item -LiteralPath $extract -Recurse -Force }
    Expand-Archive -LiteralPath $zipPath -DestinationPath $extract -Force
    $found = Get-ChildItem -LiteralPath $extract -Recurse -Filter 'typst.exe' | Select-Object -First 1
    if (-not $found) { throw 'The Typst archive did not contain typst.exe.' }

    $target = Join-Path $ToolsDir 'typst'
    if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force }
    New-Item -ItemType Directory -Force -Path $target | Out-Null
    Copy-Item -LiteralPath $found.FullName -Destination (Join-Path $target 'typst.exe') -Force
    Add-SessionPath $target
    Add-UserPath $target
    Write-Host "Installed Typst $($release.tag_name) in $target"
    return (Join-Path $target 'typst.exe')
}

function Install-Bun() {
    Write-Step 'Installing portable Bun (optional)'
    $headers = @{ 'User-Agent' = 'bewerbungs-toolkit-installer'; 'Accept' = 'application/vnd.github+json' }
    $release = Invoke-RestMethod -Uri 'https://api.github.com/repos/oven-sh/bun/releases/latest' -Headers $headers -TimeoutSec 120
    $archName = 'x64'
    if ((Get-Arch) -eq 'arm64') { $archName = 'aarch64' }
    $assetName = "bun-windows-$archName.zip"
    $asset = $release.assets | Where-Object { $_.name -eq $assetName } | Select-Object -First 1
    if (-not $asset) { throw "No Bun release asset named $assetName was found." }

    $zipPath = Join-Path $DownloadDir $assetName
    Invoke-Download $asset.browser_download_url $zipPath
    $expected = $null
    if ($asset.digest -and $asset.digest -match '^sha256:([0-9a-fA-F]+)$') {
        $expected = $Matches[1]
    }
    Assert-Hash $zipPath $expected $assetName

    $extract = Join-Path $DownloadDir 'bun-extract'
    if (Test-Path -LiteralPath $extract) { Remove-Item -LiteralPath $extract -Recurse -Force }
    Expand-Archive -LiteralPath $zipPath -DestinationPath $extract -Force
    $found = Get-ChildItem -LiteralPath $extract -Recurse -Filter 'bun.exe' | Select-Object -First 1
    if (-not $found) { throw 'The Bun archive did not contain bun.exe.' }

    $target = Join-Path $ToolsDir 'bun'
    if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force }
    New-Item -ItemType Directory -Force -Path $target | Out-Null
    Copy-Item -LiteralPath $found.FullName -Destination (Join-Path $target 'bun.exe') -Force
    Add-SessionPath $target
    Add-UserPath $target
    Write-Host "Installed Bun $($release.tag_name) in $target"
    return (Join-Path $target 'bun.exe')
}

# Use tools that were already installed by an earlier bootstrap run.
Add-SessionPath (Join-Path $ToolsDir 'node')
Add-SessionPath (Join-Path $ToolsDir 'typst')
Add-SessionPath (Join-Path $ToolsDir 'bun')

$nodeExe = Get-NodeExe
if (-not $nodeExe) {
    Install-Node | Out-Null
    $nodeExe = Join-Path $ToolsDir 'node\node.exe'
}
if (-not (Test-Path -LiteralPath $nodeExe)) {
    throw "Node.js was not found and could not be installed at $nodeExe."
}
$typstExe = Get-TypstExe
if (-not $typstExe) {
    Install-Typst | Out-Null
    $typstExe = Join-Path $ToolsDir 'typst\typst.exe'
}
if (-not (Test-Path -LiteralPath $typstExe)) {
    throw "Typst was not found and could not be installed at $typstExe."
}
if ($WithBun) {
    $bunExe = Get-BunExe
    if (-not $bunExe) {
        Install-Bun | Out-Null
    }
}

Write-Step 'Running project setup'
Write-Host "Node.js: $nodeExe"
Write-Host "Typst:   $typstExe"
Push-Location -LiteralPath $Root
try {
    & $nodeExe (Join-Path $Root 'scripts\install.mjs')
    if ($null -eq $LASTEXITCODE) {
        throw 'Node.js did not report an exit code. The setup did not run correctly.'
    }
    if ($LASTEXITCODE -ne 0) {
        throw "Project setup failed with exit code $LASTEXITCODE."
    }
} finally {
    Pop-Location
}

Write-Host ''
Write-Host 'Windows bootstrap complete.'
Write-Host "Tools directory: $ToolsDir"
if (-not $NoPersistPath) {
    Write-Host 'New PowerShell windows will use the installed tools. Reopen your terminal if the command is not found.'
}
