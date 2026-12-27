"use strict";
/* Living-street visual state is driven by actual RPG pressure/time, not hidden gameplay changes. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],results=[],key="cronicas-paris-ghoul-v1";
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:"reduce"});page.on("pageerror",e=>errors.push(String(e)));
 await page.addInitScript(()=>{const proto=CanvasRenderingContext2D.prototype,stroke=proto.stroke;window.__qaRain=0;proto.stroke=function(...args){if(this.canvas?.id==="world"&&typeof this.strokeStyle==="string"&&(/192,\s*210,\s*223|163,\s*188,\s*212/.test(this.strokeStyle)))window.__qaRain++;return stroke.apply(this,args);};});
 await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
 const basic=await page.evaluate(()=>{const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,3])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,2])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
 const character={name:"QA atmósfera",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{Auspex:1,Celeridad:1,Presencia:1},appearance:window.VTM_APPEARANCE.normalize()};
 return {version:1,character,scene:"district",district:"stjuly",x:240,y:195,appreciation:10,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:true,hasSpoken:true,disciplineSpent:3,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},venue:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:3,minutes:1230},mechanics:{health:7,blood:5,will:3}};});
 await page.addInitScript(k=>{const p=sessionStorage.getItem("__atmosQa");if(p){localStorage.setItem(k,p);sessionStorage.removeItem("__atmosQa");}},key);
 for(const [district,minutes,stage,points,phase] of [["stjuly",1230,"quiet",0,"evening"],["stjuly",180,"pressure",5,"deep"],["tuneles",300,"warning",2,"late"]]){
  const fixture={...basic,district,clock:{night:3,minutes},cityConsequences:{repression:{cells:{[district]:{stage,points,lastTick:3,lastIncident:3,warningNight:2}}}}};
  await page.evaluate(g=>sessionStorage.setItem("__atmosQa",JSON.stringify(g)),fixture);await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();
  await page.waitForFunction(d=>window.VTM_NOIR_BACKPLATE.status(d)==="ready"&&window.VTM_NOIR_BACKPLATE.active(),district,{timeout:12000});
  const actual=await page.evaluate(k=>{const g=JSON.parse(localStorage.getItem(k)),before=JSON.stringify(g),p=window.VTM_NOIR_ATMOSPHERE.profile(g),w={x:g.x-15,y:g.y};const facing=window.VTM_NOIR_ATMOSPHERE.civilianPose(g,w,"left",1,0);return {profile:p,facing,unchanged:before===JSON.stringify(g)&&w.x===g.x-15};},key);
  assert.equal(actual.profile.phase,phase);assert.equal(actual.profile.stage,stage);assert.equal(actual.unchanged,true);assert.equal(actual.facing,stage==="quiet"?"left":"right");
  if(await page.locator("#visualEffectsBtn").getAttribute("aria-pressed")==="false")await page.locator("#visualEffectsBtn").click();
  await page.waitForTimeout(400);const rainOn=await page.evaluate(()=>window.__qaRain);if(district==="tuneles")assert.equal(rainOn,0,"No rain streaks underground");else assert.ok(rainOn>0,"Street rain not drawn");
  await page.locator("#world").screenshot({path:"rework-atmos-"+district+"-"+stage+".png"});
  const sample=await page.locator("#world").evaluate(c=>{const ctx=c.getContext("2d");return [[120,220],[380,320],[620,430],[840,280],[338,198],[480,200],[796,208],[178,444],[514,444]].flatMap(([x,y])=>Array.from(ctx.getImageData(x,y,1,1).data));});
  await page.locator("#visualEffectsBtn").click();await page.waitForTimeout(150);const stopped=await page.evaluate(()=>window.__qaRain);await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>window.__qaRain),stopped,"FX off still draws rain");
  results.push({district,phase,stage,rainOn,sample,unchanged:true,fxOff:true});
 }
 assert.notDeepEqual(results[0].sample,results[1].sample,"Local time/tension should produce different rendered frame");
 assert.deepEqual(errors,[]);fs.writeFileSync("browser-atmosphere-probe.json",JSON.stringify(results,null,2));console.log("ATMOSPHERE "+JSON.stringify(results));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
