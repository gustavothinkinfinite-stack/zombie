"use strict";
/* Integration gate: runs on a checkout of the candidate, never edits files.
 * node tools/verify-rework.cjs [checkout-root]
 */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const {refresh}=require("./refresh-cache.cjs");
const WORLD={w:480,h:300};
const CANON_DISTRICTS=["passy","stjuly","elysee","hemeroteca","bastilla","saintdenis","policia","tuneles"];
function verify(root){
 root=fs.realpathSync(root);
 const read=rel=>fs.readFileSync(path.join(root,rel),"utf8");
 function file(rel){
  const absolute=fs.realpathSync(path.join(root,rel));
  assert.ok(absolute.startsWith(root+path.sep)&&fs.statSync(absolute).isFile(),"Recurso inválido: "+rel);
  return absolute;
 }
 const html=read("index.html"),cache=refresh(html,root);
 assert.equal(cache.updated,0,"Ejecutá node tools/refresh-cache.cjs --write tras integrar las ramas");
 const ids=[...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,"IDs DOM duplicados");
 for(const id of ["welcome","creator","play","world","continueGame","startNew","titleBtn","manualSaveBtn","characterBtn","journalBtn","dialog","dialogOptions","floatingHint","touchPanel","touchUse","stageMapExit","stageClock","stageRiskBar","history"]){
  assert.ok(ids.includes(id),"Falta contrato DOM: "+id);
 }
 const assets=[...html.matchAll(/<(script|link)\b[^>]*?(?:src|href)\s*=\s*["']([^"']+)["'][^>]*>/gi)].map(m=>m[2].split("?")[0]).filter(v=>/\.(?:js|css)$/i.test(v)&&!/^https?:|^\/\//.test(v));
 assert.equal(new Set(assets).size,assets.length,"Recursos duplicados");
 const hasManifest=fs.existsSync(path.join(root,"entry-bundles.json"));
 const order=hasManifest?require("./build-entry-bundles.cjs").readManifest(root).groups.flatMap(g=>g.sources):assets;
 if(hasManifest)assert.equal(require("./build-entry-bundles.cjs").build(root).stale,0,"Paquetes de entrada desactualizados");
 const before=(a,b)=>assert.ok(order.includes(a)&&order.includes(b)&&order.indexOf(a)<order.indexOf(b),"Orden de dependencia: "+a+" → "+b);
 before("vtm-data.js","vtm-game.js");before("vtm-physics.js","vtm-game.js");before("vtm-districts.js","vtm-game.js");before("vtm-save.js","vtm-game.js");
 if(order.includes("vtm-portable-save.js")){
  before("vtm-save.js","vtm-portable-save.js");before("vtm-portable-save.js","vtm-portable-ui.js");before("vtm-portable-ui.js","vtm-game.js");
  for(const id of ["portable-save-actions","portable-save-export","portable-save-import","portable-save-previous","portable-save-file","portable-save-status"])assert.ok(ids.includes(id),"Importación: falta ID "+id);
 }
 if(order.includes("vtm-noir-backplate.js"))before("vtm-noir-backplate.js","vtm-districts.js");
 const literals=new Set();
 for(const rel of new Set([...assets,...order])){
  file(rel);
  const raw=read(rel);
  for(const token of raw.matchAll(/["']((?:assets|art-prototype)\/[a-z0-9_./-]+\.(?:svg|png|jpe?g|webp|avif|woff2?|mp3|ogg))["']/gi)){file(token[1]);literals.add(token[1]);}
 }
 // Runtime modules executed alone: no document, real storage or user records.
 const ctx=vm.createContext({window:{}});
 for(const rel of ["vtm-physics.js","vtm-districts.js"])vm.runInContext(read(rel),ctx,{filename:rel});
 const P=ctx.window.VTM_PHYSICS,D=ctx.window.VTM_DISTRICTS;
 assert.equal(new Set(D.defs.map(d=>d.id)).size,D.defs.length,"Distritos duplicados");
 let routes=0;
 for(const id of CANON_DISTRICTS){
  const d=D.byId[id];assert.ok(d,"Distrito canónico perdido: "+id);
  assert.ok(D.points(id).length>=2,"Puntos investigables perdidos: "+id);
  const targets=[{x:240,y:145},{x:83,y:263},...D.points(id)];
  for(const dir of ["north","south","west","east"]){
   const other=D.neighbour(id,dir);
   if(other){assert.ok(D.byId[other],"Destino de transición inexistente");targets.push(D.exits[dir]);}
  }
  const spawn={x:240,y:195};
  assert.ok(P.canStand("district",spawn.x,spawn.y),"Llegada bloqueada");
  for(const t of targets){
   assert.ok(Number.isFinite(t.x)&&Number.isFinite(t.y)&&t.x>=0&&t.x<=WORLD.w&&t.y>=0&&t.y<=WORLD.h,"Punto fuera del mundo lógico");
   assert.ok(P.canStand("district",t.x,t.y),"Punto bloqueado: "+id+"/"+JSON.stringify(t));
   const route=P.path("district",spawn,t);
   assert.ok(route.length,"Sin camino a "+id+"/"+JSON.stringify(t));
   for(const p of route)assert.ok(P.canStand("district",p.x,p.y),"Ruta atraviesa colisión");
   const last=route.at(-1);
   assert.ok(Math.hypot(last.x-t.x,last.y-t.y)<=12,"Ruta no alcanza interacción");
   routes++;
  }
 }
 return {entrypointResources:assets.length,sourceModules:order.filter(n=>n.endsWith(".js")).length,uniqueDomIds:ids.length,literalAssets:literals.size,canonDistricts:CANON_DISTRICTS.length,verifiedRoutes:routes,world:WORLD};
}
if(require.main===module){try{console.log(JSON.stringify(verify(process.argv[2]||path.resolve(__dirname,"..")),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={verify};
