"use strict";
/* Lab budget only: CDP CPU/network throttling is not a real low-end phone benchmark. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],key="cronicas-paris-ghoul-v1",url="http://127.0.0.1:4173/";
 try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
  const page=await context.newPage();page.setDefaultTimeout(60000);page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(()=>{window.__qaWorldFrames=0;for(const name of ["fillRect","drawImage"]){const raw=CanvasRenderingContext2D.prototype[name];CanvasRenderingContext2D.prototype[name]=function(...a){if(this.canvas?.id==="world")window.__qaWorldFrames++;return raw.apply(this,a);};}});
  await page.goto(url,{waitUntil:"load"});
  await page.evaluate(key=>{const d=window.VTM_DATA,attr=Object.fromEntries(Object.values(d.attributes).flat().map(n=>[n,2])),skills=Object.fromEntries(Object.values(d.abilities).flat().map(n=>[n,1])),backgrounds=Object.fromEntries(d.backgrounds.map(n=>[n,0]));
   localStorage.setItem(key,JSON.stringify({version:1,character:{name:"QA presupuesto móvil",concept:"Investigador",nature:"Superviviente",demeanor:"Protector",clan:"Toreador",attr,skills,backgrounds,virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:6,willpower:3,disciplines:{},appearance:window.VTM_APPEARANCE.normalize()},scene:"district",district:"stjuly",x:240,y:195,appreciation:0,activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:false,hasSpoken:false,disciplineSpent:0,observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},venue:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1215}}));
  },key);
  const cdp=await context.newCDPSession(page);await cdp.send("Network.enable");await cdp.send("Network.setCacheDisabled",{cacheDisabled:true});await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:100,downloadThroughput:200000,uploadThroughput:93750});
  const start=Date.now();await page.reload({waitUntil:"load",timeout:60000});await page.locator("#continueGame").click();
  await page.waitForFunction(()=>window.VTM_NOIR_BACKPLATE?.status("stjuly")==="ready"&&window.VTM_NOIR_BACKPLATE.active(),null,{timeout:60000});
  const readyMs=Date.now()-start;const network=await page.evaluate(()=>({transferBytes:[...performance.getEntriesByType("resource"),...performance.getEntriesByType("navigation")].reduce((n,e)=>n+(e.transferSize||0),0),resourceCount:performance.getEntriesByType("resource").length}));
  if(await page.locator("#visualEffectsBtn").getAttribute("aria-pressed")==="false")await page.locator("#visualEffectsBtn").click();
  const perf=await page.evaluate(()=>new Promise(resolve=>{const intervals=[],start=performance.now();let prev=start;function tick(t){intervals.push(t-prev);prev=t;if(t-start<8000)requestAnimationFrame(tick);else{intervals.sort((a,b)=>a-b);resolve({frames:intervals.length,p50:intervals[Math.floor(intervals.length*.5)],p95:intervals[Math.floor(intervals.length*.95)],max:Math.max(...intervals),fps:intervals.length/(t-start)*1000});}}requestAnimationFrame(tick);}));
  assert.ok(network.transferBytes<6_000_000,"Cold-start transfer budget exceeded: "+network.transferBytes);
  assert.ok(perf.p95<75,"4x CPU lab p95 over 75ms: "+JSON.stringify(perf));
  // Override JS visibility in the isolated test page to exercise actual engine listeners.
  await page.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"));});
  await page.waitForTimeout(200);const drawCount=await page.evaluate(()=>window.__qaWorldFrames);await page.waitForTimeout(600);assert.equal(await page.evaluate(()=>window.__qaWorldFrames),drawCount,"Hidden tab still renders");
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event("visibilitychange"));});await page.waitForFunction(n=>window.__qaWorldFrames>n,drawCount);
  assert.deepEqual(errors,[]);const result={scope:"Chromium CI CDP throttle 4x CPU, 1.6Mbps down/100ms latency; not physical phone",readyMs,network,perf,backgroundPaused:true};fs.writeFileSync("browser-budget-probe.json",JSON.stringify(result,null,2));console.log("BUDGET PROBE "+JSON.stringify(result));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
