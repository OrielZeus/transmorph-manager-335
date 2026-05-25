param(
  [string]$MpqEditor = "D:\Firestorm\WoW_335a_esES_patch_builder\MPQEditor.exe",
  [string]$ProjectRoot = "D:\Firestorm\Transmorph"
)

$ErrorActionPreference = "Stop"

$source = Join-Path $ProjectRoot "mpq\source\Transmorph"
$build = Join-Path $ProjectRoot "mpq\build"
$mpq = Join-Path $build "patch-Transmorph.MPQ"

if (-not (Test-Path $MpqEditor)) {
  throw "No se encontro MPQEditor en: $MpqEditor"
}

if (-not (Test-Path $source)) {
  throw "No existe la fuente MPQ: $source"
}

New-Item -ItemType Directory -Force -Path $build | Out-Null
if (Test-Path $mpq) {
  $stamp = Get-Date -Format "yyyyMMdd_HHmmss"
  Copy-Item -LiteralPath $mpq -Destination "$mpq.backup_$stamp" -Force
  Remove-Item -LiteralPath $mpq -Force
}

& $MpqEditor new $mpq | Out-Null
& $MpqEditor add $mpq $source "Transmorph" /r | Out-Null
& $MpqEditor compact $mpq | Out-Null

Write-Host "MPQ creado: $mpq"
