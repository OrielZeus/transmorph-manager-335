# Transmorph Manager 3.3.5

Transmorph Manager is an offline visual patch manager for World of Warcraft 3.3.5.
It builds local MPQ patches that replace item appearances by item ID without changing server data, stats, damage, spells, cooldowns, or gameplay rules.

Creator: **Elmer Orihuela**

## What It Does

- Reads a CSV list of visual replacements.
- Patches `Item.dbc` and `ItemDisplayInfo.dbc`.
- Builds `PATCH-Z.MPQ`.
- Installs the patch into a selected WoW 3.3.5 folder.
- Creates backups and rollback state.
- Provides a local Windows HTA manager with buttons, tables, Wowhead links, slot dropdowns, cache cleanup, rollback, and disable actions.

## What It Does Not Do

- It does not modify the server.
- It does not change item stats, damage, cooldowns, spells, or combat behavior.
- It does not inject memory or automate Cheat Engine behavior.
- It does not provide per-character server-side transmogrification.

## Requirements

- Windows.
- World of Warcraft 3.3.5 client.
- Ladik's `MPQEditor.exe`.
- Extracted base DBC files:
  - `Item.dbc`
  - `ItemDisplayInfo.dbc`

The default project paths assume this local workspace:

```text
D:\Firestorm\Transmorph
D:\Firestorm\WoW_335a_esES_patch_builder\PatchSource\DBFilesClient
D:\Firestorm\Ultimate WotLK Warmanes
```

You can edit the paths inside the manager or scripts.

## Quick Start

Open:

```text
app\TransmorphManager.hta
```

Then:

1. Select your WoW folder.
2. Load or edit `data\replacements.csv`.
3. Add visual replacements.
4. Click **Guardar CSV**.
5. Close WoW completely.
6. Click **Aplicar cambios**.
7. Start WoW again and test the affected items.

## CSV Format

```csv
enabled,sourceItemId,sourceName,sourceUrl,visualItemId,visualName,visualUrl,slot,copyDisplayId,copyInventoryType,copySheath,note
true,10797,Sopla Fuego,https://www.wowhead.com/wotlk/item=10797,36942,Frostmourne,https://www.wowhead.com/wotlk/item=36942,main,true,false,false,Sopla Fuego uses Frostmourne visuals
```

Important columns:

- `sourceItemId`: item you actually have.
- `visualItemId`: item whose appearance will be copied.
- `slot`: equipment slot, selected in the manager.
- `copyDisplayId`: normally `true`.
- `copyInventoryType` and `copySheath`: usually `false` for safer visual-only replacements.

## Commands

Build only:

```powershell
powershell -ExecutionPolicy Bypass -File tools\Update-Transmorph.ps1 -Action build
```

Build and install:

```powershell
powershell -ExecutionPolicy Bypass -File tools\Update-Transmorph.ps1 -Action update -ClearCache
```

Rollback:

```powershell
powershell -ExecutionPolicy Bypass -File tools\Update-Transmorph.ps1 -Action rollback -ClearCache
```

Disable:

```powershell
powershell -ExecutionPolicy Bypass -File tools\Update-Transmorph.ps1 -Action disable -ClearCache
```

Status:

```powershell
powershell -ExecutionPolicy Bypass -File tools\Update-Transmorph.ps1 -Action status
```

## Addon

The included `TransmorphLite` addon is a helper for IDs and local profile commands. The visual patch itself is handled by the MPQ/DBC workflow.

Useful in-game command:

```text
/tm ids
```

This prints the real item IDs currently equipped by the character.

## Version

Current release: **1.0000**

## Release Notes

See [CHANGELOG.md](CHANGELOG.md).
