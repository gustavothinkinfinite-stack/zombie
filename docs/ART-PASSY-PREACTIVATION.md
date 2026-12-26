# Passy P1 — pictorial pilot PREACTIVATION (no active layout)
This preparation follows the measured Passy L contract; runtime is deliberately NOT changed while C14 and critical save/recovery gates are pending. No production addition, no new district or narrative content. The existing Passy art remains active in game.

## Art
Original architecture: grand private residence with porter's side door, antique storefront, quieter gatehouse, north-facing concierge access, a tiny private garden with iron enclosure, actual open entrance, two clipped boxwoods and a small fountain. Painted blue slate + limestone + neutral wet granite and localized amber lights, distinctly residential versus Hemeroteca civic masonry. No other new obstacles introduced. Frontage threshold, shop/venue labels and live glyph locations checked; residence plaque shifted clear of the actual entry icon. Rain/reflections/human public poses use existing effects. Both proposed cars face right and are genuine overhead silhouettes, not recognizable branded models.

The plate is 960×600 direct (~136KB), vehicle atlas 384×96 (~15KB). Original generated sources in `art-prototype/urban-source/passy/`; compose scripts reproduce plate/atlas, optional @napi-rs/canvas, no dependency in runtime. Vehicle apparent footprint after existing 1.35 scale: sedan 47×18u (4.7×1.8m), limo 52×19u (5.2×1.9m). Both measured envelopes tested across every turning sample (103,400 samples per vehicle width/length), zero off road. To avoid an unused limo in a one-vehicle district, choose between variants by existing night index only (pure visual). No change to path, speed, count or public identity.

## Draft activation, explicitly not applied
- exact contract `docs/passy-layout-precontract.json`; geometry/paths already independently preflighted (272 P.path directed pairs, all clearance8).
- `docs/passy-activation-draft.json` contains selective art-only hunks and technical acceptance checklist. Do NOT wholesale replace CITY/CIV/RPG files. Tech integrates geometry scene resolution, movement, save/return migration and routes when approved. Recompute index hashes then.
- If image unavailable, future measured layout fallback must show actual L and garden barrier, never the prior chalk cross. The draft uses a conditional direct asset path; without byId.passy it retains legacy art.
- Until activation, exclude dormant passy-urban.webp/passy-vehicles.webp plus urban-source/passy PNGs from private demo, keep in repo. C14A civilians independent and pending separately.

## Evidence (inactive local candidate)
Actual local N-API renderer with draft layout only in memory: T.draw + CITY.districtDraw + original Passy vehicle atlas + C14A civilian atlas + real C10 painted avatar/mask (asserted return true), actual glyphs and atmosphere. Player inside the garden, feet on gravel and open physical route visible. Inspected plate and measured overlay, all signs in scene clear. Node local draft checks passed: 2 neighbors, absent N/W, all exact roles, shop anchor preservation, both local measured arrivals, lazy assets, real car dimensions, exact fallback. This is not a browser integration pass and does not claim final movement migration or actual live state. Browser QA must exercise continuous garden traversal from street and back, both intersections/returns, mobile, layout save remap and art-failure fallback before integration.

- docs/art-qa-passy-runtime-preactivation.jpg
- docs/art-qa-passy-layout-preactivation.jpg
- docs/art-qa-passy-pictorial-preactivation.jpg
- docs/art-qa-passy-materials-preactivation.jpg
- docs/art-qa-passy-vehicles-preactivation.jpg
