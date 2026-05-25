param(
  [string]$ItemDbc = "D:\Firestorm\WoW_335a_esES_patch_builder\PatchSource\DBFilesClient\Item.dbc",
  [Parameter(Mandatory = $true)]
  [int[]]$ItemId
)

$ErrorActionPreference = "Stop"
$bytes = [IO.File]::ReadAllBytes($ItemDbc)
$recordCount = [BitConverter]::ToInt32($bytes, 4)
$recordSize = [BitConverter]::ToInt32($bytes, 12)
$recordsStart = 20
$wanted = @{}
foreach ($id in $ItemId) { $wanted[$id] = $true }

for ($i = 0; $i -lt $recordCount; $i++) {
  $offset = $recordsStart + ($i * $recordSize)
  $id = [BitConverter]::ToInt32($bytes, $offset)
  if ($wanted.ContainsKey($id)) {
    $fields = @()
    for ($field = 0; $field -lt 8; $field++) {
      $fields += [BitConverter]::ToInt32($bytes, $offset + ($field * 4))
    }
    [pscustomobject]@{
      ItemId = $id
      Class = $fields[1]
      Subclass = $fields[2]
      DisplayId = $fields[5]
      InventoryType = $fields[6]
      Sheath = $fields[7]
      Fields = ($fields -join ",")
    }
  }
}
