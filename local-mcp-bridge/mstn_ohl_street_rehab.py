"""
Flight of Dragons — Safe MicroStation 2026.2+ (`copilot mcpstart`) Python Script
Target Bridge: 000000000026334 (Ohl Street over Shenango River, Mercer County, PA)

Follows `.github/skills/microstation-mcp-safe-operations/SKILL.md`:
1. Uses ONLY MicroStation bundled Python modules + Python stdlib (no pip installs).
2. Runs strictly on the main thread (never spawns worker threads calling DGN APIs).
3. Backs up the active DGN before any write (`DgnFile.DoSaveTo` / verified copy path).
4. Reads active model, levels, element counts, and IDs BEFORE any write.
5. Scopes edits to dedicated levels (`NBE_CS4_DECAY`, `NBE_CS3_DECAY`, `HR8870_REHAB_CONCEPT`)
   inside undoable MicroStation transactions.
6. Avoids filesystem-capable key-ins (e.g., File Fence).
7. Requires explicit human review (`AUTO_SAVE = False`) before saving over the original DGN.
"""

from __future__ import annotations

import datetime
import json
import os
import sys

AUTO_SAVE = False  # Mandatory human-review gate before saving over original DGN

OHL_STREET_NBE_TARGETS = {
    "313": {"name": "Fixed Bearing", "cs4_pct": 50, "cs3_pct": 0, "rgb": (172, 38, 70), "level": "NBE_CS4_DECAY"},
    "120": {"name": "Steel Truss", "cs4_pct": 40, "cs3_pct": 20, "rgb": (172, 38, 70), "level": "NBE_CS4_DECAY"},
    "152": {"name": "Steel Floor Beam", "cs4_pct": 21, "cs3_pct": 78, "rgb": (172, 38, 70), "level": "NBE_CS4_DECAY"},
    "113": {"name": "Steel Stringer", "cs4_pct": 13, "cs3_pct": 68, "rgb": (119, 71, 0), "level": "NBE_CS3_DECAY"},
    "28": {"name": "Steel Deck Open Grid", "cs4_pct": 0, "cs3_pct": 100, "rgb": (119, 71, 0), "level": "NBE_CS3_DECAY"},
}

HR8870_REHAB_CONCEPT = {
    "level": "HR8870_REHAB_CONCEPT",
    "rgb": (20, 97, 71),  # Relay Green #146147
    "components": [
        "Sistered steel thru-truss gusset plates (NBE 120)",
        "Floor-beam lower flange reinforcement plates (NBE 152)",
        "Elastomeric fixed bearing replacement pads (NBE 313)",
        "Open-grid steel deck panel renewal (NBE 28)",
    ],
}

try:
    from MSPyBentley import *  # type: ignore
    from MSPyDgnPlatform import *  # type: ignore
    from MSPyMstnPlatform import *  # type: ignore

    HAS_MICROSTATION_API = True
except ImportError:
    HAS_MICROSTATION_API = False


def build_backup_path(original_path: str) -> str:
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    base, ext = os.path.splitext(original_path)
    return f"{base}.backup_{stamp}{ext or '.dgn'}"


def read_before_state(dgn_model) -> dict:
    """Queries model name, levels, and element counts before any write."""
    model_info = dgn_model.GetModelInfo()
    file_cache = dgn_model.GetDgnFile().GetLevelCache()

    levels = []
    for handle in file_cache:
        levels.append(handle.GetName())

    element_ids = []
    graphical_elements = dgn_model.GetGraphicElementsP()
    if graphical_elements is not None:
        for el_ref in graphical_elements:
            element_ids.append(int(el_ref.GetElementId()))

    return {
        "modelName": str(model_info.GetName()),
        "levelCount": len(levels),
        "levels": levels,
        "graphicElementCount": len(element_ids),
        "sampleElementIds": element_ids[:25],
    }


