"use strict";
/* C08 all seven personalized residences, real entry/return and known Domitor identity. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],results=[],key="cronicas-paris-ghoul-v1";
 try{
 const clans={Toreador:"duvalier",Ventrue:"wyndham",Tremere:"marcus",Nosferatu:"erebos",Brujah:"lucien",Gangrel:"gabriel",Malkavian:"marianne"};
 for(const [clan,slug] of Object.entries(clans)){
  const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:"reduce"});
  try{
   const page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));
   await page.addInitScript(()=>{const original=CanvasRenderingContext2D.prototype.drawImage;window.__qaDomitorImages={};CanvasRenderingContext2D.prototype.drawImage=function(source,...args){if(source?.src?.includes("/art-prototype/characters/")){const name=source.src.split("/").at(-1);window.__qaDomitorImages[name]=(window.__qaDomitorImages[name]||0)+1;}return original.call(this,source,...args);};});
   await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
   const master=await page.evaluate(({key,clan})=>{const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
    const character={name:"QA "+clan,concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan,attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
    localStorage.setItem(key,JSON.stringify({version:1,character,scene:"house",x:240,y:155,appreciation:0,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:false,hasSpoken:false,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},venue:null,district:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1250}}));return d.clans[clan].master;
   },{key,clan});
   await page.addInitScript(k=>{const pending=sessionStorage.getItem("__clanQa");if(pending){localStorage.setItem(k,pending);sessionStorage.removeItem("__clanQa");}},key);
   const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),reload=async()=>{await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();},interact=async()=>{await page.locator("#world").focus();await page.keyboard.press("e");};
   const start=Date.now();await page.reload({waitUntil:"load"});const welcomeMs=Date.now()-start;const prePlay=await page.evaluate(()=>performance.getEntriesByType("resource").filter(r=>/-house\.webp$|-seated\.webp$/.test(r.name)).length);assert.equal(prePlay,0,"Welcome should not preload any clan house or Domitor cutout");await page.locator("#continueGame").click();await page.waitForFunction(id=>window.VTM_NOIR_INTERIORS.status(id)==="ready"&&window.VTM_NOIR_INTERIORS.active(),clan+":house",{timeout:15000});
   await page.waitForFunction(file=>window.__qaDomitorImages[file]>0,slug+"-seated.webp",{timeout:15000});
   const readyMs=Date.now()-start,initialTransfers=await page.evaluate(()=>performance.getEntriesByType("resource").filter(r=>/-house\.webp$|-seated\.webp$/.test(r.name)).map(r=>({name:r.name.split("/").at(-1),bytes:r.transferSize})));const lazy=initialTransfers.map(r=>r.name);
   assert.deepEqual([...new Set(lazy)].sort(),[clan.toLowerCase()+"-house.webp",slug+"-seated.webp"].sort(),"Only current clan art should load lazily");
   await page.screenshot({path:"rework-clan-"+clan.toLowerCase()+".png"});await interact();await page.locator("#dialogTitle").filter({hasText:master}).waitFor();
   await page.waitForFunction(slug=>document.getElementById("npcPortrait").dataset.noirPortrait===slug,slug,{timeout:12000});await page.locator("#dialogClose").click();
   const appearance=(await read()).character.appearance,rooms=[];
   for(const [scene,x] of [["study",44],["quarters",436]]){
    const world=page.locator("#world");await world.scrollIntoViewIfNeeded();const box=await world.boundingBox();await page.mouse.click(box.x+x/480*box.width,box.y+233/300*box.height);
    await page.waitForFunction(scene=>document.getElementById("floatingHint").textContent.includes(scene==="study"?"Entrar al despacho":"Entrar a las habitaciones"),scene,{timeout:15000});await interact();assert.equal((await read()).scene,scene);
    const state=await page.waitForFunction(id=>{const s=window.VTM_NOIR_INTERIORS.status(id);return s==="loading"?false:s;},clan+":"+scene,{timeout:15000}).then(h=>h.jsonValue());
    assert.ok(["ready","unavailable"].includes(state),clan+" "+scene+" missing safe fallback: "+state);
    if(state==="unavailable")await page.waitForFunction(()=>!window.VTM_NOIR_INTERIORS.active(),null,{timeout:4000});
    else await page.waitForFunction(()=>window.VTM_NOIR_INTERIORS.active(),null,{timeout:4000});
    await page.waitForTimeout(300);const coverage=await page.locator("#world").evaluate(c=>{const ctx=c.getContext("2d");return [[100,100],[480,300],[800,500]].map(([x,y])=>{const rgb=ctx.getImageData(x,y,1,1).data;return rgb[0]+rgb[1]+rgb[2];});});assert.ok(coverage.some(x=>x>25),"Empty room fallback");
    const draws=await page.evaluate(file=>window.__qaDomitorImages[file],slug+"-seated.webp");const metric=await page.evaluate(({clan,scene})=>window.VTM_URBAN_LAYOUT.rooms[clan+":"+scene]?.exitApproach||null,{clan,scene});if(metric){await page.evaluate(()=>{const P=VTM_PHYSICS,slide=P.slide;window.__clanExit=null;P.slide=function(scene,x,y,dx,dy){const q=slide(scene,x,y,dx,dy);window.__clanExit={...q,clear:P.canStand(scene,q.x,q.y)};return q;};});const b=await world.boundingBox();await page.mouse.click(b.x+metric.x/480*b.width,b.y+metric.y/300*b.height);await page.waitForFunction(a=>window.__clanExit?.clear&&Math.hypot(__clanExit.x-a.x,__clanExit.y-a.y)<5.5,metric,{timeout:15000});await page.waitForFunction(()=>document.getElementById("floatingHint").textContent.includes("Regresar al salón"));}await interact();assert.equal((await read()).scene,"house");await page.waitForFunction(file=>window.__qaDomitorImages[file]>0,slug+"-seated.webp");await page.waitForFunction(({file,draws})=>window.__qaDomitorImages[file]>draws,{file:slug+"-seated.webp",draws});rooms.push({scene,state,returned:true});
   }
   assert.deepEqual((await read()).character.appearance,appearance);const finalTransfers=await page.evaluate(()=>performance.getEntriesByType("resource").map(r=>r.name.split("/").at(-1)).filter(n=>/-house\.webp$|-seated\.webp$/.test(n)));assert.deepEqual(finalTransfers.sort(),lazy.sort(),"Return to house should reuse loaded assets without second request");results.push({clan,master,painted:true,portrait:slug,lazy,initialTransfers,welcomeMs,readyMs,rooms,persisted:true,reused:true});console.log("CLAN HOME OK "+clan);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);fs.writeFileSync("browser-clan-residences-probe.json",JSON.stringify(results,null,2));console.log("CLAN RESIDENCES "+JSON.stringify(results));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
