"use strict";
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
const KEY="cronicas-paris-ghoul-v1",URL=process.env.AUDIT_URL||"http://127.0.0.1:4173/";
(async()=>{const browser=await chromium.launch({headless:true}),ctx=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1,reducedMotion:"reduce"}),p=await ctx.newPage();const results=[],errors=[],requests=[];fs.mkdirSync("visual-audit",{recursive:true});
try{
 p.on("pageerror",e=>errors.push(String(e)));p.on("response",r=>{if(r.status()>=400)requests.push({url:r.url(),status:r.status()})});
 await p.addInitScript(()=>{const f=CanvasRenderingContext2D.prototype.drawImage;window.__visualAssets={};CanvasRenderingContext2D.prototype.drawImage=function(a,...v){if(this.canvas.id==="world"&&a?.src){const key=a.src.split("/").slice(-2).join("/");__visualAssets[key]=(__visualAssets[key]||0)+1;}return f.call(this,a,...v)}});
 await p.goto(URL,{waitUntil:"load"});
 const scenes=await p.evaluate(()=>[{id:"atlas",scene:"paris"},...Object.keys(VTM_URBAN_LAYOUT.byId).flatMap(d=>[{id:"district-"+d,scene:"district",district:d},{id:"venue-"+d,scene:"venue",venue:d,district:d}]),...VTM_SHOPS.definitions.map(s=>({id:"shop-"+s.id,scene:"sidevenue",sidevenue:s.id,district:s.district})),...Object.keys(VTM_DATA.clans).flatMap(clan=>["house","study","quarters"].map(scene=>({id:clan+"-"+scene,scene,clan}))),...["case-apartment","case-garage","case-hideout"].map(scene=>({id:scene,scene,district:{"case-apartment":"hemeroteca","case-garage":"saintdenis","case-hideout":"bastilla"}[scene]}))]);
 assert.equal(scenes.length,57);
 for(const cfg of scenes){
 const item={id:cfg.id,expected:cfg.scene};
 try{
 await p.evaluate(({key,cfg})=>{const D=VTM_DATA,attr=Object.fromEntries(Object.values(D.attributes).flat().map(n=>[n,3])),skills=Object.fromEntries(Object.values(D.abilities).flat().map(n=>[n,2])),clan=cfg.clan||"Toreador",g={version:1,character:{name:"QA visual",clan,concept:"Investigador",nature:"Superviviente",demeanor:"Protector",attr,skills,backgrounds:{},disciplines:Object.fromEntries(D.clans[clan].disciplines.map(n=>[n,1])),virtues:{Conciencia:3,Autocontrol:3,Coraje:3},humanity:7,willpower:5,appearance:VTM_APPEARANCE.normalize()},scene:cfg.scene,venue:cfg.venue||null,district:cfg.district||null,sidevenue:cfg.sidevenue||null,embraced:true,hasSpoken:true,initialDisciplines:{status:"complete"},clock:{night:4,minutes:1380},mechanics:{health:7,blood:6,will:5},arc:{clues:[],visited:[],outcome:null},story:{xp:5,totalXp:5},history:[],questIndex:2,localPlaces:{},localClues:[],contactMemory:{},factions:{},access:{elysee:true},exposure:0,elizabeth:{status:"active",startedNight:1,evidence:["apartment","mathieu","lucien","garage"],attempts:{},history:[]},x:240,y:245};
 const roomKey=["house","study","quarters"].includes(cfg.scene)?clan+":"+cfg.scene:cfg.scene==="venue"?"venue:"+cfg.venue:cfg.scene==="sidevenue"?"sidevenue:"+cfg.sidevenue:null;
 const l=VTM_URBAN_LAYOUT.rooms[roomKey],street=VTM_URBAN_LAYOUT.byId[cfg.district];if(l?.spawn)Object.assign(g,l.spawn);if(cfg.scene==="district"&&street)Object.assign(g,street.spawn);if(cfg.scene==="paris"){g.x=46;g.y=267;g.cityPos={x:g.x,y:g.y};}
 if(cfg.scene==="sidevenue")g.sideReturn={scene:"district",district:cfg.district,...(street?.anchors[cfg.sidevenue]||{x:240,y:195})};
 if(cfg.scene==="venue")g.venueReturn={scene:"district",district:cfg.district,...(street?.spawn||{x:240,y:195})};
 if(cfg.scene.startsWith("case-"))g.caseReturn={scene:"district",district:cfg.district,...(street?.spawn||{x:240,y:195})};
 const safe=VTM_PHYSICS.nearestFree(VTM_PHYSICS.sceneFor(g),g.x,g.y);Object.assign(g,safe);localStorage.setItem(key,JSON.stringify(g));},{key:KEY,cfg});
 await p.reload({waitUntil:"load"});await p.locator("#continueGame").click();await p.locator("#world").waitFor({state:"visible"});await p.waitForTimeout(350);assert.equal(await p.locator("#dialog").isVisible(),false,"visual capture obscured by dialog");
 const data=()=>p.evaluate(({cfg,key})=>{const g=JSON.parse(localStorage.getItem(key)),roomKey=["house","study","quarters"].includes(g.scene)?g.character.clan+":"+g.scene:g.scene==="venue"?"venue:"+g.venue:g.scene==="sidevenue"?"sidevenue:"+g.sidevenue:g.scene.startsWith("case-")?g.scene:null,l=VTM_URBAN_LAYOUT.rooms[roomKey];const status=g.scene==="paris"?VTM_NOIR_CITY_MAP.status():g.scene==="district"?VTM_NOIR_BACKPLATE.status(g.district):roomKey?VTM_NOIR_INTERIORS.status(roomKey):"unavailable";
 return {actual:g.scene,actualId:g.sidevenue||g.venue||g.district||g.character.clan,roomKey,layout:!!l,loaded:status,active:g.scene==="paris"?!!VTM_NOIR_CITY_MAP.active():g.scene==="district"?status==="ready":!!VTM_NOIR_INTERIORS.active(),assets:Object.keys(__visualAssets).sort(),position:[g.x,g.y],free:VTM_PHYSICS.canStand(VTM_PHYSICS.sceneFor(g),g.x,g.y),keeper:cfg.sidevenue?VTM_NOIR_CHARACTER_ART.status("keeper-"+cfg.sidevenue):null,keeperPainted:cfg.sidevenue?Object.keys(__visualAssets).filter(v=>v.startsWith("characters/")&&!v.includes("avatar")):null};},{cfg,key:KEY});
 let d=await data();for(let i=0;i<20&&(d.loaded==="loading"||d.keeper==="loading"||d.loaded==="ready"&&!d.active);i++){await p.waitForTimeout(250);d=await data();}
 await p.waitForTimeout(150);Object.assign(item,await data());
 await p.locator("#world").screenshot({path:"visual-audit/"+cfg.id+".jpg",type:"jpeg",quality:86});item.rendered=true;
 if(item.actual!==item.expected)item.problem="migró a escena distinta";
 }catch(e){item.problem=String(e).slice(0,400);}
 results.push(item);console.log("VISUAL "+JSON.stringify(item));fs.writeFileSync("visual-audit/report.json",JSON.stringify({source:process.env.GITHUB_SHA||null,results,errors,requests},null,2));
 }
 assert.equal(results.length,57);console.log("VISUAL TOTAL "+JSON.stringify({scenes:results.length,rendered:results.filter(x=>x.rendered).length,ready:results.filter(x=>x.loaded==="ready"&&x.active).length,unavailable:results.filter(x=>x.loaded==="unavailable").map(x=>x.id),problem:results.filter(x=>x.problem),errors,requests}));
}finally{await ctx.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
