"use strict";
/* Real-browser accessibility/portrait conversation QA on a synthetic save. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
const url="http://127.0.0.1:4173/",key="cronicas-paris-ghoul-v1";
(async()=>{
 const browser=await chromium.launch({headless:true}),results=[],errors=[];
 try{
 for(const [name,width,height,touch] of [["desktop",1280,720,false],["horizontal",844,390,true],["vertical",390,844,true]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
  try{
   const page=await context.newPage();console.log("DIALOG ACCESS START "+name);page.on("pageerror",e=>errors.push(String(e)));await page.goto(url,{waitUntil:"load"});
   await page.evaluate(key=>{
    const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
    const character={name:"QA accesibilidad",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()};
    localStorage.setItem(key,JSON.stringify({version:1,character,scene:"house",x:240,y:155,appreciation:0,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:false,hasSpoken:false,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:10,cityPos:{x:46,y:267},venue:null,district:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1380}}));
   },key);
   await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();await page.evaluate(()=>scrollTo(0,0));
   const world=page.locator("#world");await world.focus();await page.keyboard.press("e");
   await page.locator("#dialogTitle").filter({hasText:"Pierre Duvalier"}).waitFor();await page.waitForFunction(()=>document.activeElement.id==="dialogTitle");
   if(await page.evaluate(()=>!!window.VTM_NOIR_PORTRAITS?.known("duvalier")))await page.waitForFunction(()=>document.getElementById("npcPortrait").dataset.noirPortrait==="duvalier");
   const size=await page.evaluate(()=>{
    const box=e=>{const r=e.getBoundingClientRect();return {top:r.top,left:r.left,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
    const shell=document.querySelector(".dialogue-shell"),opts=document.getElementById("dialogOptions");
    return {viewport:{width:innerWidth,height:innerHeight},shell:box(shell),portrait:box(document.getElementById("portraitPanel")),options:box(opts),scrollHeight:opts.scrollHeight,clientHeight:opts.clientHeight,optionTargets:[...opts.querySelectorAll("button")].map(box)};
   });
   assert.ok(size.shell.top>=-3&&size.shell.left>=-3&&size.shell.right<=width+3&&size.shell.bottom<=height+3,"modal escapes viewport: "+JSON.stringify(size));
   console.log("DIALOG LAYOUT "+name+" "+JSON.stringify(size));
   assert.ok(size.portrait.width>25&&size.portrait.height>60,"portrait absent");
   assert.ok(size.optionTargets.length>0,"dialog has options");
   if(touch)assert.ok(size.optionTargets.every(r=>r.height>=44),"touch target below 44px");
   await page.keyboard.press("Tab");await page.waitForFunction(()=>document.activeElement===document.querySelector("#dialogOptions button:not([disabled])"));
   await page.keyboard.press("Shift+Tab");await page.waitForFunction(()=>document.activeElement.id==="dialogClose");
   await page.keyboard.press("Tab");await page.waitForFunction(()=>document.activeElement===document.querySelector("#dialogOptions button:not([disabled])"));
   const choice=page.locator("#dialogOptions button").filter({hasText:"Preguntar por la corte"});await choice.click();
   await page.waitForFunction(()=>document.activeElement.id==="dialogTitle");
   assert.equal(await page.locator("#portraitPanel").isVisible(),false,"portrait stale after non-NPC dialog");
   await page.keyboard.press("Escape");await page.waitForFunction(()=>document.activeElement.id==="world");
   assert.equal(await page.locator("#dialog").isVisible(),false);
   await page.locator("#characterBtn").click();await page.waitForFunction(()=>document.activeElement.id==="sheetTitle");
   await page.keyboard.press("Tab");await page.waitForFunction(()=>document.activeElement.textContent.includes("Mejorar rasgos"));
   await page.keyboard.press("Tab");await page.waitForFunction(()=>document.activeElement.id==="sheetClose");
   await page.keyboard.press("Shift+Tab");await page.waitForFunction(()=>document.activeElement.textContent.includes("Mejorar rasgos"));
   await page.keyboard.press("Escape");await page.waitForFunction(()=>document.activeElement.id==="characterBtn");
   await page.locator("#manualSaveBtn").click();const preDossier=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   await page.locator("#ep-open").click();await page.waitForFunction(()=>document.getElementById("ep-modal").contains(document.activeElement));
   for(let j=0;j<10;j++)await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.getElementById("ep-modal").contains(document.activeElement)),true);
   await page.keyboard.down("d");await page.waitForTimeout(300);await page.keyboard.up("d");await page.keyboard.press("Escape");await page.waitForFunction(()=>document.activeElement.id==="ep-open");
   await page.locator("#manualSaveBtn").click();const postDossier=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(postDossier.x,preDossier.x);assert.equal(postDossier.y,preDossier.y);
   await page.locator("#appearanceBtn").click();await page.waitForFunction(()=>document.activeElement.id==="appearanceTitle");
   const select=page.locator("#appearanceBody select[aria-label='Vestimenta']"),preview=page.locator("#appearanceBody canvas");
   const savedLook=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).character.appearance,key),beforePreview=await preview.evaluate(c=>c.toDataURL());
   const alternative=await select.evaluate(e=>[...e.options].find(o=>o.value!==e.value).value);await select.selectOption(alternative);
   assert.notEqual(await preview.evaluate(c=>c.toDataURL()),beforePreview,"Preview must reflect chosen appearance");
   await page.locator("#appearanceCancel").click();assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).character.appearance,key),savedLook);
   await page.locator("#appearanceBtn").click();await select.selectOption(alternative);await page.locator("#appearanceApply").click();
   assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).character.appearance.coat,key),alternative);
   await page.reload({waitUntil:"load"});await page.locator("#continueGame").click();assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).character.appearance.coat,key),alternative);
   await world.focus();await page.keyboard.press("e");await page.waitForFunction(()=>document.activeElement.id==="dialogTitle");
   await page.screenshot({path:"rework-dialog-"+name+".png"});await page.locator("#dialogClose").click();
   await page.waitForFunction(()=>document.activeElement.id==="world");
   // Focus is intentionally restored to the toolbar, not forcibly shifted
   // to the map; the keyboard shortcuts advertised in the scene must work.
   await page.locator("#characterBtn").click();await page.waitForFunction(()=>document.activeElement.id==="sheetTitle");
   await page.keyboard.press("Escape");await page.waitForFunction(()=>document.activeElement.id==="characterBtn");
   await page.keyboard.press("e");await page.waitForFunction(()=>document.activeElement.id==="dialogTitle");
   await page.keyboard.press("Escape");await page.waitForFunction(()=>document.activeElement.id==="characterBtn");
   await page.keyboard.press("Space");await page.waitForFunction(()=>document.activeElement.id==="sheetTitle");
   await page.keyboard.press("Escape");await page.waitForFunction(()=>document.activeElement.id==="characterBtn");
   await page.locator("#journalBtn").click();await page.waitForFunction(()=>document.activeElement.id==="journalTitle");
   await page.keyboard.press("Escape");await page.waitForFunction(()=>document.activeElement.id==="journalBtn");
   await page.keyboard.press("Enter");await page.waitForFunction(()=>document.activeElement.id==="journalTitle");
   await page.keyboard.press("Escape");await page.waitForFunction(()=>document.activeElement.id==="journalBtn");
   await page.keyboard.press("e");await page.waitForFunction(()=>document.activeElement.id==="dialogTitle");
   await page.keyboard.press("Escape");await page.waitForFunction(()=>document.activeElement.id==="journalBtn");
   await page.locator("#manualSaveBtn").click();await page.keyboard.press("e");await page.waitForFunction(()=>document.activeElement.id==="dialogTitle");
   await page.keyboard.press("Escape");await page.waitForFunction(()=>document.activeElement.id==="manualSaveBtn");
   const beforeField=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   await page.locator("#appearanceBtn").click();await page.waitForFunction(()=>document.activeElement.id==="appearanceTitle");
   await select.focus();
   await page.evaluate(()=>{window.__qaSelectKey=null;window.addEventListener("keydown",e=>{if(e.key==="d")window.__qaSelectKey={tag:e.target.tagName,prevented:e.defaultPrevented};},{once:true});});
   await page.keyboard.press("d");assert.deepEqual(await page.evaluate(()=>window.__qaSelectKey),{tag:"SELECT",prevented:false});
   await page.locator("#appearanceCancel").click();await page.locator("#manualSaveBtn").click();
   const afterField=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   assert.equal(afterField.x,beforeField.x);assert.equal(afterField.y,beforeField.y);
   // Move from each returned toolbar focus and persist the actual position.
   // Choose a reachable direction against the real physics, not direct state writes.
   const displacements={};
   for(const origin of ["characterBtn","journalBtn","manualSaveBtn"]){
   await page.locator("#"+origin).click();
   if(origin!=="manualSaveBtn"){
    await page.waitForFunction(id=>document.activeElement.id===id,origin==="characterBtn"?"sheetTitle":"journalTitle");
    await page.keyboard.press("Escape");await page.waitForFunction(id=>document.activeElement.id===id,origin);
   }
   const beforeMove=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   const direction=await page.evaluate(g=>{
    const P=VTM_PHYSICS,scene=P.sceneFor(g);
    for(const [key,dx,dy] of [["s",0,12],["d",12,0],["a",-12,0],["w",0,-12]]){
     const next=P.slide(scene,g.x,g.y,dx,dy);
     if(Math.hypot(next.x-g.x,next.y-g.y)>=8)return {key};
    }
    return null;
   },beforeMove);
   assert(direction,"fixture must have a clear direction for actual keyboard movement");
   await page.keyboard.down(direction.key);await page.waitForTimeout(550);await page.keyboard.up(direction.key);
   assert.equal(await page.evaluate(()=>document.activeElement.id),origin);
   await page.locator("#manualSaveBtn").click();
   const afterMove=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   displacements[origin]=Math.hypot(afterMove.x-beforeMove.x,afterMove.y-beforeMove.y);
   assert(displacements[origin]>3,"WASD must move after focus returns to "+origin);
   }
   results.push({name,width,height,size,trap:true,focusReturn:true,stalePortrait:false,appearancePersisted:true,toolbarShortcuts:true,toolbarDisplacements:displacements,nativeSpaceEnter:true,fieldKeyboardNative:true});console.log("DIALOG ACCESS OK "+name);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);fs.writeFileSync("browser-dialog-access-probe.json",JSON.stringify(results,null,2));console.log("DIALOG ACCESS PROBE "+JSON.stringify(results));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
