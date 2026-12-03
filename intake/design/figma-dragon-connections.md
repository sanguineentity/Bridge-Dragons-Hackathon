# Figma: Dragon Connections

**Status:** Intake (Pre-Pencils-Down). Not approved PRD scope.

- **Figma file:** <https://www.figma.com/design/8FpnlHR56jFZfAyQcwwQuo/Untitled?node-id=0-1&t=q35apS3d0nEhZxXe-1>
- **Page/node:** `0-1` (file name "Untitled", created 2026-12-03)
- **Related:** [`dragon-product/dragon-dsm-flow.json`](../../dragon-product/dragon-dsm-flow.json), [`dragon-product/REVIEW.md`](../../dragon-product/REVIEW.md), [`PRD.md`](../../PRD.md)

## What the Figma file currently shows

Only the public thumbnail could be inspected (the file needs a Figma session to open). It shows a moodboard, not a connection diagram:

- Dragon concept art and a card-game screenshot.
- A dark "Flight of Dragons" board mockup with dragons arranged around a central hub.
- A "Relay" style guide and component library.
- A light "Projects" table dashboard (desktop and mobile).

No dragon-to-dragon connections (tethers, arrows, a matrix) are visible. Please add them to the file or export them to this folder, then refresh this note.

## Dragon relationships: sanity check

The six bridge-repair dragons come from `dragon-dsm-flow.json`. That file defines no dependency matrix, so the table below is a **proposed** reading to check against the Figma connections. `A -> B` means B depends on A.

| Link | Reasoning | Verdict |
| --- | --- | --- |
| Funding -> Permits | Application fees and match funding precede approval | Plausible |
| Permits -> Funding | Many grants release money only after permits | Plausible, forms a ring of fire with the row above |
| Design <-> Permits | Permits need drawings; permit conditions force redesign | Ring of fire, expected |
| Design <-> Materials | Specs drive orders; availability forces substitutions | Ring of fire, expected |
| Funding -> Materials, Labor | Money releases orders and crews | Makes sense |
| Permits -> Labor, Schedule | No work starts before approval | Makes sense |
| Materials -> Schedule | Lead times set the timeline | Makes sense |
| Labor <-> Schedule | Crew availability and timeline constrain each other | Ring of fire, expected |
| Weather -> Labor, Materials delivery | Site conditions halt work and deliveries | Makes sense |
| Schedule -> Funding | Delays raise costs | Valid feedback loop |

**Observations**

1. No dragon is a free flyer here; every one of the six has links. If Figma shows a dragon with none, check it.
2. Schedule and Weather is one dragon but two concerns. Weather mostly acts as an external input, so consider whether it needs its own signal.
3. The flow forbids self-dependency and allows feedback loops, so every ring of fire above is valid.
4. **Roster mismatch:** `PRD.md` defines the Narrative Paradigm and Real-Time Toolsmith dragons (PRD-004, PRD-005), while the DSM flow uses six project-domain dragons (Funding, Permits, Design, Materials, Labor, Schedule and Weather). These are two different sets. The team should decide whether they coexist, for example project dragons as the data layer and PRD dragons as the interface layer, before pencils down.

## Open questions

- Which dragon set is canonical for the demo?
- Which of the links above are confirmed by the team?
- Where do the connections live: Figma, `intake/dragons/`, or the DSM matrix in the JSON?
