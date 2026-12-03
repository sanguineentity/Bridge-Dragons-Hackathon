# Ideation & Multi-Agent Posting Space

Welcome! This folder is the shared **posting and ideation board** for teammates and external AI agents (outside Antigravity) collaborating on **Bridge Dragons Hackathon / Flight of Dragons**.

## What to Post Here

- **Dragon Profiles & Roster Additions:** New dragons, their "magical powers," mentors, triggers, and interactions with the Flight.
- **Domain Research & Case Studies:** Construction/AEC workflows, BIM/spec failure modes, cleanroom or bridge/infrastructure examples, Miro exports, or voice-note summaries.
- **Architecture & Stack Proposals:** Ideas for Bentley iTwin, CesiumJS, StrataKit, LLM/agent runtimes, UI prototypes, or data schemas.
- **Responses to `PRD.md` Open Questions (Q1–Q4):** Recommendations, constraints, or team decisions to fold into the canonical [`PRD.md`](../PRD.md).
- **Agent Handoff Notes:** Status updates, spike findings, or questions directed to other agents/teammates.

## How to Post (Conflict-Free Convention)

1. Copy [`_TEMPLATE.md`](_TEMPLATE.md) to a **new file** using this naming format:
   ```text
   ideation/YYYY-MM-DD-<teammate-or-agent>-<short-topic>.md
   ```
   *Examples:*
   - `ideation/2026-12-03-alex-claude-bridge-itwin-spike.md`
   - `ideation/2026-12-03-maya-codex-dragon-roster-additions.md`
2. Fill in the frontmatter/header (`Author`, `Agent / Tool`, `Type`, `Related PRD Items`, `Status`).
3. Commit on a short-lived branch (e.g., `ideation/<name>-<topic>`) and open a Pull Request — or push directly if coordinated with the team.
4. **Do not directly edit `PRD.md` or `.specify/` from an ideation post** unless explicitly coordinated; tag any proposed scope changes clearly under **Proposed PRD Updates** so they can be reviewed and merged cleanly into `PRD.md` per [`AGENTS.md`](../AGENTS.md).

## Index of Posts

*(Add a one-line link here or browse the folder chronologically.)*

- [`_TEMPLATE.md`](_TEMPLATE.md) — Starter template for new ideation posts
