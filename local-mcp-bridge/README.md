# Local Windows Workstation Bridge (`local-mcp-bridge`)

Connects **Cloud Firestore (`bridges/{bridgeId}/mcpJobs`)** in the `bridge-dragons-hackathon` Firebase Blaze project to a local **MicroStation 2026.2+ (`copilot mcpstart`)** desktop session on Windows—with a clean **`no-microstation-fallback`** mode when MicroStation is unavailable.

## Files

- `bridge-daemon.mjs` — Node ESM daemon that watches `bridges/{bridgeId}/mcpJobs` via Firestore `onSnapshot` (or `--poll`) and routes jobs through the `DesignSource` adapter (`MicroStationMcpAdapter` vs. `FallbackStubAdapter`).
- `mstn_ohl_street_rehab.py` — Safe MicroStation Python script for `000000000026334` (Ohl Street over Shenango River) following `.github/skills/microstation-mcp-safe-operations/SKILL.md`:
  - Uses only MicroStation bundled Python libraries (no external pip installs).
  - Main-thread only.
  - Backs up the active DGN via `DgnFile.DoSaveTo(...)` before any write.
  - Queries `before` model/level/element state before editing.
  - Wraps `CS3`/`CS4` color-coding (`NBE_CS4_DECAY`, `NBE_CS3_DECAY`) and conceptual H.R. 8870 rehab layers (`HR8870_REHAB_CONCEPT`) in an undoable `ITxnManager` transaction.
  - Avoids filesystem-capable key-ins and keeps `AUTO_SAVE = False` until human review.

## Usage (Windows PowerShell)

```powershell
$env:PATH = "C:\Program Files\nodejs;C:\Program Files\Git\cmd;$env:PATH"
cd local-mcp-bridge
& "C:\Program Files\nodejs\npm.cmd" install
```

### 1. Dry-Run / `no-microstation-fallback` Mode (No MicroStation or Firebase Credentials Required)

```powershell
& "C:\Program Files\nodejs\node.exe" bridge-daemon.mjs --dry-run --once
```

### 2. Live Firestore `mcpJobs` Watcher (With Service Account + MicroStation 2026.2+)

1. Open MicroStation 2026.2+ on Windows and run `copilot mcpstart` in the Key-in window.
2. Set `GOOGLE_APPLICATION_CREDENTIALS` (never commit the JSON key) and optional `MICROSTATION_MCP_URL`:

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\secrets\bridge-dragons-sa.json"
$env:BRIDGE_ID = "000000000026334"
& "C:\Program Files\nodejs\node.exe" bridge-daemon.mjs
```
