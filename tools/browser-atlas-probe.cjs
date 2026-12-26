"use strict";
/* C07 actual click-to-walk from one map landmark to another; atlas and fallback. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],key="cronicas-paris-ghoul-v1";
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:"reduce"});page.on("pageerror",e=>errors.push(String(e)));
 await page.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,dash=proto.setLineDash;
  window.__atlasDraws=0;window.__svgDraws=0;window.__routeDraws=0;
  proto.drawImage=function(source,...args){if(source?.src?.includes("paris-atlas.webp"))window.__atlasDraws++;if(source?.src?.includes("paris-nocturno-bridge-fallback.svg"))window.__svgDraws++;return draw.call(this,source,...args);};
  proto.setLineDash=function(values){if(this.canvas?.id==="world"&&values?.[0]===3&&values?.[1]===3)window.__routeDraws++;return dash.call(this,values);};
 });
 await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
 await page.evaluate(key=>{const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
  const character={name:"QA atlas",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
  localStorage.setItem(key,JSON.stringify({version:1,character,scene:"paris",x:46,y:267,appreciation:10,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:false,hasSpoken:true,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},venue:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{elysee:true},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1250}}));},key);
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();};
 await reload();
 await page.waitForFunction(()=>window.VTM_NOIR_CITY_MAP?.status()==="ready"&&window.__atlasDraws>0,null,{timeout:15000});
 if(await page.locator("#visualEffectsBtn").getAttribute("aria-pressed")==="false")await page.locator("#visualEffectsBtn").click();
 await page.screenshot({path:"rework-atlas.png"});
 const world=page.locator("#world");
 async function walkTo(id,requireRoute=true,viaMenu=false){
  const loc=await page.evaluate(id=>window.VTM_DATA.locations.find(x=>x.id===id),id),target={x:(loc.x+loc.w/2)/2.1,y:(loc.y+loc.h/2)/2};
  const before=await read(),priorDash=await page.evaluate(()=>window.__routeDraws);const box=await world.boundingBox();
  if(viaMenu){await page.locator("#stageDestinations").click();await page.locator("#dialogOptions button").filter({hasText:loc.name}).click();}
  else await page.mouse.click(box.x+target.x/480*box.width,box.y+target.y/300*box.height);
  if(requireRoute)await page.waitForFunction(n=>window.__routeDraws>n,priorDash);
  // No coordinate mutation: wait actual movement, then save and examine position.
  await page.waitForFunction(name=>document.getElementById("floatingHint").textContent.includes(name),loc.name,{timeout:20000});
  await page.locator("#manualSaveBtn").click();const after=await read();
  assert.ok(Math.hypot(after.x-before.x,after.y-before.y)>15,"Player did not move on atlas");assert.ok(Math.hypot(after.x-target.x,after.y-target.y)<100,"Player not at destination");
  await world.focus();await page.keyboard.press("e");await page.locator("#dialogOptions button").filter({hasText:"Explorar las calles de"}).waitFor();
  return {id,from:[before.x,before.y],to:[after.x,after.y],target};
 }
 const far=await walkTo("elysee");await page.locator("#dialogOptions button").filter({hasText:"Explorar las calles de"}).click();assert.equal((await read()).district,"elysee");
 await page.waitForFunction(()=>window.VTM_NOIR_TRANSITIONS?.active(),null,{timeout:3000});
 await page.waitForFunction(()=>!window.VTM_NOIR_TRANSITIONS?.active(),null,{timeout:3000});
 await page.waitForTimeout(300);await page.locator("#world").screenshot({path:"rework-atlas-elysee.png"});
 // With FX disabled the transition must not delay route/scene state.
 await page.locator("#visualEffectsBtn").click();await page.locator("#stageMapExit").click();assert.equal((await read()).scene,"paris");assert.equal(await page.evaluate(()=>window.VTM_NOIR_TRANSITIONS?.active()),false);
 const next=await walkTo("hemeroteca",true,true);await page.locator("#dialogClose").click();
 await page.route("**/paris-atlas.webp",route=>route.abort());await reload();
 await page.waitForFunction(()=>window.__svgDraws>0,null,{timeout:15000});const fallback=await walkTo("policia",false);
 await page.locator("#dialogOptions button").filter({hasText:"Explorar las calles de"}).click();assert.equal((await read()).district,"policia");
 await page.unroute("**/paris-atlas.webp");
 assert.deepEqual(errors,[]);fs.writeFileSync("browser-atlas-probe.json",JSON.stringify({far,next,fallback,atlasDrawn:true,routeDrawn:true,fadePresentationOnly:true,svgFallback:true},null,2));console.log("OK: atlas real, caminar por ruta, transición sin bloquear estado y fallback SVG");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
