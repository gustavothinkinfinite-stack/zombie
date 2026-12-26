"use strict";
/* CI local only; synthetic surveillance episodes, no real player storage. */
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright");
(async()=>{
 const browser=await chromium.launch({headless:true}),key="cronicas-paris-ghoul-v1",url="http://127.0.0.1:4173/",checks=[],errors=[];
 try{
  async function fixture(mode,run){
   const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   try{
    const page=await ctx.newPage();page.on("pageerror",e=>errors.push(String(e)));
    await page.goto(url,{waitUntil:"load"});
    await page.evaluate(({key,mode})=>{
     const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
     const character={name:"QA vigilancia",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
     const game={version:1,character,scene:"district",district:"stjuly",x:230,y:185,appreciation:20,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:false,hasSpoken:true,
      disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:80,
      cityPos:{x:46,y:267},venue:null,districtVisited:["stjuly"],districtNotes:{},venueReturn:null,
      sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],
      flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},
      clock:{night:4,minutes:1215},mechanics:{blood:0,will:3,health:7,used:{}},elizabeth:{hunters:true},
      cityLife:{surveillanceEpisodes:[{night:3,district:"stjuly",choice:"observe",outcome:"noticed",summary:"Observación sintética QA"}]},
      hunters:{resolved:{},history:[],follower:mode==="spawn"?null:{source:"3:stjuly",district:"stjuly",night:4,mode:"tail",alert:75,x:291,y:185,elapsed:1,lost:0}}};
     localStorage.setItem(key,JSON.stringify(game));
    },{key,mode});
    await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();
    const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const interact=async()=>{await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press("e");};
    const menu=label=>page.locator("#dialogOptions button").filter({hasText:label});
    await run({page,read,interact,menu});
   }finally{await ctx.close();}
  }
  await fixture("spawn",async({page,read})=>{
   // Runtime frame creates the observer from actual valid prior-night evidence.
   await page.waitForTimeout(300);await page.locator("#manualSaveBtn").click();
   const s=await read();assert.equal(s.hunters.follower.source,"3:stjuly");assert.equal(s.hunters.follower.mode,"watch");assert.equal(s.hunters.follower.night,4);
   const visible=await page.evaluate(k=>!!window.VTM_HUNTERS.position(JSON.parse(localStorage.getItem(k))),key);assert.equal(visible,true);
   checks.push({episode:"spawn",source:s.hunters.follower.source,nonHostile:true});
   console.log("OK: episodio anterior genera observador, sin ataque ni identidad confirmada");
  });
  await fixture("withdraw",async({page,read,interact,menu})=>{
   await interact();await page.locator("#dialogTitle").filter({hasText:"Una silueta entre los transeúntes"}).waitFor();
   const text=await page.locator("#dialogText").innerText();assert.match(text,/No sabés quién es/);
   await menu("Retirarte sin confrontar").click();let s=await read();assert.equal(s.hunters.resolved["3:stjuly"],"withdrew");
   assert.equal(s.mechanics.health,7);assert.equal(s.clock.minutes,1217);
   await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();s=await read();
   assert.equal(s.hunters.resolved["3:stjuly"],"withdrew");assert.equal(s.hunters.follower,null);assert.equal(s.mechanics.health,7);
   checks.push({episode:"withdraw",persisted:true,health:7,noIdentity:true});
   console.log("OK: retirada voluntaria persistida sin daño ni identificación");
  });
  await fixture("impact",async({page,read,interact,menu})=>{
   await interact();await page.locator("#dialogTitle").filter({hasText:"Una silueta entre los transeúntes"}).waitFor();
   await page.evaluate(()=>{window.__qaRng=Math.random;Math.random=()=>0;});
   try{await menu("Apartarlo y escapar").click();}finally{await page.evaluate(()=>{Math.random=window.__qaRng;delete window.__qaRng;});}
   await page.locator("#dialogTitle").filter({hasText:"Una retirada violenta"}).waitFor();
   const wounded=await read();assert.equal(wounded.hunters.resolved["3:stjuly"],"shaken");assert.equal(wounded.mechanics.health,6);
   assert.equal(wounded.clock.minutes,1220);assert.ok(wounded.exposure>=80);
   await page.locator("#dialogClose").click();await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();
   let s=await read();assert.equal(s.mechanics.health,6);assert.equal(s.hunters.resolved["3:stjuly"],"shaken");assert.equal(s.hunters.follower,null);
   // Actual exit and return to refuge; no direct runtime mutation.
   await page.locator("#stageMapExit").click();const atlas=await read();assert.equal(atlas.scene,"paris");assert.equal(atlas.cityDistrict,"stjuly");
   // Returning from a district now correctly puts us at that district's atlas
   // marker (instead of the obsolete saved residence). Use the real route.
   await page.evaluate(()=>{const P=VTM_PHYSICS,old=P.slide;window.__qaRefugePos=null;P.slide=function(scene,x,y,dx,dy){const q=old(scene,x,y,dx,dy);if(scene==="paris")__qaRefugePos=q;return q;};});
   await page.locator("#stageDestinations").click();await menu("Volver a la residencia").click();
   await page.waitForFunction(()=>__qaRefugePos&&Math.hypot(__qaRefugePos.x-46,__qaRefugePos.y-269)<1.5,null,{timeout:35000});
   await interact();assert.equal((await read()).scene,"house");
   await page.locator("#restNightBtn").click();await menu("Descansar y avanzar una noche").click();
   s=await read();assert.equal(s.clock.night,5);assert.equal(s.mechanics.health,7,"El ghoul cura herida contundente con descanso en refugio");assert.equal(s.mechanics.blood,0);
   await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();s=await read();assert.equal(s.mechanics.health,7);assert.equal(s.hunters.resolved["3:stjuly"],"shaken");
   checks.push({episode:"impact",healthBefore:7,healthWounded:6,healthRestored:7,night:5,actualTravel:true,persisted:true});
   console.log("OK: forcejeo fallido daña, guarda herida/resultado; salir al mapa, refugio y descanso recuperan una herida");
  });
  assert.equal(errors.length,0,errors.join("\n"));
  fs.writeFileSync("browser-surveillance-probe.json",JSON.stringify({result:"passed",checks,errors},null,2)+"\n");
 }catch(e){fs.writeFileSync("browser-surveillance-probe.json",JSON.stringify({result:"failed",checks,errors,error:String(e)},null,2)+"\n");throw e;}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
