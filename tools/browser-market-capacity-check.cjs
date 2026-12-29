"use strict";
/* Part of the existing RPG browser probe. Real menus and synthetic isolates; no player records. */
const assert=require("node:assert/strict");
module.exports=async function marketCapacity(browser,errors){
 const origin="http://127.0.0.1:4173/",key="cronicas-paris-ghoul-v1",results={};
 async function fixture(tokens,run,id="stjuly-floristeria",viewport={width:1280,height:900}){
  const ctx=await browser.newContext({viewport,reducedMotion:"reduce"}),p=await ctx.newPage();p.on("pageerror",e=>errors.push(String(e)));
  try{
   await p.goto(origin,{waitUntil:"load"});
   await p.evaluate(({key,id,tokens})=>{
    const d=VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,5])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,5]));
    const shop=VTM_SHOPS.byId[id],room=VTM_URBAN_LAYOUT.rooms["sidevenue:"+id],anchor=room.anchors.clerk;
    const g={version:1,character:{name:"QA Market capacity",clan:"Toreador",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr,skills,backgrounds:{Recursos:5},disciplines:{Auspex:1,Presencia:1,Celeridad:1},virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,appearance:VTM_APPEARANCE.normalize()},scene:"sidevenue",sidevenue:id,district:shop.district,x:anchor.x,y:anchor.y,sideReturn:{scene:"district",district:shop.district,...VTM_URBAN_LAYOUT.byId[shop.district].anchors[id]},embraced:true,hasSpoken:true,initialDisciplines:{status:"complete"},clock:{night:4,minutes:1245},mechanics:{health:7,blood:8,will:5,tokens:{pista:0,cobertura:0,influencia:0,preparacion:0,...tokens}},arc:{clues:[],visited:[],outcome:null},story:{xp:5,totalXp:5},history:[],questIndex:2,localPlaces:{},localClues:[],contactMemory:{},factions:{},access:{},exposure:0};
    VTM_ECONOMY.init(g);localStorage.setItem(key,JSON.stringify(g));
   },{key,id,tokens});
   await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.locator("#play").waitFor();
   const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),opt=t=>p.locator("#dialogOptions button").filter({hasText:t}),close=()=>p.locator("#dialogClose").click(),actions=()=>p.locator("#actionsBtn").click();
   assert.equal(await p.evaluate(g=>VTM_SHOPS.nearest(g)?.type,await read()),"clerk");
   async function buy(){await actions();await opt("Fondos · economía y movimientos").click();await opt("Negociar con ").click();await opt("Comprar artículos y servicios").click();}
   async function denied(handle,reason,force=false){
    const effect=await handle.evaluate((b,{key,force})=>{
     const old=Storage.prototype.setItem,rng=Math.random;let writes=0,rolls=0;
     Storage.prototype.setItem=function(k,v){if(k===key)writes++;return old.call(this,k,v);};
     Math.random=()=>{rolls++;return .99;};const raw=localStorage.getItem(key);
     try{if(force)b.disabled=false;b.click();return{writes,rolls,unchanged:raw===localStorage.getItem(key)};}finally{Storage.prototype.setItem=old;Math.random=rng;}
    },{key,force});
    assert.deepEqual(effect,{writes:0,rolls:0,unchanged:true});
    assert.equal(await p.locator("#dialogTitle").innerText(),"No se pudo comprar");assert.match(await p.locator("#dialogText").innerText(),reason);
   }
   async function usePower(name){
    await actions();await opt("Disciplinas aplicadas a personas y lugares").click();const power=opt(name);assert(await power.isEnabled());
    await p.evaluate(()=>Math.random=()=>.99);await power.click();assert.match(await p.locator("#dialogTitle").innerText(),/Efecto sobrenatural/);await close();
   }
   async function purchase(label,kind,token,benefit){
    const btn=opt(label);assert(await btn.isEnabled());
    const before=await read(),price=await p.evaluate(({g,id,kind})=>VTM_ECONOMY.price(g,VTM_SHOPS.byId[id],kind),{g:before,id,kind});
    await btn.click();assert.equal(await p.locator("#dialogTitle").innerText(),"Compra realizada");const after=await read();
    assert.equal(after.economy.cash,before.economy.cash-price);assert.equal(after.clock.minutes,before.clock.minutes+5);
    assert.equal(after.mechanics.tokens[token],before.mechanics.tokens[token]+benefit);
    assert.equal(after.economy.purchases[kind==="rumor"?id+"|"+kind:before.clock.night+"|"+id+"|"+kind],true);
    assert.equal(after.economy.ledger.length,before.economy.ledger.length+1);assert.equal(after.economy.ledger[0].amount,-price);
    return after;
   }
   await run({p,read,opt,close,actions,buy,denied,usePower,purchase});
  }finally{await ctx.close();}
 }
 await fixture({cobertura:2,influencia:3},async({p,read,opt,close,buy,denied,usePower,purchase})=>{
  await buy();let cover=opt("Servicio de discreción"),favor=opt("Presentación comercial");
  assert(await cover.isDisabled());assert.match(await cover.innerText(),/Cobertura 2\/3/);assert(await favor.isDisabled());assert.match(await favor.innerText(),/Influencia 3\/3/);
  await denied(await cover.elementHandle(),/Cobertura 2\/3/,true);await close();
  await buy();await denied(await opt("Presentación comercial").elementHandle(),/Influencia 3\/3/,true);await close();
  await usePower("Activar desplazamiento sobrenatural esta noche");assert.equal((await read()).mechanics.tokens.cobertura,1);
  await buy();let after=await purchase("Servicio de discreción","cover","cobertura",2);assert.equal(after.mechanics.tokens.cobertura,3);await close();
  await usePower("Atraer la simpatía del encargado");assert.equal((await read()).mechanics.tokens.influencia,2);
  await buy();after=await purchase("Presentación comercial","favor","influencia",1);assert.equal(after.mechanics.tokens.influencia,3);
  await close();await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();
  const restored=await read();assert.deepEqual(restored.economy,after.economy);assert.deepEqual(restored.mechanics.tokens,after.mechanics.tokens);
  await buy();assert(await opt("Servicio de discreción").isDisabled());assert(await opt("Presentación comercial").isDisabled());await close();
  Object.assign(results,{partialCoverBlocked:true,fullFavorBlocked:true,forcedNoWritesOrRoll:true,coverSpentThenSuccess:true,favorSpentThenSuccess:true,exactPricesAndMinutes:true,reloadPersisted:true,stockOnce:true});
 });
 await fixture({cobertura:1},async({p,read,opt,close,actions,buy,denied})=>{
  await buy();const cover=opt("Servicio de discreción");assert(await cover.isEnabled());const old=await cover.elementHandle();await close();
  await actions();await opt("Trasfondos · favores, influencia y recursos").click();await p.evaluate(()=>Math.random=()=>.99);await opt("Recursos (5 círculos)").click();assert.equal((await read()).mechanics.tokens.cobertura,3);await close();
  await denied(old,/Cobertura 3\/3/);await close();await buy();assert(await opt("Servicio de discreción").isDisabled());assert.match(await opt("Servicio de discreción").innerText(),/Cobertura 3\/3/);
  results.staleCallbackAfterBackground=true;results.fullCoverBlocked=true;
 });
 await fixture({pista:3},async({p,read,opt,close,buy,purchase})=>{
  await buy();const after=await purchase("Información del barrio","rumor","pista",0);assert(after.localClues.includes("stjuly-cafe"));
  const msg=await p.locator("#dialogText").innerText(),clue=await p.evaluate(()=>VTM_SHOPS.byId["stjuly-cafe"].clue);assert(msg.includes(clue));assert(!msg.includes("Ganaste una ventaja de pista"));await close();
  await buy();assert(await opt("Información del barrio").isDisabled());results.distinctClueAtCap=true;
 },"stjuly-cafe",{width:390,height:844});
 console.log("MARKET CAPACITY "+JSON.stringify(results));return results;
};
