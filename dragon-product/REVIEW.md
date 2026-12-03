# dragon-dsm-flow.json review

Source: `dragon-dsm-flow.json` (imported unchanged). Valid JSON; stage orders 1–13 contiguous; all transition targets resolve; templates define exactly 6 dragons.

## Systemic findings

1. **Transition triggers don't match action names**: `tour.next_or_skip` (actions are `next`, `skip`), `update_status.done` (action is `confirm`), `events.response_chosen` (action is `choose_response`), `share_export.done` (no `done` action), `phases.scrub` vs board's `scrub_timeline`. Pick one vocabulary.
2. **Dead-end actions**: `events.dismiss`, `board.tap_tether`, `board.home`, `phases.advance_phase`, and `dragon_chat.make_dragons_talk` have no defined outcome or target stage. `home` should transition to the overview camera/board.
3. **`collaboration` is not a stage**: it has no transitions and no inbound edges (like `welcome`, which is the entry point). Move it to a top-level `cross_cutting` section; it also affects `scholar_view` and `events`, not just the three listed in `applies_to`.
4. **Inconsistent template shape**: `bridge_repair` is an array of objects; `other` is an array of strings (`building`, `road`, `custom`) with no dragons defined. `dragon_count_not_six` is enforced but `custom`/`swap_dragon` behavior is unspecified.
5. **Unused or unreferenced enums**: `source` (entered/imported/inferred/whatif) and `mode` are never referenced by a stage; `status` values and the "Stale" flag have no thresholds (`stale_after_days` missing). The description cites a `README.md` that does not exist.
6. **Missing failure coverage**: no failure for `export` errors, invalid share role, or edit conflicts beyond the narrative rule; `tour` and `phases` have none. Sample (read-only) mode has no exit path from `board` back to `start_project`.
7. **Constraint conflicts to confirm**: `past_phases_read_only` vs. `update_status` (needs explicit "current phase only" guard); `whatif_writes_live_status: false` vs. the `source: whatif` enum (needs a separate storage rule).

## Thematic findings

- Theme is consistent: dragons = dependencies, tethers = DSM links, ring of fire = feedback loop, free flyer = no links, Scholar view = raw matrix. Strong metaphor.
- "Never game over" / "never a blank globe" / "never changes live status automatically" keep it a planning tool rather than a game; keep this.
- Terminology drift: "Scholar view" (toggle) vs. `scholar_view` vs. "raw design structure matrix"; "Dragon DSM game" in the name vs. "project" throughout. Choose "game" or "planner" framing.
- Six-dragon bridge template reads well, but `Schedule and Weather` merges two concerns; the id `schedule_weather` is OK.
- Per repo rules, `PRD.md` is Draft: this file is intake material only. Do not treat as approved scope or derive specs until "pencils down".
