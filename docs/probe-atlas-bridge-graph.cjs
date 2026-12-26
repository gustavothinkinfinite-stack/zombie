'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const g=JSON.parse(fs.readFileSync(path.join(__dirname,'atlas-bridge-graph-precontract.json'),'utf8'));
const old=JSON.parse(fs.readFileSync(path.join(__dirname,'atlas-direct-crossings-audit.json'),'utf8'));
const n=g.nodes, e=g.edges, names=Object.keys(n).filter(k=>k.startsWith('destination:'));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const [top,bottom]=g.water;
const intersections=(a,b)=>{
 if(Math.max(a.y,b.y)<=top || Math.min(a.y,b.y)>=bottom)return null;
 if(a.y===b.y)return [a.x,b.x];
 const xAt=y=>a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y);
 return [xAt(Math.max(top,Math.min(a.y,b.y))),xAt(Math.min(bottom,Math.max(a.y,b.y)))];
};
const bridge=(a,b)=>{const x=intersections(a,b);return x && g.bridgeBands.some(([lo,hi])=>x.every(v=>v>=lo&&v<=hi));};
const hasEdge=(a,b)=>e.some(([u,v])=>u===a&&v===b||u===b&&v===a);
assert.equal(names.length,9);assert.equal(g.routes.length,72);assert.equal(e.length,35);assert.equal(Object.keys(n).length,30);
assert.equal(old.length,20);for(const a of old){const p=n['destination:'+a.from],q=n['destination:'+a.to];assert.ok(!bridge(p,q));}
for(const [a,b] of e){assert.ok(n[a]&&n[b]);const x=intersections(n[a],n[b]);if(x)assert.ok(bridge(n[a],n[b]),a+' → '+b);}
const pairs=new Set();let cross=0, maxStretch=0;
for(const r of g.routes){assert.notEqual(r.from,r.to);assert.ok(!pairs.has(r.from+'>'+r.to));pairs.add(r.from+'>'+r.to);assert.equal(r.route[0],'destination:'+r.from);assert.equal(r.route.at(-1),'destination:'+r.to);let d=0,b=0;for(let i=1;i<r.route.length;i++){const a=r.route[i-1],z=r.route[i];assert.ok(hasEdge(a,z));d+=dist(n[a],n[z]);if(intersections(n[a],n[z])){assert.ok(bridge(n[a],n[z]));b++;}}
const start=n[r.route[0]],end=n[r.route.at(-1)], needs=(start.y<top&&end.y>bottom)||(start.y>bottom&&end.y<top);
assert.equal(b,needs?1:0);assert.equal(r.crossesRiver,needs);assert.ok(Math.abs(r.length-d)<.011);assert.ok(d/dist(start,end)<2);maxStretch=Math.max(maxStretch,d/dist(start,end));if(needs)cross++;
}
assert.equal(cross,40);console.log('72 rutas, 40 cruces por un único puente, 0 segmentos sobre agua fuera del tablero, 20 cruces directos previos inválidos; estiramiento máximo '+maxStretch.toFixed(3));
