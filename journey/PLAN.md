# Journey map plan (jury presentation)

## Story (one paragraph)

A Section 138 cheque bounce case today runs through eight legal steps, and frustration climbs as the process drags into summons, bail, and a loop of hearing dates. First Step is meant to change what happens in the demand notice and fifteen day window: the same two people see the Settlement Companion, a QR response and referral pathway to the complainant’s lawyer, a cost of delay sheet, and a route to mediation or Lok Adalat, so settlement can happen before complaint and endless dates. This map shows **Today** and **With First Step** on one sheet so a jury can compare length, feel, and frustration. Frustration shapes are **illustrative**, not measured.

## Visual rules (root map family)

- **Surface:** cream world (`#fef0d5`), 6px ink outline, 44px grid, grain overlay, Bricolage Grotesque + Inter.
- **Nodes:** ink-bordered circles on the stage path (root `.pn` language).
- **Quote cards:** dashed ink cards, ~30px italic placeholder text from `data.js` only.
- **People:** `.lptag` pills; personas and allies only on the personas stop; neutral roles only on the zoom overview stop.
- **Stickies:** max two butter notes, no overlap with cards.
- **Type on screen:** nothing below 15px at presentation zoom; body 18px+ equivalent at 1440×900 (world sizes 28–34px minimum in cards).
- **Punctuation:** no em or en dashes in copy.

## Frustration lines (hero)

- One **tall band** per persona: complainant above the path, accused below (220px band height).
- **Exactly one point per stage** on the active track, values from `data.js` (5 original stages extended illustratively for steps 6–8 on Today).
- **Straight segments** between points only; **no extra kinks**.
- **Stroke:** maroon `#75080e`, 8px, butt caps; light SVG noise filter for hand ink.
- **Dots** at each point (11px); **hatched fill** under the line to the band floor.
- **Side scale:** “Calm” to “Very frustrated”, label band **Illustrative, not measured**.
- **Reveal:** segments draw in as the tour passes (dash reveal synced to camera easing).
- **With First Step:** after stage 3 (15 days), polyline follows the **branch** with lower illustrative values; Today line remains visible but dimmed in compare mode.

## Layout grid (world coordinates, px)

| Region | Y range | Notes |
|--------|---------|--------|
| Complainant frustration band | 80–300 | Points at `STAGE_X[i]` |
| Complainant quote card | 320–430 | Centred on column |
| Stage title | 500 | Column centre |
| Path / node | 600 | `PATH_Y` |
| Artefact line | 648 | One line under node |
| Accused frustration band | 1080–1300 | |
| Accused quote card | 1320–1430 | |

**Today path:** `STAGE_X = [260, 590, 920, 1250, 1580, 1910, 2240, 2570]` (8 columns, pitch 330).

**Hearing loop (stages 6–7):** dashed arc between columns 6↔7 at `PATH_Y`, labels “Next date” / “Again”.

**First Step branch:** splits at column 3 (`920`); branch centreline `BRANCH_Y = 820`; nodes at `(1120,820)`, `(1420,820)`, `(1720,820)` labelled with repo intervention names; rejoins calm settlement at `(2020,820)` (illustrative).

**World size:** `3000 × 1520`.

## Tour storyboard

Each stop: camera frames ~70% viewport on subject; unfocused columns dim (opacity 0.12), not scaled.

| # | id | Caption (presenter) | Camera / visible |
|---|-----|-------------------|------------------|
| 1 | `overview` | Eight steps today, and a shorter branch if First Step is used. | Full map, both paths faint |
| 2 | `personas` | Complainant and accused, two lanes, one process. | Left rail: sketches + ally pills |
| 3 | `today-0` | Cheque bounces. | Column 0, frustration dots 0 |
| 4 | `today-1` | Demand notice goes out. | Column 1 |
| 5 | `today-2` | Fifteen days to pay. | Column 2 |
| 6 | `today-3` | Complaint filed. | Column 3 |
| 7 | `today-4` | Summons. | Column 4 |
| 8 | `today-5` | Accused appears, gets bail. | Column 5 |
| 9 | `today-6` | Hearings and trial: the next date, again. | Columns 6–7 loop visible |
| 10 | `today-7` | Judgment or settlement at the end of a long road. | Column 7 |
| 11 | `pause-15d` | Today, almost nobody uses these fifteen days. | Column 2 tight + sticky 0 |
| 12 | `fs-intro` | With First Step: same people, new information in the notice window. | Wide on branch origin |
| 13 | `fs-window` | Pack with the notice: Settlement Companion, QR response and referral pathway, cost of delay sheet. | Branch node 1 + intervention cards |
| 14 | `fs-settle` | Route to mediator or Lok Adalat when both want to settle. | Branch end, calmer frustration |
| 15 | `compare` | Side by side: long road today, shorter path with First Step. | Full map, Today + branch labels |

**Chrome:** small “`n` of `N`” counter; top jump row links to each `today-*` column and Overview / First Step / Compare.

## Acceptance (jury)

- Click **Next** from stop 1→N: caption and camera always match.
- Screenshots at **1440×900** and **1920×1080** for every stop after pass.
- No overlaps; readable hierarchy; hand-ink frustration reads as intentional, not decorative noise.