"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{pathToFileURL}=require("node:url"),{chromium}=require("playwright");
const prototype=path.resolve(__dirname,"../art-prototype/cuaderno-nocturno.html");
const fixture=JSON.parse(fs.readFileSync(path.resolve(__dirname,"../art-prototype/cuaderno-nocturno-fixture.json"),"utf8"));
const output=path.resolve(process.env.NOTEBOOK_QA_OUTPUT||"notebook-qa");
const viewports=[[1280,900],[844,390],[568,320],[390,844]];
(async()=>{
 fs.mkdirSync(output,{recursive:true});
 const browser=await chromium.launch({headless:true});const report=[];
 try{
 for(const [width,height] of viewports){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"});const page=await context.newPage();
  const errors=[],remote=[];page.on("pageerror",e=>errors.push(e.message));page.on("request",req=>{if(/^https?:/i.test(req.url()))remote.push(req.url())});
  await page.goto(pathToFileURL(prototype).href);const expected=fixture.cases.find(c=>c.id==="revolution");
  const check=async(name,shot=false)=>{
   const result=await page.evaluate(()=>{
    const q=s=>document.querySelector(s),bounds=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
    const visible=q(".view:not([hidden])"), rail=visible.querySelector(".rail"),content=visible.querySelector(".content"),shell=q(".shell");
    const controls=[...document.querySelectorAll("button:not([disabled]),summary,select")].filter(el=>el.getClientRects().length&&el.closest(".view:not([hidden]),.mast,.tabs")).map(el=>({name:el.textContent.trim().slice(0,60),width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}));
    return {document:[document.documentElement.scrollWidth,document.documentElement.scrollHeight,document.body.scrollWidth,document.body.scrollHeight],viewport:[innerWidth,innerHeight],shell:bounds(shell),rail:bounds(rail),content:bounds(content),selectedVisible:(()=>{const list=q("#cases:not([hidden]) #caseList"),card=list?.querySelector("[aria-current=true]");if(!list||!card)return null;const a=list.getBoundingClientRect(),b=card.getBoundingClientRect();return {ok:b.top>=a.top-2&&b.bottom<=a.bottom+2,list:{y:a.y,h:a.height},card:{y:b.y,h:b.height}};})(),listOverflow:q("#cases:not([hidden]) #caseList")?[q("#caseList").clientWidth,q("#caseList").scrollWidth,q("#caseList").clientHeight,q("#caseList").scrollHeight]:null,railOverflow:[rail.clientWidth,rail.scrollWidth,rail.clientHeight,rail.scrollHeight],contentOverflow:[content.clientWidth,content.scrollWidth,content.clientHeight,content.scrollHeight],controls};
   });
   assert(result.document[0]<=width+1&&result.document[1]<=height+1&&result.document[2]<=width+1&&result.document[3]<=height+1,name+" document overflow: "+JSON.stringify(result.document));
   assert(result.shell.x>=0&&result.shell.y>=0&&result.shell.right<=width+1&&result.shell.bottom<=height+1,name+" shell");
   for(const [key,b] of [["rail",result.rail],["detail",result.content]])assert(b.w>0&&b.h>0&&b.right<=width+1&&b.bottom<=height+1,name+" "+key+" bounds "+JSON.stringify(b));
   for(const [key,o] of [["rail",result.railOverflow],["detail",result.contentOverflow]])assert(o[1]<=o[0]+2,name+" "+key+" horizontal overflow "+JSON.stringify(o));
   if(result.listOverflow)assert(result.listOverflow[1]<=result.listOverflow[0]+2,name+" case list horizontal overflow "+JSON.stringify(result.listOverflow));
   if(result.selectedVisible!==null)assert(result.selectedVisible.ok,name+" selected row clipped "+JSON.stringify(result.selectedVisible));
   assert(result.controls.every(c=>c.height>=43.9&&c.width>=43.9),name+" target under 44px: "+JSON.stringify(result.controls.filter(c=>c.height<43.9||c.width<43.9)));
   if(shot)await page.screenshot({path:path.join(output,name+"-"+width+"x"+height+".png")});
   return {name,...result,controls:result.controls.length,minTarget:result.controls.reduce((a,c)=>Math.min(a,c.width,c.height),Infinity)};
  };
  assert.equal(await page.locator("#caseList [data-case]").count(),7);
  assert.match(await page.locator("#caseContent h2").innerText(),/Las cenizas de la Revolución/);
  assert.match(await page.locator("#caseContent .metric").innerText(),/2 \/ 2/);
  assert.match(await page.locator("#caseContent .metric").innerText(),/1 opcional/);
  const results=[await check("expediente-inicio",true)];
  const summary=page.locator("#caseContent details:first-of-type summary");
  await summary.click();assert(await page.locator("#caseContent details:first-of-type").evaluate(el=>el.open));
  assert.match(await page.locator("#caseContent details:first-of-type p").innerText(),/Lucien consiente citar únicamente el alcance de su declaración/);
  const pending=page.locator("#caseContent .source.note");assert.equal(await pending.count(),1);assert.match(await pending.innerText(),/Pendiente · opcional/);assert.equal(await pending.locator("p").count(),0);
  results.push(await check("expediente-cerrado",true));
  if(await page.locator("#compactFilter").isVisible())await page.locator("#compactFilter").selectOption("closed");else await page.locator("[data-filter=closed]").click();assert.equal(await page.locator("#caseList [data-case]").count(),2);
  await page.locator("[data-case=tunnels]").click();assert.match(await page.locator("#caseContent h2").innerText(),/Los secretos bajo París/);assert.match(await page.locator("#caseContent").innerText(),/2 \/ 2/);
  assert.equal(await page.locator("#caseContent .source.note").count(),1);assert.match(await page.locator("#caseContent .source.note").innerText(),/Alcance del fragmento · Túneles/);assert(!await page.locator("#caseContent").innerText().then(s=>s.includes("Ingrid autoriza únicamente una referencia limitada")));
  assert.equal(await page.locator("#caseContent button:not([disabled])").count(),0,"cerrado no habilita reabrir");
  if(await page.locator("#compactFilter").isVisible())await page.locator("#compactFilter").selectOption("active");else await page.locator("[data-filter=active]").click();assert.equal(await page.locator("#caseList [data-case]").count(),5);
  await page.locator("[data-case=parker]").click();
  assert.match(await page.locator("#caseContent .pill").innerText(),/Informe entregado/);
  await page.locator("#openEP").click();assert.equal(await page.locator("#caseContent .docgrid .doc").count(),8);assert.equal(await page.locator("#caseContent .docgrid .doc.locked").count(),2);
  assert.equal(await page.locator("#caseContent .source.note").count(),5);
  assert(!await page.locator("#caseContent").innerText().then(s=>s.includes("ACTA EP/47 — Inventario de objetos")));
  const bodyScroll=await page.evaluate(()=>{const el=document.getElementById("caseContent"),before=el.scrollTop,sh=el.scrollHeight-el.clientHeight;el.scrollTop=sh;return {before,after:el.scrollTop,max:sh,y:scrollY,x:scrollX}});
  assert(bodyScroll.max>0&&bodyScroll.after>0&&bodyScroll.x===0&&bodyScroll.y===0,"detail scroll internal");
  await page.locator("#caseContent").evaluate(el=>el.scrollTop=0);results.push(await check("ep47",true));
  await page.locator("#backCase").click();assert.equal(await page.evaluate(()=>document.activeElement.id),"openEP");
  // Real keyboard tab navigation and focus-visible.
  const tab=page.locator("#tab-cases");await tab.focus();await page.keyboard.press("ArrowRight");assert.equal(await page.locator("#tab-profile").getAttribute("aria-selected"),"true");
  assert.equal(await page.evaluate(()=>document.activeElement.id),"tab-profile");
  const focus=await page.locator("#tab-profile").evaluate(el=>({outline:getComputedStyle(el).outlineStyle,width:parseFloat(getComputedStyle(el).outlineWidth),visible:el.matches(":focus-visible")}));
  assert(focus.visible&&focus.outline!=="none"&&focus.width>=2);
  await page.locator("[data-trait=Habilidades]").click();assert.equal(await page.locator("#profileContent .trait-row").count(),30);assert(await page.locator("#profileContent .trait-row .value").first().innerText()==="3/5");
  results.push(await check("ficha",true));await page.locator("[data-trait=Disciplinas]").click();assert.match(await page.locator("#profileContent").innerText(),/Todavía no adquiridas/);
  await page.locator("#tab-profile").focus();await page.keyboard.press("Home");assert.equal(await page.locator("#tab-night").getAttribute("aria-selected"),"true");assert.match(await page.locator("#nightContent").innerText(),/Hablá con tu Domitor/);results.push(await check("diario",true));
  await page.locator("#tab-night").focus();await page.keyboard.press("End");assert.equal(await page.locator("#tab-profile").getAttribute("aria-selected"),"true");
  await page.keyboard.press("Escape");assert.match(await page.locator(".shell").innerText(),/No se modificó ninguna partida/);assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  report.push({width,height,results,focus,bodyScroll,remoteRequests:0});
  await context.close();
 }
 fs.writeFileSync(path.join(output,"report.json"),JSON.stringify(report,null,2));console.log("Cuaderno aislado, 4 viewports, navegación/estado/foco y scroll interior comprobados.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
