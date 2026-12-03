# Spec-Driven Development (SDD) Project Rules

This project follows the **Spec-Driven Development (SDD)** framework from [Creative-Futures-Hackathon](https://github.com/Luiz-felm/Creative-Futures-Hackathon/tree/main#spec-driven-development-sdd) using Spec Kit (`.specify/` and `.github/skills/speckit-*`).

## Current Project State: Adaptive Ideation (Pre-"Pencils Down")

- `PRD.md` is intentionally held in **`Draft`** while the team iterates on dragon definitions, the bridge dataset, MicroStation MCP connectivity, Unreal Engine + Bentley iTwin integration, graphic design/UX, and stack choices.
- New team materials should be placed in `intake/` (`intake/notes/`, `intake/dragons/`, `intake/design/`, `intake/datasets/`, `intake/research/`) or referenced from existing folders (such as `Voice Notes/`) and merged via `speckit-prd-intake` refreshes that preserve existing `PRD-###` IDs and append to the Decisions Log.
- **Do not** run `speckit-constitution`, `speckit-specify`, or start production app implementation until the team explicitly signals **"pencils down"** and confirms `PRD.md` as `Ready`.

## Required Workflow Order

- **Once per project:** Confirm root `PRD.md` -> Create project constitution (`.specify/memory/constitution.md`).
- **For each feature slice:** Specify (`spec.md`) -> Plan (`plan.md`) -> Tasks (`tasks.md`) -> Implement.

## Non-Negotiable Rules

1. **PRD First:** If root `PRD.md` does not exist, create and confirm it before deriving feature specs. Use `speckit-prd-intake` for existing source material/notes or `speckit-prd-create` for a plain-text idea.
2. **Respect PRD Status:** Read root `PRD.md` before specifying, planning, creating tasks, or implementing any feature. If `PRD.md` is still `Draft`, resolve blockers and obtain explicit user confirmation to mark it `Ready` before moving to constitution, specifying, planning, or implementation.
3. **Traceability:** Use only the confirmed scope of a `Ready` `PRD.md` (never treat proposed, open, or deferred requirements as approved). Every feature `spec.md` must link to root `PRD.md` and list the requirement IDs (`PRD-###`) it covers. Plans, tasks, and implementation must follow that traced scope and `.specify/memory/constitution.md`.
4. **Scope Changes:** If an artifact conflicts with `PRD.md` or a new decision changes product scope, surface the conflict immediately, confirm the change with the user, update `PRD.md` first, and reconcile affected feature artifacts before continuing.
5. **One Feature Slice at a Time:** Each `speckit-specify` cycle defines one small, independently testable/demoable vertical slice stored under `specs/<prefix>-<short-name>/` and tracked in `.specify/feature.json`.

## Spec Kit Skills Reference

All Spec Kit skills live in `.github/skills/` (registered for Antigravity via `.agents/skills.json`):

| Phase | Skill | Purpose |
| --- | --- | --- |
| 1. PRD | `speckit-prd-intake`, `speckit-prd-create` | Import existing notes/exports or create `PRD.md` from an idea |
| 2. Constitution | `speckit-constitution` | Establish project-wide principles in `.specify/memory/constitution.md` |
| 3. Specify | `speckit-specify`, `speckit-clarify` | Define one testable feature slice and resolve ambiguities |
| 4. Plan | `speckit-plan` | Produce technical implementation plan (`plan.md`) |
| 5. Tasks | `speckit-tasks` | Generate ordered work items (`tasks.md`) |
| 6. Implement | `speckit-implement` | Execute tasks and verify against acceptance criteria |
| Quality Gates | `speckit-checklist`, `speckit-analyze`, `speckit-converge` | Validate specs, cross-check artifacts, and reconcile code with spec |
