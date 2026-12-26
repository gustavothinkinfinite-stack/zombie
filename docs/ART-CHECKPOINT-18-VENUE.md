# C18 — Passy measured Residence art-only activation candidate
Parent `87b74d88e67bd866c1d302597e6c129cb77a91d0` C17 Passy street, branch `develop/paris-rework-passy-venue`. Adds exactly approved P2 venue and Marcus standing cutout from preactivation `6264eb6157d17c1500bc566e5cadd2b86d283da6`; no other district, no audio, no main or publish.

Selective art hunks:
- `vtm-urban-layout.js` append room `venue:passy` exact measured JSON. Street byId unchanged (Hemeroteca + Passy). Workfield (98,190,r30) left documents, display (384,182,r30) right grimorio, Marcus NPC (240,144,r32), spawn(240,247), south door(240,278,w34,r24). Physical furniture 10 rects no overlap, all routes clearance11 preflight (30 pairs) by tech. Marker metadata visually shifts off the avatar only, not interaction range.
- `vtm-noir-interiors.js` direct lazy 960×600 plate; exact shared fallback on failure.
- `vtm-noir-character-art.js` exact canonical `marcus` standing cutout only ground anchored, not master/moving/district. Existing portrait and Tremere domitor seated untouched. No static John actor or revelation; public time and role of John retain existing RPG workfield logic.
- `vtm-graphics.js` optional `p.marker?.x??p.x` and `p.marker?.y??p.y-24` role marker positions only; default all other venues unchanged.
- `vtm-noir-atmosphere.js` localized Passy room pools on actual desks/sconces when measured venue present; no change to state/profile.
- cache hashes, updated route/interior regression tests, new exact Passy art test.

Local QA: 7 suites green — Passy role/marker/footprint/true plate/identity+fallback, all 18 interiors, Ventrue study, Passy street vehicle/walker regression, H geometry, H venue, H shop. Syntax verified. N-API actual G.drawVenue and G.character with real 960×600 direct source, C10 avatar 176×256 and true Marcus cutout inspected; blocked source fallback matches 10 physical footprints and continued actor/marker display. Evidence `docs/art-qa-passy-c18-runtime.jpg`, `docs/art-qa-passy-c18-fallback.jpg`. Source originals preserved. Technical lane confirms 30 P.path pairs, N roles, migration preflight and generic helper compatibility; full browser play actual entry/exit/return, distinct John workfield vs Marcus, portrait/ground anchor, saved migration, blocked fallback and mobile remain mandatory after exact C17 QA. No live deployment.
