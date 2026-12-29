"use strict";
const assert=require("node:assert/strict");
module.exports=async function secondaryPhysical(browser,key,errors,checks){
async function secondaryFixture(id,discipline,viewport){
 const mobile=viewport.width<500,c=await browser.newContext({viewport,reducedMotion:"reduce",hasTouch:mobile,isMobile:mobile}),p=await c.newPage();
 p.on("pageerror",e=>errors.push(e.message));
 try{
  await p.goto("http://127.0.0.1:4173/",{waitUntil:"load"});
  await p.evaluate(({key,id,discipline})=>{
   const d=VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,5])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,5])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
   const ch={name:"QA fuente",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,disciplines:{Auspex:3,Presencia:1,Celeridad:1},appearance:VTM_APPEARANCE.normalize()};
   const shop=VTM_SHOPS.byId[id],role=discipline==="Presencia"?"clue":"clerk",fallback={clerk:{x:240,y:104},clue:{x:130,y:143},shelf:{x:350,y:146}},a=VTM_URBAN_LAYOUT.rooms["sidevenue:"+id]?.anchors[role]||fallback[role];
   const g={version:1,character:ch,scene:"sidevenue",district:shop.district,sidevenue:id,x:a.x,y:a.y,appreciation:30,activeQuest:null,questIndex:1,embraced:true,hasSpoken:true,initialDisciplines:{status:"complete"},clock:{night:3,minutes:1250},mechanics:{health:7,blood:6,will:5},arc:{clues:[],visited:[],outcome:null},exposure:20,story:{xp:10,totalXp:10},localPlaces:{[id]:{entered:true,decision:null,inspected:true,met:true}},localClues:[],elizabeth:{status:"dormant",evidence:[]},districtVisited:[],cityPos:{x:46,y:267},access:{},factions:{camarilla:0,brujah:0}};
   localStorage.setItem(key,JSON.stringify(g));
  },{key,id,discipline});
  async function reload(){await p.reload();await p.locator("#continueGame").click();await p.evaluate(()=>Math.random=()=>.99);}
  await reload();
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),op=()=>p.locator("#dialogOptions button").filter({hasText:discipline==="Presencia"?"Entablar conversación con magnetismo":"Examinar el objeto con El Toque del Espíritu"});
  async function interact(){if(mobile)await p.locator("#touchUse").tap();else{await p.locator("#world").focus();await p.keyboard.press("e");}await op().waitFor({state:"visible"});}
  async function move(role){
   const target=await p.evaluate(({id,role})=>VTM_URBAN_LAYOUT.rooms["sidevenue:"+id]?.anchors[role]||{clerk:{x:240,y:104},clue:{x:130,y:143},shelf:{x:350,y:146}}[role],{id,role});
   const box=await p.locator("#world").boundingBox(),x=box.x+box.width*target.x/480,y=box.y+box.height*target.y/300;
   if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
   const hint=role==="clerk"?"encargado":role==="clue"?"mostrador":"estantería";
   await p.waitForFunction(h=>document.getElementById("floatingHint").textContent.includes(h),hint,{timeout:15000});
   await p.locator("#manualSaveBtn").click();
   assert.equal(await p.evaluate(k=>VTM_SHOPS.nearest(JSON.parse(localStorage.getItem(k)))?.type,key),role);
  }
  await interact();assert.equal(await op().isDisabled(),true);const before=await read();assert.equal(before.mechanics.blood,6);
  await p.locator("#dialogClose").click();
  const right=discipline==="Presencia"?"clerk":"clue",wrong=discipline==="Presencia"?"clue":"clerk";
  await move(right);await interact();assert.equal(await op().isDisabled(),false);
  await op().evaluate(b=>window.__staleSecondary=b);await p.locator("#dialogClose").click();await move(wrong);
  const staleBefore=await read();await p.evaluate(()=>window.__staleSecondary.click());await p.locator("#manualSaveBtn").click();const staleAfter=await read();
  assert.equal(staleAfter.mechanics.blood,staleBefore.mechanics.blood);assert.deepEqual(staleAfter.localClues,staleBefore.localClues);assert.equal(staleAfter.clock.minutes,staleBefore.clock.minutes);
  await move(right);await interact();assert.equal(await op().isDisabled(),false);await op().click();const done=await read();
  assert.equal(done.mechanics.blood,before.mechanics.blood-1);assert.ok(done.localClues.includes(id));const def=Object.values(done.localCases).find(r=>r.evidence.includes(id));assert.equal(def.methods[id],discipline);
  await p.screenshot({path:"rework-secondary-"+discipline+".png"});await reload();const recovered=await read();assert.equal(recovered.mechanics.blood,done.mechanics.blood);assert.deepEqual(recovered.localCases,done.localCases);
  checks[discipline]={wrongRoleDisabled:true,correctRoleEnabled:true,staleNoCost:true,persisted:true,viewport};
 }finally{await c.close();}
}
await secondaryFixture("passy-conserjeria","Presencia",{width:1280,height:900});
await secondaryFixture("passy-anticuario","Auspex",{width:390,height:844});
}
