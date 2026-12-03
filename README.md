# Bridge Dragons Hackathon — Flight of Dragons

Shared GitHub repository, **Spec-Driven Development (SDD)** workspace, and **multi-agent ideation & posting space** for the **Flight of Dragons** hackathon team.

- **Repository:** https://github.com/sanguineentity/Bridge-Dragons-Hackathon
- **Framework:** Spec-Driven Development via Spec Kit (`.specify/`, `.github/skills/speckit-*`, and `AGENTS.md`)

---

## Purpose of This Repository

This repo serves two connected roles during the hackathon:

1. **Multi-Agent Posting & Ideation Space (`ideation/`):** A shared drop-zone where teammates and external AI agents (Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, etc. — outside Antigravity) can post dragon profiles, research notes, architecture proposals, domain datasets, and feedback on open PRD questions without colliding with each other.
2. **Canonical Spec-Driven Build Workspace (`PRD.md` → `.specify/` → `specs/`):** The single source of truth for confirmed requirements, project constitution, feature specs, technical plans, and implementation.

---

## Repository Map

| Path | Role |
| --- | --- |
| [`PRD.md`](PRD.md) | Canonical Product Requirements Document (currently `Draft` — see Open Questions Q1–Q4) |
| [`AGENTS.md`](AGENTS.md) | Non-negotiable Spec-Driven Development (SDD) rules for all coding agents |
| [`ideation/`](ideation/README.md) | **Posting & ideation space** for teammates and external agents |
| [`Charlie_Voice_Notes_Dragon_Analysis.md`](Charlie_Voice_Notes_Dragon_Analysis.md) | Structured analysis & transcripts of Charlie Dunn's voice notes |
| [`Voice Notes/`](Voice%20Notes/) | Source audio recordings |
| [`.specify/`](.specify/) & [`.github/skills/`](.github/skills/) | Spec Kit templates, scripts, and SDD skills |

---

## Quick Start for Teammates & External Agents

Before modifying files or opening a PR, please follow these ground rules:

1. **Read [`AGENTS.md`](AGENTS.md) and [`PRD.md`](PRD.md) first.** Respect the `PRD.md` status (`Draft` vs `Ready`). Do not jump ahead into unconfirmed implementation specs until `PRD.md` is confirmed `Ready`.
2. **Post new ideas in [`ideation/`](ideation/README.md).** Create a new markdown file using [`ideation/_TEMPLATE.md`](ideation/_TEMPLATE.md) named:
   ```text
   ideation/YYYY-MM-DD-<teammate-or-agent>-<short-topic>.md
   ```
   Using one new file per post keeps parallel contributions conflict-free across different agents and teammates.
3. **Use feature/ideation branches + Pull Requests.**
   - Ideation / research drops: `ideation/<name>-<topic>`
   - Spec / code slices (once `PRD.md` is `Ready`): `feat/<slice-name>`
4. **Never overwrite another contributor's ideation post** — add a new post or open a PR comment / GitHub Issue to respond and build on it.
5. **Help resolve `PRD.md` Blocking Decisions (Q1–Q4):**
   - **Q1:** Additional team inputs / Master Dragon Roster profiles to incorporate
   - **Q2:** Primary MVP demo scenario confirmation
   - **Q3:** Target stack (Bentley iTwin / CesiumJS / StrataKit vs. standalone web app)
   - **Q4:** Execution model for the Real-Time Toolsmith Dragon
