"use strict";
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
const window={}, c=vm.createContext({window});
for(const f of ["vtm-data.js","vtm-urban-layout.js","vtm-shops.js","vtm-mechanics.js","vtm-equipment.js","vtm-economy.js","vtm-economy-ui.js","vtm-save.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,"..",f),"utf8"),c,{filename:f});
const E=window.VTM_ECONOMY,UI=window.VTM_ECONOMY_UI,D=window.VTM_DATA,S=window.VTM_SAVE,K=window.VTM_SHOPS,M=window.VTM_MECHANICS;
let shop;
let game,menu,saves=0,elapsed=0,storage=new Map,io={getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(k,v)};
function fixture(cobertura,influencia,pista=0){
 shop=K.byId[pista===3?"stjuly-cafe":"stjuly-floristeria"];
 const anchor=window.VTM_URBAN_LAYOUT.rooms["sidevenue:"+shop.id].anchors.clerk;
 game={version:1,scene:"sidevenue",sidevenue:shop.id,district:shop.district,x:anchor.x,y:anchor.y,character:{clan:"Ventrue",name:"QA synthetic",backgrounds:{Recursos:5},skills:{},disciplines:{},willpower:5},embraced:true,clock:{night:3,minutes:1245},history:[],localClues:[],mechanics:{health:7,blood:8,will:5,tokens:{pista,cobertura,influencia,preparacion:0}}};
 assert.equal(K.nearest(game)?.type,"clerk");E.init(game);window.VTM_EQUIPMENT.init(game);M.init(game);saves=0;elapsed=0;storage.clear();assert(S.save(io,"qa",game,D.clans));
}
UI.bind({getGame:()=>game,ask:(title,description,options)=>menu={title,description,options},log:x=>game.history.push(x),advance:n=>{game.clock.minutes+=n;elapsed+=n},refresh(){},save:()=>{saves++;assert(S.save(io,"qa",game,D.clans))},actions(){}});
function offer(id){UI.buy(shop);return menu.options.find(x=>x.label.startsWith(E.goods(game,shop).find(x=>x.id===id).name));}
function snapshot(){return JSON.stringify({game,elapsed,saves,stored:storage.get("qa")});}
function denied(option,reason){const before=snapshot();option.action();assert.equal(menu.title,"No se pudo comprar");assert.match(menu.description,reason);assert.equal(snapshot(),before);}
// A paid service promises the full reward, never a truncated token or an empty charge.
for(const [cover,favor,id,rx] of [[3,0,"cover",/cobertura/i],[2,0,"cover",/cobertura/i],[0,3,"favor",/influencia/i]]){
 fixture(cover,favor);const option=offer(id);assert(option.disabled,"saturated service disabled");assert.match(option.label,rx);denied(option,rx);
}
console.log("PASS Saturación completa y parcial bloquea ambos servicios, sin cargo, tiempo, existencias, guardado ni historia");
// Pending callbacks should revalidate after an actual mechanical reward.
fixture(1,0);let old=offer("cover");assert(!old.disabled);
M.reward(game,"cobertura",2);denied(old,/cobertura/i);
assert.equal(M.modifiers(game,"Destreza","Sigilo").description,"ventaja cobertura +1");
assert.equal(M.modifiers(game,"Destreza","Atletismo").description,"ventaja cobertura +1");
let beforeCash=game.economy.cash,price=E.price(game,shop,"cover"),minutes=game.clock.minutes;
let fresh=offer("cover");assert(!fresh.disabled);fresh.action();assert.equal(menu.title,"Compra realizada");assert.equal(game.mechanics.tokens.cobertura,3);assert.equal(game.economy.cash,beforeCash-price);assert.equal(game.clock.minutes,minutes+5);assert.equal(saves,1);assert.equal(game.economy.purchases["3|"+shop.id+"|cover"],true);
assert.equal(S.load(io,"qa",D.clans).game.mechanics.tokens.cobertura,3);assert.equal(S.load(io,"qa",D.clans).game.economy.cash,beforeCash-price);assert(offer("cover").disabled);
console.log("PASS Callback anterior revalidado, dos ventajas consumidas abren compra válida con coste exacto y recarga");
fixture(0,2);old=offer("favor");assert(!old.disabled);M.reward(game,"influencia",1);denied(old,/influencia/i);M.modifiers(game,"Carisma","Etiqueta");beforeCash=game.economy.cash;price=E.price(game,shop,"favor");minutes=game.clock.minutes;fresh=offer("favor");assert(!fresh.disabled);fresh.action();assert.equal(game.mechanics.tokens.influencia,3);assert.equal(game.economy.cash,beforeCash-price);assert.equal(game.clock.minutes,minutes+5);assert.equal(saves,1);
console.log("PASS Presentación reabre tras consumir una ventaja y mantiene precio y coste");
// Rumor is a distinct clue and remains useful even with a full token inventory.
fixture(0,0,3);fresh=offer("rumor");assert(!fresh.disabled);beforeCash=game.economy.cash;price=E.price(game,shop,"rumor");fresh.action();assert.equal(menu.title,"Compra realizada");assert(menu.description.includes(shop.clue));assert(!menu.description.includes("Ganaste una ventaja de pista"));assert.equal(game.mechanics.tokens.pista,3);assert.equal(game.economy.cash,beforeCash-price);assert(game.localClues.includes(shop.id));assert(offer("rumor").disabled);
console.log("PASS Información distinta se conserva al máximo de pistas, sin prometer una ventaja inexistente");
