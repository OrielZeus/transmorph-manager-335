param(
  [ValidateSet("A", "B", "C", "Lava")]
  [string]$Variant = "C",
  [string]$WowPath = "D:\Firestorm\Ultimate WotLK Warmanes",
  [string]$ProjectRoot = "D:\Firestorm\Transmorph"
)

$ErrorActionPreference = "Stop"

$csv = switch ($Variant) {
  "A" { Join-Path $ProjectRoot "data\replacements_variant_display_only.csv" }
  "B" { Join-Path $ProjectRoot "data\replacements_variant_2h_pose.csv" }
  "C" { Join-Path $ProjectRoot "data\replacements_variant_full_weapon.csv" }
  "Lava" { Join-Path $ProjectRoot "data\replacements_variant_lava_hammer.csv" }
}

Write-Host "Construyendo variante $Variant con $csv"
& powershell -ExecutionPolicy Bypass -File (Join-Path $ProjectRoot "tools\Build-VisualItemPatch.ps1") -ReplacementsCsv $csv | Out-Host
& powershell -ExecutionPolicy Bypass -File (Join-Path $ProjectRoot "tools\Install-Transmorph.ps1") -WowPath $WowPath | Out-Host
Write-Host "Variante $Variant instalada. Cierra WoW, borra Cache y vuelve a probar."
