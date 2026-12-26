# C17 — Passy street activation candidate, art-only
Branch `develop/paris-rework-passy-street`, parent exact P1A `bc8160ca5afb18cc16a4e8727a1e9d4b05c4eb33`. Includes only Passy approved L street + corrected north-facing concierge portal; P2 Residence venue not registered, assets absent in this branch snapshot. No sound, no main/deploy.

Art scope:
- `vtm-urban-layout.js`: exact Passy precontract appended to shared byId, unchanged Hemeroteca and room layouts; exact simple fallback L/garden/barriers and surface approach threshold for north-facing concierge. No false legacy cross.
- `vtm-noir-backplate.js`: direct Passy 960×600 plate only when measured layout exists; failure returns exact plan, not legacy image; lazy load.
- `vtm-urban-cars.js`: two lazy fleets preserving Hemeroteca default; physical Passy sedan 47×18u / limousine 52×19u after existing car scale. CITY picks alternate visual variant by existing night index in the one-vehicle Passy district, passes district to fleet. No path, count, times or state rule changed.
- `vtm-noir-atmosphere.js`: Passy lights at real entrance/portal/garden and façade points. Preserve public profile, FX toggles and other locations.
- Existing T and K module-load hooks already apply layout anchors by district/ID; no new code needed, exact tests cover `passy-anticuario` and `passy-conserjeria`. Layout loaded before both; technical candidate must retain these hooks.
- index cache hashes updated for art lane; final integration regenerates after all lanes merge.
- Original Passy materials and corrected portal source retained from P1A. Existing C14A painted public civilian atlases and C10 avatar unchanged.

Local art QA:
`tests/passy-street-art.test.cjs`: exact venue/shop/note/map roles, two neighbors and inverse physical returns to St.July and Hemeroteca, no N/W, genuine garden opening with fence still blocking elsewhere, 187180 in-canvas sampled full-size car envelopes (both sedan/limousine), 3330 pedestrian offset samples, additional actual CITY walkers/avoidance samples, event/region/consequence anchors, lazy asset/fleet dimensions/scoped failure and exact plan fallback; P2 inactive. Existing Hemeroteca urban art test passes 90302 car and 3408 pedestrian samples, changed legacy fallback assertion only because Passy now a pilot. Syntax checked all edited JS. Art modules N-API local actual T/CITY/atmosphere with real painted avatar, civil atlas, fleet and glyphs; loaded source and blocked asset fallback inspected. Evidence:
- `docs/art-qa-passy-c17-runtime.jpg`
- `docs/art-qa-passy-c17-fallback.jpg`
- existing P1A `docs/art-qa-passy-portal-norte-before-after.jpg`

Technical integration explicitly remaining: P.sceneFor capability, P.path / movement 10u/m and ground anchor, save/migration, return anchors, public CIV/REGION/HUNTERS/CHASE scope; preserve existing logic. 272 real P.path directed pairs preflight already passed by technical lane; full browser actual continuous garden path/return, both neighboring transitions and inverse, mobile controls, actual source fallback and save migration remain mandatory. Do not promote without C16 gate and exact C17 Quality/Chromium. No published result claimed.
