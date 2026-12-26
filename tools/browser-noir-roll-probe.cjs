"use strict";
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict"),key="cronicas-paris-ghoul-v1",url="http://127.0.0.1:4173/";
(async()=>{const browser=await chromium.launch({headless:true}),report=[],errors=[];
try{
async function run(width,height,kind,random,enabled=true,coverage=false){
const touch=width<1000,ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),p=await ctx.newPage();
p.on("pageerror",e=>errors.push(String(e)));
if(!enabled)await p.route("**/vtm-noir-roll.js?*",r=>r.abort());
await p.goto(url,{waitUntil:"load"});
await p.evaluate(({key,kind,coverage})=>{const d=VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,3])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,2])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));backgrounds.Contactos=2;
const character={name:"QA tiradas",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:VTM_APPEARANCE.normalize()};
const source=kind==="source",venue=source?"policia":"stjuly",q=source?"archivos":"club";
const a=VTM_URBAN_LAYOUT.rooms?.["venue:"+venue]?.anchors.workfield||{x:130,y:143};
const g={version:1,character,scene:"venue",district:null,venue,x:a.x,y:a.y,appreciation:2,activeQuest:q,readyReport:null,questIndex:source?0:1,history:[],embraced:false,hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],findings:{},outcome:null,visited:[]},relations:{dupont:0},exposure:10,cityPos:{x:150,y:85},districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1239},mechanics:{health:7,will:3,blood:0,tokens:{cobertura:coverage?1:0,pista:0,influencia:0,preparacion:0}}};
localStorage.setItem(key,JSON.stringify(g));},{key,kind,coverage});
await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();
await p.waitForFunction(()=>/Examinar archivos|Investigar el encargo/.test(document.getElementById("floatingHint").textContent));
const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),opt=t=>p.locator("#dialogOptions button").filter({hasText:t}).first();
await p.evaluate(n=>{Math.random=()=>n},random);const pre=await read();
await p.locator("#world").focus();await p.keyboard.press("e");
await opt(kind==="source"?"Investigar el caso Pierre Dupont":"Investigar el encargo de tu Domitor").click();
const selector=kind==="source"?"Examinar la fuente":"Proceder",choice=opt(selector);assert(await choice.isVisible());
let decision=null,decisionBounds=null;
if(enabled){
assert(await choice.locator(".noir-roll-choice-content").isVisible());decision={label:await choice.getAttribute("aria-label"),text:await choice.locator(".noir-roll-choice-content").innerText()};assert.match(decision.text,/Dificultad/);assert.match(decision.text,/dados/);assert.match(decision.text,/Exposición base · éxito 0 \/ fallo \+9/);assert.match(decision.label,/dif\./);
decisionBounds=await p.evaluate(()=>{const el=document.querySelector("#dialog .dialogue-shell"),r=el.getBoundingClientRect();return{width:r.width,top:r.top,bottom:r.bottom,left:r.left,right:r.right,overflow:document.documentElement.scrollWidth>innerWidth+1,buttons:[...document.querySelectorAll("#dialogOptions button,#dialogClose")].map(b=>{const r=b.getBoundingClientRect();return{w:r.width,h:r.height}})}});
assert(!decisionBounds.overflow&&decisionBounds.top>=0&&decisionBounds.bottom<=height+1&&decisionBounds.left>=0&&decisionBounds.right<=width+1);assert(decisionBounds.buttons.every(b=>b.w>=44&&b.h>=44));
 const intrinsic=await p.evaluate(()=>Array.from(document.querySelectorAll(".noir-roll-choice")).map(b=>{const x=b.getBoundingClientRect(),y=b.querySelector(".noir-roll-choice-content").getBoundingClientRect();return{x:{top:x.top,bottom:x.bottom,left:x.left,right:x.right},y:{top:y.top,bottom:y.bottom,left:y.left,right:y.right}}}));assert(intrinsic.every(q=>q.y.top>=q.x.top&&q.y.bottom<=q.x.bottom-1&&q.y.left>=q.x.left&&q.y.right<=q.x.right),"structured labels must not overflow choice "+JSON.stringify(intrinsic));decisionBounds.intrinsic=intrinsic;
 const scroll=await p.evaluate(()=>{const a=document.getElementById("dialogOptions"),r=a.getBoundingClientRect(),b=a.querySelector("button").getBoundingClientRect();return{scrollTop:a.scrollTop,firstTop:b.top,paneTop:r.top,scrollHeight:a.scrollHeight,clientHeight:a.clientHeight}});assert(scroll.scrollTop===0&&scroll.firstTop>=scroll.paneTop,"new decision starts from first option "+JSON.stringify(scroll));decisionBounds.scroll=scroll;
await p.screenshot({path:"roll-choice-"+width+"x"+height+"-"+kind+".png"});
}
assert.equal(JSON.stringify(await read()),JSON.stringify(pre),"opening decision mutated save");
await choice.click();const after=await read();
let presentation=null,bounds=null;
if(enabled){
const card=p.locator("#noirRollResult");await card.waitFor({state:"visible"});const result=await card.getAttribute("data-outcome");assert.equal(result,random===0?(kind==="source"?"partial":"failure"):"success");
const original=p.locator("#noirRollOriginal");const value=await original.locator("#dialogText").textContent();assert.match(value,/Tirada:/);const dice=(await card.locator(".noir-roll-die").allTextContents()).map(Number);assert(dice.length>0&&dice.every(v=>v===(random===0?1:10)));
const stats=await card.locator(".noir-roll-stat").evaluateAll(es=>Object.fromEntries(es.map(e=>[e.querySelector("dt").textContent,e.querySelector("dd").textContent])));
assert.equal(stats["Exposición aplicada"],(after.exposure-pre.exposure>0?"+":"")+String(after.exposure-pre.exposure));if(coverage&&random===0)assert.equal(stats["Exposición base"],"+9");
assert.equal(stats["Tiempo de la acción"],(kind==="source"?12:20)+" min");assert.equal(after.clock.minutes-pre.clock.minutes,kind==="source"?12:20);
assert.equal(await card.locator(".noir-roll-botch").count(),random===0?1:0);
presentation={result,stats,dice,original:value};
bounds=await p.evaluate(()=>{const d=document.querySelector("#dialog .dialogue-shell"),r=d.getBoundingClientRect(),c=document.getElementById("dialogClose").getBoundingClientRect(),s=document.querySelector("#noirRollOriginal summary").getBoundingClientRect();return{top:r.top,bottom:r.bottom,left:r.left,right:r.right,overflow:document.documentElement.scrollWidth>innerWidth+1,close:[c.width,c.height,c.top,c.bottom],summary:[s.width,s.height]}});
assert(!bounds.overflow&&bounds.top>=0&&bounds.bottom<=height+1&&bounds.left>=0&&bounds.right<=width+1);assert(bounds.close[0]>=44&&bounds.close[1]>=44&&bounds.summary[1]>=44);
await p.screenshot({path:"roll-result-"+width+"x"+height+"-"+kind+".png"});
await original.locator("summary").click();assert.equal(await original.getAttribute("open"),"");assert(await p.locator("#dialogText").isVisible());await original.locator("summary").click();assert.equal(await original.getAttribute("open"),null);
const saved=await read();assert.deepEqual(saved,after,"disclosure changed save");
await p.locator("#dialogTitle").focus();await p.keyboard.press("Tab");let focus=await p.evaluate(()=>({tag:document.activeElement.tagName,visible:document.activeElement.matches(":focus-visible"),w:parseFloat(getComputedStyle(document.activeElement).outlineWidth)}));assert(focus.visible&&focus.w>=2);
}
await opt(kind==="source"?"Guardar esta información":"Volver a informar").click();assert.equal(await p.locator("#noirRollResult").count(),0);assert.deepEqual(await read(),after,"close altered result");
const projection={clock:after.clock,exposure:after.exposure,arc:after.arc,readyReport:after.readyReport,mechanics:after.mechanics,story:after.story,history:after.history};
await ctx.close();return{width,height,kind,random,enabled,coverage,decision,decisionBounds,presentation,bounds,projection};
}
for(const [width,height,kind,rng,coverage] of [[1280,900,"source",0,true],[844,390,"source",.99,false],[568,320,"standard",0,true],[390,844,"standard",.99,false]]){
const candidate=await run(width,height,kind,rng,true,coverage),legacy=await run(width,height,kind,rng,false,coverage);assert.deepEqual(candidate.projection,legacy.projection,"same input/RNG must match legacy results");report.push({...candidate,legacyEqual:true});}
assert.deepEqual(errors,[]);fs.writeFileSync("roll-browser-report.json",JSON.stringify({report,errors},null,2));console.log("OK O2 four viewport real menus and outcomes; identical legacy callback/result states, coverage, disclosure read-only.");
}catch(err){fs.writeFileSync("roll-browser-report.json",JSON.stringify({report,errors,error:String(err)},null,2));throw err;}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
