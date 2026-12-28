"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
const key="cronicas-paris-ghoul-v1",url="http://127.0.0.1:4173/";
(async()=>{const browser=await chromium.launch({headless:true}),out=[],errors=[];let fresh;
try{for(const [w,h,fallback] of [[1280,900,false],[390,844,false],[844,390,false],[568,320,false],[1280,900,true]]){const mobile=w!==1280,ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:"reduce"}),page=await ctx.newPage();page.on("pageerror",e=>errors.push(String(e)));try{
await page.addInitScript(()=>{const orig=CanvasRenderingContext2D.prototype.drawImage;window.__salon={doors:[],avatar:0};CanvasRenderingContext2D.prototype.drawImage=function(a,...v){if(this.canvas.id==="world"&&v.length===4&&v[1]===211&&v[3]===89&&((v[0]===0&&v[2]===153&&a.width===306)||(v[0]===329&&v[2]===151&&a.width===302))&&a.height===178){const x=v[0]===0?44:436;if(!__salon.doors.includes(x))__salon.doors.push(x)}if(this.canvas.id==="world"&&v.length===8){if(a.width===880&&a.height===1024&&v[2]===176&&v[3]===256)__salon.avatar++;}return orig.call(this,a,...v)};});
if(fallback)await page.route("**/ventrue-house.webp",r=>r.abort());await page.goto(url,{waitUntil:"load"});
const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||"null"),key),opt=t=>page.locator("#dialogOptions button").filter({hasText:t}),act=async el=>mobile?el.tap():el.click(),interact=async()=>{if(mobile)await page.locator("#touchUse").tap();else{await page.locator("#world").focus();await page.keyboard.press("e")}};
if(!fresh){
await page.locator("#startNew").click();await page.locator(".clan-grid .clan").filter({hasText:"Ventrue"}).click();await page.locator("#creator-name").fill("QA Ventrue desde cero");
  const next=page.locator("#nextStep"),dot=(name,n)=>page.locator("#createBody").getByRole("button",{name:name+" "+n+" círculos",exact:true});
  await next.click();
  for(const [n,k] of [["Fuerza",5],["Destreza",4],["Carisma",5],["Manipulación",2],["Percepción",4]])await dot(n,k).click();
  await next.click();
  const groups=await page.evaluate(()=>Object.values(window.VTM_DATA.abilities)),chosen=new Set();
  for(const [i,group] of groups.entries()){const amounts=[[3,3,3,3,1],[3,3,3],[3,2]][i];for(let j=0;j<amounts.length;j++){chosen.add(group[j]);await dot(group[j],amounts[j]).click();}}
  await next.click();await dot("Recursos",3).click();await dot("Contactos",2).click();await next.click();await dot("Conciencia",4).click();await dot("Autocontrol",3).click();await dot("Coraje",3).click();await next.click();
  const cat=page.locator(".free-actions select").first(),trait=page.locator(".free-actions select").nth(1),plus=page.locator(".free-actions button").last();
  await cat.selectOption("Voluntad");for(let j=0;j<5;j++)await plus.click();
  await cat.selectOption("Habilidad");await trait.selectOption(groups.flat().find(s=>!chosen.has(s)));for(let j=0;j<5;j++)await plus.click();
  assert.equal(await next.isEnabled(),true);await next.click();await page.waitForFunction(()=>!document.getElementById("play").classList.contains("hidden"));
  assert.equal((await read()).clock.night,1);assert.equal((await read()).questIndex,0);assert(!((await read()).hasSpoken));assert(!((await read()).embraced));


fresh=await read();assert.equal(fresh.character.clan,"Ventrue");
}else{await page.evaluate(({k,g})=>localStorage.setItem(k,JSON.stringify(g)),{k:key,g:fresh});await page.reload({waitUntil:"load"});await act(page.locator("#continueGame"))}
await page.waitForFunction(f=>VTM_NOIR_INTERIORS.status("Ventrue:house")===(f?"failed":"ready"),fallback);
if(!fallback)await page.waitForFunction(()=>__salon.doors.length===2&&__salon.avatar>0);else assert.equal(await page.evaluate(()=>__salon.doors.length),0);
const label=w+"x"+h+(fallback?"-fallback":""),world=page.locator("#world");await world.screenshot({path:"rework-ventrue-salon-"+label+".png"});
await page.evaluate(()=>{const P=VTM_PHYSICS,old=P.slide;window.__salonMove=[];P.slide=function(scene,x,y,dx,dy){const q=old(scene,x,y,dx,dy);__salonMove.push({scene,x:q.x,y:q.y,clear:P.canStand(scene,q.x,q.y)});return q}});
const move=async(x,y,hint)=>{await page.evaluate(()=>__salonMove=[]);await world.scrollIntoViewIfNeeded();const b=await world.boundingBox(),tx=b.x+x*b.width/480,ty=b.y+y*b.height/300;if(mobile)await page.touchscreen.tap(tx,ty);else await page.mouse.click(tx,ty);await page.waitForFunction(h=>new RegExp(h,"i").test(document.getElementById("floatingHint").textContent)&&__salonMove.length>0,hint,{timeout:20000});await page.waitForTimeout(250);assert.ok((await page.evaluate(()=>__salonMove)).every(q=>q.clear));await act(page.locator("#manualSaveBtn"));};
await page.evaluate(()=>Math.random=()=>.99);await move(240,132,"Hablar con Lord Thomas Wyndham");await interact();assert.match(await page.locator("#dialogTitle").innerText(),/Lord Thomas Wyndham/);await page.screenshot({path:"rework-ventrue-salon-domitor-"+label+".png"});await act(opt("Solicitar un nuevo encargo"));await act(opt("Aceptar con respeto"));let g=await read();assert.equal(g.activeQuest,"archivos");assert.equal(g.embraced,false);
for(const [id,x,y,title] of [["portrait",363,113,"Observación del salón"],["invitation",110,124,"Documento sobre la mesa"]]){await move(x,y,title);await interact();assert.match(await page.locator("#dialogTitle").innerText(),new RegExp(title));assert.equal((await read()).observed[id],true);await act(opt("Memorizar y continuar"))}
for(const [scene,x,hint] of [["study",44,"Entrar al despacho"],["quarters",436,"Entrar a las habitaciones"]]){await move(x,253,hint);await interact();assert.equal((await read()).scene,scene);await world.screenshot({path:"rework-ventrue-salon-"+scene+"-"+label+".png"});await move(240,267,"Regresar al salón");await interact();assert.equal((await read()).scene,"house")}
await move(240,278,"Salir a París");await interact();assert.equal((await read()).scene,"paris");await interact();g=await read();assert.equal(g.scene,"house");assert.equal(g.activeQuest,"archivos");assert.equal(g.observed.portrait,true);assert.equal(g.observed.invitation,true);assert.deepEqual(g.character.appearance,fresh.character.appearance);assert.equal(g.embraced,false);await page.reload({waitUntil:"load"});await act(page.locator("#continueGame"));g=await read();assert.equal(g.scene,"house");assert.equal(g.character.clan,"Ventrue");assert.equal(g.activeQuest,"archivos");assert.equal(g.observed.portrait,true);assert.equal(g.observed.invitation,true);assert.equal(g.embraced,false);await page.waitForFunction(f=>VTM_NOIR_INTERIORS.status("Ventrue:house")===(f?"failed":"ready"),fallback);if(!fallback)await page.waitForFunction(()=>__salon.doors.length===2&&__salon.avatar>0);else assert.equal(await page.evaluate(()=>__salon.doors.length),0);
out.push({viewport:label,freshCreator:w===1280&&!fallback,domitor:true,objects:2,returns:3,thresholds:await page.evaluate(()=>__salon.doors),avatar:await page.evaluate(()=>__salon.avatar),quest:g.activeQuest,ghoul:true,reload:true});fs.writeFileSync("browser-ventrue-salon-probe.json",JSON.stringify(out,null,2));console.log("VENTRUE SALON "+JSON.stringify(out.at(-1)));
}finally{await ctx.close()}}
assert.equal(out.length,5);assert.deepEqual(errors,[]);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
