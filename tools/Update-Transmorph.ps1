param(
  [ValidateSet("build", "install", "update", "rollback", "disable", "status")]
  [string]$Action = "update",
  [string]$WowPath = "D:\Firestorm\Ultimate WotLK Warmanes",
  [string]$ProjectRoot = "D:\Firestorm\Transmorph",
  [string]$PatchName = "PATCH-Z.MPQ",
  [string]$ReplacementsCsv = "D:\Firestorm\Transmorph\data\replacements.csv",
  [switch]$ClearCache
)

$ErrorActionPreference = "Stop"

$manifestPath = Join-Path $ProjectRoot "install_state\manifest.json"

function Read-Manifest {
  if (Test-Path $manifestPath) {
    return Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
  }
  return $null
}

function Remove-WowCache {
  param([string]$Path)
  $cache = Join-Path $Path "Cache"
  if (Test-Path $cache) {
    $stamp = Get-Date -Format "yyyyMMdd_HHmmss"
    $target = Join-Path $Path ("Cache.TransmorphBackup_" + $stamp)
    Move-Item -LiteralPath $cache -Destination $target -Force
    Write-Host "Cache movida a: $target"
  } else {
    Write-Host "No hay Cache para limpiar."
  }
}

function Build-Patch {
  & powershell -ExecutionPolicy Bypass -File (Join-Path $ProjectRoot "tools\Build-VisualGraphicsPatch.ps1") -ReplacementsCsv $ReplacementsCsv | Out-Host
}

function Install-Patch {
  & powershell -ExecutionPolicy Bypass -File (Join-Path $ProjectRoot "tools\Install-Transmorph.ps1") -WowPath $WowPath -ProjectRoot $ProjectRoot -PatchName $PatchName -ReplacementsCsv $ReplacementsCsv | Out-Host
  if ($ClearCache) { Remove-WowCache $WowPath }
}

function Disable-Patch {
  & powershell -ExecutionPolicy Bypass -File (Join-Path $ProjectRoot "tools\Uninstall-Transmorph.ps1") -WowPath $WowPath -ProjectRoot $ProjectRoot -PatchName $PatchName | Out-Host
  if ($ClearCache) { Remove-WowCache $WowPath }
}

function Rollback-Patch {
  $manifest = Read-Manifest
  if (-not $manifest) {
    throw "No hay manifest para rollback: $manifestPath"
  }
  $backupDir = [string]$manifest.backupDir
  if (-not (Test-Path $backupDir)) {
    throw "No existe backupDir: $backupDir"
  }

  $patchTarget = [string]$manifest.patchTarget
  $addonTarget = [string]$manifest.addonTarget
  $patchBackup = Join-Path $backupDir ([string]$manifest.patchName)
  $addonBackup = Join-Path $backupDir "TransmorphLite"

  if (Test-Path $patchTarget) {
    Remove-Item -LiteralPath $patchTarget -Force
  }
  if (Test-Path $patchBackup) {
    Copy-Item -LiteralPath $patchBackup -Destination $patchTarget -Force
    Write-Host "MPQ restaurado desde backup."
  } else {
    Write-Host "No habia MPQ anterior; patch actual removido."
  }

  if (Test-Path $addonTarget) {
    Remove-Item -LiteralPath $addonTarget -Recurse -Force
  }
  if (Test-Path $addonBackup) {
    Copy-Item -LiteralPath $addonBackup -Destination $addonTarget -Recurse -Force
    Write-Host "Addon restaurado desde backup."
  } else {
    Write-Host "No habia addon anterior; addon actual removido."
  }

  if ($ClearCache) { Remove-WowCache ([string]$manifest.wowPath) }
}

function Show-Status {
  $manifest = Read-Manifest
  if ($manifest) {
    $manifest | Format-List | Out-Host
  } else {
    Write-Host "Sin manifest instalado."
  }
  $patch = Join-Path $WowPath ("Data\" + $PatchName)
  if (Test-Path $patch) {
    Get-Item -LiteralPath $patch | Select-Object FullName,Length,LastWriteTime | Format-List | Out-Host
  } else {
    Write-Host "Patch no instalado: $patch"
  }
}

switch ($Action) {
  "build" { Build-Patch }
  "install" { Install-Patch }
  "update" { Build-Patch; Install-Patch }
  "rollback" { Rollback-Patch }
  "disable" { Disable-Patch }
  "status" { Show-Status }
}
