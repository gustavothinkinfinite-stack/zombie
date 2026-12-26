# C14 — Hemeroteca: Rue des Archives bookshop
Private art branch checkpoint, not a production deploy.

The third measured space in the Hemeroteca journey is a narrower retail interior, not another generic hall. Original painted green plaster and parquet, tall lateral bookcases, clerk's standing counter, two different waist-high display tables, and a warm central aisle. The generated painted keeper, Juliette Bernard (existing shop identity), is also the source for her matching 432×528 portrait. No borrowed identity, story, or character art. The public customers use existing occupancy and movement, with feet anchored to the actual floor.

## Geometry contract
Shared `VTM_URBAN_LAYOUT.rooms["sidevenue:hemeroteca-libreria"]` is authoritative for layout-aware integration. 36 logical units/metre, physical footprint 340×243 units (~9.44×6.75m). This scale measures planimetric lengths, not literal projected image height. Side walls enforce that only the inner shop is walkable. The central entrance is 34u wide (~.94m). Side shelves are 22×146u (.61×4.06m); 84×28u counter (2.33×.78m); 76×32u displays (2.11×.89m). North and south projection edges of furniture are painted over their physical footprints, not arbitrarily displaced. Central aisle 94u (2.61m); north-to-display gap 40u (1.11m), 11u clearance. Keeper stands at (240,60), distinct from speaking approach (240,116,r28). Display interactions (155,188)/(325,188), spawn (240,250), door (240,278,r24). Four existing customer patrol centres (151,247),(180,247),(311,247),(342,247); small existing offsets unchanged. All 90 directed anchor/customer path pairs passed local preflight before integration. Actual build's P.sceneFor and return/save migration are technical lane work, not claimed here.

## Runtime
- Direct 960×600 WebP plate, lazy by shop ID; exact simple physical-plan fallback if unavailable.
- `K.draw` uses new renderer only when the layout is present. `K.nearest` resolves from the same layout and preserves existing role types, names and state. Other shop definitions/renderer unchanged.
- `CITY.shopDraw` uses articulated anonymous visual customers only in the pilot, no additional actors or decisions. Existing customer state and `nearShopVisitor` unchanged.
- `VTM_NOIR_CHARACTER_ART` exact ID `keeper-hemeroteca-libreria`, only fixed ground-anchored full-body; matching portrait ID image. Game integration must supply that ID only when current shop and exact speaker match Juliette Bernard. No global name matching.
- The existing clerk, clue, shelf and exit actions continue. The layout is not a substitute for physics/test integration.
- Mobile inherits C06 rail, controls, local performance budget; no extra modal/art loading until entrance.
- Runtime images total ~170 KB (plate, standing keeper, portrait); originals kept in repository. `tools/compose-hemeroteca-libreria.cjs` source accepts one stdin JSON array of base64 originals (empty, sides, counter, displays, Juliette) and emits named base64 WebP/JPG buffers; optional @napi-rs/canvas build tool, no runtime dependency.

## Verification
Local Node test: measured anchor/clearance/scope, exact identity, direct plate lazy load/fallback, legacy shop unchanged; existing interior and venue art tests passed with added map. Actual N-API runtime composite uses K.draw, CITY.shopDraw, character cutout and articulated player at ground anchor; title above keeper, distinct table icons, no furniture outside plan. This is evidence for art integration, not full browser E2E. Technical lane verifies real door entry, clue/shelf/clerk interactions, exact portrait, return, mobile, migration and blocked-source fallback before promotion.

QA:
- art-qa-hemeroteca-libreria-runtime-c14.jpg
- art-qa-hemeroteca-libreria-anchors-c14.jpg (assembly measurement sample, not runtime character scale)
- art-qa-hemeroteca-libreria-sources-c14.jpg
Next: Passy street L and a genuine accessible garden only after C14 art+technical gate and contract review.
