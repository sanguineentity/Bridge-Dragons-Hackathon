# Spec-Driven Development (SDD) Project Rules

This project follows the **Spec-Driven Development (SDD)** framework from [Creative-Futures-Hackathon](https://github.com/Luiz-felm/Creative-Futures-Hackathon/tree/main#spec-driven-development-sdd) using Spec Kit (`.specify/` and `.github/skills/speckit-*`).

## Current Project State: Post-"Pencils Down" (`PRD.md` = `Ready`, Version `1.2`)

- **Version `1.2` Reconciled (`2026-12-03`):** Root [`PRD.md`](PRD.md) is **`Ready`** (`Version 1.2`), [`.specify/memory/constitution.md`](.specify/memory/constitution.md) is amended (`v1.1.0`), vertical slices `001-dragon-atlas-simulator` ([`specs/001-dragon-atlas-simulator/`](specs/001-dragon-atlas-simulator/)) and `002-dragon-flight-v1-1` ([`specs/002-dragon-flight-v1-1/`](specs/002-dragon-flight-v1-1/)) are implemented, and Version `1.2` slice `003-dragon-flight-v1-2` ([`specs/003-dragon-flight-v1-2/`](specs/003-dragon-flight-v1-2/)) is tracked in [`.specify/feature.json`](.specify/feature.json).
- **Confirmed Baseline Stack:** **StrataKit Viewer Shell + CesiumJS (`cesium@^1.148.1`)** in `web/` (serving `/` bounded `100dvh` simulator + `/hackathon-overview` document view), **`bridge-dragons-hackathon` on Firebase Blaze** (`firebase.json`, `functions/`, Firestore `The Ledger` + `mcpJobs`, Firebase Storage), and the **Local Windows Workstation Bridge** (`local-mcp-bridge/`) driving **MicroStation `2026.2+` MCP (`copilot mcpstart`)**.
- Any new materials arriving post-"pencils down" must still be staged in `intake/` first and reconciled into `PRD.md` and affected `specs/` artifacts before changing production code.

## Required Workflow Order

- **Once per project (Complete):** Confirm root `PRD.md` (`Ready`) -> Ratify project constitution (`.specify/memory/constitution.md`).
- **For each feature slice:** Specify (`spec.md`) -> Plan (`plan.md`) -> Tasks (`tasks.md`) -> Implement (`web/`, `functions/`, `local-mcp-bridge/`).

## Non-Negotiable Rules

1. **PRD First:** Root `PRD.md` is the canonical source of product scope. Never implement requirements not traced to `PRD.md`.
2. **Respect PRD Status & Constitution:** Check `PRD.md` (`Ready`) and `.specify/memory/constitution.md` before specifying, planning, creating tasks, or modifying production code.
3. **Traceability:** Use only the confirmed scope of `PRD.md` (`PRD-001`–`PRD-006` and `PRD-008`–`PRD-022`; `PRD-007` remains `Later`). Every feature `spec.md` must link to root `PRD.md` and list the `PRD-###` IDs it covers. Plans, tasks, and implementation must follow that traced scope and `.specify/memory/constitution.md`.
4. **Scope Changes:** If an artifact conflicts with `PRD.md` or a new decision changes product scope, surface the conflict immediately, confirm the change, update `PRD.md` first, and reconcile affected `specs/` artifacts before continuing.
5. **One Feature Slice at a Time:** Each `speckit-specify` cycle defines one independently testable/demoable vertical slice stored under `specs/<prefix>-<short-name>/` and tracked in `.specify/feature.json`.

## Spec Kit Skills Reference

All Spec Kit skills live in `.github/skills/` (registered for Antigravity via `.agents/skills.json`):

| Phase | Skill | Purpose |
| --- | --- | --- |
| 1. PRD | `speckit-prd-intake`, `speckit-prd-create` | Import existing notes/exports or create/refresh `PRD.md` |
| 2. Constitution | `speckit-constitution` | Maintain project-wide principles in `.specify/memory/constitution.md` |
| 3. Specify | `speckit-specify`, `speckit-clarify` | Define one testable feature slice and resolve ambiguities |
| 4. Plan | `speckit-plan` | Produce technical implementation plan (`plan.md`) |
| 5. Tasks | `speckit-tasks` | Generate ordered work items (`tasks.md`) |
| 6. Implement | `speckit-implement` | Execute tasks and verify against acceptance criteria |
| Quality Gates | `speckit-checklist`, `speckit-analyze`, `speckit-converge` | Validate specs, cross-check artifacts, and reconcile code with spec |
