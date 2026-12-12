# Journey map plan (jury, 18 Dec)

## One map, two views

Single eight-column path: complainant lane above, accused below, shared stage nodes. **Before / After** segmented pill (key **T**, URL `view=after`) morphs frustration lines and copy on the same geometry. After view relabels stages with First Step pieces and dims court-only stages 4–7 (indices 3–6) when fewer cases reach them.

## Tour (11 stops)

Overview → People → eight stage zooms → Compare (before and after lines together, legend, illustrative note). URL `?step=` 1-based. Sidebar (~380px): **What we changed** per stage; clickable artefact icons (Iconify hand-drawn SVGs in `assets/icons/`).

## Content

All copy and quotes from `data.js` (sourced JSON). No invented quotes. Say **Court staff**. No em or en dashes.

## Frustration

`y = band.top + PAD + (1 - v) * (bandHeight - 2*PAD)`; jagged before (`FR_BULGE_TODAY`), calmer after (`FR_BULGE_AFTER`). Compare draws both strokes on one map.

## Scope

Only `journey/` changes. Root systems map is untouched.