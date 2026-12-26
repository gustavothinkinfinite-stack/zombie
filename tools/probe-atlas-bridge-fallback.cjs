"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),zlib=require("node:zlib");
const {buildAtlas}=require("./build-atlas-bridge-fallback.cjs");
const base=path.resolve(__dirname,".."),g=JSON.parse(fs.readFileSync(path.join(base,"docs/atlas-bridge-graph-precontract.json"),"utf8"));
const svg=fs.readFileSync(path.join(base,"assets/paris-nocturno-bridge-fallback.svg"),"utf8");
assert.equal(svg,buildAtlas(g)+"\n","deterministic generation");
const attrs=s=>Object.fromEntries([...s.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
const tag=id=>{const m=svg.match(new RegExp('<(?:rect|g) [^>]*id="'+id+'"[^>]*>'));assert.ok(m,id);return attrs(m[0]);};
assert.ok(svg.includes('viewBox="0 0 480 300"'));assert.ok(svg.includes('width="1920" height="1200"'));
assert.ok(!/<script|<image|<foreignObject|href=/i.test(svg),"no external resources");
const water=tag("seine-water");assert.equal(+water.x,0);assert.equal(+water.y,g.water[0]);assert.equal(+water.width,480);assert.equal(+water.height,g.water[1]-g.water[0]);
assert.equal((svg.match(/id="bridge-deck-/g)||[]).length,3);
const names=["west","center","east"];
for(const [i,[lo,hi]] of g.bridgeBands.entries()){const b=tag("bridge-deck-"+names[i]);assert.equal(+b.x,lo);assert.equal(+b.y,g.water[0]);assert.equal(+b.width,hi-lo);assert.equal(+b.height,g.water[1]-g.water[0]);const group=tag("bridge-"+names[i]);assert.equal(+group["data-deck-x-min"],lo);assert.equal(+group["data-deck-x-max"],hi);assert.equal(+group["data-deck-y-min"],g.water[0]);assert.equal(+group["data-deck-y-max"],g.water[1]);}
const dest=Object.entries(g.nodes).filter(([k])=>k.startsWith("destination:"));assert.equal(dest.length,9);
for(const [id,pos] of dest){const l=tag("landmark-"+id.slice(12));assert.equal(+l["data-destination-x"],pos.x);assert.equal(+l["data-destination-y"],pos.y);}
assert.equal(g.edges.length,35);assert.equal(Object.keys(g.nodes).length,30);assert.equal(g.routes.length,72);
assert.ok(zlib.gzipSync(svg).length<32000,"fallback budget");
console.log("Fallback SVG exact: 1 water band, 3 decks, 9 destination centers, graph unchanged, "+Buffer.byteLength(svg)+" bytes, gzip "+zlib.gzipSync(svg).length+" bytes.");
