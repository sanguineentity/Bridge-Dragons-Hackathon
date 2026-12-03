# Figma: Dragon Connections

**Status:** Intake (Pre-Pencils-Down). Not approved PRD scope.

- **Figma file:** <https://www.figma.com/design/8FpnlHR56jFZfAyQcwwQuo/Untitled?node-id=0-1&t=q35apS3d0nEhZxXe-1> ("Untitled", Page 1, last modified 2026-12-03 18:02 UTC)
- **Pulled via:** Figma REST API (file tree, node properties, PNG export). Values below are exact, read from node data, not estimated.
- **Related:** [`dragon-product/dragon-dsm-flow.json`](../../dragon-product/dragon-dsm-flow.json), [`dragon-product/REVIEW.md`](../../dragon-product/REVIEW.md), [`PRD.md`](../../PRD.md)

## Files saved here

| File | Contents |
| --- | --- |
| [`figma-flight-of-dragons.png`](figma-flight-of-dragons.png) | "Flight of Dragons" frame (Atlas network view) |
| [`figma-color-roles.png`](figma-color-roles.png) | "Color roles" frame (Relay design system) |
| [`figma-moodboard-thumbnail.png`](figma-moodboard-thumbnail.png) | Earlier public thumbnail of the whole page |

## Page contents

Page 1 holds four frames plus two reference images:

1. **Color roles**: Relay semantic color palette.
2. **Projects (Desktop and Mobile)**: cream/orange dashboard with header, overview cards and project directory.
3. **Flight of Dragons** (node `3:145`): "The Dragon Atlas" network view, concept v0.1 "Topology Study", tagged "Early concept" with "Illustrative roles". Contains the masthead, concept intro, network battlefield, persona inspector and flow legend.
4. Two image rectangles (`image 1`, `image 2`): dragon art and a card-game screenshot.

## Dragon connections (the Atlas network)

Subtitle: "A living map of how stakeholders share, act on, and return information." The header says **4 stakeholders, 1 shared record**.

| Dragon | Role | Accent |
| --- | --- | --- |
| 01 Emberwatch | Community | `#E5A16F` |
| 02 Aetherwing | Strategy (decision owners) | `#99D8EB` |
| 03 Ironmaw | Delivery | `#E0B978` |
| 04 Verdantcoil | Learning | `#ACC88C` |
| The Ledger | Shared record (center hub) | `#E0B978` |

**Clockwise handoffs** (solid arrows):

| Handoff | From | To |
| --- | --- | --- |
| 01 Signals | Emberwatch | Aetherwing |
| 02 Priorities | Aetherwing | Ironmaw |
| 03 Outcomes | Ironmaw | Verdantcoil |
| 04 Lessons | Verdantcoil | Emberwatch |

**Shared record** (dashed gold): each of the four dragons connects to the Ledger. Caption: "Each handoff is logged in the Ledger so the next cycle starts with what the Flight learned." Legend: "One continuous cycle: Signals -> Priorities -> Outcomes -> Lessons."

**Inspector (Aetherwing selected):** receives community signals and emerging needs from Emberwatch; passes ranked priorities with decision rationale to Ironmaw; logs decision, owner and next review date in the Ledger.

### Connection colors (exact)

| Element | Hex |
| --- | --- |
| Handoff arrow strokes | `#6DBFD9`, `#92D4E8` |
| Handoff arrowheads | `#A7E2F4` |
| Handoff label text | `#A7DCEC` |
| Shared record connectors (dashed) | `#E6B673` |
| Tabletop grid | `#BD8952` |
| Keylines | `#6A4932`, `#8A6546` |
| Ledger fill / stroke | `#392819` / `#825A3A` |

Atlas surfaces: page `#0E0B0A`, masthead `#17100E`, cards `#211813`/`#211814`, inspector `#1C1512`. Text: headings `#FFF0D4`, body `#C4B39F`, gold labels `#E0B978`.

## Relay color roles (exact)

Action `#3549DA`, action hover `#2737AD`, selected surface `#EBEEFF`, primary text `#171E33`, secondary text `#515D75`, page `#F7F8FC`, surface `#FFFFFF`, divider `#E0E4EE`, control border `#A0ACC2`, focus ring `#5E70FF`.

| Status | Surface | Text |
| --- | --- | --- |
| Success (green) | `#E3F6EE` | `#146147` |
| Warning (yellow) | `#FFF2D3` | `#774700` |
| Error (red) | `#FDEDF0` | `#AC2646` |

## Sanity check of the relationships

**Makes sense**
- One closed loop (Community -> Strategy -> Delivery -> Learning -> Community) matches PRD-001 (circular information flow) and the "Flight of Dragons" framing in PRD-006.
- Every dragon has exactly one inbound and one outbound handoff, so there are no orphans or dead ends.
- Strategy sitting between Community and Delivery fits PRD-004 (turning signals into decisions); Ledger logging fits provenance in PRD-002.

**Gaps and risks**
1. **Different dragon set.** This design has four stakeholder dragons (Emberwatch, Aetherwing, Ironmaw, Verdantcoil). The DSM flow JSON has six project dragons (Funding, Permits, Design, Materials, Labor, Schedule and Weather) with two-way "ring of fire" dependencies. `PRD.md` names yet another pair (Narrative Paradigm, Real-Time Toolsmith). Decide which set is canonical, or how they layer.
2. **One-way only.** All four handoffs run clockwise. The DSM model and PRD-001 expect feedback loops and two-way links; the Atlas only returns information via the Lessons handoff and the Ledger.
3. **The Ledger is a hub, not a dragon.** It has no owner or handoff of its own; confirm whether it is data (the project record) or an actor.
4. **Role names are labeled "Illustrative"** in the file, so they are not confirmed team decisions.
5. **No field or Owner/GC/Trade roles** are shown, whereas PRD primary users list Owner, Designer, GC, Trades, Inspection and Field.

## Relationship colors for the DSM flow (proposed)

The Atlas uses only two connector styles (cyan handoff arrows, gold dashed shared record). For the DSM six-dragon relationship types, this proposal uses the official Relay status colors (blue, green, red, yellow). Text-strength hexes are dark and low contrast on the dark Atlas board; use the matching surface tint, or the Atlas accents, there.

| Color | Hex (surface) | Relationship type | Links |
| --- | --- | --- | --- |
| Blue | `#3549DA` (`#EBEEFF`) | Approval gate | Permits -> Labor, Permits -> Schedule |
| Green | `#146147` (`#E3F6EE`) | Resource flow | Funding -> Materials, Funding -> Labor, Materials -> Schedule |
| Red | `#AC2646` (`#FDEDF0`) | Ring of fire (two-way) | Funding <-> Permits, Design <-> Permits, Design <-> Materials, Labor <-> Schedule |
| Yellow | `#774700` (`#FFF2D3`) | Risk and feedback | Schedule -> Funding, Weather -> Labor, Weather -> Materials delivery |

Pair color with line style (solid, dotted, double, dashed) so color is not the only cue.

## Open questions

- Which dragon set is canonical for the demo, or how do the four Atlas stakeholders map onto the six DSM dragons?
- Should handoffs be bidirectional, or does the Ledger carry all feedback?
- Is the Ledger a dragon, a data store, or the MicroStation/iModel record?
