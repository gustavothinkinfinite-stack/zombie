"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext(),page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(String(e)));
  page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  await page.goto("http://127.0.0.1:4174/",{waitUntil:"load"});
  assert.match(await page.title(),/Crónicas de París/);
  assert.equal(await page.locator("#continueGame").isDisabled(),true,"Demo inicia sin guardados de jugador");assert.equal(await page.evaluate(()=>VTM_AMBIENT_AUDIO.state().unlocked),false,"Demo sin autoplay");assert.equal(await page.evaluate(()=>VTM_AMBIENT_AUDIO.state().contextState),"none");
  await page.waitForFunction(()=>getComputedStyle(document.getElementById("welcome")).backgroundImage.includes("title-seine.webp"));
  await page.locator("#startNew").click();await page.locator("#creator-name").fill("QA demo privada");await page.locator("#nextStep").click();
  assert.match(await page.locator("#stepMark").innerText(),/PASO 2 \/ 6/);
  // Verify every lazy runtime image exposed by the current illustrated modules.
  const pictures=await page.evaluate(async()=>{
   const out=[];
   for(const id of ["passy","stjuly","elysee","hemeroteca","bastilla","saintdenis","policia","tuneles"]){
    const obj=window.VTM_NOIR_BACKPLATE;if(!obj)break;let state=obj.status(id);
    for(let i=0;i<100&&state==="loading";i++){await new Promise(r=>setTimeout(r,30));state=obj.status(id);}
    out.push({kind:"district",id,state});
   }
   for(const id of ["Toreador:house","Ventrue:house","Ventrue:study","Tremere:house","Tremere:study","Tremere:quarters","Nosferatu:house","Nosferatu:study","Nosferatu:quarters","Brujah:house","Brujah:study","Brujah:quarters","Gangrel:house","Gangrel:study","Gangrel:quarters","Malkavian:house","Malkavian:study","Malkavian:quarters","Toreador:study","Toreador:quarters","venue:stjuly","venue:passy","venue:hemeroteca","sidevenue:hemeroteca-libreria","case-apartment","case-garage","case-hideout","venue:elysee","venue:policia","venue:bastilla","venue:tuneles","venue:saintdenis"]){
    const obj=window.VTM_NOIR_INTERIORS;if(!obj)break;let state=obj.status(id);
    for(let i=0;i<100&&state==="loading";i++){await new Promise(r=>setTimeout(r,30));state=obj.status(id);}
    out.push({kind:"interior",id,state});
   }
   if(window.VTM_NOIR_CITY_MAP){let state=window.VTM_NOIR_CITY_MAP.status();for(let i=0;i<100&&state==="loading";i++){await new Promise(r=>setTimeout(r,30));state=window.VTM_NOIR_CITY_MAP.status();}out.push({kind:"atlas",id:"paris",state});}
   for(const id of ["domitor-toreador","domitor-ventrue","domitor-tremere","domitor-nosferatu","domitor-brujah","domitor-gangrel","domitor-malkavian","isabelle","dupont","marcus","guardiana","archivista","lucien","ingrid","john","keeper-hemeroteca-libreria"]){const obj=window.VTM_NOIR_CHARACTER_ART;if(!obj)break;let state=obj.status(id);for(let i=0;i<100&&state==="loading";i++){await new Promise(r=>setTimeout(r,30));state=obj.status(id);}out.push({kind:"character",id,state});}
   for(const id of ["corto","largo","recogido"]){const obj=window.VTM_PAINTED_AVATAR;if(!obj)break;let state=obj.status({hairstyle:id});for(let i=0;i<100&&state==="loading";i++){await new Promise(r=>setTimeout(r,30));state=obj.status({hairstyle:id});}out.push({kind:"avatar",id,state});}
   const cars=window.VTM_URBAN_CARS;if(cars){const c=document.createElement("canvas").getContext("2d");for(const id of Object.keys(window.VTM_URBAN_LAYOUT.byId).filter(id=>window.VTM_URBAN_LAYOUT.byId[id].cars?.length)){cars.draw(c,["passy","elysee"].includes(id)?"sedan":"compact",id);let state=cars.status(id);for(let i=0;i<100&&state==="loading";i++){await new Promise(r=>setTimeout(r,30));state=cars.status(id);}out.push({kind:"urbanVehicles",id,state});}}
   for(const id of [0,1,2]){const obj=window.VTM_NOIR_CIVILIANS;let state=obj.status(id);for(let i=0;i<100&&state==="loading";i++){await new Promise(r=>setTimeout(r,30));state=obj.status(id);}out.push({kind:"civilian",id:String(id),state});}
   const fauna=window.VTM_NOIR_FAUNA;if(fauna){const c=document.createElement("canvas").getContext("2d");fauna.draw(c,{state:"rest",progress:1},{fx:false});let state=fauna.status();for(let i=0;i<100&&state==="loading";i++){await new Promise(r=>setTimeout(r,30));state=fauna.status();}out.push({kind:"fauna",id:"tuneles-rats",state});}
   return out;
  });
  assert.ok(pictures.every(p=>["ready","unavailable"].includes(p.state)),JSON.stringify(pictures));
  assert.ok(pictures.filter(p=>p.id.includes(":house")||p.id.startsWith("domitor-")).every(p=>p.state==="ready"),"Every clan asset required in C08");
  assert.ok(pictures.filter(p=>p.kind==="civilian").length===3&&pictures.filter(p=>p.kind==="civilian").every(p=>p.state==="ready"),"All three civilian atlases packaged");
  assert.deepEqual(pictures.filter(p=>p.kind==="urbanVehicles").map(p=>p.id).sort(),["bastilla","elysee","hemeroteca","passy","policia","saintdenis","stjuly"],"Every measured city fleet packaged");assert.ok(pictures.filter(p=>p.kind==="urbanVehicles").every(p=>p.state==="ready"),"All seven fleets load");
  assert.equal(pictures.find(p=>p.kind==="fauna")?.state,"ready","Painted drain fauna packaged");
  console.log("DEMO ASSETS "+JSON.stringify(pictures));
  assert.equal(errors.length,0,errors.join("\n"));
  console.log("OK: demo extraída abre en localhost, sin partida previa, creador funcional");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
