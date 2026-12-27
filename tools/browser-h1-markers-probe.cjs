"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const key="cronicas-paris-ghoul-v1",url="http://127.0.0.1:4173/";
(async()=>{const browser=await chromium.launch({headless:true}),results=[],errors=[];
try{for(const mobile of [false,true]){const ctx=await browser.newContext(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce"}:{viewport:{width:1280,height:900},reducedMotion:"reduce"}),p=await ctx.newPage();p.on("pageerror",e=>errors.push(String(e)));try{
await p.addInitScript(()=>{const orig=CanvasRenderingContext2D.prototype.arc;window.__h1mark=[];CanvasRenderingContext2D.prototype.arc=function(x,y,r,...args){if(this.canvas.id==="world"&&x===0&&y===0&&r===7.5){const m=this.getTransform();if(m.a&&m.d&&Math.abs(m.b)<.001&&Math.abs(m.c)<.001){const q={x:m.e/m.a,y:m.f/m.d};if(!__h1mark.some(a=>Math.hypot(a.x-q.x,a.y-q.y)<.01))__h1mark.push(q)}}return orig.call(this,x,y,r,...args)}});
await p.goto(url,{waitUntil:"load"});const venues=await p.evaluate(()=>Object.keys(VTM_URBAN_LAYOUT.rooms).filter(k=>k.startsWith("venue:")).map(k=>k.slice(6)));assert.equal(venues.length,8);
for(const venue of mobile?["bastilla"]:venues)for(const role of ["workfield","display"]){
const layout=await p.evaluate(id=>VTM_URBAN_LAYOUT.rooms["venue:"+id],venue);
await p.evaluate(({key,venue,layout})=>{const d=VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,3])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,2])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));const character={name:"QA marcadores",clan:"Gangrel",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{Animalismo:1,Fortaleza:1,Protean:1},appearance:VTM_APPEARANCE.normalize()};localStorage.setItem(key,JSON.stringify({version:1,character,scene:"venue",district:venue,venue,...layout.spawn,questIndex:1,hasSpoken:true,appreciation:30,embraced:true,initialDisciplines:{status:"complete"},clock:{night:3,minutes:1380},mechanics:{health:7,blood:4,will:5},story:{xp:7,totalXp:9},access:{elysee:true},exposure:0,arc:{clues:[],visited:[],outcome:null},elizabeth:{status:"reported",evidence:["apartment"]},cityPos:{x:46,y:267},venueReturn:{scene:"district",district:venue,x:240,y:195}}))},{key,venue,layout});
await p.reload({waitUntil:"load"});if(mobile)await p.locator("#continueGame").tap();else await p.locator("#continueGame").click();await p.waitForFunction(id=>VTM_NOIR_INTERIORS.status("venue:"+id)==="ready",venue);
const anchor=layout.anchors[role];await p.waitForFunction(a=>__h1mark.some(q=>Math.hypot(q.x-a.x,q.y-a.y)<.15),anchor);
const before=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(await p.evaluate(g=>VTM_NPCS.nearby(g)?.role||null,before),null);
await p.evaluate(()=>{const P=VTM_PHYSICS,old=P.slide;window.__motion=[];P.slide=function(scene,x,y,dx,dy){const q=old(scene,x,y,dx,dy);__motion.push({scene,x:q.x,y:q.y,clear:P.canStand(scene,q.x,q.y)});return q}});
const world=p.locator("#world");await world.scrollIntoViewIfNeeded();const b=await world.boundingBox(),x=b.x+b.width*anchor.x/480,y=b.y+b.height*anchor.y/300;
if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
await p.waitForFunction(t=>{const q=__motion.at(-1);return q&&Math.hypot(q.x-t.x,q.y-t.y)<3},anchor,{timeout:25000});await p.waitForTimeout(200);if(mobile)await p.locator("#manualSaveBtn").tap();else await p.locator("#manualSaveBtn").click();
const after=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(await p.evaluate(g=>VTM_NPCS.nearby(g)?.role,after),role);assert.ok((await p.evaluate(()=>__motion)).every(q=>q.clear));
const subset=g=>({clock:g.clock,health:g.mechanics.health,blood:g.mechanics.blood,will:g.mechanics.will,hunt:g.mechanics.huntHistory||[],exposure:g.exposure,xp:g.story.xp,evidence:g.elizabeth.evidence});assert.deepEqual(subset(after),subset(before));
const button=p.locator("#actionsBtn");if(mobile)await button.tap();else await button.click();const hunt=p.locator("#dialogOptions button").filter({hasText:"Cazar · reponer Reserva de Sangre"}).first();assert.equal(await hunt.isDisabled(),role==="workfield");if(role==="workfield")assert.match(await hunt.innerText(),/observaci/i);
if(role==="display"){if(mobile)await hunt.tap();else await hunt.click();assert.ok(await p.locator("#dialogOptions button").filter({hasText:"Caza habitual"}).count());}
if(venue==="bastilla"||venue==="hemeroteca"||venue==="stjuly")await p.screenshot({path:"rework-h1-"+venue+"-"+role+(mobile?"-mobile":"")+".png"});
assert.deepEqual(subset(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)),subset(before));
results.push({venue,role,mobile,mark:anchor,actual:[after.x,after.y],huntEnabled:role==="display",resourcesUnchanged:true});fs.writeFileSync("browser-h1-markers-probe.json",JSON.stringify(results,null,2));console.log("H1 "+JSON.stringify(results.at(-1)));
}
}finally{await ctx.close()}}
assert.equal(results.length,18);assert.deepEqual(errors,[]);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
