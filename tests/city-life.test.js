"use strict";
/* node tests/city-life.test.js */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),window={};
const entryModules=require("../tools/build-entry-bundles.cjs").readManifest(root).groups.flatMap(g=>g.sources);
const entryPrecedes=(a,b)=>entryModules.includes(a)&&entryModules.includes(b)&&entryModules.indexOf(a)<entryModules.indexOf(b);
for(const f of ["vtm-shops.js","vtm-districts.js","vtm-reactive-districts.js","vtm-contacts.js","vtm-city-life.js"])vm.runInNewContext(fs.readFileSync(path.join(root,f),"utf8"),{window},{filename:f});
const C=window.VTM_CITY_LIFE,S=window.VTM_SHOPS,D=window.VTM_DISTRICTS;
const test=(label,fn)=>{fn();console.log("OK:",label);};
const g=(scene="district",district="bastilla",minutes=1215,night=1)=>({scene,district,sidevenue:"stjuly-cafe",x:202,y:169,clock:{night,minutes}});
test("Los ocho barrios y los dieciséis locales existentes siguen siendo compatibles",()=>{
 assert.equal(D.defs.length,8);assert.equal(S.definitions.length,16);assert.equal(C.defs.length,8);
 for(const d of D.defs)assert.ok(C.byId[d.id],"Barrio sin simulación: "+d.id);
});
test("Sucesos independientes por barrio, hora y noche sin duplicaciones",()=>{
 const game=g();C.init(game);
 assert.equal(C.tick(game).length,0);
 game.clock.minutes=1425;const triggered=C.tick(game);
 assert.ok(triggered.length>=8);
 assert.equal(C.tick(game).length,0);
 assert.ok(triggered.some(e=>e.district!=="bastilla"));
 const saved=JSON.parse(JSON.stringify(game));
 assert.equal(C.recent(saved).length,C.recent(game).length);
 C.tick(game,true);
 assert.equal(C.summary(game).events,16);
 game.clock.night++;game.clock.minutes=1215;
 assert.equal(C.tick(game).length,0);
 game.clock.minutes=1425;
 assert.ok(C.tick(game).length>0);
 assert.equal(C.tick(game).length,0);
});
test("Los eventos se muestran en un barrio solo durante su ventana activa",()=>{
 const game=g();
 game.clock.minutes=1430;C.tick(game);
 for(const e of C.active(game))assert.ok(e.minute<=C.current(game)&&e.end>C.current(game));
 game.clock.minutes=3*60+30;
 assert.equal(C.active(game).length,0);
});
test("El horario comercial cambia tras medianoche sin cerrar las misiones",()=>{
 const coffee=S.byId["stjuly-cafe"];
 assert.equal(C.shopState(g("sidevenue","stjuly",1215),coffee).open,true);
 assert.equal(C.shopState(g("sidevenue","stjuly",2*60),coffee).open,true);
 assert.equal(C.shopState(g("sidevenue","stjuly",12*60),coffee).open,false);
 assert.match(C.shopReport(g("sidevenue","stjuly",12*60),coffee),/acceso del jugador permanece disponible/i);
});
test("Rutas de peatones, vehículos y visitantes de negocios se pueden renderizar",()=>{
 const game=g(),canvas={fillRect(){count++},fillText(){},save(){},restore(){},set fillStyle(v){},set font(v){},set textAlign(v){}};
 let count=0;C.tick(game);
 assert.ok(C.walkers(game,14).length>=3);
 assert.ok(C.nearWalker({...game,x:C.walkers(game,14)[0].x,y:C.walkers(game,14)[0].y},14));
 C.districtDraw(canvas,game,14);
 assert.ok(count>=20);
 const shopGame=g("sidevenue","stjuly",1215);count=0;
 C.shopDraw(canvas,shopGame,14);
 assert.ok(count>=10);
 const first=shopGame.clock.night;
 const trial=C.shopState(shopGame,S.byId[shopGame.sidevenue]);
 assert.ok(trial.customers>0&&first===shopGame.clock.night);
});
test("Sucesos y transeúntes permiten interacción una vez por noche",()=>{
 const game=g(),messages=[];game.clock.minutes=21*60+35;C.tick(game);
 C.bind({ask:(title,body,options)=>{messages.push({title,body,options})},save:()=>{},log:()=>{},refresh:()=>{}});
 const event=C.active(game,"bastilla")[0];
 assert.ok(event);
 assert.equal(C.interactEvent(game,event),true);
 const opts=messages.at(-1).options;
 opts[0].action();
 assert.equal(game.cityLife.seen[event.id],true);
 C.interactEvent(game,event);
 assert.match(messages.at(-1).options[0].label,/Ya observado/);
 const passerby=C.walkers(game,15)[0],p={...game,x:passerby.x,y:passerby.y};
 assert.equal(C.interactWalker(p,passerby),true);
 messages.at(-1).options[0].action();
 assert.ok(game.cityLife.talked[game.clock.night+":"+passerby.id]);
});
test("Los peatones transmiten rumores públicos según barrio y hora sin alterar expedientes",()=>{
 const game=g("district","bastilla",23*60+40,2),messages=[],logs=[];
 game.elizabeth={proof:["pista original"]};
 game.localCases={closed:["expediente anterior"]};
 game.reactiveDistricts={rumors:[
  {id:"visible",origin:"stjuly",district:"bastilla",night:2,minute:23*60+20,text:"Un club revisa invitaciones falsificadas."},
  {id:"futuro",origin:"passy",district:"bastilla",night:2,minute:24*60+10,text:"Mensaje que todavía no circula."},
  {id:"anterior",origin:"stjuly",district:"bastilla",night:1,minute:23*60,text:"Un visitante discutió con un portero."},
  {id:"otro-barrio",origin:"stjuly",district:"passy",night:2,minute:23*60,text:"Rumor ajeno al barrio."}
 ]};
 const walker=C.walkers(game,8)[0],rumor=C.streetRumor(game,walker);
 assert.equal(rumor.id,"visible");
 C.bind({ask:(title,body,options)=>messages.push({title,body,options}),log:x=>logs.push(x),save:()=>{},refresh:()=>{}});
 assert.equal(C.interactWalker(game,walker),true);
 assert.match(messages.at(-1).body,/invitaciones falsificadas/);
 assert.match(messages.at(-1).body,/sin pruebas verificadas/);
 assert.doesNotMatch(messages.at(-1).body,/todavía no circula|Rumor ajeno/);
 messages.at(-1).options[0].action();
 assert.equal(logs.length,1);
 assert.match(logs[0],/Rumor sin verificar/);
 const loaded=JSON.parse(JSON.stringify(game));
 assert.equal(loaded.cityLife.talked[game.clock.night+":"+walker.id],true);
 assert.equal(C.interactWalker(loaded,walker),true);
 assert.match(messages.at(-1).body,/ya conversaron/);
 messages.at(-1).options[0].action();
 assert.equal(logs.length,1,"No se repite el registro al cargar una partida");
 assert.deepEqual(loaded.elizabeth,game.elizabeth);
 assert.deepEqual(loaded.localCases,game.localCases);
 const withoutRumors=g("district","bastilla",22*60,2);
 withoutRumors.reactiveDistricts={rumors:[game.reactiveDistricts.rumors[1]]};
 assert.equal(C.streetRumor(withoutRumors,C.walkers(withoutRumors,8)[0]),null);
 assert.equal(C.streetRumor(g(),C.walkers(g(),8)[0]),null,"Compatibilidad con partidas antiguas");
});
test("Los rumores indican comercios existentes sin conceder pruebas ni repetir orientaciones",()=>{
 const game=g("district","bastilla",23*60+40,2),dialogs=[],logs=[],saved=[];
 game.elizabeth={investigacion:"intacta"};
 game.localCases={pistas:3};
 game.reactiveDistricts={rumors:[{
  id:"stjuly:search:bastilla",origin:"stjuly",district:"bastilla",
  night:2,minute:23*60+20,text:"Se revisan invitaciones falsas."
 }]};
 const person=C.walkers(game,8)[0],rumor=C.streetRumor(game,person);
 assert.equal(C.rumorLead(rumor).name,"Café des Lanternes");
 C.bind({ask:(title,body,choices)=>dialogs.push({title,body,choices}),
  log:text=>logs.push(text),save:()=>saved.push(true),refresh:()=>{}});
 C.interactWalker(game,person);
 const lead=dialogs.at(-1).choices.find(c=>/dónde contrastar/.test(c.label));
 assert.ok(lead);
 lead.action();
 assert.match(dialogs.at(-1).body,/Café des Lanternes/);
 assert.match(dialogs.at(-1).body,/sólo una investigación puede aportar pruebas/);
 assert.equal(logs.length,1);
 assert.equal(game.cityLife.checked["2:lead:stjuly:search:bastilla"],true);
 assert.deepEqual(game.elizabeth,{investigacion:"intacta"});
 assert.deepEqual(game.localCases,{pistas:3});
 const recovered=JSON.parse(JSON.stringify(game));
 C.interactWalker(recovered,person);
 dialogs.at(-1).choices.find(c=>/dónde contrastar/.test(c.label)).action();
 assert.equal(logs.length,1,"Una pista ya anotada no debe duplicar entradas");
 assert.equal(saved.length,1,"No se vuelve a escribir el mismo dato");
 const unknown={origin:"inexistente"};
 assert.equal(C.rumorLead(unknown),null);
 assert.equal(C.rumorLead(null),null);
 const old=g();C.interactWalker(old,C.walkers(old,8)[0]);
 assert.equal(dialogs.at(-1).choices.length,1,"Las partidas antiguas no inventan indicios");
});
test("Los habitantes reaccionan a decisiones previas con memoria y sin alterar expedientes",()=>{
 const game=g("district","passy",23*60+55,4),dialogs=[],logs=[],saves=[];
 game.version=1;game.character={name:"Clara",clan:"Toreador"};
 game.elizabeth={evidence:["anterior"]};game.localCases={closed:["local"]};
 game.parkerDossier={proofs:["expediente"]};game.parkerPolitics={audience:"held"};
 game.conspiracy={sealed:true};game.cityConsequences={heat:{passy:48}};
 game.reactiveDistricts={cases:{passy:{night:3,stage:"closed",outcome:"aided",flags:{helped:true}}}};
 assert.match(C.neighborhoodReaction(game),/ayudaste/);
 assert.match(C.neighborhoodReaction(game),/atención policial/);
 const walker=C.walkers(game,5)[0];
 C.bind({ask:(title,body,options)=>dialogs.push({title,body,options}),
  log:x=>logs.push(x),save:()=>saves.push(true),refresh:()=>{}});
 C.interactWalker(game,walker);
 assert.match(dialogs.at(-1).body,/ayudaste/);
 const ask=dialogs.at(-1).options.find(o=>/cómo cambió el barrio/.test(o.label));
 assert.ok(ask);ask.action();
 assert.match(dialogs.at(-1).body,/no constituyen pruebas/);
 assert.equal(logs.length,1);assert.equal(saves.length,1);
 const loaded=JSON.parse(JSON.stringify(game));
 C.interactWalker(loaded,walker);
 dialogs.at(-1).options.find(o=>/cómo cambió el barrio/.test(o.label)).action();
 assert.equal(logs.length,1,"Una observación recuperada no se registra dos veces");
 assert.equal(saves.length,1,"Una observación recuperada no se vuelve a guardar");
 for(const name of ["elizabeth","localCases","parkerDossier","parkerPolitics","conspiracy","cityConsequences"])
  assert.deepEqual(loaded[name],game[name],"Sin cambios en "+name);
 const changed=JSON.parse(JSON.stringify(game));
 changed.reactiveDistricts.cases.passy={night:3,stage:"closed",outcome:"unresolved",flags:{intimidated:true}};
 assert.match(C.neighborhoodReaction(changed),/presionado/);
 changed.reactiveDistricts.cases.passy.flags={hidden:true};
 assert.match(C.neighborhoodReaction(changed),/versiones/);
 assert.doesNotMatch(C.neighborhoodReaction(changed),/Senescal|impostor|diabol/i);
 changed.reactiveDistricts.cases.passy={night:3,stage:"closed",outcome:"verified",flags:{reported:true,evidence:true}};
 assert.match(C.neighborhoodReaction(changed),/indicios/);
 changed.reactiveDistricts.cases.passy={night:3,stage:"closed",outcome:"lost",flags:{}};
 assert.match(C.neighborhoodReaction(changed),/sin una explicación/);
 changed.reactiveDistricts.cases.passy={night:7,stage:"closed",outcome:"aided",flags:{helped:true}};
 changed.cityConsequences.heat.passy=0;
 assert.equal(C.neighborhoodReaction(changed),"","No anticipar noches futuras");
 const previous=g("district","passy",1215,1);
 assert.equal(C.neighborhoodReaction(previous),"","Compatibilidad de partidas antiguas");
 C.interactWalker(previous,C.walkers(previous,5)[0]);
 assert.equal(dialogs.at(-1).options.length,1);
});
test("Los clientes recuerdan favores, tensiones y vigilancia sin modificar la partida",()=>{
 const game=g("sidevenue","stjuly",1215,4),dialogs=[],logs=[],saves=[];
 game.localPlaces={"stjuly-cafe":{decision:"help"}};
 game.cityConsequences={heat:{stjuly:45}};
 game.elizabeth={status:"original"};game.localCases={clues:["a"]};
 game.principado={submitted:true};game.conspiracy={chapter:2};
 game.parkerDossier={collected:["EP-03"]};game.parkerPolitics={protection:"shelter"};
 game.vitae={lastNight:3};game.contactMemory={"stjuly-cafe":{choice:"help",trust:2}};
 const shop=S.byId["stjuly-cafe"];
 assert.match(C.shopperReaction(game,shop),/colaboraste/);
 assert.match(C.shopperReaction(game,shop),/patrullas/);
 const visitor=C.nearShopVisitor({...game,x:150,y:247},0,100);
 assert.ok(visitor,"El cliente debe estar disponible durante el horario comercial");
 game.x=visitor.x;game.y=visitor.y;
 C.bind({ask:(title,body,options)=>dialogs.push({title,body,options}),
  log:x=>logs.push(x),save:()=>saves.push(true),refresh:()=>{}});
 assert.equal(C.interactShop(game,0),true);
 assert.match(dialogs.at(-1).body,/colaboraste/);
 const option=dialogs.at(-1).options.find(o=>/sobre vos/.test(o.label));
 assert.ok(option);option.action();
 assert.match(dialogs.at(-1).body,/no una prueba de investigación/);
 assert.equal(logs.length,1);assert.equal(saves.length,1);
 const recovered=JSON.parse(JSON.stringify(game));
 assert.equal(C.interactShop(recovered,0),true);
 dialogs.at(-1).options.find(o=>/sobre vos/.test(o.label)).action();
 assert.equal(logs.length,1,"La impresión guardada no se vuelve a registrar");
 assert.equal(saves.length,1,"La impresión guardada no se reescribe");
 for(const key of ["localPlaces","cityConsequences","elizabeth","localCases","principado",
  "conspiracy","parkerDossier","parkerPolitics","vitae","contactMemory"])
  assert.deepEqual(recovered[key],game[key],"No modificar "+key);
 const other=JSON.parse(JSON.stringify(game));
 other.localPlaces={"stjuly-floristeria":{decision:"pressure"}};
 other.cityConsequences.heat.stjuly=0;
 assert.match(C.shopperReaction(other,shop),/otro comercio/);
 other.localPlaces={"stjuly-floristeria":{decision:"help"}};
 assert.match(C.shopperReaction(other,shop),/otro negocio/);
 other.localPlaces={"stjuly-cafe":{decision:"pressure"}};
 assert.match(C.shopperReaction(other,shop),/discusión tensa/);
 other.localPlaces={};other.cityConsequences.heat.stjuly=0;
 assert.equal(C.shopperReaction(other,shop),"");
 assert.equal(C.shopperReaction({...other,scene:"district"},shop),"");
 const old=g("sidevenue","stjuly",1215,1);
 assert.equal(C.shopperReaction(old,shop),"","Las partidas antiguas no inventan reputación");
 assert.equal(C.shopperReaction(game,S.byId["passy-anticuario"]),"","No filtrar otros barrios");
});
test("Los peatones comentan la reputación de los comercios sin modificar relaciones o expedientes",()=>{
 const game=g("district","stjuly",23*60+20,4),dialogs=[],logs=[],saves=[];
 const shop=S.byId["stjuly-cafe"];
 game.contactMemory={[shop.id]:{choice:"help",trust:2,decisionNight:3}};
 game.elizabeth={proofs:["preservada"]};game.localCases={cases:["otro"]};
 game.parkerDossier={proofs:["EP47"]};game.parkerPolitics={audience:"held"};
 game.conspiracy={sealed:true};
 assert.match(C.streetCommerceReputation(game),/hablan bien/);
 const walker=C.walkers(game,10)[0];
 C.bind({ask:(title,body,options)=>dialogs.push({title,body,options}),
  log:x=>logs.push(x),save:()=>saves.push(true),refresh:()=>{}});
 C.interactWalker(game,walker);
 assert.match(dialogs.at(-1).body,/hablan bien/);
 const choice=dialogs.at(-1).options.find(o=>/opinan los comerciantes/.test(o.label));
 assert.ok(choice);choice.action();
 assert.match(dialogs.at(-1).body,/no pruebas de ningún expediente/);
 assert.equal(logs.length,1);assert.equal(saves.length,1);
 const loaded=JSON.parse(JSON.stringify(game));
 C.interactWalker(loaded,walker);
 dialogs.at(-1).options.find(o=>/opinan los comerciantes/.test(o.label)).action();
 assert.equal(logs.length,1,"No repetir registro de reputación");
 assert.equal(saves.length,1,"No reescribir estado conocido");
 for(const key of ["contactMemory","elizabeth","localCases","parkerDossier","parkerPolitics","conspiracy"])
  assert.deepEqual(loaded[key],game[key],"Inalterado: "+key);
 const distrust=JSON.parse(JSON.stringify(game));
 distrust.contactMemory[shop.id]={choice:"pressure",trust:-2,decisionNight:3};
 assert.match(C.streetCommerceReputation(distrust),/desconfían/);
 assert.equal(C.streetCommerceReputation({...distrust,district:"passy"}),"","Sin contagio entre barrios");
 const old=g("district","stjuly",1215,1);
 assert.equal(C.streetCommerceReputation(old),"","Partidas anteriores sin reputación");
 C.interactWalker(old,C.walkers(old,10)[0]);
 assert.equal(dialogs.at(-1).options.some(o=>/opinan los comerciantes/.test(o.label)),false);
});
test("La vigilancia civil surge por exposición o sospecha sin revelar cazadores ni modificar expedientes",()=>{
 const game=g("district","bastilla",23*60+20,5),dialogs=[],logs=[],saves=[];
 game.exposure=82;game.cityConsequences={heat:{bastilla:20}};
 game.elizabeth={status:"reported",hunters:true,evidence:["apartamento"]};
 game.localCases={closed:["archivo"]};game.principado={chapter:2};
 game.conspiracy={secret:"reservado"};game.parkerDossier={proofs:["EP-05"]};
 game.parkerPolitics={protection:"active"};game.vitae={lastNight:4};
 const warning=C.hunterWarning(game);
 assert.match(warning,/desconocidos sin insignias/);
 assert.match(warning,/no demuestra/);
 assert.doesNotMatch(warning,/Senescal|Etienne|Moreau|impostor|Bapthiste/i);
 const walker=C.walkers(game,9)[0];
 C.bind({ask:(title,body,options)=>dialogs.push({title,body,options}),
  log:x=>logs.push(x),save:()=>saves.push(true),refresh:()=>{}});
 assert.equal(C.interactWalker(game,walker),true);
 assert.match(dialogs.at(-1).body,/desconocidos sin insignias/);
 const ask=dialogs.at(-1).options.find(o=>/vigilancia extraña/.test(o.label));
 assert.ok(ask);ask.action();
 assert.match(dialogs.at(-1).body,/No es una prueba/);
 assert.equal(logs.length,1);assert.equal(saves.length,1);
 const recovered=JSON.parse(JSON.stringify(game));
 C.interactWalker(recovered,walker);
 dialogs.at(-1).options.find(o=>/vigilancia extraña/.test(o.label)).action();
 assert.equal(logs.length,1,"La observación guardada no se registra otra vez");
 assert.equal(saves.length,1,"La observación guardada no se reescribe");
 for(const key of ["elizabeth","localCases","principado","conspiracy","parkerDossier","parkerPolitics","vitae","cityConsequences"])
  assert.deepEqual(recovered[key],game[key],"Estado inalterado: "+key);
 const old=g("district","bastilla",1215,1);
 assert.equal(C.hunterWarning(old),"","No inventar amenazas en partidas antiguas sin sospecha");
 C.interactWalker(old,C.walkers(old,9)[0]);
 assert.equal(dialogs.at(-1).options.some(o=>/vigilancia extraña/.test(o.label)),false);
 const hot=g("district","bastilla",1215,3);
 hot.cityConsequences={heat:{bastilla:75}};
 assert.match(C.hunterWarning(hot),/desconocidos/,"La vigilancia local también genera avisos");
 assert.equal(C.hunterWarning({...hot,district:"passy"}),"","No propagar la sospecha local a otro barrio");
 assert.equal(C.hunterWarning({...game,scene:"sidevenue"}),"","Sólo en las calles");
});
test("El guardado original y las rutas de entrada a comercios permanecen",()=>{
 const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
 const source=fs.readFileSync(path.join(root,"vtm-game.js"),"utf8");
 assert.ok(entryModules.includes("vtm-city-life.js"));
 assert.ok(entryPrecedes("vtm-city-life.js","vtm-game.js"));
 assert.match(html, /<span class="brand-version">RPG NARRATIVO · EN DESARROLLO/, "La portada identifica el RPG en desarrollo");
 for(const mark of ["CITY.init(game)","CITY.tick(game)","CITY.districtDraw","CITY.shopDraw","CITY?.interactShop","CITY.bulletin","cityRealSeconds"])assert.ok(source.includes(mark),mark);
 assert.ok(source.includes('SAVE_KEY="cronicas-paris-ghoul-v1"'));
 new Function(source);
});
console.log("OK: vida nocturna de París — Fase XV");
