"use strict";
/* Optional browser check for isolated sound demo; does not claim audible QA. */
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{const b=await chromium.launch({headless:true});try{const c=await b.newContext();const page=await c.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
await page.goto("http://127.0.0.1:4173/docs/qa/audio-prototype.html",{waitUntil:"load"});
const status=page.locator("#status");assert.match(await status.innerText(),/sin activar.*silencioso/);
await page.locator("#activate").click();await page.waitForFunction(()=>document.getElementById("status").textContent.includes("gesto confirmado"));
assert.match(await status.innerText(),/gesto confirmado.*activo/);await page.locator("#pause").click();assert.match(await status.innerText(),/ambiente pausado/);
await page.locator("#dice").click();await page.locator("#pause").click();await page.locator("#mute").click();assert.match(await status.innerText(),/silencioso/);
await page.reload({waitUntil:"load"});assert.match(await status.innerText(),/sin activar.*silencioso/);assert.equal(await page.locator("#mute").getAttribute("aria-pressed"),"true");
await page.locator("#mute").click();assert.match(await status.innerText(),/sin activar.*silencioso/);await page.locator("#activate").click();await page.waitForFunction(()=>document.getElementById("status").textContent.includes("gesto confirmado"));await page.locator("#disable").click();assert.match(await status.innerText(),/sin activar.*silencioso/);
assert.deepEqual(errors,[]);console.log("REAL WEBAUDIO gesture/pause/mute/reload controls OK; listening not certified");await c.close()}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
