# World scale and spatial grammar — C11
These are game-art design targets and planimetric estimates, not building-code claims. The 480×300 canvas is a logical coordinate space, not a single physical scale across city atlas, street and interiors. Scale must be uniform **within each navigable map**, and the scene transition indicates the zoom change. The world atlas is geographic abstraction, not a person-scale map. A visible actor's apparent height combines body projection and foot-plane depth: never convert it directly to standing height as if it were a top-view footprint. A collision radius includes navigation comfort and is not a literal body radius.

## Scale guide
| Element | Ground target | Street (10u/m) | Interior (36u/m) |
|---|---:|---:|---:|
| Adult | ≈1.65–1.85m standing / ≈0.45–0.6m body width | width 4.5–6u ground; apparent sprite target ≈16–19u, radius 5u gameplay buffer | width 16–22u ground; apparent sprite ≈37u, radius 8u navigation buffer |
| Single door | ≈0.9–1.1m opening | 9–11u; civic double door can be 16–20u | 32–40u |
| Double sofa | ≈1.8–2.8m ×0.8–1.0m | n/a | 65–101×29–36u |
| Executive desk | ≈1.6–2.1m ×0.75–1m | n/a | 58–76×27–36u |
| Chair | ≈0.55–0.7m square | 5.5–7u | 20–25u |
| Shelves/archive bank | ≈2–3m ×0.45–0.65m | n/a | 72–108×16–23u |
| Double bed | ≈2.0–2.2m ×1.5–2m | n/a | 72–79×54–72u |
| Wardrobe | ≈1.4–2.5m ×0.55–0.7m | n/a | 50–90×20–25u |
| Car/van | ≈3.2–4.6m ×1.7–2.2m | 32–46×17–22u | n/a |
| Two-lane roadway | ≈6–7m | 60–70u | n/a |
| Sidewalk | ≈1.8–2m in pilot | 18–20u | n/a |
| Indoor aisle | ≈0.9m minimum design target, 1.2m preferred | n/a | 32/43u |
| Low fountain | ≈3.2×2.2m | 32×22u | n/a |
| Streetlamp | ≈2.5–3.5m high; narrow pole footprint | decorative base <3u; apparent projected height 18u | n/a |

These are goal ranges, not a 1:1 model of projection. A desk's vertical facade, or a wall shelf's visible height, is not additional horizontal floor depth. Small decorative props stay outside player paths or strictly within a declared solid footprint. Never enlarge objects arbitrarily just to make them clickable: marker/help is separate from their physical dimensions.

## Audit of prior C06/C08
* District old four-block cross uses fixed repeated 480×300 footprints and 2 straight decorative traffic lanes. At 10u/m, previous compact sprite 24u ≈2.4m and common avatar apparent height 27u, exaggerated relative to vehicle. New pilot compact/van ≈32/46u and projected protagonist 45×0.43≈19.35u; civilians ≈17–18u. Car scale and walkway are visibly measured; avatar remains legible via anchor ring, not enlarged hitbox.
* Current manor houses at 36u/m have side furniture 129×67u ≈3.6×1.86m, center settee120×69u≈3.33×1.92m. Width can describe a large group but depth is too great for a single sofa/table. Prior desks/shelves 137×82u≈3.8×2.28m, far too deep for individual shelving. Prior bed block151×89u≈4.2×2.47m, reasonable only as bed/nightstands/rug composite, not as solid bed. Correct in controlled pilots, not via arbitrary visual scaling or moving the geometry silently.
* Current room physical limits x17–463 and y42–285 produce a grand archive hall ~12.4×6.75m at 36u/m. A future private room may use a tighter enclosed floor at the same scale; never make a 1m door appear 3m to suit a legacy hotspot.

## C11 Hemeroteca ground topology
Single authoritative VTM_URBAN_LAYOUT.byId.hemeroteca contract. Road axis E–W x112..480 y144..212 (6.8m), northern branch x286..350 and southern x120..184 (6.4m each), two **staggered T junctions**. West end terminates in pedestrian plaza/narrow frontage with fountain, no fabricated west connection. Sidewalk strips are 18–20u. Northern door to Passy, eastern Bastilla, southern Policía; anchor IDs unchanged. Archives principal threshold (155,137), prensa (92,137) and biblioteca (222,137); independently located librería (250,219) and encuadernación (415,137). Public map return (48,218). All retained roles/case gating, no new plot.

The original selected building cutouts, textured surfaces and props are composed offline against **exact block footprints**, not inferred collisions from a generated picture. Asset failure falls back to this same plan, never old cross. Actor appearance remains C10; street scale set separately from UI. Decorative traffic follows right-hand lanes with rounded 3.2m fillets; walkers remain on real sidewalks with slight 0.4m sidestep. No car collision mechanics added; visual car fades near people. Distinct architectural facades and accurate door positions.

## C12 room design (art implemented; technical integration pending)
Ventrue study at 36u/m, two wall-backed 108×22u archive banks (3×0.61m physical), 74×36u desk (2.06×1m), 26×25u chair (0.72×0.69m), south door34u. Archive furniture may project above physical base into nonwalkable wall, no occluding a path by inflated geometry. Dossier, cabinet, map IDs and thresholds remain attached to actual objects (110,85)/(378,85)/(240,221). Preserve original saved state; technical migration and real route/interaction QA before any deployment. The six original paired private-room concepts are archived as **unapproved scale studies** only, not runtime and not evidence of implemented room improvement.