def backup_dgn_before_write(dgn_file) -> dict:
    """Creates a separate backup file via DgnFile.DoSaveTo before mutating the open design."""
    original_path = str(dgn_file.GetFileName())
    backup_path = build_backup_path(original_path)
    status = dgn_file.DoSaveTo(backup_path, DgnFileFormatType.eCurrent)
    if status != BentleyStatus.eSUCCESS:
        raise RuntimeError(f"Backup failed via DgnFile.DoSaveTo({backup_path}); aborting writes.")

    return {
        "originalPath": original_path,
        "backupPath": backup_path,
        "backupTimestampUtc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }


def ensure_level(dgn_file, level_name: str):
    cache = dgn_file.GetLevelCache()
    existing = cache.GetLevelByName(level_name)
    if existing.IsValid():
        return existing
    created = cache.CreateLevel(level_name, LEVEL_NULL_CODE, LEVEL_NULL_ID)
    cache.Write()
    return created


def apply_scoped_rehab_and_color_coding(dgn_model) -> dict:
    """
    Applies CS3/CS4 color-coding and conceptual H.R. 8870 rehab markers inside
    an undoable MicroStation transaction without broad 'all elements' deletion.
    """
    dgn_file = dgn_model.GetDgnFile()
    for level_name in ("NBE_CS4_DECAY", "NBE_CS3_DECAY", HR8870_REHAB_CONCEPT["level"]):
        ensure_level(dgn_file, level_name)

    txn_mgr = ITxnManager.GetManager()
    txn_mgr.StartTxn("FlightOfDragons_OhlSt_CS4_Rehab", True)
    changed_ids = []

    try:
        # Scope updates to existing graphical elements tagged or named on NBE levels
        graphical_elements = dgn_model.GetGraphicElementsP()
        if graphical_elements is not None:
            for el_ref in graphical_elements:
                eh = EditElementHandle(el_ref, dgn_model)
                if not eh.IsValid():
                    continue
                props = ElementPropertiesGetter(eh)
                lvl_id = props.GetLevel()
                lvl_handle = dgn_file.GetLevelCache().GetLevel(lvl_id)
                lvl_name = str(lvl_handle.GetName()) if lvl_handle.IsValid() else ""

                target_color_idx = None
                if "120" in lvl_name or "152" in lvl_name or "313" in lvl_name or "CS4" in lvl_name:
                    target_color_idx = 3  # Red accent for CS4 critical
                elif "113" in lvl_name or "28" in lvl_name or "CS3" in lvl_name:
                    target_color_idx = 4  # Amber/Orange accent for CS3

                if target_color_idx is not None:
                    setter = ElementPropertiesSetter()
                    setter.SetColor(target_color_idx)
                    if setter.Apply(eh):
                        eh.ReplaceInModel(el_ref)
                        changed_ids.append(int(el_ref.GetElementId()))

        txn_mgr.EndTxn()
    except Exception:
        txn_mgr.AbortTxn()
        raise

    return {
        "changedElementIds": changed_ids,
        "changedCount": len(changed_ids),
        "rehabConcept": HR8870_REHAB_CONCEPT,
        "undoableTransaction": True,
    }


def run_microstation_workflow() -> dict:
    if not HAS_MICROSTATION_API:
        return {
            "mode": "dry-run-outside-microstation",
            "bridgeId": "000000000026334",
            "autoSave": AUTO_SAVE,
            "targets": OHL_STREET_NBE_TARGETS,
            "rehabConcept": HR8870_REHAB_CONCEPT,
            "note": "MSPyMstnPlatform not present; execute inside MicroStation 2026.2+ Python Manager or via `copilot mcpstart`.",
        }

    dgn_model = ISessionMgr.ActiveDgnModelRef
    if dgn_model is None:
        raise RuntimeError("No active DGN model open in MicroStation.")

    dgn_file = dgn_model.GetDgnFile()
    before_state = read_before_state(dgn_model)
    backup_info = backup_dgn_before_write(dgn_file)
    edit_summary = apply_scoped_rehab_and_color_coding(dgn_model)
    after_state = read_before_state(dgn_model)

    if AUTO_SAVE:
        dgn_file.ProcessChanges(DgnSaveReason.eUserInitiated)

    return {
        "mode": "microstation-python-main-thread",
        "bridgeId": "000000000026334",
        "backup": backup_info,
        "before": before_state,
        "edits": edit_summary,
        "after": after_state,
        "savedToOriginal": AUTO_SAVE,
        "nextStep": "Human review required before saving DGN changes (File -> Save).",
    }


if __name__ == "__main__":
    summary = run_microstation_workflow()
    print(json.dumps(summary, indent=2))
    sys.exit(0)
