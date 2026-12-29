"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),os=require("node:os"),vm=require("node:vm"),crypto=require("node:crypto"),{spawnSync}=require("node:child_process");
const root=path.resolve(__dirname,".."),{build,readManifest,chunk}=require("../tools/build-entry-bundles.cjs");
const legacyOrder=[
 "vtm-urban-layout.js",
 "vtm-data.js",
 "vtm-content.js",
 "vtm-npcs.js",
 "vtm-arcs.js",
 "vtm-appearance.js",
 "vtm-art-polish.js",
 "vtm-painted-avatar.js",
 "vtm-urban-cars.js",
 "vtm-noir-actors.js",
 "vtm-noir-glyphs.js",
 "vtm-noir-character-art.js",
 "vtm-noir-interiors.js",
 "vtm-noir-city-map.js",
 "vtm-graphics.js",
 "vtm-atlas-nav.js",
 "vtm-physics.js",
 "vtm-mechanics.js",
 "vtm-ambience.js",
 "vtm-shops.js",
 "vtm-contacts.js",
 "vtm-local-cases.js",
 "vtm-noir-backplate.js",
 "vtm-districts.js",
 "vtm-story.js",
 "vtm-fauna.js",
 "vtm-fauna-capabilities.js",
 "vtm-noir-fauna.js",
 "vtm-main-learning.js",
 "vtm-story-ui.js",
 "vtm-equipment.js",
 "vtm-advanced-tactics.js",
 "vtm-tactics.js",
 "vtm-tactics-ui.js",
 "vtm-economy.js",
 "vtm-economy-ui.js",
 "vtm-world-powers.js",
 "vtm-world-powers-ui.js",
 "vtm-case-interiors.js",
 "vtm-case-visuals.js",
 "vtm-case-actors.js",
 "vtm-noir-civilians.js",
 "vtm-city-life.js",
 "vtm-reactive-city.js",
 "vtm-reactive-districts.js",
 "vtm-elizabeth.js",
 "vtm-save.js",
 "vtm-politics.js",
 "vtm-politics-ui.js",
 "vtm-court.js",
 "vtm-court-ui.js",
 "vtm-vitae.js",
 "vtm-principado.js",
 "vtm-conspiracy.js",
 "vtm-city-consequences.js",
 "vtm-stealth-chase.js",
 "vtm-parker-politics.js",
 "vtm-parker-dossier.js",
 "vtm-hunters.js",
 "vtm-hunters-case.js",
 "vtm-portable-save.js",
 "vtm-portable-ui.js",
 "vtm-noir-portraits.js",
 "vtm-noir-tension.js",
 "vtm-noir-scenes.js",
 "vtm-noir-atmosphere.js",
 "vtm-dialog-access.js",
 "vtm-noir-transitions.js",
 "vtm-post-verdict.js",
 "vtm-ambient-audio.js",
 "vtm-audio-ui.js",
 "vtm-notebook.js",
 "vtm-noir-rumbo.js",
 "vtm-noir-roll.js",
 "vtm-campaign-guide.js",
 "vtm-game.js"
];
const manifest=readManifest(root),sources=manifest.groups.flatMap(g=>g.sources);
assert.equal(legacyOrder.length,76);
assert.equal(new Set(sources).size,sources.length);
const assertLegacyOrder=order=>assert.deepEqual(order.filter(n=>legacyOrder.includes(n)),legacyOrder,"Every original source must remain once, in original order");
assertLegacyOrder(sources);
assert.equal(manifest.groups.length,8);
assert.deepEqual(manifest.groups.filter(g=>g.direct).map(g=>g.file),["vtm-urban-layout.js","vtm-noir-roll.js","vtm-game.js"]);
assert.equal(manifest.groups.at(-1).file,"vtm-game.js");
assert.equal(build(root).stale,0);
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
for(const g of manifest.groups)if(!g.direct){
 const actual=fs.readFileSync(path.join(root,g.file));
 assert(actual.equals(chunk(root,g)));
 for(const source of g.sources){
  const raw=fs.readFileSync(path.join(root,source));
  assert(actual.includes(raw),"Source bytes changed in bundle: "+source);
  assert(actual.includes(Buffer.from("Source: "+source+" SHA256: "+sha(raw))));
 }
}
// Audit classic script invariants without adding a runtime npm dependency.
// The pinned Node Quality environment has Acorn bundled; fail closed if the
// parser cannot perform this audit rather than silently accepting new globals.
const auditCode=`
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),acorn=require("internal/deps/acorn/acorn/dist/acorn");
const names=JSON.parse(process.argv[1]),root=process.argv[2];let count=0;
for(const name of names){
 const text=fs.readFileSync(path.join(root,name),"utf8"),ast=acorn.parse(text,{ecmaVersion:"latest",sourceType:"script"});
 for(const node of ast.body){
  assert.equal(node.type,"ExpressionStatement","Top-level declaration would be scoped differently: "+name);
  if(node.directive){assert.equal(node.directive,"use strict",name);continue;}
  const expr=node.expression;
  if(expr.type==="AssignmentExpression")assert(expr.left.type==="MemberExpression"&&expr.left.object.name==="window",name+" must export via window");
  else assert(expr.type==="CallExpression"&&["FunctionExpression","ArrowFunctionExpression"].includes(expr.callee.type),name+" must be a standalone IIFE");
 }
 const visit=node=>{
  if(!node||typeof node!=="object")return;
  if(node.type==="ImportExpression")assert.fail("Dynamic import changes script identity: "+name);
  if(node.type==="Identifier"&&["arguments","currentScript","eval"].includes(node.name))assert.fail("Classic script context-sensitive identifier: "+name+" "+node.name);
  if(node.type==="MemberExpression"&&node.object?.name==="document"&&node.property?.name==="write")assert.fail("Parser-context write: "+name);
  for(const [k,v] of Object.entries(node))if(k!=="loc")Array.isArray(v)?v.forEach(visit):visit(v);
 };
 visit(ast);count++;
}
console.log("AST classic script audit:",count);
`;
const audited=spawnSync(process.execPath,["--expose-internals","-e",auditCode,JSON.stringify(sources.slice(0,-1)),root],{encoding:"utf8",timeout:15000});
assert.equal(audited.status,0,audited.stdout+audited.stderr);
console.log(audited.stdout.trim());
// Run actual module bytes and generated bundles in matching isolated classic
// script contexts. No caller's save, network, or actual browser is used here.
function context(){
 const events=[],errors=[],images=[];
 const c={console,Image:class{constructor(){images.push(this)}set src(v){this.url=v}get src(){return this.url}},document:{readyState:"loading",addEventListener:(t)=>events.push(["document",t]),getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[]},addEventListener:t=>events.push(["window",t]),reportError:e=>errors.push(e.message),setTimeout:()=>0,clearTimeout(){},localStorage:{getItem:()=>null,setItem(){}},requestAnimationFrame:()=>0,matchMedia:()=>({matches:false}),performance:{now:()=>0},location:{href:"http://localhost/"},TextEncoder};c.window=c;vm.createContext(c);return {c,events,errors,images};
}
function execute(list){
 const env=context();for(const f of list){try{vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),env.c,{filename:f})}catch(e){env.errors.push(e.message)}}
 assert.deepEqual(env.errors,[]);
 const keys=Object.keys(env.c).filter(k=>k.startsWith("VTM_")).sort();
 const exports=Object.fromEntries(keys.map(k=>[k,Object.fromEntries(Object.keys(env.c[k]).sort().map(p=>[p,typeof env.c[k][p]]))]));
 const fixture={version:1,character:{name:"QA",clan:"Toreador",willpower:5,attr:{Fuerza:2},skills:{Pelea:1},virtues:{Conciencia:3}},clock:{night:4,minutes:1215},scene:"house",x:240,y:220,history:["QA"],mechanics:{tokens:{pista:1},used:{}}};
 const storage=new Map(),adapter={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 const S=env.c.VTM_SAVE,clans=env.c.VTM_DATA.clans;
 assert(S.save(adapter,"key",fixture,clans));const original=storage.get("key");
 adapter.setItem("key",JSON.stringify({...fixture,mechanics:{tokens:"damaged"}}));
 assert.equal(S.loadObserved(adapter,"key",clans).fromBackup,true);
 assert.equal(storage.get("key-backup"),original);
 const recovered=S.loadObserved(adapter,"key",clans);
 assert(S.saveObserved(adapter,"key",recovered.game,clans,recovered.primary).ok);
 assert.equal(storage.get("key-backup"),original);
 const portable=env.c.VTM_PORTABLE_SAVE.exportStored(adapter,"key",clans);
 assert.equal(env.c.VTM_PORTABLE_SAVE.inspect(portable.text,clans).summary.night,4);
 // Genuine image module error callbacks and fallback state, using fake Image.
 assert.match(env.images[0].src,/personajes-paris-v4/);env.images[0].onerror();
 assert.match(env.images[1].src,/personajes-paris-v3/);env.images[1].onerror();
 assert.equal(env.c.VTM_GRAPHICS.assetStatus().atlasFailed,true);
 assert.equal(env.c.VTM_NOIR_INTERIORS.status("Toreador:house"),"loading");env.images.at(-1).onerror();
 assert.equal(env.c.VTM_NOIR_INTERIORS.status("Toreador:house"),"failed");
 assert.equal(env.c.VTM_NOIR_INTERIORS.draw({drawImage(){assert.fail("must not draw failed image")}},"Toreador:house"),false);
 return {exports,events:env.events,save:[...storage],fallbackImages:env.images.map(img=>img.src),atlas:JSON.stringify(env.c.VTM_GRAPHICS.assetStatus())};
}
const originals=execute(sources.slice(0,-1)),bundles=execute(manifest.groups.slice(0,-1).map(g=>g.file));
assert.deepEqual(bundles,originals,"Bundled and individual scripts must expose the same API, lifecycle registrations, save/recovery and visual fallbacks");
assert.equal(Object.keys(bundles.exports).length,74);
assert.equal(bundles.events.filter(e=>e[1]==="DOMContentLoaded").length,2);
// A failed source reports the exception to the browser error channel and the
// next classic script in that chunk remains executable. Do not suppress it.
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"paris-entry-bundles-"));
try{
 for(const name of [...new Set(["index.html","entry-bundles.json",...sources,...manifest.groups.map(g=>g.file)])])fs.copyFileSync(path.join(root,name),path.join(tmp,name));
 for(const name of fs.readdirSync(root).filter(n=>n.endsWith(".css")))fs.copyFileSync(path.join(root,name),path.join(tmp,name));
 fs.mkdirSync(path.join(tmp,"tools"));
 for(const name of ["build-entry-bundles.cjs","refresh-cache.cjs"])fs.copyFileSync(path.join(root,"tools",name),path.join(tmp,"tools",name));
 const run=(tool,arg)=>spawnSync(process.execPath,[path.join(tmp,"tools",tool),arg],{cwd:tmp,encoding:"utf8",timeout:10000});
 const assertStatus=(r,n)=>assert.equal(r.status,n,r.stdout+r.stderr);
 const indexPath=path.join(tmp,"index.html"),originalIndex=fs.readFileSync(indexPath,"utf8");
 const first=manifest.groups.find(g=>!g.direct),source=first.sources[0],sourcePath=path.join(tmp,source);
 const before=fs.readFileSync(sourcePath);
 fs.appendFileSync(sourcePath,"\n/* QA source change */\n");
 assert.equal(build(tmp).stale,1);
 assertStatus(run("refresh-cache.cjs","--check"),1);
 assert.equal(fs.readFileSync(indexPath,"utf8"),originalIndex);
 const other=fs.readFileSync(path.join(tmp,manifest.groups.filter(g=>!g.direct)[1].file));
 assertStatus(run("refresh-cache.cjs","--write"),0);
 assert(!fs.readFileSync(indexPath,"utf8").includes(originalIndex.match(new RegExp(first.file+"\\?v=sha256-[a-f0-9]{12}"))[0]));
 assert(fs.readFileSync(path.join(tmp,manifest.groups.filter(g=>!g.direct)[1].file)).equals(other));
 assertStatus(run("refresh-cache.cjs","--check"),0);
 assert.equal(build(tmp).stale,0);
 // Direct generated-byte corruption cannot pass even with an unchanged source.
 fs.appendFileSync(path.join(tmp,first.file),"\n/* QA corrupt generated bundle */");
 assert.equal(build(tmp).stale,1);assertStatus(run("refresh-cache.cjs","--check"),1);
 fs.writeFileSync(sourcePath,before);assertStatus(run("refresh-cache.cjs","--write"),0);
 // Stale/duplicate manifest and an unexpected script tag must fail.
 const manifestPath=path.join(tmp,"entry-bundles.json"),initialManifest=fs.readFileSync(manifestPath,"utf8");
 const duplicate=JSON.parse(initialManifest);duplicate.groups[1].sources.push(duplicate.groups[1].sources[0]);fs.writeFileSync(manifestPath,JSON.stringify(duplicate));
 assert.throws(()=>build(tmp),/duplicada/);fs.writeFileSync(manifestPath,initialManifest);
 // Reordered or dropped legacy source cannot pass even if generated bytes
 // are rebuilt. The frozen old sequence is a separate semantic contract.
 for(const mode of ["reorder","drop"]){
  const altered=JSON.parse(initialManifest),list=altered.groups[1].sources;
  if(mode==="reorder")[list[0],list[1]]=[list[1],list[0]];else list.shift();
  fs.writeFileSync(manifestPath,JSON.stringify(altered));
  assert.equal(build(tmp).stale,1);
  build(tmp,{write:true});
  assert.equal(build(tmp).stale,0);
  assert.throws(()=>assertLegacyOrder(readManifest(tmp).groups.flatMap(g=>g.sources)),/Every original source/);
  fs.writeFileSync(manifestPath,initialManifest);build(tmp,{write:true});
 }
 fs.writeFileSync(indexPath,originalIndex.replace("</body>",'<script defer src="vtm-extra.js"></script></body>'));
 assert.throws(()=>build(tmp),/Entrada no clásica/);
 fs.writeFileSync(indexPath,originalIndex);
 // The explicit source boundary preserves source directives and exception isolation.
 const fakeA=path.join(tmp,"vtm-test-a.js"),fakeB=path.join(tmp,"vtm-test-b.js");
 fs.writeFileSync(fakeA,'"use strict"; window.__firstThis=this===window; throw Error("QA source failure");');
 fs.writeFileSync(fakeB,'window.__nextRuns=true; window.__nextThis=this===window;');
 const env=context();vm.runInContext(chunk(tmp,{sources:["vtm-test-a.js","vtm-test-b.js"]}).toString(),env.c);
 assert.deepEqual(env.errors,["QA source failure"]);assert.equal(env.c.__firstThis,true);assert.equal(env.c.__nextRuns,true);assert.equal(env.c.__nextThis,true);
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
console.log("PASS: 76 original source order, 8 scripts, exact source hash/fidelity, stale bundle/cache and manifest failures, equivalent real modules/save/recovery/fallbacks/lifecycle, error reporting preserved");
