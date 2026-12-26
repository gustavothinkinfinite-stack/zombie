"use strict";
/* Actual six-step creator; verify final validation after backtracking. */
const {chromium}=require("playwright"),fs=require("node:fs"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[];
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:"reduce"});page.on("pageerror",e=>errors.push(String(e)));
 await page.goto("http://127.0.0.1:4173/",{waitUntil:"load"});await page.locator("#startNew").click();await page.locator("#creator-name").fill("QA creación");
 const next=page.locator("#nextStep"),prev=page.locator("#previousStep"),dot=(name,n)=>page.locator("#createBody").getByRole("button",{name:name+" "+n+" círculos",exact:true});
 await next.click();
 for(const [name,n] of [["Fuerza",5],["Destreza",4],["Carisma",5],["Manipulación",2],["Percepción",4]])await dot(name,n).click();
 assert.equal(await next.isEnabled(),true);await next.click();
 const groups=await page.evaluate(()=>Object.values(window.VTM_DATA.abilities));
 const assigned=new Set();
 for(const [i,group] of groups.entries()){
  const amounts=[[3,3,3,3,1],[3,3,3],[3,2]][i];
  for(let j=0;j<amounts.length;j++){assigned.add(group[j]);await dot(group[j],amounts[j]).click();}
 }
 assert.equal(await next.isEnabled(),true);await next.click();
 await dot("Recursos",3).click();await dot("Contactos",2).click();await next.click();
 await dot("Conciencia",5).click();await dot("Autocontrol",4).click();await next.click();
 const cat=page.locator(".free-actions select").first(),trait=page.locator(".free-actions select").nth(1),plus=page.locator(".free-actions button").last(),minus=page.locator(".free-actions button").first();
 await cat.selectOption("Atributo");await trait.selectOption("Destreza");await plus.click();
 await cat.selectOption("Humanidad");await plus.click();assert.match(await page.locator("#createBody").innerText(),/Humanidad final: 10/);
 await cat.selectOption("Virtud");await trait.selectOption("Autocontrol");assert.equal(await plus.isDisabled(),true,"Virtud no permite Humanidad 11");
 const skill=groups.flat().find(s=>!assigned.has(s));
 await cat.selectOption("Habilidad");await trait.selectOption(skill);for(let j=0;j<4;j++)await plus.click();
 await cat.selectOption("Trasfondo");await trait.selectOption("Aliados");await plus.click();assert.equal(await next.isEnabled(),true);
 for(let i=0;i<4;i++)await prev.click();
 await dot("Fuerza",5).click();await dot("Destreza",5).click();
 for(let i=0;i<4;i++)await next.click();
 assert.equal(await next.isDisabled(),true,"No se puede crear Destreza 6 tras retroceder");
 assert.match(await page.locator("#creator").innerText(),/Destreza máximo 5|Destreza.*5/);
 await page.screenshot({path:"rework-creation-limit.png"});
 await cat.selectOption("Atributo");await trait.selectOption("Destreza");await minus.click();
 await trait.selectOption("Resistencia");await plus.click();assert.equal(await next.isEnabled(),true);
 await next.click();await page.waitForFunction(()=>!document.getElementById("play").classList.contains("hidden"));
 const character=await page.evaluate(()=>JSON.parse(localStorage.getItem("cronicas-paris-ghoul-v1")).character);
 assert.equal(character.attr.Destreza,5);assert.equal(character.attr.Resistencia,2);assert.equal(character.humanity,10);assert.deepEqual(errors,[]);
 fs.writeFileSync("browser-creation-access-probe.json",JSON.stringify({name:character.name,limits:true,reimbursed:true,humanity:character.humanity,dexterity:character.attr.Destreza},null,2));
 console.log("OK: creador real, límites de Humanidad/atributos y reembolso tras volver atrás");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
