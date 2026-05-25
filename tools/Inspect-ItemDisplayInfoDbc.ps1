param(
  [string]$ItemDisplayInfoDbc = "D:\Firestorm\WoW_335a_esES_patch_builder\PatchSource\DBFilesClient\ItemDisplayInfo.dbc",
  [Parameter(Mandatory = $true)]
  [int[]]$DisplayId
)

$ErrorActionPreference = "Stop"
$bytes = [IO.File]::ReadAllBytes($ItemDisplayInfoDbc)
$recordCount = [BitConverter]::ToInt32($bytes, 4)
$fieldCount = [BitConverter]::ToInt32($bytes, 8)
$recordSize = [BitConverter]::ToInt32($bytes, 12)
$recordsStart = 20
$wanted = @{}
foreach ($id in $DisplayId) { $wanted[$id] = $true }

for ($i = 0; $i -lt $recordCount; $i++) {
  $offset = $recordsStart + ($i * $recordSize)
  $id = [BitConverter]::ToInt32($bytes, $offset)
  if ($wanted.ContainsKey($id)) {
    $fields = @()
    for ($field = 0; $field -lt $fieldCount; $field++) {
      $fields += [BitConverter]::ToInt32($bytes, $offset + ($field * 4))
    }
    [pscustomobject]@{
      DisplayId = $id
      FieldCount = $fieldCount
      RecordSize = $recordSize
      FirstFields = (($fields | Select-Object -First 12) -join ",")
    }
  }
}
