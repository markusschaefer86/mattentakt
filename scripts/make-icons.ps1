# Erzeugt die App-Icons (MattenTakt-Logo: Ring + M).
# Aufruf:  powershell -ExecutionPolicy Bypass -File .\scripts\make-icons.ps1
$root = Split-Path -Parent $PSScriptRoot
$assets = Join-Path $root 'assets'
$outDir = Join-Path $root 'icons'
$draw = Join-Path $PSScriptRoot 'make-app-logo.ps1'

New-Item -ItemType Directory -Force -Path $assets, $outDir | Out-Null

# Großes Logo für die App-Kopfzeile
& $draw -Path (Join-Path $assets 'app-logo.png') -Size 512 -ContentScale 1.0

# Launcher-Icons
& $draw -Path (Join-Path $outDir 'icon-180.png') -Size 180 -ContentScale 0.86
& $draw -Path (Join-Path $outDir 'icon-192.png') -Size 192 -ContentScale 0.86
& $draw -Path (Join-Path $outDir 'icon-512.png') -Size 512 -ContentScale 0.86
# Maskable: Inhalt kleiner, damit das Logo in jedem Launcher-Symbol sicher sitzt
& $draw -Path (Join-Path $outDir 'icon-maskable-512.png') -Size 512 -ContentScale 0.62
