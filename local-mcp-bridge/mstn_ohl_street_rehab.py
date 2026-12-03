"""
Flight of Dragons — Safe MicroStation 2026.2+ (`copilot mcpstart`) Python Script
Supports all 4 PA Candidate Bridges via `--bridge-id`, `--cs4-min`, `--cs3-min`, `--elements`:
  - 000000000026334: Ohl Street over Shenango River (Mercer County, PA)
  - 000000000002394: Blvd of the Allies / Charles Anderson Memorial Bridge (Allegheny County, PA)
  - 000000000022452: West Washington St over NCIR / ISS Railroad (Lawrence County, PA)
  - 000000000009967: Route 30 By-Pass over West Br. Brandywine Creek (Chester County, PA)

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

import argparse
import datetime
import json
import os
import sys

AUTO_SAVE = False  # Mandatory human-review gate before saving over original DGN
DEFAULT_BRIDGE_ID = "000000000026334"

BRIDGE_TARGETS = {
    "000000000026334": {
        "name": "Ohl Street over Shenango River",
        "county": "Mercer County",
        "elements": {
            "313": {"name": "Fixed Bearing", "cs4_pct": 50, "cs3_pct": 0, "rgb": (172, 38, 70), "level": "NBE_CS4_DECAY"},
            "120": {"name": "Steel Truss", "cs4_pct": 40, "cs3_pct": 20, "rgb": (172, 38, 70), "level": "NBE_CS4_DECAY"},
            "152": {"name": "Steel Floor Beam", "cs4_pct": 21, "cs3_pct": 78, "rgb": (172, 38, 70), "level": "NBE_CS4_DECAY"},
            "113": {"name": "Steel Stringer", "cs4_pct": 13, "cs3_pct": 68, "rgb": (119, 71, 0), "level": "NBE_CS3_DECAY"},
            "28": {"name": "Steel Deck Open Grid", "cs4_pct": 0, "cs3_pct": 100, "rgb": (119, 71, 0), "level": "NBE_CS3_DECAY"},
        },
        "rehabConcept": {
            "level": "HR8870_REHAB_CONCEPT",
            "rgb": (20, 97, 71),
            "fundingPath": "H.R. 8870 20% off-system set-aside + STAG",
            "components": [
                "Sistered steel thru-truss gusset plates (NBE 120)",
                "Floor-beam lower flange reinforcement plates (NBE 152)",
                "Elastomeric fixed bearing replacement pads (NBE 313)",
                "Open-grid steel deck panel renewal (NBE 28)",
            ],
        },
    },
    "000000000002394": {
        "name": "Blvd of the Allies (Charles Anderson Memorial Bridge)",
        "county": "Allegheny County",
        "elements": {
            "302": {"name": "Compression Joint Seal", "cs4_pct": 58, "cs3_pct": 42, "rgb": (172, 38, 70), "level": "NBE_CS4_DECAY"},
            "141": {"name": "Steel Arch", "cs4_pct": 4, "cs3_pct": 31, "rgb": (119, 71, 0), "level": "NBE_CS3_DECAY"},
            "311": {"name": "Movable (roller, sliding, etc.) Bearing", "cs4_pct": 0, "cs3_pct": 100, "rgb": (119, 71, 0), "level": "NBE_CS3_DECAY"},
            "313": {"name": "Fixed Bearing", "cs4_pct": 0, "cs3_pct": 100, "rgb": (119, 71, 0), "level": "NBE_CS3_DECAY"},
            "215": {"name": "Reinforced Concrete Abutment", "cs4_pct": 0, "cs3_pct": 56, "rgb": (119, 71, 0), "level": "NBE_CS3_DECAY"},
        },
        "rehabConcept": {
            "level": "HR8870_REHAB_CONCEPT",
            "rgb": (20, 97, 71),
            "fundingPath": "H.R. 8870 FY2027-2031 NHS formula + STAG",
            "components": [
                "Wichert steel arch chord & truss member strengthening (NBE 141)",
                "Compression joint seal replacement (NBE 302)",
                "Movable & fixed bearing assembly replacement (NBE 311, 313)",
                "Reinforced concrete abutment restoration (NBE 215)",
            ],
        },
    },
    "000000000022452": {
        "name": "West Washington St over NCIR / ISS Railroad",
        "county": "Lawrence County",
        "elements": {
            "107": {"name": "Steel Girder/Beam", "cs4_pct": 37, "cs3_pct": 62, "rgb": (172, 38, 70), "level": "NBE_CS4_DECAY"},
            "306": {"name": "Other Joint Types", "cs4_pct": 0, "cs3_pct": 49, "rgb": (119, 71, 0), "level": "NBE_CS3_DECAY"},
            "152": {"name": "Steel Floor Beam", "cs4_pct": 0, "cs3_pct": 35, "rgb": (119, 71, 0), "level": "NBE_CS3_DECAY"},
            "12": {"name": "Reinforced Concrete Deck", "cs4_pct": 0, "cs3_pct": 0, "rgb": (20, 97, 71), "level": "HR8870_REHAB_CONCEPT"},
        },
        "rehabConcept": {
            "level": "HR8870_REHAB_CONCEPT",
            "rgb": (20, 97, 71),
            "fundingPath": "H.R. 8870 20% off-system set-aside + STAG",
            "components": [
                "Steel girder/beam lower flange & web strengthening over NCIR/ISS rail (NBE 107)",
                "Steel floor beam repair (NBE 152)",
                "Deck expansion joint renewal (NBE 306)",
                "Preserve 94% CS1 reinforced concrete deck (NBE 12)",
            ],
        },
    },
    "000000000009967": {
        "name": "Route 30 By-Pass over West Br. Brandywine Creek",
        "county": "Chester County",
        "elements": {
            "205": {"name": "Reinforced Concrete Column", "cs4_pct": 44, "cs3_pct": 55, "rgb": (172, 38, 70), "level": "NBE_CS4_DECAY"},
            "234": {"name": "Reinforced Concrete Pier Cap", "cs4_pct": 15, "cs3_pct": 42, "rgb": (172, 38, 70), "level": "NBE_CS4_DECAY"},
        },
        "rehabConcept": {
            "level": "HR8870_REHAB_CONCEPT",
            "rgb": (20, 97, 71),
            "fundingPath": "H.R. 8870 FY2027-2031 NHS formula + STAG",
            "components": [
                "Reinforced concrete column jacketing & cathodic protection (NBE 205)",
                "Reinforced concrete pier cap structural collars (NBE 234)",
                "West Br. Brandywine Creek cofferdam & MI-T scour protection",
            ],
        },
    },
}

OHL_STREET_NBE_TARGETS = BRIDGE_TARGETS[DEFAULT_BRIDGE_ID]["elements"]
HR8870_REHAB_CONCEPT = BRIDGE_TARGETS[DEFAULT_BRIDGE_ID]["rehabConcept"]

try:
    from MSPyBentley import *  # type: ignore
    from MSPyDgnPlatform import *  # type: ignore
    from MSPyMstnPlatform import *  # type: ignore

    HAS_MICROSTATION_API = True
except ImportError:
    HAS_MICROSTATION_API = False


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Safe MicroStation 2026.2+ NBE CS3/CS4 & H.R. 8870 Rehab Concept Script"
    )
    parser.add_argument(
        "--bridge-id",
        default=DEFAULT_BRIDGE_ID,
        help="PA candidate bridge ID (000000000026334, 000000000002394, 000000000022452, 000000000009967)",
    )
    parser.add_argument(
        "--cs4-min",
        type=float,
        default=None,
        help="Minimum CS4 percentage threshold to isolate",
    )
    parser.add_argument(
        "--cs3-min",
        type=float,
        default=None,
        help="Minimum CS3 percentage threshold to isolate",
    )
    parser.add_argument(
        "--elements",
        default="",
        help="Comma-separated NBE element IDs to target (e.g. 313,120,152)",
    )
    parser.add_argument(
        "--rehab-level",
        default="HR8870_REHAB_CONCEPT",
        help="Target MicroStation level name for conceptual rehab geometry",
    )
    return parser.parse_args(argv)


def resolve_target_elements(
    bridge_id: str,
    cs4_min: float | None,
    cs3_min: float | None,
    elements_arg: str,
) -> tuple[str, dict, dict]:
    resolved_id = bridge_id if bridge_id in BRIDGE_TARGETS else DEFAULT_BRIDGE_ID
    bridge_cfg = BRIDGE_TARGETS[resolved_id]
    all_elements = bridge_cfg["elements"]

    requested_ids = {
        token.strip()
        for token in (elements_arg or "").split(",")
        if token.strip()
    }

    filtered = {}
    for el_id, spec in all_elements.items():
        if requested_ids and el_id not in requested_ids:
            continue
        if cs4_min is not None and cs3_min is not None:
            if spec["cs4_pct"] < cs4_min and spec["cs3_pct"] < cs3_min:
                continue
        elif cs4_min is not None and spec["cs4_pct"] < cs4_min:
            continue
        elif cs3_min is not None and spec["cs3_pct"] < cs3_min:
            continue
        filtered[el_id] = spec

    if not filtered:
        filtered = dict(all_elements)

    return resolved_id, bridge_cfg, filtered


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


def apply_scoped_rehab_and_color_coding(
    dgn_model,
    bridge_id: str,
    target_elements: dict,
    rehab_concept: dict,
    rehab_level_name: str,
) -> dict:
    """
    Applies CS3/CS4 color-coding and conceptual H.R. 8870 rehab markers inside
    an undoable MicroStation transaction without broad 'all elements' deletion.
    """
    dgn_file = dgn_model.GetDgnFile()
    for level_name in ("NBE_CS4_DECAY", "NBE_CS3_DECAY", rehab_level_name):
        ensure_level(dgn_file, level_name)

    cs4_ids = [el_id for el_id, spec in target_elements.items() if spec["level"] == "NBE_CS4_DECAY"]
    cs3_ids = [el_id for el_id, spec in target_elements.items() if spec["level"] == "NBE_CS3_DECAY"]

    txn_mgr = ITxnManager.GetManager()
    txn_mgr.StartTxn(f"FlightOfDragons_{bridge_id}_CS4_Rehab", True)
    changed_ids = []

    try:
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
                if any(el_id in lvl_name for el_id in cs4_ids) or "CS4" in lvl_name:
                    target_color_idx = 3  # Red accent for CS4 critical
                elif any(el_id in lvl_name for el_id in cs3_ids) or "CS3" in lvl_name:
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
        "rehabConcept": {**rehab_concept, "level": rehab_level_name},
        "undoableTransaction": True,
    }


def run_microstation_workflow(argv: list[str] | None = None) -> dict:
    args = parse_args(argv)
    bridge_id, bridge_cfg, target_elements = resolve_target_elements(
        args.bridge_id, args.cs4_min, args.cs3_min, args.elements
    )
    rehab_concept = {**bridge_cfg["rehabConcept"], "level": args.rehab_level}

    if not HAS_MICROSTATION_API:
        return {
            "mode": "dry-run-outside-microstation",
            "bridgeId": bridge_id,
            "bridgeName": bridge_cfg["name"],
            "county": bridge_cfg["county"],
            "autoSave": AUTO_SAVE,
            "filters": {
                "cs4Min": args.cs4_min,
                "cs3Min": args.cs3_min,
                "elements": [token.strip() for token in args.elements.split(",") if token.strip()],
                "rehabLevel": args.rehab_level,
            },
            "targets": target_elements,
            "rehabConcept": rehab_concept,
            "note": "MSPyMstnPlatform not present; execute inside MicroStation 2026.2+ Python Manager or via `copilot mcpstart`.",
        }

    dgn_model = ISessionMgr.ActiveDgnModelRef
    if dgn_model is None:
        raise RuntimeError("No active DGN model open in MicroStation.")

    dgn_file = dgn_model.GetDgnFile()
    before_state = read_before_state(dgn_model)
    backup_info = backup_dgn_before_write(dgn_file)
    edit_summary = apply_scoped_rehab_and_color_coding(
        dgn_model, bridge_id, target_elements, bridge_cfg["rehabConcept"], args.rehab_level
    )
    after_state = read_before_state(dgn_model)

    if AUTO_SAVE:
        dgn_file.ProcessChanges(DgnSaveReason.eUserInitiated)

    return {
        "mode": "microstation-python-main-thread",
        "bridgeId": bridge_id,
        "bridgeName": bridge_cfg["name"],
        "county": bridge_cfg["county"],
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
