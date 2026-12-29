"use strict";
/* Evitar perder el progreso al volver al menú si el navegador no guarda.
 * Ejecutar: node tests/menu-save-guard.test.js
 */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"..","vtm-game.js"),"utf8");
const begin=source.indexOf('  $("titleBtn").addEventListener("click",');
const end=source.indexOf('\n  $("touchUse").addEventListener(',begin);
assert.ok(begin>=0&&end>begin,"Debe existir la acción para volver al menú");
const handlerSource=source.slice(begin,end);
function pressMenu({saved,restored}){
 const calls=[],button={disabled:true};
 let click;
 const $=id=>id==="titleBtn"?{addEventListener:(type,fn)=>{
  assert.equal(type,"click");click=fn;
 }}:id==="continueGame"?button:null;
 const context={
  game:{version:1,character:{clan:"Toreador"}},saveConflict:false,
  $,save:()=>{calls.push("save");return saved;},
  load:()=>{calls.push("load");return restored;},
  stopWalking:()=>calls.push("stopWalking"),
  show:id=>calls.push("show:"+id),
  notice:message=>calls.push("notice:"+message)
 };
 vm.runInNewContext(handlerSource,context);
 assert.equal(typeof click,"function");
 click();
 return{calls,button,game:context.game};
}
const denied=pressMenu({saved:false,restored:null});
assert.deepEqual(denied.calls,["save"]);
assert.equal(denied.button.disabled,true);
assert.ok(denied.game,"Failed save preserves active game");
console.log("OK: si falla la escritura, el jugador no abandona la partida");

const unreadable=pressMenu({saved:true,restored:null});
assert.deepEqual(unreadable.calls.slice(0,2),["save","load"]);
assert.equal(unreadable.calls.some(x=>x.startsWith("show:")),false);
assert.equal(unreadable.calls.filter(x=>x.startsWith("notice:")).length,1);
assert.match(unreadable.calls.at(-1),/No se pudo verificar el guardado/);
assert.equal(unreadable.button.disabled,true);
assert.ok(unreadable.game,"Failed verification preserves active game");
console.log("OK: si no se puede recuperar el guardado, el juego sigue abierto");

const verified=pressMenu({saved:true,restored:{version:1,character:{clan:"Toreador"}}});
assert.deepEqual(verified.calls,["save","load","stopWalking","show:welcome"]);
assert.equal(verified.button.disabled,false);
assert.equal(verified.game,null,"Valid transition releases active game");
console.log("OK: sólo un guardado recuperable permite volver al menú");

// A second tab can save after the first returned to the menu. Its blur or
// visibility callback must not restore the obsolete in-memory character.
const lifecycleSource=source.slice(source.indexOf('  window.addEventListener("blur"'),source.indexOf('\n',source.indexOf('  document.addEventListener("visibilitychange"')));
const realSaveSource=fs.readFileSync(path.join(__dirname,"..","vtm-save.js"),"utf8");
const saverContext={window:{}};
vm.runInNewContext(realSaveSource,saverContext);
const saver=saverContext.window.VTM_SAVE;
const clans={Toreador:{}},key="cronicas-paris-ghoul-v1";
function lifecycleTest(denied=false){
 const storage=new Map(),adapter={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
 const a={version:1,character:{clan:"Toreador",name:"A"},history:["A"]};
 const b={version:1,character:{clan:"Toreador",name:"B"},history:["B"],clock:{night:2}};
 let click,blur,hidden;
 const context={
  game:a,saveConflict:false,
  $:id=>id==="titleBtn"?{addEventListener:(_,fn)=>click=fn}:{disabled:true},
  window:{addEventListener:(type,fn)=>{if(type==="blur")blur=fn;}},
  document:{hidden:false,addEventListener:(type,fn)=>{if(type==="visibilitychange")hidden=fn;}},
  save:()=>!denied&&saver.save(adapter,key,context.game,clans),
  load:()=>saver.load(adapter,key,clans)?.game,
  stopWalking:()=>{},show:()=>{},notice:()=>{}
 };
 assert.equal(saver.save(adapter,key,a,clans),true);
 vm.runInNewContext(handlerSource+"\n"+lifecycleSource,context);
 click();
 if(denied){
  assert.equal(context.game,a,"Failed menu transition must retain active game");
  return;
 }
 assert.equal(saver.save(adapter,key,b,clans),true);
 const primary=adapter.getItem(key),backup=adapter.getItem(saver.backupKey(key));
 blur();
 assert.equal(adapter.getItem(key),primary,"Menu blur must not overwrite newer save");
 assert.equal(adapter.getItem(saver.backupKey(key)),backup,"Menu blur must preserve recovery backup");
 context.document.hidden=true;
 hidden();
 assert.equal(adapter.getItem(key),primary,"Menu visibilitychange must not overwrite newer save");
 assert.equal(adapter.getItem(saver.backupKey(key)),backup,"Menu visibilitychange must preserve recovery backup");
 assert.equal(context.load().character.name,"B");
}
lifecycleTest(true);
lifecycleTest();
console.log("OK: volver al menú libera la partida y conserva guardado externo y respaldo");
