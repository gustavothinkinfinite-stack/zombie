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
  assert.equal(await page.locator("#continueGame").isDisabled(),true,"Demo inicia sin guardados de jugador");
  await page.locator("#startNew").click();await page.locator("#creator-name").fill("QA demo privada");await page.locator("#nextStep").click();
  assert.match(await page.locator("#stepMark").innerText(),/PASO 2 \/ 6/);
  assert.equal(errors.length,0,errors.join("\n"));
  console.log("OK: demo extraída abre en localhost, sin partida previa, creador funcional");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
