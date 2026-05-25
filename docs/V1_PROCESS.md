# Transmorph V1 Process

V1 modifica apariencias de items por ID usando DBC/MPQ local.

## Flujo estable

1. Editar `data/replacements.csv`.
2. Construir patch grafico completo:

```powershell
powershell -ExecutionPolicy Bypass -File D:\Firestorm\Transmorph\tools\Update-Transmorph.ps1 -Action build
```

3. Instalar:

```powershell
powershell -ExecutionPolicy Bypass -File D:\Firestorm\Transmorph\tools\Update-Transmorph.ps1 -Action install -ClearCache
```

4. O hacer todo junto:

```powershell
powershell -ExecutionPolicy Bypass -File D:\Firestorm\Transmorph\tools\Update-Transmorph.ps1 -Action update -ClearCache
```

## Rollback

```powershell
powershell -ExecutionPolicy Bypass -File D:\Firestorm\Transmorph\tools\Update-Transmorph.ps1 -Action rollback -ClearCache
```

## Desactivar patch

```powershell
powershell -ExecutionPolicy Bypass -File D:\Firestorm\Transmorph\tools\Update-Transmorph.ps1 -Action disable -ClearCache
```

## Estado

```powershell
powershell -ExecutionPolicy Bypass -File D:\Firestorm\Transmorph\tools\Update-Transmorph.ps1 -Action status
```

## CSV

Columnas actuales:

```csv
enabled,sourceItemId,visualItemId,slot,copyDisplayId,copyInventoryType,copySheath,note
```

Para V1 usamos `Build-VisualGraphicsPatch.ps1`, que siempre trabaja con:

- `Item.dbc`
- `ItemDisplayInfo.dbc`

Esto evita el problema donde el cambio se veia en bolsa/tooltip pero no en el modelo 3D.

## V2

Monturas, criaturas y modelos no-equipo deben tratarse despues. Probablemente usan otros DBC y rutas de modelos distintas.
