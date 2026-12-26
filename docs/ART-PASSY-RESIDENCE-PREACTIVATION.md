# Passy P2 — aristocratic Residence venue PREACTIVATION
Independent visual/geometry prototype, not a runtime registration. Existing Passy venue remains active until approved C16+ integration. Follows P1A physically visible exterior entrance and previous measured-room convention.

## Measured plan
36u/m, radius8, clearance11, inner chamber 446×243u = ~12.39×6.75m. South entrance 34u (~.94m), same threshold/range convention as other measured rooms; spawn (240,247), door (240,278,r24), approach (240,267). Distinct existing roles: workfield documents left (98,190,r30), display grimorio in enclosed glass case right (384,182,r30), Marcus fixed regent NPC front of his writing desk (240,144,r32). Workfield and Marcus are physically independent, preserving future John encounter's existing document-role semantics and public schedule. John is NOT depicted as a static resident or new actor here. No hidden identity/quest facts revealed.
- Bookshelves 108×22u each; desk 84×34u (2.33×.94m), desk chair 28×24u; document table 92×36u (2.56×1m), chair24×24u; display80×30u (2.22×.83m); settee98×32u (2.72×.89m); armchair32×32u; side table28×26u. North-to-south projection of tops is distinct from real floor footprint. All props have explicit measured obstacles; no arbitrary giant furniture or stand-through collision.
- Technical P.path preflight (grid12): 30 directed pairs including spawn, workfield/display/npc, exit approach and exact threshold, zero failures, clearance11 sampled along segments; roles and no interaction at spawn verified. Actual browser integration still required.
- Optional off-center marker positions on the worktable and glass cabinet avoid hiding the indicator behind a painted avatar standing at the exact approach (marker metadata only, no x/y/range changes).

## Art
Original painted walnut panelling/parquet, subdued burgundy runner and furniture, warm sconces and cool night light, scholarly reading table with documents rather than generic tables. Marcus von Württemberg's new full-body cutout follows established silver wavy hair, severe clean-shaven face, plum suit and portfolio; existing portrait and seated Tremere domitor unchanged. No borrowed generic civilian face. Cropped separately and checked silhouette, projection and feet. Corrected stray adjacent-prop crop near display case before approval. All source originals preserved, separate no-runtime composition script accepts JSON layout+images; refactored to read exact shared geometry, reproduced bit-identical plate.
Runtime dormant assets 121KB plate (960×600) + 59KB fixed actor WebP; no additional portrait load.
`docs/passy-venue-precontract.json` exact measured contract and optional markers; `docs/passy-venue-activation-draft.json` selective proposed art-only hunks for future integration. No active modules or state changed. Technical lane integrates actual N/P/game after gate: preserve Marcus/workfield/display/exit semantics and John public role timing.

## Local render evidence (not browser E2E)
N-API actual G.drawVenue + G.character, VTM_NOIR_INTERIORS, glyphs, true VTM_PAINTED_AVATAR art+mask and Marcus fixed ground anchor; assertions confirm actual 960×600 plate, exact Marcus cutout, actual 176×256 avatar cell, not vector fallback. Player at workfield shows documents and distinct actor position, both markers off body. Inspected measured overlay, visual comparison to canonical Marcus portrait and original materials. 
- docs/art-qa-passy-residence-runtime-preactivation.jpg
- docs/art-qa-passy-residence-layout-preactivation.jpg
- docs/art-qa-passy-residence-marcus.jpg
- docs/art-qa-passy-residence-plate-preactivation.jpg
- docs/art-qa-passy-residence-sources-preactivation.jpg
Until activation, exclude dormant passy-venue-pilot.webp and marcus-standing.webp from private demo if present; exclude original PNG sources. QA required actual entrance, workfield special role when publicly available, display, Marcus, exit/return, save migration, asset fallback geometry, mobile and performance. Nothing published.
