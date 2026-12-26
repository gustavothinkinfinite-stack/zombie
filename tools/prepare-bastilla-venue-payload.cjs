/* Build reproducible payloads without changing a runtime file.
 * node tools/prepare-bastilla-venue-payload.cjs compose | node tools/compose-bastilla-venue.cjs
 * node tools/prepare-bastilla-venue-payload.cjs render | node tools/render-bastilla-venue-preactivation.cjs
 */
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),bytes=p=>fs.readFileSync(path.join(root,p)).toString("base64");
const layout=JSON.parse(read("docs/bastilla-venue-layout-precontract.json"));
const mode=process.argv[2];
if(mode==="compose"){
 const images=["empty","tables","seating","lucien"].map(n=>bytes("art-prototype/interior-source/bastilla-venue/"+n+".png"));process.stdout.write(JSON.stringify({layout,images})+"\n");
}else if(mode==="render"){
 const fileMap={urban:"vtm-urban-layout.js",physics:"vtm-physics.js",appearance:"vtm-appearance.js",avatar:"vtm-painted-avatar.js",glyphs:"vtm-noir-glyphs.js",actors:"vtm-noir-actors.js",characters:"vtm-noir-character-art.js",interiors:"vtm-noir-interiors.js",artPolish:"vtm-art-polish.js",graphics:"vtm-graphics.js",ambience:"vtm-ambience.js",npcs:"vtm-npcs.js",arcs:"vtm-arcs.js"},sources=Object.fromEntries(Object.entries(fileMap).map(([k,p])=>[k,read(p)])),legacy={urban:sources.urban,characters:sources.characters,interiors:sources.interiors,graphics:sources.graphics};
 const draft=JSON.parse(read("docs/bastilla-venue-activation-draft.json"));for(const h of draft.hunks){const k=Object.keys(fileMap).find(k=>fileMap[k]===h.path);assert(k&&sources[k].includes(h.from),h.path+" no longer exact; use immutable P1 base");sources[k]=sources[k].replace(h.from,h.to);}
 const files=["art-prototype/characters/avatar-rig/corto.webp","art-prototype/characters/avatar-rig/corto-mask.png","art-prototype/interiors/bastilla-venue-pilot.webp","art-prototype/characters/lucien-standing.webp","assets/escenarios/bastilla.svg","assets/personajes-paris-v4.svg","assets/personajes-paris-v3.svg"];
 const assets=Object.fromEntries(files.filter(p=>fs.existsSync(path.join(root,p))).map(p=>[p,bytes(p)]));process.stdout.write(JSON.stringify({layout,sources,legacy,assets})+"\n");
}else throw new Error("compose | render");
