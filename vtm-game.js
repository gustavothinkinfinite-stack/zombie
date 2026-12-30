"use strict";
(() => {
 const D=window.VTM_DATA, C=window.VTM_CONTENT, N=window.VTM_NPCS, A=window.VTM_ARCS, G=window.VTM_GRAPHICS||null, P=window.VTM_PHYSICS||null, V=window.VTM_APPEARANCE, M=window.VTM_MECHANICS, TACT=window.VTM_TACTICS, EQUIP=window.VTM_EQUIPMENT, ECON=window.VTM_ECONOMY, ECONUI=window.VTM_ECONOMY_UI, POL=window.VTM_POLITICS, POLUI=window.VTM_POLITICS_UI, COURT=window.VTM_COURT, COURTUI=window.VTM_COURT_UI, WORLD=window.VTM_WORLD_POWERS, WORLDUI=window.VTM_WORLD_POWERS_UI, TACTUI=window.VTM_TACTICS_UI, ST=window.VTM_STORY, SU=window.VTM_STORY_UI, B=window.VTM_AMBIENCE||null, T=window.VTM_DISTRICTS||null, K=window.VTM_SHOPS||null, H=window.VTM_CONTACTS||null, CASES=window.VTM_LOCAL_CASES||null, ELI=window.VTM_ELIZABETH||null, CI=window.VTM_CASE_INTERIORS||null, ACT=window.VTM_CASE_ACTORS||null, VIS=window.VTM_CASE_VISUALS||null, CITY=window.VTM_CITY_LIFE||null, REACT=window.VTM_REACTIVE_CITY||null, REGION=window.VTM_REACTIVE_DISTRICTS||null, CIV=window.VTM_CITY_CONSEQUENCES||null, CHASE=window.VTM_STEALTH_CHASE||null, HUNTERS=window.VTM_HUNTERS||null, HCASE=window.VTM_HUNTERS_CASE||null, ADV=window.VTM_ADVANCED_TACTICS||null, VITAE=window.VTM_VITAE||null, PRINC=window.VTM_PRINCIPADO||null, CONSP=window.VTM_CONSPIRACY||null, SAVER=window.VTM_SAVE||null, SAVE_KEY="cronicas-paris-ghoul-v1", $=id=>document.getElementById(id);
 const POST=window.VTM_POST_VERDICT||null;
 const groupsA=Object.keys(D.attributes),groupsH=Object.keys(D.abilities),CLANS=Object.keys(D.clans);
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 let creator=null,step=0,game=null,keys=new Set(),lastTime=0,walkTarget=null,walkRoute=[],toastTimer=0;
 let dialogOpen=false,touchMove=null,touchSprint=false,pendingLook=null,visualTime=0,embraceFxUntil=0,canvas=$("world"),g=canvas.getContext("2d",{alpha:false});
 function physicsScene(state=game){return P?.sceneFor?.(state)||state?.scene;}
 function pilotRoom(state=game){const scene=state?.scene,key=scene==="venue"?"venue:"+state?.venue:scene==="sidevenue"?"sidevenue:"+state?.sidevenue:state?.character?.clan+":"+scene;return window.VTM_URBAN_LAYOUT?.rooms?.[key]||null;}
 function residenceExitNear(){const room=pilotRoom();return room?Math.hypot(game.x-(room.door?.x??240),game.y-(room.door?.y??278))<24:Math.hypot(game.x-240,game.y-268)<48;}
 function routeToInteraction(target){
  const scene=physicsScene(),start={x:game.x,y:game.y},room=pilotRoom();
  // A person is not a floor target. The counter keeps the shopkeeper
  // on the other side; a free-standing NPC gets a reachable conversation offset.
  const body=game.scene==="sidevenue"?room?.clerk:game.scene==="venue"?room?.npc:null;
  if(room&&body&&Math.hypot(target.x-body.x,target.y-body.y)<16){
   if(game.scene==="sidevenue"&&room.anchors?.clerk){
    const a=room.anchors.clerk;return P.path(scene,start,{x:a.x,y:a.y});
   }
   const distance=Math.hypot(start.x-body.x,start.y-body.y);
   if(distance>=18&&distance<=30&&N.nearby(game)?.role==="npc")return [];
   let best=null,cost=Infinity;
   for(let i=0;i<16;i++){
    const angle=i*Math.PI/8,p={x:body.x+22*Math.cos(angle),y:body.y+22*Math.sin(angle)};
    if(!P.canStand(scene,p.x,p.y,P.sceneInfo?.(scene)?.clearance??11)||N.nearby({...game,...p})?.role!=="npc")continue;
    const route=P.path(scene,start,p),end=route.at(-1);
    if(!end||Math.hypot(end.x-p.x,end.y-p.y)>1)continue;
    let length=0,last=start;for(const q of route){length+=Math.hypot(q.x-last.x,q.y-last.y);last=q;}
    if(length<cost){best=route;cost=length;}
   }
   return best||[];
  }
  return P.path(scene,start,target);
 }
 function residenceObjects(room=game?.scene){const objects=C.residenceObjects[room]||[];return window.VTM_URBAN_LAYOUT?.roomObjects?.(room,game?.character?.clan,objects)||objects;}
 function pilotStreet(){return game?.scene==="district"&&P?.sceneInfo?.(physicsScene())?.unitsPerMeter===10;}
 function sprinting(){return pilotStreet()?!!((keys.has("shift")||touchSprint)&&!game.stealthChase?.crouched):keys.has("shift");}
 function updateTouchSprint(){const b=$("touchSprint");if(!b)return;const available=pilotStreet();if(!available)touchSprint=false;b.classList.toggle("hidden",!available);b.setAttribute("aria-pressed",String(available&&touchSprint));}
 function overlayOpen(){
  return !!window.VTM_AUDIO_UI?.isOpen()||dialogOpen||$( "ep-modal" )?.classList.contains("hidden")===false||["appearanceModal","sheetModal","journalModal"].some(id=>!$(id).classList.contains("hidden"));
 }
 function stopWalking(){
  keys.clear();touchMove=null;touchSprint=false;updateTouchSprint();walkTarget=null;walkRoute=[];
  if(game)game.walking=false;window.VTM_AMBIENT_AUDIO?.resetMotion();
 }
 let effectsEnabled=true;
 let loadedFromBackup=false;
 try{
   const preference=localStorage.getItem("cronicas-paris-visual-fx");
   effectsEnabled=preference===null?!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches:preference==="1";
 }catch(e){effectsEnabled=true;}
 function updateFxButton(){
   const btn=$("visualEffectsBtn");if(!btn)return;
   btn.textContent=effectsEnabled?"✦ FX activados":"✦ FX desactivados";
   btn.setAttribute("aria-pressed",String(effectsEnabled));
 }
 g.imageSmoothingEnabled=false;
 // El lienzo físico tiene el doble de resolución; toda la simulación sigue
 // utilizando exactamente las 480x300 coordenadas originales.
 if(typeof g.setTransform==="function")g.setTransform(2,0,0,2,0,0);
 const ITEMS=[["concepto","Concepto"],["atributos","Atributos"],["habilidades","Habilidades"],["trasfondos","Trasfondos"],["virtudes","Virtudes"],["gratuitos","Puntos gratuitos"]];
 const PRIORITY_BUDGET_ATTR=[7,5,3],PRIORITY_BUDGET_SKILL=[13,9,5];
 const BASE_COLORS=["#17111c","#241c28","#302430","#433039","#785055","#c29b83","#ead4ac"];
 function freshDraft(){
  const a={},h={},b={},v={};
  for(const names of Object.values(D.attributes))for(const key of names)a[key]=1;
  for(const names of Object.values(D.abilities))for(const key of names)h[key]=0;
  for(const key of D.backgrounds)b[key]=0;
  for(const key of D.virtues)v[key]=1;
  return {name:"",concept:"Investigador",clan:"Toreador",nature:"Superviviente",demeanor:"Protector",
    attr:a,skills:h,backgrounds:b,virtues:v,
    attrRanks:{"Físicos":0,"Sociales":1,"Mentales":2},
    skillRanks:{"Talentos":0,"Técnicas":1,"Conocimientos":2},
    free:{attrs:{},skills:{},backgrounds:{},virtues:{},humanity:0,will:0},freeCategory:"Atributo",freeTrait:"Fuerza",appearance:V.normalize()};
 }
 function freeCost(cat){return {"Atributo":5,"Habilidad":2,"Trasfondo":1,"Virtud":2,"Humanidad":1,"Voluntad":1}[cat];}
 function adjusted(trait,cat){
  const data=cat==="Atributo"?"attr":cat==="Habilidad"?"skills":cat==="Trasfondo"?"backgrounds":"virtues";
  const purchases=cat==="Atributo"?"attrs":data;
  return creator[data][trait]+(creator.free[purchases][trait]||0);
 }
 function humanity(){return creator.virtues.Conciencia+creator.virtues.Autocontrol+(creator.free.virtues.Conciencia||0)+(creator.free.virtues.Autocontrol||0)+creator.free.humanity;}
 function will(){return creator.virtues.Coraje+(creator.free.virtues.Coraje||0)+creator.free.will;}
 function freeSpent(){return sum(creator.free.attrs)*5+sum(creator.free.skills)*2+sum(creator.free.backgrounds)+sum(creator.free.virtues)*2+creator.free.humanity+creator.free.will;}
 function rankLimit(group,type){return (type==="attr"?PRIORITY_BUDGET_ATTR:PRIORITY_BUDGET_SKILL)[creator[(type==="attr"?"attrRanks":"skillRanks")][group]];}
 function leftFor(group,type){
  const keys=(type==="attr"?D.attributes:D.abilities)[group],v=creator[type],base=type==="attr"?1:0;
  return rankLimit(group,type)-keys.reduce((s,k)=>s+v[k]-base,0);
 }
 function attributeAndSkillValid(type){
  const list=type==="attr"?groupsA:groupsH;return list.every(gr=>leftFor(gr,type)===0);
 }
 function validation(i){
  if(i===0)return creator.name.trim().length<2?"Escribí un nombre de al menos dos caracteres.":"";
  if(i===1)return !attributeAndSkillValid("attr")?"Distribuí exactamente 7/5/3 puntos adicionales entre los grupos de Atributos.":"";
  if(i===2)return !attributeAndSkillValid("skills")?"Distribuí exactamente 13/9/5 puntos entre las Habilidades (máximo 3 durante esta fase).":"";
  if(i===3)return sum(creator.backgrounds)!==5?"Debés repartir exactamente 5 puntos de Trasfondos adecuados a un ghoul humano.":"";
  if(i===4)return sum(creator.virtues)!==10?"Repartí 7 puntos adicionales entre las tres Virtudes (cada una empieza con 1).":"";
  if(i===5){
   for(let previous=0;previous<5;previous++){const error=validation(previous);if(error)return "Revisá el paso "+(previous+1)+": "+error;}
   const errors=ST.creationBounds?.(creator)||[];
   if(errors.length)return "Reembolsá círculos gratuitos o corregí la distribución: "+errors.join("; ")+". No se perderán puntos automáticamente.";
   return freeSpent()!==15?"Gastá los 15 puntos gratuitos antes de finalizar.":"";
  }
  return "";
 }
 function show(id){
  ["welcome","creator","play"].forEach(k=>$(k).classList.toggle("hidden",k!==id));
 }
 function tagName(group,type){return type==="attr"?D.attributes[group]:D.abilities[group];}
 function dotRow(label,value,max,min,onChange){
  const row=document.createElement("div");row.className="trait";
  const name=document.createElement("span");name.textContent=label;row.appendChild(name);
  const dots=document.createElement("div");dots.className="dots";
  for(let i=1;i<=max;i++){
   const dot=document.createElement("button");dot.type="button";dot.className=i<=value?"on":"";
   dot.title=label+": "+i+" círculo"+(i>1?"s":"");
   dot.setAttribute("aria-label",label+" "+i+" círculos");
   dot.addEventListener("click",()=>onChange(i<=value?Math.max(min,i-1):i));
   dots.appendChild(dot);
  }
  row.appendChild(dots);return row;
 }
 function item(name,help){const h=document.createElement("h2");h.className="section-title";h.textContent=name;const p=document.createElement("p");p.className="section-lead";p.textContent=help;return [h,p];}
 function field(title,key,type,options){
  const box=document.createElement("div");box.className="field";
  const label=document.createElement("label");label.textContent=title;box.appendChild(label);
  const input=type==="select"?document.createElement("select"):document.createElement("input");
  // Vincular la etiqueta visible al control para lectura de pantalla y clic en el texto.
  input.id="creator-"+key;label.htmlFor=input.id;
  if(type==="select"){for(const opt of options){const o=document.createElement("option");o.value=opt;o.textContent=opt;input.appendChild(o)}}
  else{input.type="text";input.maxLength=48;input.placeholder="Nombre del personaje";}
  input.value=creator[key];input.addEventListener("change",()=>{creator[key]=input.value;renderSheet();refreshValidation();});
  input.addEventListener("input",()=>{creator[key]=input.value;renderSheet();refreshValidation();});box.appendChild(input);return box;
 }

 function appearanceControls(root,model,embraced,clan){
   const shell=document.createElement("div");shell.className="appearance-layout";
   const left=document.createElement("div");left.className="appearance-fields";
   const labels={skin:"Tono de piel",hair:"Color de cabello",coat:"Vestimenta",hairstyle:"Peinado",detail:"Accesorio"};
   for(const key of Object.keys(V.palettes)){
     const box=document.createElement("div");box.className="field";
     const label=document.createElement("label");label.textContent=labels[key];box.appendChild(label);
     const sel=document.createElement("select");sel.setAttribute("aria-label",labels[key]);
     for(const val of V.palettes[key]){
       const option=document.createElement("option");option.value=val.id;option.textContent=val.label;sel.appendChild(option);
     }
     sel.value=model.appearance[key];
     sel.addEventListener("change",()=>{
       model.appearance[key]=sel.value;
       V.preview(preview,model.appearance,{embraced,clan});
       if(creator&&model===creator)renderSheet();
     });
     box.appendChild(sel);left.appendChild(box);
   }
   const right=document.createElement("div");right.className="appearance-preview";
   const preview=document.createElement("canvas");preview.width=180;preview.height=210;
   preview.setAttribute("aria-label","Vista previa del personaje, frente");
   right.appendChild(preview);
   const caption=document.createElement("p");caption.textContent=embraced?"VÁSTAGO · "+clan.toUpperCase():"GHOUL · SERVICIO NOCTURNO";right.appendChild(caption);
   const caption2=document.createElement("small");caption2.textContent="Vista frontal · La ropa y el rostro se reflejan también al caminar.";right.appendChild(caption2);
   shell.append(left,right);root.appendChild(shell);
   V.preview(preview,model.appearance,{embraced,clan});
 }
 function openAppearance(){
   if(!game)return;
   if(!$("dialog").classList.contains("hidden"))closeDialog();
   $("sheetModal").classList.add("hidden");$("journalModal").classList.add("hidden");
   pendingLook={appearance:V.normalize(game.character.appearance)};
   const box=$("appearanceBody");box.innerHTML="";
   appearanceControls(box,pendingLook,game.embraced,game.character.clan);
   stopWalking();$("appearanceModal").classList.remove("hidden");
 }
 function closeAppearance(){
   pendingLook=null;
   $("appearanceModal").classList.add("hidden");
 }
 function renderConcept(root){
  item("Concepto y patronazgo","El personaje es todavía humano, ligado por sangre a un Domitor vampiro. Elegí el clan de su maestro: ese será el clan posible tras el Abrazo.").forEach(x=>root.appendChild(x));
  const fields=document.createElement("div");fields.className="fields";
  fields.appendChild(field("Nombre","name","text"));
  fields.appendChild(field("Concepto","concept","select",["Investigador","Artista","Periodista","Criminal","Policía","Académico","Médico","Diplomático","Soldado","Heredero","Activista","Profesional","Estudiante"]));
  fields.appendChild(field("Naturaleza","nature","select",D.archetypes));
  fields.appendChild(field("Conducta","demeanor","select",D.archetypes));
  root.appendChild(fields);
  const head=document.createElement("h2");head.className="section-title";head.style.marginTop="25px";head.textContent="Clan del Domitor";root.appendChild(head);
  const grid=document.createElement("div");grid.className="clan-grid";
  for(const clan of CLANS){const m=D.clans[clan],b=document.createElement("button");b.type="button";b.className="clan"+(creator.clan===clan?" active":"");
   b.innerHTML="<strong>"+esc(clan)+"</strong><small>"+esc(m.master)+" · "+esc(m.title)+"</small><p>"+esc(m.opening)+"</p>";
   b.addEventListener("click",()=>{creator.clan=clan;renderCreator();});grid.appendChild(b);
  }root.appendChild(grid);
  const clanInfo=document.createElement("p");clanInfo.className="section-lead";clanInfo.textContent="Si elegís el Abrazo más adelante: "+(D.clans[creator.clan]?.disciplines||[]).join(", ")+". "+(VITAE?.CANON?.[creator.clan]||"")+" Como ghoul todavía no podés activarlas.";root.appendChild(clanInfo);
  const appearanceTitle=document.createElement("h2");appearanceTitle.className="section-title";appearanceTitle.textContent="Apariencia del ghoul";appearanceTitle.style.marginTop="28px";
  root.appendChild(appearanceTitle);
  const hint=document.createElement("p");hint.className="section-lead";hint.textContent="Elegí el rostro y la vestimenta. Son opciones estéticas; no gastan puntos de creación.";
  root.appendChild(hint);
  appearanceControls(root,creator,false,creator.clan);
 }
 function drawRanked(root,type){
  const attr=type==="attr";
  item(attr?"Atributos":"Habilidades",attr?"Cada Atributo empieza con 1 círculo. Elegí prioridades y repartí los puntos extra 7/5/3.":"Elegí prioridades para Talentos, Técnicas y Conocimientos. Repartí 13/9/5 puntos; no más de 3 círculos por Habilidad en esta fase.").forEach(x=>root.appendChild(x));
  const example=document.createElement("p");example.className="section-lead";example.textContent=attr?"Tu Atributo se suma a una Habilidad en cada tirada: Percepción + Investigación para examinar indicios, Carisma + Empatía para conversar.":"No hay una única configuración correcta: Investigación sirve para indicios, Empatía para entrevistas, Callejeo para contextos urbanos y la caza tras el Abrazo. Otras escenas abren vías según Leyes, Etiqueta, Política y demás Habilidades.";root.appendChild(example);
  const ranks=creator[attr?"attrRanks":"skillRanks"],data=attr?D.attributes:D.abilities,vals=creator[attr?"attr":"skills"];
  const cards=document.createElement("div");cards.className="group-grid";
  for(const group of Object.keys(data)){
   const c=document.createElement("div");c.className="group-card";const h=document.createElement("div");h.className="group-head";
   const title=document.createElement("strong");title.textContent=group;h.appendChild(title);
   const select=document.createElement("select");["Primario","Secundario","Terciario"].forEach((txt,n)=>{const opt=document.createElement("option");opt.value=n;opt.textContent=txt;select.appendChild(opt)});
   select.value=String(ranks[group]);select.title="Prioridad de "+group;
   select.addEventListener("change",()=>{const next=Number(select.value),other=Object.keys(ranks).find(k=>k!==group&&ranks[k]===next);if(other!==undefined)ranks[other]=ranks[group];ranks[group]=next;renderCreator();});
   h.appendChild(select);const rem=document.createElement("small");const left=leftFor(group,attr?"attr":"skills");rem.textContent=(left>=0?left:"+"+Math.abs(left))+" por distribuir";h.appendChild(rem);c.appendChild(h);
   for(const key of data[group])c.appendChild(dotRow(key,vals[key],attr?5:3,attr?1:0,next=>{
     const prev=vals[key];if(next>prev&&leftFor(group,attr?"attr":"skills")<(next-prev))return;
     vals[key]=next;renderCreator();
   }));cards.appendChild(c);
  }root.appendChild(cards);
 }
 function renderSimpleDots(root,kind){
  const isBg=kind==="bg";const keys=isBg?D.backgrounds:D.virtues,vals=isBg?creator.backgrounds:creator.virtues,base=isBg?0:1,target=isBg?5:10,total=sum(vals);
  item(isBg?"Trasfondos mortales":"Virtudes",isBg?
  "Invertí 5 puntos. Están disponibles Aliados, Contactos, Criados, Fama, Influencia y Recursos. No se permiten Generación, Rebaño ni Posición vampírica en esta etapa.":
  "Las Virtudes Conciencia, Autocontrol y Coraje comienzan con 1 punto cada una. Repartí 7 puntos adicionales. Humanidad = Conciencia + Autocontrol; Voluntad = Coraje.").forEach(x=>root.appendChild(x));
  const usage=document.createElement("p");usage.className="section-lead";usage.textContent=isBg?"Contactos puede reforzar Investigación; Recursos da ingresos nocturnos; Influencia puede ayudar en gestiones. No garantizan el éxito ni reemplazan una tirada.":"Conciencia ayuda a resistir la pérdida de Humanidad; Autocontrol, a la Bestia tras el Abrazo; Coraje, al miedo. La Voluntad es un recurso gastable que recuperás gradualmente.";root.appendChild(usage);
  const remaining=document.createElement("div");remaining.className="remaining";remaining.innerHTML="Puntos restantes: <strong>"+(target-total)+"</strong>";root.appendChild(remaining);
  const grid=document.createElement("div");grid.className="group-grid";const card=document.createElement("div");card.className="group-card";card.style.gridColumn="1 / -1";
  for(const key of keys)card.appendChild(dotRow(key,vals[key],5,base,next=>{if(next>vals[key]&&sum(vals)+next-vals[key]>target)return;vals[key]=next;renderCreator();}));
  grid.appendChild(card);root.appendChild(grid);
 }
 function freeChoices(category){
  if(category==="Atributo")return Object.keys(creator.attr);
  if(category==="Habilidad")return Object.keys(creator.skills);
  if(category==="Trasfondo")return Object.keys(creator.backgrounds);
  if(category==="Virtud")return Object.keys(creator.virtues);
  return ["Reserva"];
 }
 function freeField(){return {"Atributo":"attrs","Habilidad":"skills","Trasfondo":"backgrounds","Virtud":"virtues"}[creator.freeCategory];}
 function renderFree(root){
  item("Quince puntos gratuitos","Personalizá la ficha con los costes de esta adaptación. Los círculos adquiridos aquí pueden elevar una Habilidad por encima del límite de 3 de la distribución inicial. No se compran Disciplinas antes del Abrazo.").forEach(x=>root.appendChild(x));
  const box=document.createElement("div");box.className="remaining";box.innerHTML="Gastados: <strong>"+freeSpent()+" / 15</strong> · Disponibles: <strong>"+(15-freeSpent())+"</strong>";root.appendChild(box);
  const fees=document.createElement("p");fees.className="section-lead";fees.textContent="Costes: Atributo 5 · Habilidad 2 · Trasfondo 1 · Virtud 2 · Humanidad 1 · Voluntad 1 (por círculo).";root.appendChild(fees);
  const opts=document.createElement("div");opts.className="free-actions";opts.style.margin="25px 0";
  const sel=document.createElement("select");const kinds=["Atributo","Habilidad","Trasfondo","Virtud","Humanidad","Voluntad"];
  for(const k of kinds){const op=document.createElement("option");op.textContent=k;op.value=k;sel.appendChild(op);}sel.value=creator.freeCategory;
  sel.addEventListener("change",()=>{creator.freeCategory=sel.value;creator.freeTrait=freeChoices(sel.value)[0];renderCreator();});opts.appendChild(sel);
  const traits=document.createElement("select");
  for(const k of freeChoices(creator.freeCategory)){const op=document.createElement("option");op.textContent=k;op.value=k;traits.appendChild(op);}
  if(!freeChoices(creator.freeCategory).includes(creator.freeTrait))creator.freeTrait=freeChoices(creator.freeCategory)[0];
  traits.value=creator.freeTrait;traits.addEventListener("change",()=>{creator.freeTrait=traits.value;renderCreator();});opts.appendChild(traits);
  const count=document.createElement("strong");const kind=creator.freeCategory,trait=creator.freeTrait,map=freeField();
  const current=map?(creator.free[map][trait]||0):(kind==="Humanidad"?creator.free.humanity:creator.free.will);
  count.textContent="Comprados: "+current;opts.appendChild(count);
  const minus=document.createElement("button");minus.textContent="−";minus.title="Reembolsar 1 círculo";minus.disabled=current<=0;
  minus.addEventListener("click",()=>{if(map){creator.free[map][trait]=Math.max(0,current-1);}else if(kind==="Humanidad")creator.free.humanity--;else creator.free.will--;renderCreator();});opts.appendChild(minus);
  const plus=document.createElement("button");plus.textContent="+ ("+freeCost(kind)+" puntos)";
  const finalVal=map?adjusted(trait,kind):(kind==="Humanidad"?humanity():will());
  const maxVal=kind==="Habilidad"?5:kind==="Humanidad"||kind==="Voluntad"?10:5;
  const derivedLimit=kind==="Virtud"&&((["Conciencia","Autocontrol"].includes(trait)&&humanity()>=10)||(trait==="Coraje"&&will()>=10));
  plus.disabled=(15-freeSpent())<freeCost(kind)||finalVal>=maxVal||derivedLimit;
  if(derivedLimit)plus.title="Esta compra superaría el límite de Humanidad o Voluntad."
  plus.addEventListener("click",()=>{if(map)creator.free[map][trait]=(creator.free[map][trait]||0)+1;else if(kind==="Humanidad")creator.free.humanity++;else creator.free.will++;renderCreator();});opts.appendChild(plus);
  root.appendChild(opts);
  const hr=document.createElement("div");hr.className="remaining";hr.innerHTML="Humanidad final: <strong>"+humanity()+"</strong> · Fuerza de Voluntad final: <strong>"+will()+"</strong> · Disciplinas iniciales: <strong>0</strong>";root.appendChild(hr);
  for(const [display,k,cat] of [["Atributos","attrs","Atributo"],["Habilidades","skills","Habilidad"],["Trasfondos","backgrounds","Trasfondo"],["Virtudes","virtues","Virtud"]]){
   const records=Object.entries(creator.free[k]).filter(([,n])=>n>0);
   if(records.length){const p=document.createElement("p");p.className="section-lead";p.textContent=display+": "+records.map(([k,n])=>k+" +"+n).join(" · ");root.appendChild(p);}
  }
 }
 function renderSheet(){
  if(!creator)return;
  const s=$("sheetSummary");s.innerHTML="";
  const lines=[["Nombre",creator.name||"Sin nombre"],["Concepto",creator.concept],["Naturaleza",creator.nature],["Conducta",creator.demeanor],["Estado inicial","Ghoul humano"],["Clan del maestro",creator.clan],["Domitor",D.clans[creator.clan].master],["Humanidad",humanity()],["Fuerza de Voluntad",will()],["Disciplinas","Ninguna"],["Apariencia",V.palettes.coat.find(v=>v.id===creator.appearance?.coat)?.label||"Abrigo negro"],["Puntos gratuitos",freeSpent()+" / 15"]];
  for(const [k,v] of lines){const r=document.createElement("div");r.className="sheetline";const l=document.createElement("span");l.textContent=k;const b=document.createElement("b");b.textContent=v;r.append(l,b);s.appendChild(r);}
 }
 function refreshValidation(){const val=validation(step);$("validation").textContent=val;$("nextStep").disabled=!!val;const next=$("nextStep");next.textContent=step===5?"COMENZAR HISTORIA":"Continuar →";}
 function renderCreator(){
  show("creator");
  $("stepMark").textContent="PASO "+(step+1)+" / 6";
  $("steps").innerHTML="";
  for(let i=0;i<ITEMS.length;i++){const b=document.createElement("span");b.className="stepchip"+(i===step?" active":i<step?" done":"");b.textContent=(i+1)+" "+ITEMS[i][1];$("steps").appendChild(b);}
  $("previousStep").disabled=step===0;
  const body=$("createBody");body.innerHTML="";
  if(step===0)renderConcept(body);
  if(step===1)drawRanked(body,"attr");
  if(step===2)drawRanked(body,"skills");
  if(step===3)renderSimpleDots(body,"bg");
  if(step===4)renderSimpleDots(body,"virtue");
  if(step===5)renderFree(body);
  renderSheet();refreshValidation();
 }
 function buildCharacter(){
  const clone=JSON.parse(JSON.stringify(creator));
  clone.appearance=V.normalize(clone.appearance);
  for(const k of Object.keys(clone.attr))clone.attr[k]+=(clone.free.attrs[k]||0);
  for(const k of Object.keys(clone.skills))clone.skills[k]+=(clone.free.skills[k]||0);
  for(const k of Object.keys(clone.backgrounds))clone.backgrounds[k]+=(clone.free.backgrounds[k]||0);
  for(const k of Object.keys(clone.virtues))clone.virtues[k]+=(clone.free.virtues[k]||0);
  clone.humanity=clone.virtues.Conciencia+clone.virtues.Autocontrol+clone.free.humanity;
  clone.willpower=clone.virtues.Coraje+clone.free.will;
  clone.disciplines={};
  delete clone.free;return clone;
 }
 let portablePreflight=false,saveBaseline,saveConflict=false;
 function save(){
  if(portablePreflight)return false;
  if(!game)return false;
  saveConflict=false;
  // El aviso de guardado es independiente del mensaje narrativo y no caduca.
  // Evitar repetir el anuncio accesible si el autoguardado falla otra vez.
  const status=typeof document!=="undefined"?document.getElementById?.("saveStatus"):null;
  const feedback=message=>{
   if(!status)return;
   if(status.textContent!==message)status.textContent=message;
   status.hidden=!message;
  };
  try{
   const result=SAVER?.saveObserved(localStorage,SAVE_KEY,game,D.clans,saveBaseline);
   if(result?.ok){saveBaseline=result.primary;feedback("");return true;}
   if(result?.conflict){
    saveConflict=true;
    feedback("La partida guardada cambió en otra pestaña. No se sobrescribió. Tus cambios en esta pestaña no están guardados. Usá Menú para volver a la versión guardada.");
    notice("La partida guardada cambió en otra pestaña. No se sobrescribió. Usá Menú para volver a la versión guardada.");
    return false;
   }
  }catch(e){}
  feedback("No se pudo guardar en este navegador. Tu progreso actual sólo está en esta pestaña. No la cierres; probá Guardar de nuevo.");
  notice("No se pudo guardar en este navegador.");
  return false;
 }
 function load(){
  try{
   const result=SAVER?.load(localStorage,SAVE_KEY,D.clans)||null;
   loadedFromBackup=!!result?.fromBackup;
   return result?.game||null;
  }catch(e){loadedFromBackup=false;return null;}
 }
 function loadForEntry(){
  try{
   const result=SAVER?.loadObserved(localStorage,SAVE_KEY,D.clans)||null;
   loadedFromBackup=!!result?.fromBackup;
   if(!result)return null;
   saveBaseline=result.primary;saveConflict=false;
   return result.game;
  }catch(e){loadedFromBackup=false;return null;}
 }
 function log(message){
  game.history.unshift(message);game.history=game.history.slice(0,35);
  const target=$("history");target.innerHTML="";
  game.history.slice(0,5).forEach(t=>{const p=document.createElement("p");p.textContent="• "+t;target.appendChild(p);});
 }
 function notice(message){$("notice").textContent=message;$("notice").classList.remove("hidden");toastTimer=4;}
 function expandSave(){
  if(!game)return;
  ST.migrateProgress?.(game,D,C);
  if(!["house","study","quarters","paris","district","sidevenue","venue"].includes(game.scene)&&!(typeof game.scene==="string"&&game.scene.startsWith("case-"))){game.scene="house";game.x=240;game.y=220;}
  if(!Number.isFinite(game.x)||!Number.isFinite(game.y)){game.x=240;game.y=220;}
  game.character.appearance=V.normalize(game.character.appearance);
  game.character.disciplines=game.character.disciplines||{};
  game.character.backgrounds=game.character.backgrounds||{};
  game.observed=game.observed||{};
  game.arc=game.arc||{clues:[],outcome:null,visited:[]};
  game.arc.clues=Array.isArray(game.arc.clues)?game.arc.clues:[];
  game.arc.visited=Array.isArray(game.arc.visited)?game.arc.visited:[];
  game.relations=game.relations||{dupont:0};
  game.exposure=Number.isFinite(game.exposure)?clamp(game.exposure,0,100):0;
  game.cityPos=atlasSafePoint(game.cityPos);
  if(game.cityDistrict&&!T?.byId?.[game.cityDistrict])game.cityDistrict=null;
  if(game.scene==="district"&&T?.byId?.[game.district])repairAtlasReturn(game.district);
  game.districtVisited=Array.isArray(game.districtVisited)?[...new Set(game.districtVisited.filter(id=>T?.byId[id]))]:[];
  game.districtNotes=(game.districtNotes&&typeof game.districtNotes==="object"&&!Array.isArray(game.districtNotes))?game.districtNotes:{};
  if(K)K.normalize(game);
  else if(game.scene==="sidevenue"){game.scene="paris";game.x=game.cityPos.x;game.y=game.cityPos.y;}
  if(CASES)CASES.init(game);
  if(ELI)ELI.init(game);
  window.VTM_PARKER_POLITICS?.init(game);
  game.localPlaces=game.localPlaces||{};
  game.localClues=game.localClues||[];
  if(H)H.init(game);
  if(game.scene==="district"&&(!T||!T.byId[game.district])){
    game.scene="paris";game.x=game.cityPos.x;game.y=game.cityPos.y;
  }
  game.venueReturn=game.venueReturn||null;
  game.venue=game.venue||null;
  game.caseReturn=game.caseReturn||null;
  if(ACT)ACT.init(game,P);
  if(game.scene?.startsWith("case-")&&!CI?.byId(game.scene)){
   game.scene="paris";game.x=game.cityPos.x;game.y=game.cityPos.y;game.caseReturn=null;
  }
  // Una partida antigua puede señalar un interior retirado en una actualización.
  // Recuperar el barrio de origen, si existe, antes de dibujar o interactuar.
  if(game.scene==="venue"&&!D.locations.some(location=>location.id===game.venue)){
   const ret=game.venueReturn;
   if(ret?.scene==="district"&&T?.byId[ret.district]){
    game.scene="district";game.district=ret.district;
    game.x=Number.isFinite(ret.x)?ret.x:240;
    game.y=Number.isFinite(ret.y)?ret.y:195;
   }else{
    game.scene="paris";game.x=game.cityPos.x;game.y=game.cityPos.y;
   }
   game.venue=null;game.venueReturn=null;
  }
  game.flags=game.flags||{};
  game.npcRelations=game.npcRelations||{};
  game.npcFlags=game.npcFlags||{};
  game.knownNpcs=Array.isArray(game.knownNpcs)?game.knownNpcs:[];
  game.access=game.access||{};
  game.sideQuests=game.sideQuests||{};
  game.factions=game.factions||{camarilla:0,brujah:0,nosferatu:0,tremere:0};
  for(const key of Object.keys(A.factions))if(!Number.isFinite(game.factions[key]))game.factions[key]=0;
  game.clock=game.clock||{night:1,minutes:20*60+15};
  game.clock.night=Math.max(1,Math.floor(Number(game.clock.night)||1));
  game.clock.minutes=Math.max(0,Math.min(1439,Math.floor(Number.isFinite(Number(game.clock.minutes))?Number(game.clock.minutes):1215)));
  if(CITY){CITY.init(game);CITY.tick(game);}
  if(REACT){REACT.init(game);REACT.tick(game);}
  if(REGION){REGION.init(game);REGION.tick(game);}
  if(CIV){CIV.init(game);CIV.tick(game);}
  if(CHASE)CHASE.init(game);
  if(HUNTERS&&game.hunters)HUNTERS.init(game);
  if(HCASE?.unlocked(game)&&game.hunters?.case03)HCASE.init(game);
  M.init(game);
  if(VITAE)VITAE.init(game);
  if(PRINC)PRINC.init(game);
  if(CONSP){CONSP.init(game);CONSP.tick(game);}
  ST.init(game);
  TACT.init(game);
  EQUIP.init(game);
  ECON.init(game);
  window.VTM_MAIN_LEARNING?.init(game);
  WORLD.init(game);
  POL.init(game);
  COURT.init(game);
  COURT.exposureReview(game);
  if(P){
   const pos=P.nearestFree(physicsScene(),game.x,game.y);
   if(!P.canStand(physicsScene(),game.x,game.y)){game.x=pos.x;game.y=pos.y;}
  }
 }
 function enterGame(){
  expandSave();
  show("play");keys.clear();walkTarget=null;walkRoute=[];closeDialog();
  const c=game.character,m=D.clans[c.clan];
  $("masterLabel").textContent=m.master;$("masterRole").textContent=m.title;
  $("playName").textContent=c.name;$("playClan").textContent=c.clan;
  $("playHumanity").textContent=c.humanity;$("playWill").textContent=c.willpower;
  $("playState").textContent=game.embraced?"Vástago":"Ghoul";
  $("stageName").textContent=game.character.name;
  $("stageState").textContent=(game.embraced?"VÁSTAGO":"GHOUL")+" · "+game.character.clan.toUpperCase();
  $("stageClock").textContent="NOCHE "+game.clock.night+" · "+formatClock();
  $("stageRiskBar").style.width=game.exposure+"%";if($("stageRiskValue"))$("stageRiskValue").textContent=String(game.exposure);
  $("history").innerHTML="";game.history.slice(0,5).forEach(x=>{const p=document.createElement("p");p.textContent="• "+x;$("history").appendChild(p);});
  hud();return save();
 }
 function confirmNewStory(){
  // Comprobar incluso partidas antiguas o ilegibles: nunca sobrescribirlas sin permiso.
  let observed=null;
  try{observed=SAVER?.snapshot(localStorage,SAVE_KEY)||null;}catch(e){}
  const accepted=!observed
   ?window.confirm("No se pudo comprobar el guardado anterior. Podés iniciar una partida, pero no se escribirá sobre datos que no pudieron comprobarse. ¿Querés continuar?")
   :(!(observed.primary||observed.backup)||window.confirm("Ya existe una partida guardada o su respaldo. Comenzar una nueva reemplazará su progreso. ¿Querés continuar?"));
  if(accepted){saveBaseline=observed?observed.primary:undefined;saveConflict=false;}
  return accepted;
 }
 function startStory(){
  // La cancelación mantiene la ficha en edición y no modifica el guardado previo.
  if(!confirmNewStory())return;
  game={version:1,character:buildCharacter(),scene:"house",x:240,y:220,appreciation:0,
   activeQuest:null,readyReport:null,questIndex:0,history:[],embraced:false,hasSpoken:false,disciplineSpent:0,
   observed:{},arc:{clues:[],outcome:null,visited:[]},relations:{dupont:0},exposure:0,cityPos:{x:46,y:267},venue:null,district:null,districtVisited:[],districtNotes:{},venueReturn:null,sidevenue:null,sideReturn:null,localPlaces:{},localClues:[],localCases:{},contactMemory:{},contactIntroductions:{},contactLeads:[],flags:{},npcRelations:{},npcFlags:{},knownNpcs:[],access:{},sideQuests:{},factions:{camarilla:0,brujah:0,nosferatu:0,tremere:0},clock:{night:1,minutes:1215}};
  log("Tu primera noche como sirviente de "+D.clans[game.character.clan].master+".");
  enterGame();notice("Acercate a tu Domitor y presioná E para hablar.");
 }

 function formatClock(){
   const t=game.clock.minutes;
   return String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0");
 }
 function processContactNight(){
   if(!H)return;
   const alerts=H.tick(game);
   for(const message of alerts)log(message);
   if(game.exposure>=60&&!game.flags.marquedMasquerade)exposure(0,"Alertas acumuladas en los barrios.");
 }
 function processPoliticalNight(){
  for(const event of POL.nextNight(game))log(event.description);
 }
 function processReactiveNight(complete=false){
  if(!game)return;
  if(REACT)for(const event of REACT.tick(game,complete))log("Bastilla: "+event.text);
  if(REGION)for(const event of REGION.tick(game,complete))log(event.district+": "+event.text);
  if(CIV)for(const event of CIV.tick(game))log(event);
  if(CONSP)CONSP.tick(game);
 }
 function advanceClock(amount){
   const before=ST.nightSnapshot?.(game);
   game.clock.minutes+=Math.max(0,Math.round(amount));
   if(game.clock.minutes>=1440)game.clock.minutes-=1440;
   // El prototipo sólo representa actividad nocturna; se omiten las horas de sol.
   if(game.clock.minutes>=360&&game.clock.minutes<1080){
     if(CITY)CITY.tick(game,true);
     processReactiveNight(true);
     game.clock.minutes=1200;game.clock.night++;
     log("La noche siguiente cae sobre París.");
      M.nextNight(game);
      const stipend=ECON.nextNight(game);if(stipend)log("Recursos: ingresos nocturnos +"+stipend+" €.");
      processContactNight();processPoliticalNight();
   }
   if(CITY)CITY.tick(game);
   processReactiveNight();
   const transition=ST.nightTransition?.(game,before);if(transition)log(transition);
   hud();save();
 }
 function restUntilTomorrow(){
   if(game&&ST.initialDisciplinesPending(game)){disciplineCeremony();return;}
   if(!game||!["house","study","quarters"].includes(game.scene)){notice("Regresá a tu refugio para descansar.");return;}
   const due=POL.agenda?.(game).filter(x=>x.kind==="debt"&&x.remaining<=0&&!x.overdue)||[];
   const unused=ST.nightIntent?.(game);const cautions=(game.embraced?" Al despertar consumirás un punto de Vitae si disponés de él.":" El reposo en el refugio puede aliviar una herida contundente.")+(due.length?" Si descansás ahora quedarán vencidas obligaciones con "+due.map(x=>x.name).join(", ")+".":"")+(unused&&!unused.used?" Tu preparación de esta noche caducará sin utilizarse.":"");
   askMenu("Descansar hasta la próxima noche",
     "Podés retirarte al refugio y dejar pasar las horas de luz. Los personajes de París continuarán sus actividades. Algunas relaciones podrán cambiar durante tu ausencia."+cautions,
     [{label:"Descansar y avanzar una noche",action:()=>{
       const before=ST.nightSnapshot?.(game);
       if(M.ghoulRest(game))log("El reposo del ghoul alivió una herida contundente.");
       if(CITY)CITY.tick(game,true);
       processReactiveNight(true);
       game.clock.night++;game.clock.minutes=1215;
       if(CITY)CITY.tick(game);
       processReactiveNight();
       M.nextNight(game);const stipend=ECON.nextNight(game);if(stipend)log("Recursos: ingresos nocturnos +"+stipend+" €.");processContactNight();processPoliticalNight();
       log("Descansaste hasta el inicio de la noche "+game.clock.night+".");
       const transition=ST.nightTransition?.(game,before);if(transition)log(transition);
       hud();save();
       notice(transition||"Comienza una nueva noche en París.");
     }},
      {label:"Todavía no",action:()=>{}}],"PASO DEL TIEMPO");
 }
 function npcIsPresent(npcId){return A.presence?.(npcId,game.clock)??true;}
 function npcAtVenue(npc){return !!(game&&game.scene==="venue"&&N.byLocation[game.venue]?.id===npc?.id&&!game.combat?.active&&npcIsPresent(npc.id));}

 function waitForNPC(npc){
   if(!game||game.scene!=="venue"||N.byLocation[game.venue]?.id!==npc.id||game.combat?.active)return;
   if(npc.id==="dupont"&&ST.earlyAnchorReason(game,"hemeroteca","npc"))return;
   const plan=A.waitPlan?.(npc.id,game.clock);
   if(!plan||plan.present){meetNPC(npc);return;}
   // Esperar por una cita del día siguiente completa la noche una sola vez.
   const before=ST.nightSnapshot?.(game);
   if(plan.nextNight){
     if(CITY)CITY.tick(game,true);
     processReactiveNight(true);
     game.clock.night++;
   }
   game.clock.minutes=plan.target;
   if(CITY)CITY.tick(game);
   processReactiveNight();
   if(plan.nextNight){
     M.nextNight(game);
     const stipend=ECON.nextNight(game);
     if(stipend)log("Recursos: ingresos nocturnos +"+stipend+" €.");
     processContactNight();processPoliticalNight();
   }
   const transition=ST.nightTransition?.(game,before);if(transition)log(transition);
   log("Esperaste hasta que "+npc.name+" regresara al lugar.");
   hud();save();meetNPC(npc);
 }

 function increaseFaction(id,delta,reason){
   if(!A.factions[id])return;
   game.factions[id]=clamp(game.factions[id]+delta,-100,100);
   log("Reputación con "+A.factions[id].name+": "+(delta>=0?"+":"")+delta+". "+reason);
   updateFactionHud();save();
 }
 function updateFactionHud(){
   const names=Object.keys(A.factions).map(id=>({id,value:game.factions[id]||0}));
   names.sort((a,b)=>b.value-a.value);
   const top=names[0];
   $("standingLabel").textContent=top.value>0?A.factions[top.id].name+" ("+top.value+")":"Sin alianzas";
   $("nightClock").textContent=game.clock.night+" · "+formatClock();
   const root=$("factionBars");root.innerHTML="";
   for(const id of Object.keys(A.factions)){
     const f=A.factions[id],value=game.factions[id]||0;
     const line=document.createElement("div");line.className="faction-row";
     const title=document.createElement("span");title.textContent=f.name;
     const amount=document.createElement("b");amount.textContent=(value>0?"+":"")+value;
     const bar=document.createElement("i");bar.className="faction-track";
     const fill=document.createElement("i");fill.className="faction-fill";
     fill.style.width=(Math.abs(value)/100*50)+"%";
     fill.style.left=value>=0?"50%":(50-Math.abs(value)/100*50)+"%";
     fill.style.background=value>=0?f.color:"#bb6677";
     bar.appendChild(fill);line.append(title,amount,bar);root.appendChild(line);
   }
   const target=$("sideQuestList");target.innerHTML="";
   const active=Object.values(game.sideQuests).filter(q=>q.status==="active"||q.status==="ready");
   if(!active.length&&(!ELI||ELI.summary(game).status==="dormant"))target.textContent="Visitá a Ingrid, Lucien o Isabelle para conseguir encargos personales.";
   if(ELI){
     const ep=ELI.summary(game);
     if(ep.status!=="dormant"){
       const item=document.createElement("div");item.className="side-entry";
       const heading=document.createElement("strong");heading.textContent="La sangre de los inocentes";
       const progress=document.createElement("span");progress.textContent=ep.count+"/"+ep.total+" pistas · "+(ep.status==="reported"?"Informe entregado":"Investigar en los barrios de París");
       item.append(heading,progress);target.appendChild(item);
     }
   }
   for(const sq of active){
     const data=A.personal[sq.id],line=document.createElement("div");line.className="side-entry";
     const title=document.createElement("strong");title.textContent=data.title;
     const desc=document.createElement("span");
     desc.textContent=sq.status==="ready"?"Regresá con "+N.byLocation[data.origin].name+".":data.objective;
     line.append(title,desc);target.appendChild(line);
   }
 }
 function domitorObjective(){
  if(ST.initialDisciplinesPending(game))return "Terminá de elegir tus tres círculos iniciales del clan.";
  const early=ST.earlyObjectives?.(game);if(early)return early.primary;
  if(game.readyReport)return "Regresá a la residencia y presentá el informe.";
  if(!game.activeQuest){const c=window.VTM_CAMPAIGN_GUIDE?.derive(game);return c?.primary?c.primary.title+" · "+c.primary.detail+" "+c.primary.menu+".":"Hablá con tu Domitor para recibir un encargo.";}
  if(game.activeQuest==="archivos"){
   const found=game.arc?.clues||[];
   if(found.length>=2)return "Hablá con Pierre Dupont en la hemeroteca. Ya reuniste las dos fuentes mínimas.";
   const pending=["policia","stjuly","hemeroteca"].filter(x=>!found.includes(x)).map(x=>D.locations.find(l=>l.id===x)?.name||x);
   return "Reuní "+(2-found.length)+" fuente(s) más. Lugares pendientes: "+pending.join(", ")+".";
  }
  const q=questObj(game.activeQuest);return q?.summary||"Consultá el encargo con tu Domitor.";
 }
 function renderRumbo(near=false){
  const api=window.VTM_NOIR_RUMBO;if(!game||!api)return;
  const encounter=game.scene==="venue"?N.nearby(game):null;
  const knownLocations=Object.fromEntries(D.locations.map(l=>[l.id,l.name]));
  const model=api.derive(game,{locations:knownLocations,role:encounter?.role,near:!!near,
   incapacitated:!!ST.incapacityReason?.(game),combat:!!game.combat?.active,ceremony:ST.initialDisciplinesPending(game),
   wait:game.activeQuest==="archivos"&&(game.arc?.clues?.length||0)>=2?A.waitPlan?.("dupont",game.clock):null,
   questPlace:questObj(game.activeQuest)?.place,training:ST.trainingPlan?.(game),campaign:!game.activeQuest&&!game.readyReport?window.VTM_CAMPAIGN_GUIDE?.derive(game):null});
  api.render(document,model);
 }
 function hud(){
  if(!game)return;
  // La salida flotante sólo existe visualmente en barrios; se esconde en
  // interiores y en el mapa general. Nunca mueve ni guarda al personaje.
  updateTouchSprint();$("stageMapExit").classList.toggle("hidden",game.scene!=="district");$("stageDestinations")?.classList.toggle("hidden",game.scene!=="paris");
  // Detectar sospechas nuevas incluso cuando otro subsistema modifica directamente la exposición.
  const inquiry=COURT.exposureReview(game);
  if(inquiry)log("La corte abre una comprobación preliminar por rumores sobre la Mascarada.");
  const m=D.clans[game.character.clan];$("appreciationText").textContent=game.appreciation+" / 100";
  const mechanical=$("mechanicsSummary");if(mechanical)mechanical.textContent=M.summary(game)+" · "+SU.summary()+" · "+TACT.status(game)+" · "+ECON.summary(game)+" · "+POL.summary(game)+" · "+COURT.summary(game);
  $("playHumanity").textContent=game.character.humanity;
  $("appreciationBar").style.width=game.appreciation+"%";
  $("embraceHint").textContent=ST.initialDisciplinesPending(game)?"El Abrazo: completá los tres círculos iniciales.":game.embraced?"El Abrazo ha sido consumado.":game.appreciation>=100?"Podés solicitar el Abrazo a tu Domitor.":"Ganá su confianza mediante actos y decisiones.";
  $("playState").textContent=game.embraced?"Vástago":"Ghoul";
  $("stageName").textContent=game.character.name;
  $("stageState").textContent=(game.embraced?"VÁSTAGO":"GHOUL")+" · "+game.character.clan.toUpperCase();
  $("stageClock").textContent="NOCHE "+game.clock.night+" · "+formatClock();
  $("stageRiskBar").style.width=game.exposure+"%";if($("stageRiskValue"))$("stageRiskValue").textContent=String(game.exposure);
  $("questTitle").textContent=game.activeQuest?(questObj(game.activeQuest)?.title||"Encargo anterior sin referencia"):"Sin encargo activo";
  $("questDetail").textContent=domitorObjective();
  $("questPhase").textContent=game.readyReport?"LISTO PARA INFORMAR":game.activeQuest?"MISIÓN EN CURSO":"A LA ESPERA";
  if(H){
    const contacts=H.summary(game);
    $("contactReadyCount").textContent=String(contacts.ready);
    $("contactRumorsCount").textContent=String(contacts.rumors);
    $("contactTrustedCount").textContent=String(contacts.friendly);
  }
  if(CASES){
    const cases=CASES.summary(game);
    $("casesProgress").textContent=cases.completed+" / "+cases.total;
    $("caseEvidence").textContent=cases.evidence+" / "+cases.maxEvidence;
  }
  if(CHASE&&game.scene==="district"){
   const stealth=CHASE.summary(game),line=$("stealthStatus");
   if(line)line.textContent="Sigilo "+(stealth.crouched?"activo":"inactivo")+
    " · patrulla: "+stealth.mode+" · alerta "+stealth.alert+"/100 · huidas "+stealth.escapes;
  }
  if(VITAE){
   const line=$("vitaeStatus");
   if(line)line.textContent=VITAE.summary(game);
  }
  if(CONSP){
   const line=$("conspiracyStatus"),state=CONSP.summary(game);
   if(line)line.textContent=state.ending?"Conspiración: "+state.ending+" · final registrado":
    state.started?"Conspiración: acto "+state.chapter+"/4 · "+state.verified+"/12 pruebas":
    "Conspiración: aguardando el dossier del prólogo.";
  }
  if(CIV){const summary=CIV.summary(game),line=$("consequencesStatus");
   if(line)line.textContent="Vigilancia en "+(summary.district||"París")+": "+summary.local+"/100 · testigos: "+summary.witnesses;
  }
  if(REGION){
   const summary=REGION.overview(game),line=$("regionalReactiveStatus");
   if(line)line.textContent="Otros barrios: "+summary.filter(v=>!!v.outcome).length+"/7 concluidos · "+summary.filter(v=>v.stage!=="pending"&&!v.outcome).length+" activos";
  }
  if(REACT){
   const pulse=REACT.summary(game),line=$("reactiveStatus");
   if(line)line.textContent="Bastilla: "+(pulse.outcome||pulse.stage)+" · rumores: "+pulse.rumors;
  }
  if(CITY){
    const pulse=CITY.summary(game),line=$("cityLifeStatus");
    if(line)line.textContent="Sucesos esta noche: "+pulse.events+" · comercios abiertos: "+pulse.shopsOpen+"/"+pulse.totalShops;
  }
  if(K){
    $("shopProgress").textContent=Object.keys(game.localPlaces||{}).filter(id=>K.byId[id]).length+" / "+K.definitions.length;
    $("shopClueCount").textContent=(game.localClues||[]).length+" / "+K.definitions.length;
  }
  if(T){
    $("districtProgress").textContent=game.districtVisited.length+" / "+T.defs.length;
    $("districtNotesCount").textContent=Object.keys(game.districtNotes).filter(k=>game.districtNotes[k]).length+" / "+T.defs.reduce((n,d)=>n+d.details.length,0);
    $("districtMapBtn").disabled=game.scene!=="district";
    $("restNightBtn").disabled=!["house","study","quarters"].includes(game.scene);
    $("districtHint").textContent=game.scene==="district"
     ?"Estás en "+T.byId[game.district].name+". Hay dos locales secundarios además del lugar principal, rincones y accesos a otros barrios."
     :"En el mapa general, elegí explorar las calles para descubrir tiendas y contactos.";
  }
  const houseScene=["house","study","quarters"].includes(game.scene);
  $("sceneLabel").textContent=houseScene?"RESIDENCIA · "+m.area.toUpperCase():game.scene==="district"?"BARRIO · "+(T?.byId[game.district]?.name||"PARÍS").toUpperCase():game.scene==="sidevenue"?"COMERCIO · "+(K?.byId[game.sidevenue]?.name||"PARÍS").toUpperCase():game.scene==="venue"?"INVESTIGACIÓN · "+(D.locations.find(l=>l.id===game.venue)?.name||"PARÍS").toUpperCase():"PARÍS · EL PRINCIPADO";
  $("sceneTitle").textContent=houseScene?game.scene==="study"?"El despacho":game.scene==="quarters"?"Habitaciones privadas":"La presencia del Domitor":game.scene==="venue"?"Dentro del lugar":game.scene==="sidevenue"?"Un local de París":game.scene==="district"?"Explorando "+(T?.byId[game.district]?.name||"París"):"Las calles después del anochecer";
  if(CI?.byId(game.scene)){
   const where=CI.byId(game.scene);
   $("sceneLabel").textContent="EXPEDIENTE ELIZABETH · "+where.district.toUpperCase();
   $("sceneTitle").textContent=where.title;
  }
  $("floatingHint").textContent=houseScene?"E: examinar objetos, hablar o salir":"E: interactuar con objetos y personajes";
  $("exposureText").textContent=game.exposure+" / 100";
  $("exposureBar").style.width=game.exposure+"%";
  $("dupontRelation").textContent=game.relations.dupont>=2?"Confía en vos":game.relations.dupont<=-2?"Desconfía de vos":"Neutral";
  $("knownNpcs").textContent=game.knownNpcs.length+" / 8";
  $("elyseeStatus").textContent=game.access.elysee?"Concedido":game.observed.invitation||game.access.courtReferral?"Con recomendación":"Pendiente";
  updateFactionHud();
  $("leadsStatus").textContent=game.activeQuest==="archivos"?"Referencias: "+game.arc.clues.length+"/2 como mínimo. "+(game.readyReport?"Informá al Domitor.":"Investigá al menos dos fuentes en París."):"Los sucesos nocturnos se ocultan entre rumores y silencios.";
  if(typeof renderRumbo==="function")renderRumbo();
 }
 function questObj(id){return D.quests.find(q=>q.id===id);}
 function askMenu(title,text,choices,label="CONVERSACIÓN",presentation=null){
  window.VTM_NOIR_ROLL?.reset(document);let presentedChoice=false;
  window.VTM_NOIR_SCENES?.clear();stopWalking();const menuToken={};askMenu.token=menuToken;dialogOpen=true;$("dialog").classList.remove("hidden");$("dialogEyebrow").textContent=label;$("dialogTitle").textContent=title;$("dialogText").textContent=text;
  $("portraitPanel").classList.add("hidden");
  document.querySelector(".dialogue-shell")?.classList.remove("has-portrait");
  const target=$("dialogOptions");target.innerHTML="";
  for(const choice of choices){
   const b=document.createElement("button");b.textContent=choice.label;
   if(choice.disabled)b.disabled=true;
   b.addEventListener("click",()=>{if(choice.requireCurrent&&(choice.disabled||askMenu.token!==menuToken))return;closeDialog();choice.action?.();});
   target.appendChild(b);
   if(choice.noirDecision&&window.VTM_NOIR_ROLL?.presentChoice(b,choice.noirDecision))presentedChoice=true;
  }
  renderSpeakerPortrait(title);
  if(presentedChoice)document.querySelector("#dialog .dialogue-shell")?.classList.add("noir-roll-active");
  const presentedResult=presentation?.result&&window.VTM_NOIR_ROLL?.presentResult(document,presentation.result);
  if(presentedChoice||presentedResult)window.VTM_NOIR_ROLL?.resetScroll(document);
 }
 function closeDialog(){askMenu.token=null;window.VTM_NOIR_ROLL?.reset(document);window.VTM_NOIR_SCENES?.clear();$("dialog").classList.add("hidden");dialogOpen=false;keys.clear();walkTarget=null;}
 function addAppreciation(n,why){game.appreciation=clamp(game.appreciation+n,0,100);log((n>=0?"+":"")+n+" aprecio · "+why);hud();save();}
 function speak(){
  if(!game)return;
  const service=domitorServiceContext();
  if(!game.hasSpoken&&!service.reason){game.hasSpoken=true;log("Has hablado con tu Domitor por primera vez.");save();}
  const clan=D.clans[game.character.clan],name=clan.master,voice=D.domitorDialogue[game.character.clan];
  const choices=[];
  if(game.embraced)choices.push(domitorServiceOption(service,"Aprender Disciplinas con tu Domitor",SU.training));
  const bond=ST.mentorStatus?.(game);
  if(bond&&bond.stage!=="done")choices.push(domitorServiceOption(service,bond.stage==="first"?"Hablar de tu vínculo después del Abrazo":"Retomar el compromiso con tu Domitor",mentorBondMenu,bond.available?null:"No está disponible esta noche."));
  else if(bond?.stage==="done")choices.push(domitorServiceOption(service,"Recordar el vínculo con tu Domitor",()=>askMenu("Tu vínculo",ST.mentorGuidance(game),[{label:"Continuar",action:()=>{}}],"DOMITOR")));
  if(game.appreciation>=100&&!game.embraced)choices.push(domitorServiceOption(service,"Solicitar el Abrazo",offerEmbrace));
  if(game.readyReport)choices.push(domitorServiceOption(service,"Informar del encargo concluido",reportQuest));
  // The ritual obligation is separate from completed campaign assignments.
  if(game.embraced&&game.character.clan==="Tremere"&&VITAE?.ritualReportPlan){
   const owner=game,plan=VITAE.ritualReportPlan(game);
   if(plan.pending>=1)choices.push({label:"Presentar un informe ritual · "+plan.minutes+" min · "+plan.pending+" pendiente(s)"+(plan.reason?" · "+plan.reason:""),
    disabled:!!plan.reason,action:()=>{
     if(game!==owner)return;
     const result=VITAE.completeRitualReport(game,plan);if(!result)return;
     log("Presentaste un informe ritual ante tu Domitor.");
     advanceClock(result.minutes);hud();save();
     askMenu("Informe ritual presentado","Tu Domitor recibió el informe. Cumpliste una de tus obligaciones rituales. Informes pendientes: "+result.pending+".",
      [{label:"Continuar",action:()=>{}}],"RESPONSABILIDAD TREMERE");
    }});
  }
  if(!game.activeQuest&&!game.readyReport)choices.push(domitorServiceOption(service,"Solicitar un nuevo encargo",requestQuest));
  if(game.activeQuest&&!game.readyReport)choices.push(domitorServiceOption(service,"Pedir instrucciones sobre el encargo",()=>{const q=questObj(game.activeQuest);if(!q||game.readyReport)return;askMenu("Instrucciones",q.summary,[{label:"Entendido. Partiré ahora.",action:()=>{}}],"ENCARGO ACTIVO");}));
  choices.push(domitorServiceOption(service,"Preguntar por la corte de París",()=>{
   const lesson=domitorServiceContext();
   askMenu("El Principado de París",voice.brief+"\n\nPierre Duvalier rige el Principado. Lord Thomas Wyndham ejerce como Sheriff y Etienne Moreau ocupa el cargo de Senescal. Respetá la Mascarada.",
   [domitorServiceOption(lesson,"Comprendo las reglas de la corte",()=>{
    if(!game.flags.courtBriefed){game.flags.courtBriefed=true;addAppreciation(1,"Atendiste la primera lección de protocolo.");}
    else{log("Repasaste el protocolo de la corte.");save();}
   })],"LA CAMARILLA");
  }));
  if(!game.flags.formalGreeting)choices.push(domitorServiceOption(service,"Saludar con el protocolo adecuado · Carisma + Etiqueta",()=>{
   game.flags.formalGreeting=true;
   const r=dicePool("Carisma","Etiqueta",6);
   const n=r.success?4:-2;
   addAppreciation(n,r.success?"Tu saludo fue recibido con aprobación.":"Tu trato resultó demasiado torpe para la corte.");
   askMenu(D.clans[game.character.clan].master,r.success?
    voice.greet:voice.falter,
    [{label:"Entendido.",action:()=>{}}],"PRUEBA SOCIAL · DADOS: "+r.dice.join(", "));
  }));
  if(game.exposure>=25&&game.flags.exposureHelpNight!==game.clock.night){
   choices.push(domitorServiceOption(service,"Pedir ayuda para contener los rumores sobre tus actos",()=>{
     game.flags.exposureHelpNight=game.clock.night;
     const test=dicePool("Inteligencia","Subterfugio",7),successful=test.success;
     exposure(successful?-24:7,successful?"Se ocultaron rastros comprometedores.":"Intentar encubrir los hechos creó nuevas sospechas.");
     addAppreciation(successful?-2:-5,successful?"Tu Domitor desaprueba el coste del favor.":"Tu falta de previsión vuelve a perjudicarte.");
     askMenu("La discreción tiene precio",successful?
       "Un intermediario logra desviar la atención sobre tu actividad. Tu maestro, sin embargo, te exige mayor cuidado.":
       "El intento de encubrimiento no convence a los testigos. Tu maestro no va a repetir esta ayuda durante la misma noche.",
       [{label:"Asumir las consecuencias",action:()=>{}}],"MASQUERADA · DADOS "+test.dice.join(", "));
   }));
  }
  if(!game.flags.readTheRoom)choices.push(domitorServiceOption(service,"Observar el ánimo del maestro · Percepción + Empatía",()=>{
   game.flags.readTheRoom=true;
   const r=dicePool("Percepción","Empatía",6);
   const text=r.success?"Su silencio oculta preocupación. Los movimientos de la prensa inquietan a la corte; un expediente se ha vuelto importante.":
    "No conseguís leer su expresión. En vez de una respuesta, recibís una mirada prolongada.";
   log("Intentaste comprender los motivos de tu Domitor.");save();
   askMenu("Los gestos del poder",text+"\nTirada: "+r.dice.join(", ")+" · "+r.net+" éxitos netos.",
     [{label:"Guardar la impresión",action:()=>{}}],"PERCEPCIÓN");
  }));
  choices.push(domitorServiceOption(service,"Responder de forma desafiante",()=>{addAppreciation(-4,"Una insolencia delante del maestro.");askMenu(name,voice.defy,[{label:"Retirarme.",action:()=>{}}],"REPRIMENDA");}));
  askMenu(name,clan.opening,choices,"TU DOMITOR · "+game.character.clan.toUpperCase());
 }
 function domitorServiceReason(){
  if(!ST.domitorNearby(game))return "Acercate al Domitor en el salón de tu refugio.";
  if(!(game.mechanics?.health>0))return "Estás incapacitado. Primero necesitás recuperarte.";
  if(game.combat?.active||ST.initialDisciplinesPending?.(game))return "Primero resolvé tus acciones pendientes.";
  return null;
 }
 function domitorServiceContext(){
  const owner=game,character=game?.character,clan=character?.clan,night=game?.clock?.night,minute=game?.clock?.minutes,x=game?.x,y=game?.y;
  const revision=domitorServiceContext.revision=(domitorServiceContext.revision||0)+1;
  let used=false;
  return {reason:domitorServiceReason(),current:()=>!used&&domitorServiceContext.revision===revision&&game===owner&&game?.character===character&&character?.clan===clan&&game?.clock?.night===night&&game?.clock?.minutes===minute&&game?.x===x&&game?.y===y&&!domitorServiceReason(),consume:()=>{used=true;}};
 }
 function domitorServiceOption(context,label,action,extraReason=null){
  const reason=context.reason||extraReason;
  return {label:label+(reason?" · "+reason:""),disabled:!!reason,requireCurrent:true,action:()=>{if(reason||!context.current())return;context.consume();return action();}};
 }
 function mentorBondMenu(){
  const status=ST.mentorStatus?.(game),service=domitorServiceContext();if(!status||service.reason)return;
  if(!status.available){askMenu("Tu vínculo",ST.mentorGuidance(game)||"Regresá a la residencia cuando puedas hablar tras completar los dones iniciales.",[{label:"Continuar",action:()=>{}}],"DOMITOR");return;}
  const c=status.config,opts=[],current=()=>ST.mentorStatus(game)?.available;
  const resolve=(result)=>{if(!result)return;log(result.message);advanceClock(result.minutes);hud();save();askMenu("El peso de una promesa",result.message+(result.reference?"\n\n"+favorDescription(result.reference):""),[{label:"Continuar",action:()=>{}}],"VÍNCULO PERSONAL");};
  if(status.stage==="first"){
   const labels=c.group==="court"?["Aceptar la responsabilidad del protocolo","Defender mi independencia política"]:c.group==="knowledge"?["Aceptar contrastar mis certezas","Conservar mi criterio sin comprometerme"]:["Aceptar la responsabilidad ante otros","Defender mi autonomía"];
   opts.push(domitorServiceOption(service,labels[0]+" · compromiso voluntario",()=>{if(current())resolve(ST.mentorFirst(game,"responsibility"));}));
   opts.push(domitorServiceOption(service,labels[1]+" · sin obligación nueva",()=>{if(current())resolve(ST.mentorFirst(game,"independence"));}));
   opts.push({label:"No hablar de esto todavía",action:()=>{}});
   askMenu(c.theme,c.question+"\n\n"+ST.mentorContext(game)+"\nPodés aceptar o no; esto no modifica tu condición de Vástago ni crea una deuda de la Corte.",opts,"VÍNCULO TRAS EL ABRAZO");return;
  }
  for(const o of ST.mentorSecondOptions(game)){
   let forecast="";
   if(o.attr){const profile=diceProfile(JSON.parse(JSON.stringify(game)),o.attr,o.skill,o.bonus||0);forecast=" · "+profile.count+" dados · "+Math.round(M.huntForecast(profile.count,o.difficulty,3).success*100)+"%";}
   opts.push(domitorServiceOption(service,o.label+" · "+o.minutes+" min"+forecast,()=>{if(current())resolve(ST.mentorSecond(game,o.id,o.id==="decline"?null:dicePool(o.attr,o.skill,o.difficulty,o.bonus||0)));}));
  }
  opts.push({label:"Posponer hasta otra noche",action:()=>{}});
  askMenu(c.theme,(status.commitment==="pending"?"Aceptaste una obligación personal. No es un favor formal; podés cumplirla o renunciar.":"Volviste por decisión propia, sin ninguna obligación de favor.")+"\n"+c.service+" puede reforzar el vínculo. Podés volver otra noche si necesitás preparar tu respuesta.",opts,"VÍNCULO TRAS EL ABRAZO");
 }
 function requestQuest(){
  if(!game||game.activeQuest||game.readyReport)return;
  const service=domitorServiceContext();if(service.reason){notice(service.reason);return;}
  const owner=game,expectedIndex=game.questIndex;
  const choices=D.quests.filter(q=>!game.arc.outcome||!["archivos","prensa"].includes(q.id));
  const index=game.arc.outcome?Math.max(0,game.questIndex-1):game.questIndex;
  const q=choices[index%choices.length];
  if(!q)return;
  const accept=(delta,reason)=>{if(game!==owner||game.questIndex!==expectedIndex||game.activeQuest||game.readyReport)return;game.activeQuest=q.id;game.readyReport=null;addAppreciation(delta,reason);};
  const route=q.id==="archivos"?" Primero reuní dos de las tres fuentes (comisaría, St. July, hemeroteca); después hablá con Dupont en la hemeroteca y regresá al Domitor.":" Deberás desplazarte hasta "+D.locations.find(l=>l.id===q.place).name+".";
  askMenu("Un encargo para "+game.character.name,
   D.domitorDialogue[game.character.clan].assign+"\n\n"+q.summary+route+"\n\nTu forma de actuar determinará el aprecio de tu Domitor.",
   [domitorServiceOption(service,"Aceptar con respeto (+2 aprecio)",()=>{accept(2,"Aceptaste el encargo con cortesía.");if(game===owner&&game.activeQuest===q.id)notice("Salí de la residencia. "+domitorObjective());}),
    domitorServiceOption(service,"Aceptar con arrogancia (−3 aprecio)",()=>accept(-3,"Tu arrogancia incomodó al Domitor.")),
    {label:"Todavía no estoy listo",action:()=>{}}],"MISIÓN · "+q.kind.toUpperCase());
 }

 // Panel de acciones con consecuencias reales y límites por noche/lugar.
 function traitsResult(title,result,roll){
   const text=result.description+(roll?"\n\nTirada: ["+roll.dice.join(", ")+"] · Éxitos netos "+roll.net+
     " · Modificadores: "+roll.modifiers+".":"")+"\n\n"+M.summary(game);
   askMenu(title,text,[{label:"Volver a acciones",action:traitsMenu},{label:"Terminar",action:()=>{}}],"FICHA EN ACCIÓN");if(roll?.dice)window.VTM_AMBIENT_AUDIO?.event("dice",{intentional:true});
 }
 function traitsCategory(group){
   const list=M.actions.filter(a=>D.abilities[group].includes(a.skill));
   const place=game.scene==="venue"?game.venue:game.scene;
   const choices=list.map(a=>{
     const level=game.character.skills[a.skill]||0;
     const difficulty=a.difficulty+(level===0&&group!=="Talentos"?1:0);
     const already=M.used(game,"ability:"+place+":"+a.skill),location=M.allowed(game,a);
     return {label:a.label+" · "+a.attr+" + "+a.skill+" ("+level+"; dificultad "+difficulty+")"+
       (already?" · realizado":!location?" · no disponible aquí":""),
       disabled:already||!location,action:()=>traitsPerform(a,difficulty)};
   });
   choices.push({label:"Regresar",action:traitsMenu});
   askMenu(group,"Estas acciones usan Atributo + Habilidad. Una Técnica o Conocimiento sin puntos aumenta la dificultad en 1. Sólo se permite un intento por lugar y noche.\n\n"+M.summary(game),choices,"CAPACIDADES · "+group.toUpperCase());
 }
 function traitsPerform(a,difficulty){
   const place=game.scene==="venue"?game.venue:game.scene;
   if(!M.allowed(game,a)||M.used(game,"ability:"+place+":"+a.skill))return;
   const roll=dicePool(a.attr,a.skill,difficulty);
   const result=M.actionResult(game,a,roll);
   if(!result)return;
   if(result.exposure)exposure(result.exposure,"Usaste la Habilidad "+a.skill+".");
   log(a.skill+": "+(roll.success?"obtuviste un resultado útil":"la acción salió mal")+".");
   advanceClock(12);hud();save();
   traitsResult(a.label,result,roll);
 }
 function traitsBackgrounds(){
   const choices=[];
   for(const [name,meta] of Object.entries(M.backgrounds)){
     const level=game.character.backgrounds[name]||0;
     if(!level)continue;
     const done=M.used(game,"background:"+name);
     choices.push({label:name+" ("+level+" círculos) · "+meta.message+(done?" · agotado":""),
      disabled:done,action:()=>traitsBackgroundUse(name,meta,level)});
   }
   if(!choices.length)choices.push({label:"Sin Trasfondos activos",disabled:true});
   choices.push({label:"Regresar",action:traitsMenu});
   askMenu("Recursos de tu vida mortal","Cada Trasfondo proporciona acciones especiales y bonos pasivos en tiradas afines. Los círculos facilitan obtener favores y amplían su efecto; cada uso activo se permite una vez por noche.\n\n"+M.summary(game),choices,"TRASFONDOS");
 }
 function traitsBackgroundUse(name,meta,level){
   if(M.used(game,"background:"+name))return;
   const roll=dicePool(meta.attr,meta.skill,Math.max(4,8-Math.floor(level/2)));
   const result=M.backgroundResult(game,name,roll.success);
   if(!result)return;
   if(name==="Contactos"&&level>=3&&roll.success&&game.venue==="tuneles")game.access.tunnelContact=true;
   if(name==="Influencia"&&level>=3&&roll.success&&game.venue==="policia")game.access.policeReference=true;
   if(result.exposure)exposure(result.exposure,"Utilizaste "+name+".");
   log("Trasfondo "+name+": "+(roll.success?"apoyo conseguido":"petición fallida")+".");
   advanceClock(15);hud();save();
   traitsResult("Trasfondo: "+name,result,roll);
 }
 function traitsPowers(){TACTUI.powersMenu();}
 function traitsPowerUse(name){TACTUI.powersMenu();}
 function traitsHunt(focus=false){
   // Una decisión de Frenesí sucede antes de comprometer los recursos de la caza.
   const owner=game,night=game.clock.night,minute=game.clock.minutes,scene=game.scene,venue=game.venue;
   const version=traitsHunt.version=(traitsHunt.version||0)+1;
   let phase="choice",episode=null;
   const current=()=>game===owner&&traitsHunt.version===version&&game.clock.night===night&&game.clock.minutes===minute&&game.scene===scene&&game.venue===venue&&!VITAE?.huntAccess?.(game);
   const access=VITAE?.huntAccess?.(game);
   if(access){askMenu("La sed de sangre",access,[{label:"Seguir explorando",action:()=>{}},{label:"Consultar la Sangre y la Bestia",action:VITAE.menu}],"LA SANGRE · CONTEXTO");return;}
   const preview=VITAE?.huntPreview(game);
   const approachLabel=a=>{
    const minutes=M.huntTiming(game,a.id).minutes;
    return ST.decisionLabel?.({label:a.label,minutes,will:focus?1:0,gainMax:a.maxBlood,successRisk:a.successHeat,failureRisk:a.failureHeat,moral:a.moral||game.vitae?.frenzy?.active===true&&a.id!=="prudent"})||a.label+" · "+minutes+" min · sangre 1–"+a.maxBlood+(a.moral||game.vitae?.frenzy?.active===true&&a.id!=="prudent"?" · prueba de Conciencia":"");
   };
   function postpone(){if(!current()||phase==="closed")return;phase="closed";traitsMenu();}
   function reopen(nextFocus=false){if(!current()||phase==="closed")return;phase="closed";traitsHunt(nextFocus);}
   function commit(approach,fromFrenzy=false){
    if(!current()||phase!==(fromFrenzy?"frenzy":"choice"))return;
    if(!Object.prototype.hasOwnProperty.call(M.HUNT_APPROACHES,approach))return;
    const timing=M.huntTiming(game,approach);
    if(timing.reason){notice(timing.reason);return;}
    if(!game.embraced||!["paris","venue"].includes(game.scene)||M.used(game,"hunt:"+(game.venue||game.scene))||M.init(game).blood>=10||game.combat?.active)return;
    if(game.vitae?.frenzy?.active&&approach==="prudent")return;
    const restriction=VITAE?.feedingRestriction(game);
    if(restriction){phase="closed";askMenu("Restricción de la sangre",restriction,[{label:"Regresar",action:traitsMenu}],"LA SANGRE");return;}
    const cost=focus?1:0;
    if(cost&&M.init(game).will<cost){notice("No queda Voluntad para concentrarte.");return;}
    phase="closed";
    if(cost)M.init(game).will-=cost;
    const roll=dicePool("Percepción","Callejeo",7,cost);
    const result=M.huntResult(game,roll,approach);
    if(!result){if(cost)M.init(game).will=Math.min(game.character.willpower,M.init(game).will+cost);return;}
    const tensionMinutes=timing.extraMinutes;
    VITAE?.afterHunt(game,result,roll,Math.random,episode);
    const huntingCase=COURT.hunting(game,game.scene==="venue"?game.venue:null,{success:roll.success});
    if(huntingCase)log("La caza en otro dominio quedó anotada para su eventual revisión por la corte.");
    CIV?.recordHunt?.(game,result,roll,huntingCase);
    if(result.exposure)exposure(result.exposure,"La caza nocturna puso en riesgo la Mascarada.");
    if(result.moral&&ST?.moralTest){
     const moral=ST.moralTest(game,1);
     const account=moral.degeneration?"La decisión deterioró tu Humanidad.":"La Conciencia logró resistir.";
     log(account);result.description+=" "+account;
    }
    log(roll.success?"Te alimentaste sin matar.":"La presa escapó.");
    if(tensionMinutes)result.description+=" La tensión del lugar añadió "+tensionMinutes+" minutos.";
    advanceClock((result.minutes||25)+tensionMinutes);hud();save();traitsResult("La sed de sangre",result,roll);window.VTM_NOIR_SCENES?.present(roll.success?"hunt_success":"hunt_failed");
   }
   function bestiaChoice(){
    if(!current()||phase==="closed"||!game.vitae?.frenzy?.active)return;
    phase="frenzy";
    const blocked=VITAE?.huntCalmReason?.(game),options=[];
    options.push({label:"Recuperar el control · 1 Voluntad"+(blocked?" · "+blocked:""),disabled:!!blocked,action:()=>{
     if(!current()||phase!=="frenzy"||VITAE.huntCalmReason(game))return;
     const calm=VITAE.calm(game);if(calm?.error)return;
     phase="closed";traitsHunt(false);
    }});
    const focusBlocked=focus&&(Number(game.mechanics?.will)||0)<1;
    for(const a of preview.approaches.filter(a=>a.id!=="prudent")){
     const reason=M.huntTiming(game,a.id).reason;
     options.push({label:"Continuar con la Bestia · "+approachLabel(a)+(reason?" · "+reason:"")+(focusBlocked?" · No queda Voluntad de enfoque.":""),disabled:focusBlocked||!!reason,action:()=>commit(a.id,true)});
    }
    if(focus)options.push({label:"Continuar sin gastar Voluntad de enfoque",action:()=>reopen(false)});
    options.push({label:"Postergar la caza",action:postpone});
    const result=(episode?.roll?"Autocontrol: ["+episode.roll.dice.join(", ")+"] · dificultad "+episode.roll.difficulty+". La Bestia se impuso. ":"La Bestia sigue alterando tus impulsos. ")+(episode?.marksAdded?"Quedó una nueva marca bestial. ":"")+(episode?.strainAdded?"La tensión de la Bestia aumentó. ":"");
    const forecast=diceProfile(JSON.parse(JSON.stringify(game)),"Percepción","Callejeo",focus&&!focusBlocked?1:0),chance=Math.round(M.huntForecast(forecast.count,7,3).success*100);
    askMenu("La Bestia reclama su lugar",result+"Vitae "+game.mechanics.blood+"/10 · Voluntad "+game.mechanics.will+" · "+forecast.count+" dados · probabilidad de éxito "+chance+"%.\n\nTodavía no comprometiste la caza. La pérdida de control ya quedó registrada; podés resistirla o postergar. La caza prudente requiere recuperar el control. Si decidís continuar bajo Frenesí, incluso con la caza habitual, se comprobará tu Conciencia una sola vez al comprometer el intento. No se altera el riesgo ni el tiempo del enfoque elegido.",options,"LA SANGRE · FRENESÍ");
   }
   function execute(approach){
    if(!current()||phase!=="choice")return;
    const reason=M.huntTiming(game,approach).reason;
    if(reason){notice(reason);return;}
    if(VITAE){
     episode=VITAE.huntControl(game,Math.random);
     if(episode.active){bestiaChoice();return;}
    }else SU.checkHunger();
    commit(approach);
   }
   if(!preview||!preview.approaches.length){execute("normal");return;}
   if(!preview.allowed){askMenu("La sed de sangre",preview.blocked,[{label:"Regresar",action:traitsMenu}],"LA SANGRE");return;}
   if(game.vitae?.frenzy?.active){episode={checked:true,active:true,reused:true};bestiaChoice();return;}
   const profile=diceProfile(JSON.parse(JSON.stringify(game)),"Percepción","Callejeo",focus?1:0);
   const chances=M.huntForecast(profile.count,7,3);
   const choices=preview.approaches.map(a=>({label:approachLabel(a)+(a.reason?" · "+a.reason:""),disabled:!!a.reason,action:()=>execute(a.id)}));
   if(!focus&&preview.will>0)choices.push({label:"Concentrarte con Voluntad · +1 dado (1 punto sólo al cazar)",action:()=>reopen(true)});
   if(focus)choices.push({label:"Cazar sin gastar Voluntad",action:()=>reopen(false)});
   choices.push({label:"Postergar la caza",action:postpone});
   askMenu("La sed de sangre","El hambre insiste, incluso cuando intentás pensar en otra cosa. La Bestia reclama lo suyo; todavía podés decidir cómo responder.\n\nVitae "+preview.blood+"/10 · Voluntad "+preview.will+" · "+profile.count+" dados · probabilidad de éxito "+Math.round(chances.success*100)+"%"+(focus?" (incluye 1 Voluntad al confirmar)":"")+"\n\n"+
    [...preview.warnings,...preview.costs].join("\n")+"\n\nÉxito / fallo: riesgo base antes de cobertura; el fallo cuesta 1 Voluntad. Ceder a la Bestia requiere una prueba de Conciencia.",choices,"LA SANGRE · ELECCIÓN");
 }

 function traitsWill(){
   const m=M.init(game);
   if(m.will<=0||M.used(game,"will"))return;
   m.will--;M.mark(game,"will");M.reward(game,"preparacion",2);
   log("Invertiste un punto de Voluntad en tu próximo desafío.");
   hud();save();
   traitsResult("Fuerza de Voluntad",{description:"Concentrás tu determinación: ganaste dos ventajas de preparación aplicables a próximas tiradas."},null);
 }
 function nightPlanMenu(){
  const owner=game,night=game.clock.night,m=M.init(game),current=ST.nightIntent?.(game),choices=[];
  const pending=ST.nightChoices?.(game)||[];
  for(const p of pending)choices.push({label:p.label+" · "+p.minutes+" min · "+p.will+" Voluntad",action:()=>{
   if(game!==owner||game.clock.night!==night)return;
   const result=ST.selectNightIntent(game,p.key);if(!result)return;
   log(result.label+". "+result.description);advanceClock(result.minutes);hud();save();nightPlanMenu();
  }});
  if(game.embraced&&["paris","venue"].includes(game.scene)&&m.blood<10&&!M.used(game,"hunt:"+(game.venue||game.scene))&&!VITAE?.feedingRestriction(game)&&!VITAE?.huntAccess?.(game))choices.push({label:"Priorizar alimentación · consultar la caza",action:traitsHunt});
  if(game.embraced&&(POL.agenda?.(game)||[]).some(r=>r.kind==="debt"))choices.push({label:"Revisar las obligaciones políticas",action:POLUI.ledger});
  if(ST.trainingPlan?.(game))choices.push({label:"Revisar el aprendizaje pendiente",action:SU.disciplineProgress});
  if(["house","study","quarters"].includes(game.scene))choices.push({label:"Terminar la noche en el refugio",action:restUntilTomorrow});
  choices.push({label:"Seguir explorando",action:()=>{}});
  const remaining=ST.nightMinutesRemaining?.(game)||0;
  const debts=(POL.agenda?.(game)||[]).filter(r=>r.kind==="debt"&&r.remaining<=0).map(r=>r.name);
  const notes=[game.embraced?"Vitae "+m.blood+"/10: el despertar consume 1 si está disponible.":"Ghoul: descansar puede aliviar daño contundente.","Voluntad "+m.will+" · Salud "+m.health+"/7 · "+remaining+" min hasta el alba.",debts.length?"Obligaciones urgentes: "+debts.join(", ")+".":"",current?(current.used?"Preparación utilizada: ":"Preparación elegida: ")+current.label+".":"Desde el refugio podés preparar una acción específica pendiente si disponés de tiempo y Voluntad. No es obligatorio."];
  askMenu("Prioridades de esta noche",notes.filter(Boolean).join("\n\n")+(game.story?.nightReport?"\n\nÚltimo despertar: "+game.story.nightReport.message:""),choices,"AGENDA NOCTURNA");
 }
 function traitsMenu(){
   if(!game)return;
   if(ST.initialDisciplinesPending(game)){disciplineCeremony();return;}
   if(game.combat?.active){TACTUI.battleMenu();return;}
   const m=M.init(game),choices=[
     {label:"Prioridades de esta noche",action:nightPlanMenu},
     ...(window.VTM_AUDIO_UI?[{label:"Sonido ambiental · volumen y silencio",action:()=>window.VTM_AUDIO_UI.open()}]:[]),
     ...(ELI?[{label:"Expediente Elizabeth Parker · investigación principal",action:ELI.menu}]:[]),
     ...(HCASE?.unlocked(game)?[{label:"Caso 03 · Los cazadores de la noche · investigación",action:HCASE.menu}]:[]),
     ...(CITY?[{label:"París nocturno · sucesos, tránsito y horarios comerciales",action:()=>askMenu("Pulso de la ciudad",CITY.bulletin(game),[{label:"Continuar",action:()=>{}}],"ACTIVIDAD NOCTURNA")}]:[]),
     ...(REACT?[{label:"París reactivo · investigar el robo de Bastilla",action:REACT.menu}]:[]),
     ...(REGION?[{label:"París reactivo · investigar los otros siete barrios",action:REGION.menu}]:[]),
     ...(CIV?[{label:"Mascarada y vigilancia policial · La ciudad recuerda",action:CIV.menu}]:[]),
     ...(VITAE?[{label:"La Sangre y la Bestia · clanes, hambre y Frenesí",action:VITAE.menu}]:[]),
     ...(PRINC?[{label:"Conspiración del Principado · investigar coincidencias",action:PRINC.menu}]:[]),
     ...(CONSP?[{label:"Campaña principal · La conspiración del Principado de París",action:CONSP.menu}]:[]),
     ...(CHASE&&game.scene==="district"?[{
      label:"Sigilo · "+(CHASE.summary(game).crouched?"desactivar postura discreta":"caminar agachado y en silencio"),
      action:()=>{CHASE.toggle(game);hud();save();traitsMenu();}
     }]:[]),
     {label:"Inventario · equipo, municiones y suministros",action:TACTUI.equipmentMenu},
     {label:"Fondos · economía y movimientos",action:ECONUI.wallet},
     ...(game.embraced?[{label:"Política · libro de favores y deudas",action:POLUI.ledger}]:[]),
     {label:"Corte del príncipe · audiencias, Tradiciones y expedientes",action:COURTUI.page},
     {label:"Talentos · diez acciones",action:()=>traitsCategory("Talentos")},
     {label:"Técnicas · diez acciones",action:()=>traitsCategory("Técnicas")},
     {label:"Conocimientos · diez acciones",action:()=>traitsCategory("Conocimientos")},
     {label:"Trasfondos · favores, influencia y recursos",action:traitsBackgrounds}
   ];
   if(game.embraced){
     choices.push({label:"Disciplinas · poderes del clan",action:traitsPowers});
     choices.push({label:"Disciplinas aplicadas a personas y lugares",disabled:!WORLD.context(game),action:WORLDUI.menu});
     const huntReason=VITAE?.huntAccess?.(game);
     choices.push({label:"Cazar · reponer Reserva de Sangre"+(huntReason?" · "+huntReason:""),disabled:!!huntReason||!["paris","venue"].includes(game.scene)||m.blood>=10||M.used(game,"hunt:"+(game.venue||game.scene))||!!VITAE?.feedingRestriction(game),action:traitsHunt});
   }
   if(game.embraced&&["house","study","quarters"].includes(game.scene)){
    const blocked=M.refugeRecoveryReason(game),owner=game,night=game.clock.night,minute=game.clock.minutes,scene=game.scene,venue=game.venue,district=game.district,x=game.x,y=game.y;
    const version=traitsMenu.recoveryVersion=(traitsMenu.recoveryVersion||0)+1;
    let phase="opening";
    const current=()=>game===owner&&traitsMenu.recoveryVersion===version&&game.clock.night===night&&game.clock.minutes===minute&&game.scene===scene&&game.venue===venue&&game.district===district&&game.x===x&&game.y===y&&!M.refugeRecoveryReason(game);
    choices.push({label:"Regenerar una herida ordinaria · 1 Vitae · 18 min"+(blocked?" · "+blocked:""),disabled:!!blocked,action:()=>{
     if(phase!=="opening"||!current())return;
     phase="confirm";
     const dawn=minute===342?" Terminás exactamente al amanecer: comienza la noche siguiente y el despertar consume otro punto de Vitae si queda disponible.":"";
     askMenu("Regeneración en el refugio","Regenerás un nivel de daño ordinario (letal o contundente) a cambio de un punto de Vitae y 18 minutos. El daño agravado permanece."+dawn,[
      {label:"Consumir 1 Vitae y descansar",action:()=>{if(phase!=="confirm"||!current())return;phase="closed";const r=M.refugeRecovery(game);if(r.error){notice(r.error);return;}log("Regeneraste una herida "+r.kind+"; consumiste un punto de Vitae.");advanceClock(r.minutes);hud();save();traitsMenu();}},
      {label:"Conservar la sangre",action:()=>{phase="closed";traitsMenu();}}],"VITAE · CONVALECENCIA");
    }});
   }
   choices.push({label:"Gastar Voluntad para mejorar futuras pruebas",disabled:m.will<=0||M.used(game,"will"),action:traitsWill});
   choices.push({label:"Cerrar",action:()=>{}});
   askMenu("Lo que sabés hacer","Las decisiones se resuelven mediante Atributos + Habilidades. Los Trasfondos influyen de forma directa y las Disciplinas pueden gastar Sangre tras el Abrazo. Las ventajas obtenidas no se acumulan indefinidamente.\n\n"+(ST.noviceGuidance?.(game)||"")+"\n\n"+M.summary(game),choices,"ACCIONES DEL PERSONAJE");
 }

 function diceProfile(subject,attribute,skill,extraDice=0,context={}){
  const c=subject.character;
  const buffs={"Callejeo":"tunnelContact","Pelea":"brujahContact","Política":"sheriffWarning","Ocultismo":"tremereReference","Empatía":"pressContact","Investigación":"policeReference","Etiqueta":"courtProtocol"};
  const patron={"Etiqueta":"camarilla","Política":"camarilla","Pelea":"brujah","Callejeo":"nosferatu","Ocultismo":"tremere"}[skill];
  const faction=patron?(subject.factions?.[patron]||0):0;
  const politicalDie=faction>=25?1:faction<=-25?-1:0;
  const bonus=(subject.access?.[buffs[skill]]?1:0)+politicalDie;
  const traits=M.modifiers(subject,attribute,skill);
  const clan=VITAE?.weakness(subject,attribute,skill)||{bonus:0,description:""};
  // The existing Nosferatu appearance penalty is exactly -2 on this social skill.
  // Mask only offsets that component for this explicit inquiry, never fear, frenzy or other penalties.
  const disguise=context.maskAppearance===true&&subject.embraced&&c.clan==="Nosferatu"&&attribute==="Carisma"&&skill==="Etiqueta"&&typeof VITAE?.weakness==="function"?2:0;
  const count=Math.max(1,(c.attr[attribute]||1)+(c.skills[skill]||0)+bonus+traits.bonus+clan.bonus+disguise)+extraDice;
  return {count,modifiers:[traits.description,clan.description,disguise?"Máscara: apariencia neutralizada +2":"",extraDice?"Voluntad +"+extraDice:""].filter(Boolean).join("; ")};
 }
 function decisionForecast(subject,attribute,skill,difficulty,bonus=0){
  const profile=diceProfile(JSON.parse(JSON.stringify(subject)),attribute,skill,bonus);
  const p=M.huntForecast(profile.count,difficulty,3);
  return {dice:profile.count,chance:Math.round(p.success*100)};
 }
 function dicePool(attribute,skill,difficulty,extraDice=0,context={}){
  const {count,modifiers}=diceProfile(game,attribute,skill,extraDice,context);
  const dice=Array.from({length:count},()=>Math.floor(Math.random()*10)+1);
  const hits=dice.filter(d=>d>=difficulty).length,ones=dice.filter(d=>d===1).length;
  const net=Math.max(0,hits-ones),botch=hits===0&&ones>0;
  return {dice,success:net>0,net,botch,count,modifiers};
 }
 // Presupuesto de encargo estándar: mismo contraste de 20 min que el caso inicial.
 // El modo discreto aumenta la dificultad, pero atenúa el rastro del fallo (9−4,
 // misma diferencia que la preparación en encargos personales).
 function standardQuestPlan(subject,q,hard){
  const prepared=!!subject.story?.locations?.[q.place]?.success;
  const attr=hard?"Astucia":q.attr,skill=hard?"Sigilo":q.skill;
  const difficulty=Math.max(4,q.difficulty+(hard?1:0)-(prepared?1:0));
  return {attr,skill,difficulty,prepared,minutes:20,successRisk:0,failureRisk:hard?5:9};
 }
 function questAction(q,hard){
  if(game?.mechanics?.health===0){notice("Estás incapacitado. Regresá al refugio o buscá atención.");return;}
  if(!game||game.activeQuest!==q?.id||game.readyReport||game.scene!=="venue"||game.venue!==q.place)return;
  const checks=standardQuestPlan(game,q,hard),prepared=checks.prepared;
  const rolled=dicePool(checks.attr,checks.skill,checks.difficulty);
  const reward=rolled.success?q.praise+(hard?6:0)+(prepared?5:0):-(q.penalty+(hard?3:0)-(prepared?2:0));
  game.readyReport={id:q.id,success:rolled.success,praise:reward,detail:rolled.success?q.normal:q.fail,
   dice:rolled.dice,net:rolled.net,skill:checks.skill,attribute:checks.attr,difficulty:checks.difficulty};
  const narrative=rolled.success?q.normal:q.fail,risk=rolled.success?checks.successRisk:checks.failureRisk;
  const exposureBefore=game.exposure;
  if(risk)exposure(risk,"El encargo dejó un rastro para la Mascarada.");
  const exposureDelta=Number.isFinite(exposureBefore)&&Number.isFinite(game.exposure)?game.exposure-exposureBefore:null;
  advanceClock(checks.minutes);
  log(q.title+": "+(rolled.success?"resultado favorable":"resultado adverso")+".");
  const desc=narrative+"\n\nTirada: "+checks.attr+" ("+game.character.attr[checks.attr]+") + "+checks.skill+
   " ("+(game.character.skills[checks.skill]||0)+"), dificultad "+checks.difficulty+
   ". Dados: ["+rolled.dice.join(", ")+"] · Éxitos netos: "+rolled.net+(rolled.botch?" · PIFIA":"")+
   (prepared?". La investigación previa facilitó el encargo.":"")+".\n\n"+ST.decisionOutcome({success:rolled.success,minutes:checks.minutes,exposure:risk})+". Volvé con tu maestro para informar del resultado.";
  askMenu(rolled.success?"Objetivo cumplido":"La misión se complicó",desc,[{label:"Volver a informar",action:()=>{}}],rolled.success?"ÉXITO":"FRACASO",{result:{outcome:rolled.success?"success":"failure",narrative,roll:rolled,attr:checks.attr,skill:checks.skill,difficulty:checks.difficulty,minutes:checks.minutes,riskBase:risk,exposureDelta,next:(prepared?"La investigación previa facilitó el encargo. ":"")+"Volvé con tu maestro para informar del resultado."}});
  hud();save();
 }
 function atlasDestination(id){
  const known=window.VTM_ATLAS_NAV?.destination(id);if(known)return {x:known.x,y:known.y};
  const l=D.locations.find(l=>l.id===id);return l?{x:(l.x+l.w/2)/2.1,y:(l.y+l.h/2)/2}:null;
 }
 function atlasSafePoint(pos,fallback={x:46,y:267}){
  const point=Number.isFinite(pos?.x)&&Number.isFinite(pos?.y)?{x:pos.x,y:pos.y}:{...fallback};
  if(!P?.canStand||P.canStand("paris",point.x,point.y))return point;
  return P.nearestFree("paris",point.x,point.y);
 }
 function rememberAtlasReturn(id,fromAtlas){
  const target=atlasDestination(id);if(!target)return;
  game.cityPos=atlasSafePoint(fromAtlas?{x:game.x,y:game.y}:target,target);game.cityDistrict=id;
 }
 function repairAtlasReturn(id){
  const target=atlasDestination(id);if(!target){game.cityPos=atlasSafePoint(game.cityPos);return;}
  const point=game.cityPos,known=!game.cityDistrict||game.cityDistrict===id,near=Number.isFinite(point?.x)&&Number.isFinite(point?.y)&&Math.hypot(point.x-target.x,point.y-target.y)<44;
  game.cityPos=atlasSafePoint(known&&near?point:target,target);game.cityDistrict=id;
 }
 function enterDistrict(id,position=null,fromMap=false){
   if(!T||!T.byId[id]){notice("El barrio todavía no está disponible.");return;}
   rememberAtlasReturn(id,game.scene==="paris");
   game.scene="district";game.district=id;game.venue=null;game.venueReturn=null;
   const spawn=window.VTM_URBAN_LAYOUT?.byId?.[id]?.spawn;
   game.x=position?.x??spawn?.x??240;game.y=position?.y??spawn?.y??195;
   if(P){
     const safe=P.nearestFree(physicsScene()||"district",game.x,game.y);
     game.x=safe.x;game.y=safe.y;
   }
   walkTarget=null;walkRoute=[];keys.clear();game.walking=false;
   const first=!game.districtVisited.includes(id);
   if(first){game.districtVisited.push(id);log("Descubriste el barrio: "+T.byId[id].name+".");}
   advanceClock(fromMap?5:3);
   hud();save();
   notice(first?"Explorás "+T.byId[id].name+". Acercate a las puertas y observá la ciudad.":"Recorrés "+T.byId[id].name+".");
 }
 function leaveDistrict(){
   repairAtlasReturn(game.district);game.scene="paris";game.x=game.cityPos.x;game.y=game.cityPos.y;
   walkTarget=null;walkRoute=[];keys.clear();game.walking=false;
   advanceClock(3);hud();save();notice("Regresaste al mapa general de París.");
 }

 function enterShop(shop){
   if(!K||!shop||!K.byId[shop.id])return;
   game.sideReturn={scene:"district",district:game.district,x:game.x,y:game.y};
   game.sidevenue=shop.id;game.scene="sidevenue";
   const room=pilotRoom();game.x=room?.spawn?.x??240;game.y=room?.spawn?.y??250;if(room&&P){const safe=P.nearestFree(physicsScene(),game.x,game.y);game.x=safe.x;game.y=safe.y;}walkTarget=null;walkRoute=[];keys.clear();game.walking=false;
   if(!game.localPlaces[shop.id])game.localPlaces[shop.id]={entered:true,decision:null,inspected:false,met:false};
   advanceClock(7);hud();save();
   notice("Entraste a "+shop.name+".");
 }
 function exitShop(){
   if(!K)return;
   const shop=K.byId[game.sidevenue],r=game.sideReturn;
   game.scene="district";game.district=r?.district||shop.district;
   game.x=r?.x??shop.x;game.y=r?.y??shop.y;
   if(P){const pos=P.nearestFree(physicsScene()||"district",game.x,game.y);game.x=pos.x;game.y=pos.y;}
   game.sidevenue=null;game.sideReturn=null;walkTarget=null;walkRoute=[];keys.clear();game.walking=false;
   advanceClock(3);hud();save();
 }
 function shopStatus(shop){
   if(!game.localPlaces[shop.id])game.localPlaces[shop.id]={entered:true,decision:null,inspected:false,met:false};
   return game.localPlaces[shop.id];
 }
 function shopSocialReason(shop){
   if(!game||!shop||game.scene!=="sidevenue"||game.sidevenue!==shop.id||K.nearest(game)?.type!=="clerk")return "Acercate al encargado del establecimiento.";
   if(!(game.mechanics?.health>0))return "Estás incapacitado. Primero necesitás recuperarte.";
   if(game.combat?.active||ST.initialDisciplinesPending?.(game))return "Primero resolvé tus acciones pendientes.";
   return null;
 }
 function localAction(shop,choice,mask=null){
   if(shopSocialReason(shop)||!["help","inquire","pressure"].includes(choice))return;
   if(mask&&(choice!=="inquire"||!WORLD?.consumeMask?.(game,shop.id,mask)))return;
   const st=shopStatus(shop);
   if(st.decision)return;
   // El modificador de memoria se consulta sin gastar en preview; sólo se
   // consume al ejecutar esta consulta nueva, antes de la tirada ordinaria.
   const memory=choice==="inquire"&&!mask&&!!WORLD?.memoryReady?.(game,shop.id);
   const inquiryDifficulty=choice==="inquire"?(H?.inquiryDifficulty(game,shop,{memory})||7):null;
   if(memory)WORLD.consumeMemory(game,shop.id);
   st.decision=choice;
   if(choice==="help"){
     const payment=ECON.creditOnce(game,"help:"+shop.id,14,"Trabajo para "+shop.name);if(payment)log("Trabajo local remunerado: +"+payment+" €.");
     H?.remember(game,shop,choice);
     log("Ayudaste a "+shop.keeper+" en "+shop.name+".");
     increaseFaction(shop.faction,2,"Un favor discreto durante una visita a "+shop.name+".");
     askMenu("Una colaboración discreta",shop.keeper+" agradece la ayuda. Has ganado una pequeña referencia local, aunque todavía no conocés todo lo que ocurre en este negocio.",
      [{label:"Continuar",action:()=>{}}],"CONSECUENCIAS DEL BARRIO");
   }else if(choice==="inquire"){
     const difficulty=inquiryDifficulty;
     const roll=mask?dicePool("Carisma","Etiqueta",difficulty,0,{maskAppearance:true}):dicePool("Percepción","Investigación",difficulty);
     const success=!!roll.success;
     if(mask){st.inquiryMethod="mask";log("Ofuscación III: una apariencia neutral acompañó la consulta; no cambió tu identidad. Vitae −1.");}
     H?.remember(game,shop,choice,success);
     if(success){
       if(!game.localClues.includes(shop.id))game.localClues.push(shop.id);
       log("Nueva observación local: "+shop.clue);
       askMenu("Un detalle revelador",shop.clue+"\n\nTirada de "+(mask?"Carisma + Etiqueta · 1 Vitae":"Percepción + Investigación")+": "+roll.dice.join(", ")+(roll.modifiers?" · "+roll.modifiers:"")+".",
        [{label:"Guardar la información",action:()=>{}}],"INVESTIGACIÓN SECUNDARIA");
     }else{
       log("No lograste obtener información de "+shop.name+".");
       exposure(4,"Una pregunta incómoda levantó sospechas en "+shop.name+".");
       askMenu("Preguntas sin respuesta",shop.keeper+" nota tu interés y cambia de tema. No obtuviste una pista verificable.\n\nTirada: "+roll.dice.join(", ")+(mask?" · Máscara: 1 Vitae gastada.":"")+".",
        [{label:"Retirarte con discreción",action:()=>{}}],"INVESTIGACIÓN SECUNDARIA");
     }
   }else{
     H?.remember(game,shop,choice);
     log("Presionaste al encargado de "+shop.name+".");
     exposure(7,"El encargado de "+shop.name+" denunció tu comportamiento amenazante.");
     increaseFaction(shop.faction,-2,"Tus métodos incomodaron a las personas del barrio.");
     if(!game.localClues.includes(shop.id))game.localClues.push(shop.id);
     askMenu("Respuestas bajo presión",shop.clue+"\n\nObtuviste información, pero la presión dejó testigos y deterioró tu reputación.",
      [{label:"Marcharte",action:()=>{}}],"CONSECUENCIAS DEL BARRIO");
   }
   advanceClock(9);hud();save();
 }
 function resolveLocalCase(id,choice){
   if(!CASES)return;
   const outcome=CASES.resolve(game,id,choice);
   if(!outcome)return;
   log("Expediente secundario resuelto: "+outcome.title+".");
   if(outcome.standing)increaseFaction(outcome.faction,outcome.standing,"Informe local: "+outcome.title+".");
   if(outcome.exposure)exposure(outcome.exposure,"Consecuencias de cerrar "+outcome.title+".");
   advanceClock(12);hud();save();
   askMenu("Caso cerrado: "+outcome.title,outcome.conclusion+"\n\n"+outcome.text,
     [{label:"Guardar el expediente",action:()=>{}}],"INVESTIGACIÓN SECUNDARIA · RESOLUCIÓN");
 }
 function localCaseConclusions(id){
   const c=CASES?.progress(game,id);
   if(!c?.ready)return;
   askMenu(c.title,c.conclusion+"\n\nLas cuatro fuentes están contrastadas. Elegí qué hacer con la información. La decisión será definitiva.",
    CASES.choices.map(choice=>({label:choice.label,action:()=>resolveLocalCase(id,choice.id)}))
      .concat([{label:"Decidir más adelante",action:()=>{}}]),"EXPEDIENTE · "+c.count+"/"+c.total);
 }
 function investigateLocalCase(shop,route=null){
   if(game?.mechanics?.health===0){notice("Estás incapacitado. Podés consultar el diario y retomar la pesquisa después.");return;}
   if(!CASES)return;
   if(route&&CASES.alternativeReason(game,shop,route))return;
   const status=CASES.atShop(game,shop);
   if(!status?.eligible||status.blockedUntil)return;
   const prior=status.priorEvidence;
   const difficulty=H?.inquiryDifficulty(game,shop)||7;
   const roll=prior?null:route?dicePool(route.attr,route.skill,route.discipline==="Presencia"?Math.max(route.difficulty,difficulty):route.difficulty):dicePool("Percepción","Investigación",difficulty);
   const result=route?CASES.useAlternative(game,shop,route,roll):CASES.attempt(game,shop,prior||!!roll?.success);
   if(!result)return;
   if(result.success){
     log("Expediente "+result.title+": pista "+result.count+"/"+result.total+" en "+shop.name+".");
     advanceClock(prior?3:8);hud();save();
     const direction=result.next
       ?"\n\nPróxima fuente: "+result.next.name+", barrio de "+(T?.byId[result.next.district]?.name||result.next.district)+"."
       :"\n\nYa reuniste las cuatro piezas del expediente.";
     const opts=result.ready
       ?[{label:"Revisar conclusiones y resolver el expediente",action:()=>localCaseConclusions(result.id)},
          {label:"Resolver más adelante",action:()=>{}}]
       :[{label:"Seguir la pista cuando estés preparado",action:()=>{}}];
     askMenu("Nueva conexión: "+result.title,result.message+direction+
       (prior?"\n\nEste indicio ya figuraba entre tus notas; no necesitaste repetir la tirada.":"\n\nTirada: "+roll.dice.join(", ")+".")+(route?"\n"+route.discipline+": gastaste "+result.cost+" Vitae. La fuente sigue siendo la misma.":""),
       opts,"INVESTIGACIÓN ENCADENADA");
   }else{
     exposure(3,"Tu inspección en "+shop.name+" despertó suspicacias.");
     advanceClock(8);hud();save();
     askMenu("Un indicio sin verificar",result.message+
       "\n\nTirada: "+roll.dice.join(", ")+". "+(route?"Se consumió "+result.cost+" Vitae.":""),
       [{label:"Regresar otra noche",action:()=>{}}],"INVESTIGACIÓN ENCADENADA");
   }
 }
 function shopCaseChoices(shop){
   if(!CASES)return[];
   const p=CASES.atShop(game,shop);
   if(!p||p.complete)return[];
   if(p.ready&&p.steps[p.steps.length-1]===shop.id)return [
     {label:"Cerrar expediente: "+p.title,action:()=>localCaseConclusions(p.id)}
   ];
   if(p.eligible){const options=[{label:"Contrastar indicios: "+p.title+" ("+(p.count+1)+"/"+p.total+")",disabled:p.blockedUntil,action:()=>investigateLocalCase(shop)}];
     const owner=game,night=game.clock.night,minute=game.clock.minutes;
     for(const route of CASES.alternatives||[]){if(route.shop!==shop.id||!game.embraced||(game.character.disciplines?.[route.discipline]||0)<route.rank)continue;
      const reason=CASES.alternativeReason(game,shop,route);options.push({label:route.label+" · "+route.discipline+" "+route.rank+" · "+route.cost+" Vitae"+(reason?" · "+reason:""),disabled:!!reason,action:()=>{
       if(reason||game!==owner||game.clock.night!==night||game.clock.minutes!==minute||CASES.alternativeReason(game,shop,route))return;
       investigateLocalCase(shop,route);
      }});}
     return options;
   }
   return[];
 }

 function shopInteract(){
   const version=shopInteract.socialVersion=(shopInteract.socialVersion||0)+1;
   const shop=K?.byId[game.sidevenue];if(!shop)return;
   const target=K.nearest(game);
   if(!target&&!CITY?.nearShopVisitor(game,visualTime)){notice("Acercate al mostrador, a los clientes o a la salida.");return;}
   if(target?.type==="exit"&&target.d<27){exitShop();return;}
   if(CITY?.interactShop(game,visualTime))return;
   if(target?.type==="exit"){exitShop();return;}
   const state=shopStatus(shop),owner=game,night=game.clock.night,minute=game.clock.minutes,x=game.x,y=game.y,district=game.district;
   const socialReason=shopSocialReason(shop);
   const socialCurrent=()=>game===owner&&shopInteract.socialVersion===version&&game.clock.night===night&&game.clock.minutes===minute&&game.x===x&&game.y===y&&game.district===district&&game.localPlaces?.[shop.id]===state&&!shopSocialReason(shop);
   const socialOption=(label,action)=>({label:label+(socialReason?" · "+socialReason:""),disabled:!!socialReason,action:()=>{if(socialCurrent())return action();}});
   const newsChoice=()=>socialOption("Escuchar qué se comenta esta noche",()=>{
        const rumor=H?.hearNews(game,shop);
        if(!rumor)return;
        log(shop.keeper+": "+rumor);hud();save();
        askMenu("Rumores del barrio",rumor,
          [{label:"Tomar nota",action:()=>{}}],"NOVEDADES NOCTURNAS");
      });
   if(target.type==="clerk"){
     if(!state.met&&!socialReason){state.met=true;log("Conociste a "+shop.keeper+", encargado de "+shop.name+".");save();}
     if(state.decision){
       const follow=H?.followup(game,shop);
       if(follow){
         const labels={cover:"Pedir discreción sobre tus movimientos",introduction:"Solicitar una presentación en el barrio",
           lead:"Registrar la nueva conexión comercial",apologize:"Aclarar el malentendido",acknowledge:"Aceptar las consecuencias"};
         const options=follow.options.map(choice=>socialOption(labels[choice],()=>{
           const effect=H.resolve(game,shop,choice);
           if(!effect)return;
           if(effect.lead){
             const other=K.byId[effect.lead];
             if(other)log("Nuevo contacto mencionado: "+other.name+".");
           }
           log(effect.text);
           hud();save();
           askMenu(follow.title,effect.text,[{label:"Continuar",action:()=>{}}],"CONSECUENCIAS ENTRE NOCHES");
         }));
         options.unshift({label:"Consultar el mostrador y comprar o vender",action:()=>ECONUI.market(shop)});
         if(game.embraced)options.unshift({label:"Usar un poder sobrenatural ante el encargado",action:WORLDUI.menu});
         options.push(...shopCaseChoices(shop));
         if(REACT)options.push(...REACT.shopChoices(game,shop));
         if(REGION)options.push(...REGION.shopChoices(game,shop));
         if(H?.nightNews(game,shop))options.push(newsChoice());
         options.push({label:"Despedirte",action:()=>{}});
         askMenu(shop.keeper,follow.text+"\n\n"+(H?.districtContext(game,shop).label||""),
           options,"CONTACTO · NOCHE "+game.clock.night);
         return;
       }
       const mood=H?.mood(game,shop)||"neutral";
       const neighbors=H?.districtContext(game,shop).label||"";
       const opts=[{label:"Comprar o vender al encargado",action:()=>ECONUI.market(shop)}];
       if(game.embraced)opts.push({label:"Usar una Disciplina ante el mortal",action:WORLDUI.menu});
       opts.push(...shopCaseChoices(shop));
       if(REACT)opts.push(...REACT.shopChoices(game,shop));
       if(REGION)opts.push(...REGION.shopChoices(game,shop));
       if(H?.nightNews(game,shop))opts.push(newsChoice());
       opts.push({label:"Despedirte",action:()=>{}});
       askMenu(shop.keeper,shop.description+"\n\n"+(state.decision==="help"?
          "Te reconoce y agradece tu colaboración.":state.decision==="pressure"?
          "Aún recuerda tus amenazas y mide cada palabra.":"Recuerda tu curiosidad y evita nuevas preguntas.")+
          (mood==="hostil"?" Su actitud sigue siendo abiertamente hostil.":"")+
          (neighbors?"\n\n"+neighbors:"")+
          (game.contactIntroductions?.[shop.id]?"\n\nLlegaste con una presentación de otro contacto del distrito.":""),
        opts,"CONTACTO · "+mood.toUpperCase());return;
     }
     const localContext=H?.districtContext(game,shop).label||"";
     const inquiryOwner=game,inquiryNight=game.clock.night;
     const mask=game.embraced&&(game.character?.disciplines?.Ofuscación||0)>=3?WORLD?.maskPlan?.(game,shop.id):null;
     const difficulty=H?.inquiryDifficulty(game,shop,{memory:true})||7;
     askMenu(shop.keeper,shop.description+"\n\n"+(CITY?CITY.shopReport(game,shop)+"\n\n":"")+shop.keeper+" atiende tras el mostrador. Podés ofrecer ayuda, investigar discretamente o intentar obtener respuestas bajo presión."+
       (localContext?"\n\n"+localContext:"")+
       (game.contactIntroductions?.[shop.id]?"\n\nTraés una presentación personal.":(game.contactLeads||[]).some(item=>item.endsWith("->"+shop.id))?"\n\nConocés una referencia comercial.":""),
       [socialOption("Ofrecer ayuda y ganar confianza",()=>localAction(shop,"help")),
        socialOption("Preguntar con discreción (Percepción + Investigación · dificultad "+difficulty+")",()=>localAction(shop,"inquire")),
        ...(mask?[{label:"Máscara de las Mil Caras · consulta social · Carisma + Etiqueta (dif. "+(H?.inquiryDifficulty(game,shop)||7)+") · 1 Vitae · 9 min · fallo exposición +4"+(mask.reason?" · "+mask.reason:""),disabled:!!mask.reason,action:()=>{if(game===inquiryOwner&&game.clock.night===inquiryNight&&game.clock.minutes===mask.minute&&!WORLD.maskPlan(game,shop.id).reason)localAction(shop,"inquire",mask);}}]:[]),
        socialOption("Presionar al encargado (riesgo para la Mascarada)",()=>localAction(shop,"pressure")),
        {label:"Comprar o vender artículos",action:()=>ECONUI.market(shop)},
        ...(game.embraced?[{label:"Utilizar una Disciplina sobre este lugar",action:WORLDUI.menu}]:[]),
        ...((REACT&&REACT.shopChoices(game,shop))||[]),
        ...((REGION&&REGION.shopChoices(game,shop))||[]),
        ...shopCaseChoices(shop),
        {label:"No intervenir",action:()=>{}}],"CONTACTO SECUNDARIO");
     return;
   }
   if(!state.inspected){
     state.inspected=true;log("Revisaste el interior de "+shop.name+".");advanceClock(3);save();
   }
   const archive=target.type==="shelf"?ST.archiveObservation?.(game,"shelf"):null;
   if(archive){log(archive.text);advanceClock(archive.minutes);save();}
   askMenu(target.type==="clue"?"Objetos del mostrador":"Detalles del establecimiento",
     (target.type==="clue"?shop.description+"\n\n"+shop.rumor:shop.description+"\n\nEl mobiliario guarda huellas de actividad nocturna, pero no permite sacar conclusiones sobre quién las dejó.")+(archive?"\n\n"+archive.text:""),
     [...((REACT&&REACT.shopChoices(game,shop))||[]),
        ...((REGION&&REGION.shopChoices(game,shop))||[]),
        ...shopCaseChoices(shop),{label:"Continuar la visita",action:()=>{}}],"EXPLORACIÓN INTERIOR");
 }

 function civilFollowerMenu(){
  if(!HUNTERS?.canConfront(game,P))return false;
  askMenu("Una silueta entre los transeúntes",
   "Alguien parece mantener tu paso. No sabés quién es ni qué pretende.",
   [{label:"Pedir explicaciones con calma · Carisma + Empatía (dif. 7)",action:()=>{
     if(!HUNTERS.canConfront(game,P))return;
     const roll=dicePool("Carisma","Empatía",7);
     const events=HUNTERS.decide(game,P,"dialogue",roll.success);
     if(!events.length)return;
     for(const event of events)log(event.text);
     advanceClock(4);hud();save();
     askMenu("Una conversación inconclusa",events[0].text+
      "\n\nTirada: ["+roll.dice.join(", ")+"] · "+roll.net+" éxitos netos.",
      [{label:"Continuar",action:()=>{}}],"SEGUIMIENTO SIN IDENTIFICAR");
    }},
    {label:"Apartarlo y escapar · Fuerza + Pelea (dif. 7) · riesgo de lesión",
     disabled:(game.mechanics?.health||0)<=1,action:()=>{
     if(!HUNTERS.canConfront(game,P)||!(game.mechanics?.health>=2))return;
     const roll=dicePool("Fuerza","Pelea",7);
     const events=HUNTERS.decide(game,P,"defend",roll.success);
     if(!events.length)return;
     let impact="";
     if(!roll.success){
      // Aplicar una lesión contundente con el motor existente: armadura,
      // Fortaleza y absorción siguen las reglas habituales del personaje.
      const absorbed=TACT.soak(game,"contundente",1);
      const lost=absorbed.damage?TACT.deal(game,absorbed.damage,"contundente").amount:0;
      impact=lost?" Recibiste "+lost+" nivel de daño contundente.":
       " Conseguís absorber el golpe sin perder Salud.";
     }
     for(const event of events)log(event.text);
     // Un forcejeo público tiene coste social aun si el personaje se impone.
     exposure(roll.success?6:8,"Un forcejeo nocturno atrajo a testigos.");
     advanceClock(5);hud();save();
     askMenu("Una retirada violenta",events[0].text+impact+
      "\n\nTirada: ["+roll.dice.join(", ")+"] · "+roll.net+
      " éxitos netos. El desconocido no quedó identificado.",
      [{label:"Continuar",action:()=>{}}],"CONFRONTACIÓN CIVIL · SIN PRUEBAS");
    }},
    ...(HUNTERS.canFight(game,P)?[{label:"Defenderte ante un vigilante hostil · combate opcional",action:()=>TACTUI.streetEntry()}]:[]),
    {label:"Retirarte sin confrontar",action:()=>{
     const events=HUNTERS.decide(game,P,"withdraw");
     if(!events.length)return;
     for(const event of events)log(event.text);
     advanceClock(2);hud();save();notice(events[0].text);
    }},
    {label:"Ignorar y seguir caminando",action:()=>{}}],
   "ENCUENTRO OPCIONAL");
  return true;
 }
 function districtInteract(){
   if(!T)return;
   const found=T.nearby(game);
   if(!found){
     if(civilFollowerMenu())return;
     if(REACT?.interact(game))return;
     if(REGION?.interact(game))return;
     if(CHASE?.interact(game))return;
     if(CIV?.interact(game))return;
     if(CITY?.interact(game,visualTime))return;
     notice("Acercate a una puerta, un transeúnte, un suceso señalado o una salida.");return;
   }
   if(found.type==="map"){leaveDistrict();return;}
   if(found.type==="shop"){enterShop(found.shop);return;}
   if(found.type==="neighbour"){
     const from=game.district;
     if(ST.spatialCrossing?.(game,from,found.target,found.dir))log("Seguiste la salida peatonal hacia el Archivo Policial.");
     enterDistrict(found.target,T.arrival(found.dir,found.target,from),false);return;
   }
   if(found.type==="venue"){
     const loc=D.locations.find(l=>l.id===game.district);
     if(loc){if(loc.id==="elysee"&&!game.access.elysee)elyseeGate();else enterVenue(loc);}
     return;
   }
   if(found.type==="note"){
     const id=game.district+":"+found.detail.id;
     const seen=!!game.districtNotes[id];
     if(!seen){
       game.districtNotes[id]=true;
       log("Exploraste "+T.byId[game.district].name+": "+found.detail.title+".");
       hud();save();
     }
     const spatial=ST.spatialNote?.(game,game.district,found.detail.id);
     if(spatial){log(spatial);advanceClock(4);save();}
     const signal=VITAE?.huntSignal?.(game),warning=CITY?.hunterWarning?.(game),opts=[],owner=game,night=game.clock.night,district=game.district,note=found.detail.id;
     const current=()=>game===owner&&game.clock.night===night&&game.scene==="district"&&game.district===district&&T.nearby(game)?.detail?.id===note;
     if(warning&&!CITY.surveillanceEpisode(game)){
      opts.push({label:"Investigar la señal desconocida · 8 min",action:()=>{if(!current())return;const r=CITY.resolveSurveillance(game,"observe");if(r)askMenu("Vigilancia desconocida",r.summary,[{label:"Continuar",action:()=>{}}],"OBSERVACIÓN");}});
      opts.push({label:"Retirarte sin intervenir · 5 min",action:()=>{if(!current())return;const r=CITY.resolveSurveillance(game,"avoid");if(r)askMenu("Señal registrada",r.summary,[{label:"Continuar",action:()=>{}}],"OBSERVACIÓN");}});
     }
     const fauna=game.district==="tuneles"&&note==="desague"?SU.faunaOptions?.(game):null;
     if(fauna){opts.push(...fauna.options);const communion=CONSP?.communionOption?.(game,"start");if(communion)opts.push(communion);}
     opts.push({label:"Continuar el recorrido",action:()=>{}});
     askMenu(found.detail.title,found.detail.text+(fauna?.text?"\n\n"+fauna.text:"")+(seen?"\n\nYa observaste este rincón del barrio.":"")+(spatial?"\n\n"+spatial:"")+(signal?"\n\n"+signal.label+" · "+signal.message:"")+(warning?"\n\n"+warning+" No confirma una identidad.":""),opts,"EXPLORACIÓN · "+T.byId[game.district].name.toUpperCase());
   }
 }
 function locationAction(location){
   if(!T){if(location.id==="elysee"&&!game.access.elysee)elyseeGate();else enterVenue(location);return;}
   askMenu(location.name,location.detail+"\n\nPodés recorrer las calles del barrio, entrar al edificio o continuar por el mapa general.",
   [{label:"Explorar las calles de "+(T.byId[location.id]?.name||location.name),action:()=>enterDistrict(location.id,null,true)},
    {label:"Entrar directamente al lugar",action:()=>{
      if(location.id==="elysee"&&!game.access.elysee)elyseeGate();else enterVenue(location);
    }},
    {label:"Continuar en el mapa general",action:()=>{}}],"PARÍS · NAVEGACIÓN");
 }


 function renderSpeakerPortrait(speaker){
   if(!game)return;
   let npc=Object.values(N.byLocation).find(n=>n.name===speaker);
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="passy-anticuario"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-passy-anticuario",name:speaker,role:"Anticuaria",clan:"Humano",color:"#654454",skin:"#d1b29f",hair:"#a09a94"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="passy-conserjeria"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-passy-conserjeria",name:speaker,role:"Conserje",clan:"Humano",color:"#675261",skin:"#c4a28e",hair:"#4e403b"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="stjuly-floristeria"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-stjuly-floristeria",name:speaker,role:"Encargada de la floristería",clan:"Humano",color:"#685257",skin:"#c5a58e",hair:"#49372d"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="stjuly-cafe"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-stjuly-cafe",name:speaker,role:"Encargada del café",clan:"Humano",color:"#3e5b51",skin:"#d0aa90",hair:"#654333"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="hemeroteca-encuadernacion"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-hemeroteca-encuadernacion",name:speaker,role:"Encuadernador",clan:"Humano",color:"#665445",skin:"#c5a18e",hair:"#60514a"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="saintdenis-lavanderia"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-saintdenis-lavanderia",name:speaker,role:"Encargado de la lavandería",clan:"Humano",color:"#40566a",skin:"#a18065",hair:"#302b27"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="tuneles-electronica"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-tuneles-electronica",name:speaker,role:"Encargado de las reparaciones",clan:"Humano",color:"#4b463e",skin:"#c6a18a",hair:"#79716b"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="bastilla-estudio"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-bastilla-estudio",name:speaker,role:"Encargada del estudio",clan:"Humano",color:"#343f50",skin:"#cca38c",hair:"#613e34"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="elysee-galeria"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-elysee-galeria",name:speaker,role:"Encargada de la galería",clan:"Humano",color:"#3b3b40",skin:"#d1ae96",hair:"#47362c"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="elysee-notaria"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-elysee-notaria",name:speaker,role:"Encargado del estudio",clan:"Humano",color:"#293343",skin:"#c7ac99",hair:"#aaa9a8"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="policia-copisteria"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-policia-copisteria",name:speaker,role:"Encargado de la copistería",clan:"Humano",color:"#394755",skin:"#cfad97",hair:"#4d3a32"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="tuneles-almacen"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-tuneles-almacen",name:speaker,role:"Encargada del almacén",clan:"Humano",color:"#414750",skin:"#c4a18e",hair:"#737877"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="bastilla-bar"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-bastilla-bar",name:speaker,role:"Encargado del bar",clan:"Humano",color:"#503a31",skin:"#a67d5c",hair:"#3a352f"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="policia-cafeteria"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-policia-cafeteria",name:speaker,role:"Encargada de la cafetería",clan:"Humano",color:"#4b5057",skin:"#c7a28e",hair:"#57534e"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="saintdenis-reparaciones"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-saintdenis-reparaciones",name:speaker,role:"Mecánico del taller",clan:"Humano",color:"#4d5f70",skin:"#c8a18b",hair:"#3b3938"};
   if(!npc&&game.scene==="sidevenue"&&game.sidevenue==="hemeroteca-libreria"&&speaker===K?.byId[game.sidevenue]?.keeper)npc={id:"keeper-hemeroteca-libreria",name:speaker,role:"Encargada de la librería",clan:"Humano",color:"#746176",skin:"#caa691",hair:"#3b313b"};
   if(!npc){
     const entry=Object.entries(D.clans).find(([name,m])=>m.master===speaker);
     if(entry){
       const [clan,info]=entry;
       npc={id:"domitor-"+clan.toLowerCase(),name:info.master,clan,role:info.title,
         color:info.accent,skin:clan==="Nosferatu"?"#a6b29d":"#d0b1a4",
         hair:clan==="Tremere"?"#a39ca9":clan==="Nosferatu"?"#343b36":"#28242b"};
     }
   }
   if(!npc&&ACT?.list){const present=ACT.list(game).find(a=>a.name===speaker);if(present)npc={id:present.id,name:present.name,role:present.role,clan:present.kind==="boss"?"Brujah":"Humano",color:present.color,skin:present.skin,hair:present.hair};}
   if(npc)renderNpcPortrait(npc);
 }
 function renderNpcPortrait(npc){
   const canvas=$("npcPortrait");window.VTM_NOIR_PORTRAITS?.reset(canvas);const ctx=canvas.getContext("2d");
   const w=canvas.width,h=canvas.height;
   ctx.imageSmoothingEnabled=false;
   const p=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
   const poly=(points,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
     for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
     ctx.closePath();ctx.fill();};
   const color=npc.color||"#7d6471",skin=npc.skin||"#c9aa9c",hair=npc.hair||"#30272f";
   const isNos=npc.id==="ingrid"||npc.clan==="Nosferatu";
   const isWoman=["isabelle","ingrid","guardiana","madeleine","claire","keeper-hemeroteca-libreria","keeper-passy-anticuario","keeper-stjuly-floristeria","keeper-stjuly-cafe","keeper-policia-cafeteria","keeper-tuneles-almacen","keeper-elysee-galeria","keeper-bastilla-estudio"].includes(npc.id)||npc.id==="domitor-malkavian";
   const senior=["marcus","domitor-tremere","domitor-toreador","domitor-ventrue"].includes(npc.id);
   // Antiguo arco parisino y luz lateral para retratos de 144 x 176.
   p(0,0,w,h,"#171823");
   p(8,7,128,162,"#20202b");
   for(let i=0;i<11;i++){p(i*14-3,12,4,148,i%2?"#282630":"#2d2936");}
   p(18,28,108,118,"#38313c");p(24,32,96,111,"#1e202b");
   p(24,32,4,104,"#79666c");p(116,32,4,104,"#79666c");
   p(28,36,88,3,"#9f8977");
   p(70,35,3,108,"#645763");
   for(let i=0;i<7;i++){p((i*31+17)%135,18+(i*19)%100,3,12,"#a87a6650");}
   p(37,44,25,64,"#3f4150");p(82,44,27,64,"#4c4050");
   p(37,44,3,64,"#6b6274");p(107,44,3,64,"#6b6274");
   // Halo cálido y cenefa, sin agregar efectos dependientes de red.
   for(let i=0;i<11;i++){p(16+i*9,140,6,2,i%3?"#8b5c5b":"#bf9772");}
   p(12,151,120,25,"#161722");
   poly([[8,175],[13,136],[25,115],[48,107],[70,118],[92,108],[117,121],[132,146],[138,175]],"#15151e");
   poly([[14,175],[22,134],[39,119],[56,116],[71,128],[91,115],[113,127],[127,175]],color);
   p(21,143,7,32,"#151920");p(116,141,8,34,"#16161f");
   poly([[49,115],[71,144],[91,115],[83,112],[71,121],[58,110]],"#dec6ae");
   poly([[40,119],[59,115],[68,155],[50,144]],"#242331");
   poly([[100,118],[87,115],[73,155],[93,144]],"#22232d");
   poly([[59,119],[72,140],[85,118],[80,154],[65,154]],"#3f343c");
   p(66,136,10,6,"#b9aaa0");p(68,140,5,26,"#4e2c3f");
   // Cuello y mandíbula: hombros en escorzo; luz frontal.
   poly([[62,102],[84,102],[86,124],[70,139],[58,124]],"#9e766f");
   poly([[50,58],[61,44],[88,44],[99,62],[94,94],[83,111],[64,113],[51,96]],skin);
   poly([[87,45],[99,62],[94,94],[83,111],[75,109],[80,84]],"#a58681");
   p(55,71,4,23,"#e4c0ab");p(95,73,3,20,"#8c6263");
   p(64,88,3,12,"#aa7f76");p(76,93,5,10,"#b88b80");
   p(58,73,10,2,"#382932");p(80,73,12,2,"#342733");
   p(59,79,9,4,"#ede0ca");p(80,79,9,4,"#d6c4b2");
   p(63,80,3,3,"#293a42");p(83,80,3,3,"#27323c");
   p(60,78,7,1,"#3b2932");p(81,78,7,1,"#3b2932");
   p(68,97,8,2,"#9e736f");p(72,101,8,2,"#75525c");p(67,106,11,2,"#8f6365");
   p(57,98,3,6,"#bf9890");p(90,93,3,5,"#7f535e");
   // Peinado definido por el tipo de personaje.
   poly([[48,66],[49,49],[60,35],[84,31],[103,43],[101,62],[94,62],[92,49],[80,45],[65,50],[59,62]],hair);
   p(50,53,9,18,hair);p(92,48,9,23,hair);
   p(65,40,25,4,senior?"#b4abb0":"#50404b");
   if(isWoman){
     p(47,58,8,63,hair);p(96,55,9,61,hair);
     p(44,89,6,28,"#3a3039");p(104,89,4,24,"#292330");
     p(55,51,39,4,hair);p(58,55,12,4,hair);
     p(57,106,8,2,"#c99490");p(78,106,7,2,"#c99490");
   }
   if(senior){p(52,51,8,15,"#9e9192");p(91,53,8,10,"#99919b");p(66,45,27,4,"#7c7881");}
   if(npc.id==="lucien"){p(51,47,44,7,"#242027");p(65,108,17,3,"#433138");p(61,112,23,4,"#4b333a");}
   if(npc.id==="john"){p(46,52,10,14,"#272329");p(85,43,18,8,"#251f23");p(70,146,5,17,"#e6d6ca");p(71,151,4,14,"#526172");}
   if(npc.id==="dupont"){
     p(15,136,17,39,"#74706b");p(111,132,20,43,"#74706b");
     p(64,76,10,3,"#a58b81");p(64,95,14,3,"#ac8077");
     p(59,109,31,8,"#5c4544");p(57,113,36,3,"#4c3637");
   }
   if(isNos){
     poly([[57,46],[91,45],[97,62],[91,101],[77,110],[62,107],[52,94]],"#8f9a83");
     p(59,80,10,4,"#1f2625");p(79,79,10,4,"#1f2625");
     p(69,98,10,3,"#586c5e");p(76,63,9,4,"#7a937c");p(57,72,7,3,"#556f5c");
   }
   if(npc.id==="marcus"||npc.id==="domitor-tremere"){
     p(25,138,15,37,"#382a49");p(102,138,15,37,"#3b2d4c");
     p(68,141,7,22,"#c4ada9");p(67,146,9,4,"#69556d");
   }
   if(npc.id==="guardiana"){p(17,139,18,35,"#332b36");p(110,140,18,35,"#342b36");p(67,142,13,3,"#cfaf84");}
   if(npc.id==="isabelle"){p(20,148,26,26,"#563a60");p(97,146,25,28,"#593b62");p(68,147,11,4,"#b9a2c3");}
   // Marco y firma visual cromática del personaje.
   p(0,0,144,4,"#be9d82");p(0,172,144,4,"#be9d82");
   p(0,0,4,176,"#7c6570");p(140,0,4,176,"#7c6570");
   p(10,157,24,5,color);p(111,157,24,5,color);
   p(12,14,42,2,"#c4ac92");p(88,14,42,2,"#c4ac92");
   $("portraitClan").textContent=npc.clan.toUpperCase()+" · "+npc.role;
   $("portraitPanel").classList.remove("hidden");
   document.querySelector(".dialogue-shell")?.classList.add("has-portrait");
   window.VTM_NOIR_PORTRAITS?.paint(canvas,npc);
 }

 function offerPersonalQuest(npc){
   const arc=A.personal[npc.id];
   if(!arc||game.sideQuests[npc.id]||!npcAtVenue(npc))return;
   const owner=game;
   askMenu(arc.title,arc.offer+"\n\n"+arc.objective,[
    {label:"Aceptar el encargo personal",action:()=>{
      if(game!==owner||!npcAtVenue(npc)||game.sideQuests[npc.id])return;
      game.sideQuests[npc.id]={id:npc.id,status:"active",result:null};
      log("Nuevo encargo de "+npc.name+": "+arc.title+".");
      advanceClock(4);hud();save();
      notice("Encargo agregado al diario: "+arc.title+".");
    }},
    {label:"Todavía no aceptar",action:()=>{}}
   ],"ENCARGO PERSONAL · "+npc.name.toUpperCase());
 }
 function personalAtLocation(id){
   return Object.values(game.sideQuests).filter(sq=>sq.status==="active"&&A.personal[sq.id]?.target===id);
 }
 function resolvePersonalAtTarget(arc){
   if(game?.mechanics?.health===0){notice("Estás incapacitado. El encargo queda pendiente hasta que te recuperes.");return;}
   const quest=game.sideQuests[arc.id];
   if(!quest||quest.status!=="active"||game.scene!=="venue"||game.venue!==arc.target||game.combat?.active)return;
   const owner=game,prepared=!!quest.prepared;
   const choices=arc.options.map(option=>({
    label:option.label+" · "+option.attr+" + "+option.skill+" (dif. "+Math.max(4,option.difficulty-(prepared?1:0))+")",
    action:()=>{
     if(game!==owner||game.mechanics?.health===0||game.sideQuests[arc.id]!==quest||quest.status!=="active"||game.scene!=="venue"||game.venue!==arc.target||game.combat?.active)return;
     const dice=dicePool(option.attr,option.skill,Math.max(4,option.difficulty-(prepared?1:0)));
     const successful=dice.success;
     const result={
       success:successful,method:option.key,exposure:Math.max(0,(successful?option.exposure:option.exposure+9)-(prepared?4:0)),
       bonus:successful?option.bonus+(prepared?3:0):0,dice:dice.dice,net:dice.net,
       description:successful?option.success:option.failure
     };
     quest.result=result;quest.status="ready";
     if(result.exposure)exposure(result.exposure,"Consecuencias del encargo de "+N.byLocation[arc.origin].name+".");
     log("Completaste la investigación para "+N.byLocation[arc.origin].name+".");
     advanceClock(16);hud();save();
     askMenu("El resultado de "+arc.title,result.description+
      "\n\nTirada: ["+dice.dice.join(", ")+"] · éxitos netos "+dice.net+"."+
      "\n\nRegresá con "+N.byLocation[arc.origin].name+" para presentar el informe.",
      [{label:"Regresar con el resultado",action:()=>{}}],successful?"INVESTIGACIÓN RESUELTA":"RESULTADO COMPLICADO");
    }
   }));
   choices.push({label:"No intervenir todavía",action:()=>{}});
   askMenu(arc.title,arc.objective+"\n\n¿Cómo vas a proceder?",choices,"INVESTIGACIÓN SECUNDARIA");
 }
 function reportPersonal(npc){
   const arc=A.personal[npc.id],quest=game.sideQuests[npc.id];
   if(!arc||quest?.status!=="ready"||!npcAtVenue(npc)||!quest.result)return;
   const owner=game,result=quest.result,current=()=>game===owner&&game.sideQuests[arc.id]===quest&&quest.status==="ready"&&npcAtVenue(npc);
   const options=[
    {label:"Entregar un informe honesto",action:()=>{if(current())completePersonal(npc,arc,result,true);}},
    {label:"Exagerar tus logros · Manipulación + Subterfugio (dif. 7)",action:()=>{
      if(!current())return;
      const check=dicePool("Manipulación","Subterfugio",7);
      if(!check.success){exposure(6,"Una mentira mal construida llamó la atención.");}
      completePersonal(npc,arc,result,check.success);
    }},
    {label:"Posponer la entrega",action:()=>{}}
   ];
   askMenu("Un informe para "+npc.name,arc.report+"\n\n"+result.description,options,"FINAL DE ENCARGO");
 }
 function completePersonal(npc,arc,result,credible){
   const quest=game.sideQuests[arc.id];
   if(quest?.status!=="ready"||quest.result!==result||!npcAtVenue(npc))return;
   const excellent=result.success&&credible;
   quest.status="done";quest.reported=true;quest.reportCredible=credible;
   const honorarium=ECON.creditOnce(game,"personal:"+arc.id,excellent?42:12,"Encargo para "+npc.name);
   if(honorarium)log("Honorarios del encargo personal: +"+honorarium+" €.");
   const favor=POL.personal(game,arc.id,excellent);
   if(favor)log(npc.name+" te debe un favor político por tu servicio.");
   const factionPoints=excellent?10+result.bonus:credible?-5:-10;
   game.npcRelations[npc.id]=clamp((game.npcRelations[npc.id]||0)+(excellent?2:-1),-3,3);
   increaseFaction(arc.faction,factionPoints,"El informe de "+arc.title+".");
   if(arc.id==="lucien"){
     increaseFaction("camarilla",excellent?4:-5,"Tensión controlada en Saint-Denis.");
   }
   if(arc.id==="isabelle"){
     increaseFaction("camarilla",excellent?3:-4,"Cuidado del protocolo de Passy.");
   }
   if(arc.id==="ingrid"&&excellent)game.access.tunnelContact=true;
   if(excellent&&D.clans[game.character.clan].master===npc.name)addAppreciation(3,"Tu Domitor apreció un trabajo adicional.");
   log("Encargo personal concluido: "+arc.title+".");
   advanceClock(5);hud();save();
   askMenu(npc.name,excellent?
     "«Cumpliste con discreción. Recordaré lo que hiciste.»\n\nReputación con "+A.factions[arc.faction].name+" +"+factionPoints+".":
     "«Escuché tu informe. Tendremos que lidiar con las consecuencias.»\n\nReputación con "+A.factions[arc.faction].name+" "+factionPoints+".",
     [{label:"Continuar mi camino",action:()=>{}}],"CONSECUENCIAS POLÍTICAS");
 }
 // Un puente común para capítulos posteriores. Diario lee/activa, sólo los
 // roles físicos y el refugio habilitan las acciones de resolución.
 function postVerdictAt(){
  if(!POST)return [];
  const owner=game;
  return POST.ids.filter(id=>POST.choices(owner,id).length).map(id=>({label:POST.summary(owner,id).title,action:()=>{if(game===owner&&POST.choices(game,id).length)postVerdictMenu(id);}}));
 }
 function postVerdictMenu(id){
  const owner=game,summary=POST?.summary(owner,id),options=POST?.choices(owner,id)||[];
  if(summary?.status!=="active"||!options.length)return;
  const menuVersion=postVerdictMenu.version=(postVerdictMenu.version||0)+1;
  const voices=[...new Set(options.map(o=>o.voice).filter(Boolean))];
  const choices=options.map(o=>({label:o.label+(o.attr?" · "+o.attr+" + "+o.skill+" (dif. "+o.difficulty+")":"")+" · "+o.minutes+" min"+(o.blood?" · "+o.blood+" Vitae ("+o.power.discipline+" "+o.power.rank+")":"")+(o.reason?" · "+o.reason:""),disabled:!!o.reason,action:()=>{
   if(game!==owner||postVerdictMenu.version!==menuVersion)return;
   const fresh=POST.currentPlan(game,o);
   if(!fresh)return;
   const roll=fresh.attr?dicePool(fresh.attr,fresh.skill,fresh.difficulty):null;
   const r=POST.resolve(game,fresh,roll);if(!r)return;
   log(summary.title+": "+r.message);
   advanceClock(r.minutes);
   const feedback=(roll?"\n\nDados: ["+roll.dice.join(", ")+"] · éxitos netos "+roll.net+".":"")+(r.xp?"\nExperiencia +"+r.xp+" PX.":"")+(r.relation?"\nRelación con "+r.relationName+" +"+r.relation+".":"")+(r.blood?"\nVitae gastada: "+r.blood+".":"");
   askMenu(summary.title,r.message+feedback+(r.success?"":"\nPodés consultar otra fuente o volver otra noche."),[{label:"Continuar",action:()=>{}}],"CRÓNICA · "+(r.complete?"CIERRE":r.success?"REFERENCIA":"CONSULTA INCONCLUSA"));
  }}));
  choices.push({label:"Retirarte por ahora",action:()=>{}});
  askMenu(summary.title,voices.join("\n\n")+"\n\n"+summary.count+"/2 referencias necesarias · una tercera es opcional.",choices,"CRÓNICA");
 }
 function postVerdictJournal(root,nb){
  if(!POST)return;
  const owner=game;
  for(const id of POST.ids){
   const info=POST.summary(owner,id);if(!info)continue;
   const documented=info.status==="active"||info.status==="done";
   nb?.case("chapter:"+id,{title:info.title,kind:"Crónica",state:info.status==="done"?"closed":info.status==="available"?"available":info.status==="unavailable"?"review":"active",status:info.status==="done"?"Cerrado":info.status==="available"?"Disponible":info.status==="unavailable"?"Revisión necesaria":"En investigación",count:documented?info.count:null,target:documented?info.necessary:null,unit:"referencias necesarias",optional:documented?Math.max(0,info.sources.length-info.necessary):0,closure:info.status==="done"?info.closure:null,summary:info.message||[info.context,info.objective].filter(Boolean).join(" "),sources:documented?info.sources:null});
   const title=document.createElement("h3");title.textContent=info.title;title.dataset.notebookDuplicate="true";root.appendChild(title);
   const note=document.createElement("p");note.textContent=info.message||[info.context,info.objective].filter(Boolean).join(" ");note.dataset.notebookDuplicate="true";root.appendChild(note);
   if(info.status==="available"){
    const button=document.createElement("button");button.textContent="Abrir capítulo · "+info.title;
    button.addEventListener("click",()=>{if(game!==owner||!POST.begin(game,id))return;log("Abriste una nueva investigación: "+info.title+".");save();hud();journalModal();});root.appendChild(button);
   }else if(info.status==="active"||info.status==="done"){
    const details=document.createElement("p");details.textContent=(info.status==="done"?"Cerrado: "+(info.closure||"registro conservado")+". ":"")+info.sources.map(s=>s.label+" · "+(s.verified?"verificada. "+s.known:"pendiente")).join(" · ");if(info.sources.length&&(info.status!=="done"||info.closure))details.dataset.notebookSourceLine="true";root.appendChild(details);
    if(info.status==="active"&&["house","study","quarters"].includes(owner.scene)){
     const archive=POST.choices(owner,id).find(x=>x.kind==="closure"&&x.key==="archive");
     if(archive){const button=document.createElement("button");button.textContent="Conservar en archivo privado · "+info.title;button.disabled=!!archive.reason;if(archive.reason)button.title=archive.reason;button.addEventListener("click",()=>{if(game!==owner)return;$("journalModal").classList.add("hidden");postVerdictMenu(id);});root.appendChild(button);}
    }
   }
  }
 }
 function inspectLocationActions(location){
   const tasks=personalAtLocation(location.id);
   const q=game.activeQuest?questObj(game.activeQuest):null;
   const mainHere=!!q&&q.place===location.id&&!game.readyReport;
   const dupontHere=game.activeQuest==="archivos"&&!game.readyReport&&["policia","stjuly","hemeroteca"].includes(location.id);
   const actions=postVerdictAt();
   if(location.id==="tuneles"){const communion=CONSP?.communionOption?.(game,"finish");if(communion)actions.push(communion);}
   if(location.id==="hemeroteca"&&ST.archiveWalkReady?.(game)&&!game.conspiracy.attempts?.[game.clock.night+":prensa"]){const reason=CONSP.archiveWalkReason(game);actions.push({label:"Cotejar las ediciones observadas · Inteligencia + Academicismo · 18 min"+(reason?" · "+reason:""),disabled:!!reason,action:CONSP.archiveWalkAction(game)});}
   if(location.id==="elysee")actions.push({label:"Participar en la corte de Pierre Duvalier",action:COURTUI.page});
   if(game.embraced&&["policia","stjuly","passy","tuneles"].includes(location.id))actions.push({label:"Contrastar irregularidades documentales para la corte",action:()=>COURTUI.archive(location.id)});
   if(location.id==="saintdenis"&&POL.witnessAftermath?.(game)?.available)actions.push({label:"Los testigos de Saint-Denis · escuchar consecuencias",action:POLUI.witnessFollowup});
   for(const task of POL.tasksAt(game,location.id))actions.push({label:"Servicio político: "+task.title+(task.blocked?" · "+task.blocked:""),disabled:!!task.blocked,action:()=>POLUI.investigate(task.id)});
   if(ELI&&ELI.atPlace(game,location.id))actions.push({label:"Investigar el asesinato de Elizabeth Parker",action:ELI.menu});
   if(HCASE?.atPlace(game,location.id))actions.push({label:"Caso 03 · Los cazadores de la noche · buscar indicios",action:HCASE.menu});
   if(game.embraced)actions.push({label:"Usar una Disciplina durante la investigación",action:WORLDUI.menu});
   if(EQUIP.OFFERS[location.id])actions.push({label:"Conseguir suministros o preparar equipamiento",action:TACTUI.equipmentMenu});
   if(TACT.ENEMIES[location.id])actions.push({label:"Enfrentar físicamente una amenaza del lugar",action:()=>TACTUI.battleEntry(location.id)});
   if(ST.scenes[location.id])actions.push({label:"Resolver una situación del lugar según mi ficha",action:()=>SU.openScene(location)});
   if(dupontHere){const owner=game,night=game.clock.night,minute=game.clock.minutes;actions.push({label:"Investigar el caso Pierre Dupont",action:()=>{if(game===owner&&game.clock.night===night&&game.clock.minutes===minute&&!ST.earlyAnchorReason(game,location.id,"workfield"))researchLead(location);}});}
   else if(mainHere)actions.push({label:"Investigar el encargo de tu Domitor",action:()=>resolveStandardQuest(q)});
   for(const quest of tasks){
      const arc=A.personal[quest.id];
      actions.push({label:"Investigar: "+arc.title,action:()=>resolvePersonalAtTarget(arc)});
   }
   actions.push({label:"Examinar el lugar sin intervenir",action:()=>{
    const src=C.investigation.sources[location.id],env=N.environments[location.id];
    askMenu("Un vistazo a "+location.name,(src?.hint||env.description)+"\n\n"+location.detail,
     [{label:"Seguir explorando",action:()=>{}}],"OBSERVACIÓN");
   }});
   if(actions.length===1){actions[0].action();return;}
   askMenu("¿Qué vas a investigar?",location.name+" puede aportar información a más de un encargo.",actions,"TRABAJO DE CAMPO");
 }
 function npcState(id){
  if(!game.npcFlags[id])game.npcFlags[id]={};
  if(!Number.isFinite(game.npcRelations[id]))game.npcRelations[id]=0;
  return game.npcFlags[id];
 }
 function favorDescription(id){
  const texts={
   courtReferral:"Te expidieron una referencia que la Guardiana del Elíseo puede reconocer.",
   tunnelContact:"Disponés de un contacto en la red subterránea. (+1 dado en Callejeo)",
   brujahContact:"Tenés a quién recurrir en Bastilla. (+1 dado en Pelea)",
   sheriffWarning:"Conocés un enlace del Sheriff. (+1 dado en Política)",
   tremereReference:"Contás con una referencia Tremere. (+1 dado en Ocultismo)",
   pressContact:"Conservás el teléfono de un informante de prensa. (+1 dado en Empatía)",
   policeReference:"Tenés una referencia para consultar los archivos. (+1 dado en Investigación)",
   courtProtocol:"Aprendiste las normas de la corte. (+1 dado en Etiqueta)"
  };
  return texts[id]||"Se registró una nueva relación.";
 }
 function meetNPC(npc){
  if(!npcAtVenue(npc))return;
  const owner=game,state=npcState(npc.id);
  if(!game.knownNpcs.includes(npc.id)){
    game.knownNpcs.push(npc.id);
    log("Conociste a "+npc.name+".");
  }
  const baseTrust=npc.id==="dupont"?clamp(game.relations.dupont,-3,3):game.npcRelations[npc.id];
  const npcFaction={"ingrid":"nosferatu","lucien":"brujah","isabelle":"tremere","marcus":"tremere","john":"camarilla","guardiana":"camarilla"}[npc.id];
  const standing=npcFaction?(game.factions[npcFaction]||0):0;
  const trust=clamp(baseTrust+(standing>=20?1:standing<=-20?-1:0),-3,3);
  const opts=postVerdictAt();
  if(game.embraced&&POL.PLAYERS[npc.id])opts.push({label:"Negociar favores, deudas y servicios políticos",action:()=>POLUI.npcMenu(npc.id)});
  if(CIV?.repressionStatus?.(game)?.stage!=="quiet"&&CIV?.pressureChoices?.(game)?.length)opts.push({label:"Hablar de la tensión del dominio",action:()=>{if(game===owner&&npcAtVenue(npc))CIV.menu();}});
  if(npc.id==="guardiana")opts.push({label:"Pedir acceso a los asuntos de la corte de Pierre Duvalier",action:COURTUI.page});
  const parkerClosure=window.VTM_PARKER_POLITICS?.closureStatus?.(game);
  if(parkerClosure&&parkerClosure.stage!=="done"&&parkerClosure.place===game.venue&&ELI?.parkerClosureMenu)opts.push({label:"Hablar del cierre del expediente EP/47",action:()=>{if(game===owner&&npcAtVenue(npc))ELI.parkerClosureMenu();}});
  // La campaña usa las conversaciones con informantes presentes, no sólo el menú Acciones.
  if(CONSP&&game.conspiracy?.started&&(
     CONSP.LEADS.some(lead=>lead.act<=game.conspiracy.chapter&&lead.witness===npc.id&&lead.place===game.venue&&(!game.conspiracy.ending||CONSP.witnessReaction?.(game,lead.id)?.aftermath))||
     (npc.id==="guardiana"&&game.conspiracy.chapter===4&&!game.conspiracy.ending))){
   opts.unshift({label:npc.id==="guardiana"?
     "Presentar el dossier y deliberar sobre el futuro del Principado":
     game.conspiracy.ending?"Hablar sobre las consecuencias del Principado":"Contrastar los testimonios de la conspiración",action:CONSP.menu});
  }
  if(!state.impression){
   opts.push({label:"Presentarte con respeto · "+npc.check.attr+" + "+npc.check.skill,action:()=>{
    if(game!==owner||state.impression||!npcAtVenue(npc))return;
    state.impression=true;
    const roll=dicePool(npc.check.attr,npc.check.skill,npc.check.difficulty);
    const shift=roll.success?1:-1;
    game.npcRelations[npc.id]=clamp(game.npcRelations[npc.id]+shift,-3,3);
    if(npc.id==="dupont"){game.relations.dupont=clamp(game.relations.dupont+shift,-5,5);game.npcRelations.dupont=clamp(game.relations.dupont,-3,3);}
    log((roll.success?"Buena":"Mala")+" primera impresión ante "+npc.name+".");
    hud();save();
    askMenu("Primera impresión",roll.success?
     "La cautela inicial cede un poco. "+npc.name+" parece dispuesto a escucharte.":
     npc.rebuke,
     [{label:"Continuar",action:()=>{}}],
     "TIRADA · "+npc.check.attr+" + "+npc.check.skill+" · "+roll.dice.join(", "));
   }});
  }
  opts.push({label:"Preguntar por los rumores de París",action:()=>{
   if(!state.rumor){
    state.rumor=true;log("Rumor de "+npc.name+": "+npc.rumor);save();
   }
   askMenu("Rumores de la noche",npc.rumor,[{label:"Tomar nota",action:()=>{}}],"INFORMACIÓN");
  }});
  if(!state.aid){
   const summoned=TACT.invocationAudience?.(game,npc.id)===true;
   opts.push({label:summoned?"Solicitar una referencia en la audiencia convocada":"Solicitar una ayuda o referencia ("+(trust>=1?"confianza suficiente":"requiere confianza +1")+")",disabled:trust<1&&!summoned,action:()=>{
    if(game!==owner||!npcAtVenue(npc)||state.aid)return;
    if(summoned){if(!TACT.consumeInvocation?.(game,npc.id))return;}else if(trust<1)return;
    state.aid=true;game.access[npc.aidKey]=true;
    if(npc.id==="dupont"){game.relations.dupont=clamp(game.relations.dupont+1,-5,5);game.npcRelations.dupont=clamp(game.relations.dupont,-3,3);}
    log(npc.name+" te debe un pequeño favor.");hud();save();
    askMenu("Un favor limitado",npc.aid+"\n\n"+favorDescription(npc.aidKey),
      [{label:"Agradecer la ayuda",action:()=>{}}],"FAVOR DEBIDO");
   }});
  }
  if(npc.id==="dupont"&&game.activeQuest==="archivos"&&!game.readyReport&&game.arc.clues.length>=2){
    const caseNight=game.clock.night,caseMinute=game.clock.minutes;
    opts.unshift({label:"Confrontar a Dupont sobre sus documentos",action:()=>{if(game===owner&&game.clock.night===caseNight&&game.clock.minutes===caseMinute&&!ST.dupontConversationReason(game))confrontDupont();}});
  }
  const personal=A.personal[npc.id];
  if(personal){
    const current=game.sideQuests[npc.id];
    if(!current)opts.unshift({label:"Preguntar por un encargo personal · "+personal.title,action:()=>offerPersonalQuest(npc)});
    else if(current.status==="ready")opts.unshift({label:"Entregar el informe: "+personal.title,action:()=>reportPersonal(npc)});
    else if(current.status==="active")opts.push({label:"Repasar el encargo: "+personal.title,action:()=>{
      askMenu(personal.title,personal.objective,[{label:"Comprendido",action:()=>{}}],"ENCARGO EN CURSO");
    }});
  }
  if(npc.id==="isabelle"&&!state.stjulyWarning){
   opts.push({label:"Preguntar por la autoridad Tremere en París",action:()=>{
     if(game!==owner||state.stjulyWarning||!npcAtVenue(npc))return;
     state.stjulyWarning=true;log("Isabelle mencionó la autoridad del Regente Marcus von Württemberg.");
     save();askMenu("La casa Tremere","El Alto Regente Marcus von Württemberg mantiene un férreo control del clan. Aquí no conviene tomar partido entre sus subordinados.",
      [{label:"Comprendido",action:()=>{}}],"POLÍTICA DEL CLAN");
   }});
  }
  opts.push({label:"Despedirte",action:()=>{}});
  hud();save();
  const completed=game.sideQuests[npc.id]?.status==="done"?game.sideQuests[npc.id]:null;
  const memory=completed?(completed.result?.success&&completed.reportCredible!==false?" Recuerda el servicio que cumpliste; no es un nuevo encargo.":" Recuerda las dificultades del informe anterior."):"";
  const mood=trust>=2?"Te recibe con más disposición a escuchar.":trust<0?"Mantiene una distancia cautelosa.":"Mantiene una conversación reservada.";
  askMenu(npc.name,npc.greeting+"\n\n"+npc.role+"\n"+mood+memory+"\nRelación actual: "+trust+" (−3 a +3)",opts,
   npc.clan.toUpperCase()+" · ENCUENTRO");
 }
 function elyseeGate(){
  if(game.access.elysee){enterVenue(D.locations.find(l=>l.id==="elysee"));return;}
  const opts=[],owner=game,night=game.clock.night,origin=game.scene,originDistrict=game.district;
  const current=()=>game===owner&&game.clock.night===night&&game.scene===origin&&game.district===originDistrict&&!game.access.elysee&&!game.combat?.active;
  // Una denegación antigua sin fecha cuenta como intento de la noche actual.
  if(game.npcFlags.elyseeAttempted===true&&!Number.isInteger(game.npcFlags.elyseeAttemptNight)){game.npcFlags.elyseeAttemptNight=night;save();}
  if(game.observed.invitation||game.access.courtReferral){
   opts.push({label:game.access.courtReferral?"Presentar una recomendación reconocible":"Mostrar el documento del Domitor para verificar tu presentación",action:()=>{
    if(!current())return;
    game.access.elysee=true;log("El personal del Elíseo autorizó tu entrada.");
    hud();save();enterVenue(D.locations.find(l=>l.id==="elysee"));
   }});
  }
  if(game.npcFlags.elyseeAttemptNight!==night){
   opts.push({label:"Solicitar acceso mediante Carisma + Etiqueta (dificultad 7 · 8 min)",action:()=>{
    if(!current()||game.npcFlags.elyseeAttemptNight===night)return;
    game.npcFlags.elyseeAttempted=true;game.npcFlags.elyseeAttemptNight=night;
    const roll=dicePool("Carisma","Etiqueta",7);
    advanceClock(8);
    if(roll.success){
      game.access.elysee=true;log("Te autorizaron a entrar al Elíseo tras verificar tu presentación.");
      hud();save();enterVenue(D.locations.find(l=>l.id==="elysee"));
      notice("Tu petición fue aceptada.");
    }else{
      log("El Elíseo rechazó tu solicitud de acceso.");save();
      askMenu("Acceso denegado","No figurás en la lista. Consultá las cartas de tu residencia o ganate un contacto que pueda recomendarte. Tu solicitud quedó registrada. Podés intentar nuevamente otra noche.",
        [{label:"Retirarte",action:()=>{}}],"PROTOCOLO DE LA CORTE · DADOS "+roll.dice.join(", "));
    }
   }});
  }else opts.push({label:"Solicitud por Etiqueta · ya intentada esta noche",disabled:true,action:()=>{}});
  // Los Trasfondos alteran físicamente qué puertas puede abrir el personaje.
  for(const way of [
   {id:"influencia",trait:"Influencia",rank:2,attr:"Manipulación",skill:"Política",difficulty:6,label:"Solicitar acceso mediante Influencia institucional"},
   {id:"aliados",trait:"Aliados",rank:3,attr:"Carisma",skill:"Liderazgo",difficulty:7,label:"Presentar un aliado que responda por tu conducta"},
   {id:"fama",trait:"Fama",rank:3,attr:"Apariencia",skill:"Etiqueta",difficulty:7,label:"Usar tu notoriedad mortal para lograr una invitación"}
  ]){
   const rank=game.character.backgrounds[way.trait]||0;
   if(rank<way.rank)continue;
   const done=M.used(game,"gate:"+way.id);
   opts.push({label:way.label+" · "+way.attr+" + "+way.skill+" (dif. "+way.difficulty+")"+(done?" · agotado":""),
    disabled:done,action:()=>{
     if(!current()||M.used(game,"gate:"+way.id))return;
     M.mark(game,"gate:"+way.id);
     const roll=dicePool(way.attr,way.skill,way.difficulty);
     const risk=way.id==="fama"?(roll.success?4:12):(roll.success?0:5);
     if(risk)exposure(risk,"Solicitud de acceso al Elíseo.");
     if(roll.success){
      game.access.elysee=true;
      log("Acceso al Elíseo gracias a "+way.trait+".");
      advanceClock(8);hud();save();enterVenue(D.locations.find(l=>l.id==="elysee"));
     }else{
      increaseFaction("camarilla",-2,"La Guardiana anotó una solicitud improcedente.");
      advanceClock(8);hud();save();
      askMenu("Acceso denegado","Las credenciales no convencieron al personal. Dados: ["+roll.dice.join(", ")+"] · "+roll.net+" éxitos.",
       [{label:"Retirarte",action:()=>{}}],"ELÍSEO · TRASFONDOS");
     }
    }});
  }
  opts.push({label:"Volver a la ciudad",action:()=>{}});
  askMenu("Las puertas del Elíseo","Una guardia discreta custodia la entrada. No basta con conocer el nombre del príncipe Pierre Duvalier para presentarse ante la corte. Una presentación denegada no bloquea para siempre: podés revisar documentos de tu residencia, pedir una referencia o volver otra noche.",opts,"ACCESO RESTRINGIDO");
 }
 function resolveStandardQuest(q){
  if(game?.mechanics?.health===0){askMenu(q.title,"Estás incapacitado. El encargo queda pendiente; podés consultar tu informe, volver al refugio o buscar atención.",[{label:"Regresar",action:()=>{}}],"ENCARGO");return;}
  const owner=game,night=game.clock.night,venue=game.venue;
  const choices=[false,true].map(hard=>{const p=standardQuestPlan(game,q,hard),decision={label:hard?"Intentar una aproximación discreta":"Proceder",...p,forecast:decisionForecast(game,p.attr,p.skill,p.difficulty)};return {label:ST.decisionLabel(decision),noirDecision:decision,action:()=>{if(game===owner&&game.clock.night===night&&game.scene==="venue"&&game.venue===venue&&game.activeQuest===q.id&&!game.readyReport)questAction(q,hard);}};});
  choices.push({label:"Posponer el encargo",action:()=>{}});
  askMenu(q.title,q.summary+"\n\nTu maestro evaluará el resultado y la discreción. Ambos enfoques consumen 20 minutos. El fallo puede dejar un rastro; la cobertura existente puede reducir la exposición base mostrada. El enfoque discreto es más exigente, pero reduce ese riesgo.",choices,"OBJETIVO DEL DOMITOR");
 }
 function exposure(delta,reason){
  if(delta>0&&game.mechanics?.tokens?.cobertura>0){game.mechanics.tokens.cobertura--;delta=Math.max(0,delta-5);log("Una cobertura preparada redujo el riesgo de exposición.");}
  game.exposure=clamp(game.exposure+delta,0,100);
  if(delta>0&&CIV)CIV.exposure(game,delta,reason);
   // Un punto de cobertura ganado con la ficha amortigua una exposición peligrosa.
  if(delta)log((delta>0?"+":"")+delta+" exposición · "+reason);
  if(game.exposure>=60&&!game.flags.marquedMasquerade){
    game.flags.marquedMasquerade=true;
    increaseFaction("camarilla",-8,"Los rumores sobre tu actividad llegaron a la corte.");
  }
  const investigation=COURT.exposureReview(game);
  if(investigation)log("La corte registró rumores sobre una posible infracción de la Mascarada. Todavía no existe una condena.");
  if(game.exposure>=60)notice("Tu actividad está atrayendo miradas peligrosas.");
  hud();save();
 }
 function rememberClue(locationId,success,description,roll,method="direct",check=null){
  if(ST.earlySourceActionReason(game,locationId))return;
  const result=ST.recordEarlySource(game,locationId,method,roll);if(!result)return;
  const arc=game.arc,exposureBefore=game.exposure;
  if(result.risk)exposure(result.risk,"Tu investigación dejó un rastro.");
  const exposureDelta=Number.isFinite(exposureBefore)&&Number.isFinite(game.exposure)?game.exposure-exposureBefore:null;
  log("Pista "+(result.verified?"contrastada":"parcial")+": "+C.investigation.sources[locationId].name+". "+description);
  const extra="Tirada: "+roll.dice.join(", ")+" · Éxitos netos "+roll.net+". Tiempo: "+result.minutes+" minutos.";
  advanceClock(result.minutes);
  askMenu(result.first?"Una nueva pista":"Contraste de una referencia",description+"\n\n"+extra+"\n\nFuentes reunidas: "+arc.clues.length+" de 2 necesarias. "+(result.verified?"Esta fuente quedó contrastada.":"Retuviste una pista parcial; podés contrastarla otra noche.")+
    (arc.clues.length>=2?" Ahora podés hablar con Pierre Dupont en la hemeroteca o buscar otra fuente.":" Investigá otra fuente."),
    [{label:"Guardar esta información",action:()=>{}}],"INVESTIGACIÓN",check?{result:{outcome:result.verified?"success":"partial",verified:result.verified,narrative:description,roll,attr:check.attr,skill:check.skill,difficulty:check.difficulty,minutes:result.minutes,riskBase:result.risk,exposureDelta,next:"Fuentes reunidas: "+arc.clues.length+" de 2 necesarias. "+(result.verified?"Esta fuente quedó contrastada.":"Retuviste una pista parcial; podés contrastarla otra noche.")+(arc.clues.length>=2?" Ahora podés hablar con Pierre Dupont en la hemeroteca o buscar otra fuente.":" Investigá otra fuente.")}}:null);
  if(result.first&&result.verified)window.VTM_AMBIENT_AUDIO?.event("evidence",{intentional:true});hud();save();
 }
 function researchLead(location){
  const reason=ST.earlySourceActionReason(game,location.id),source=C.investigation.sources[location.id];if(!source)return;
  if(reason){askMenu(source.name,reason,[{label:"Regresar",action:()=>{}}],"EXPEDIENTE");return;}
  const owner=game,night=game.clock.night,minute=game.clock.minutes,paths=ST.earlySourcePaths(game,location.id),choices=[];
  for(const p of paths){
   const intentBonus=ST.nightBonus?.(game,"source:"+location.id)||0;
   const profile=diceProfile(JSON.parse(JSON.stringify(game)),p.attr,p.skill,intentBonus);
   const probability=Math.round(M.huntForecast(profile.count,p.difficulty,3).success*100);
   const decision={label:p.label,attr:p.attr,skill:p.skill,difficulty:p.difficulty,forecast:{dice:profile.count,chance:probability},minutes:p.minutes,successRisk:0,failureRisk:9};
   choices.push({label:ST.decisionLabel?.(decision)||p.label+" · "+p.attr+" + "+p.skill+" (dif. "+p.difficulty+") · "+profile.count+" dados · "+probability+"% · "+p.minutes+" min",noirDecision:decision,action:()=>{
    if(game!==owner||game.clock.night!==night||game.clock.minutes!==minute||ST.earlySourceActionReason(game,location.id)||!ST.earlySourcePaths(game,location.id).some(x=>x.id===p.id))return;
    const roll=dicePool(p.attr,p.skill,p.difficulty,ST.consumeNightBonus?.(game,"source:"+location.id)||0);
    rememberClue(location.id,roll.success,roll.success?source.success:source.failure,roll,p.id,p);
   }});
  }
  choices.push({label:"Aún no voy a arriesgarme",action:()=>{}});
  askMenu(source.name,source.hint+"\n\nSi la consulta sale mal, conservarás una referencia parcial y quedará un rastro. Podés regresar otra noche para aclararla.",choices,"BUSCAR EVIDENCIAS");
 }
 function confrontDupont(){
  if(!game||game.activeQuest!=="archivos"||game.readyReport||game.arc.outcome)return;
  if(game.mechanics?.health===0){askMenu("Pierre Dupont","Estás incapacitado. Conservás las pistas: retomá la conversación cuando te recuperes.",[{label:"Regresar",action:()=>{}}],"HEMEROTECA");return;}
  if(game.arc.clues.length<2){
    askMenu("Pierre Dupont","El periodista te estudia con cautela. Sin al menos dos pistas, no tenés argumentos suficientes para forzar una conversación útil.",
      [{label:"Seguir reuniendo pistas",action:()=>{}}],"HEMEROTECA");return;
  }
  const reason=ST.dupontConversationReason(game);
  if(reason){askMenu("Pierre Dupont",reason,[{label:"Regresar",action:()=>{}}],"HEMEROTECA · UBICACIÓN");return;}
  const owner=game,night=game.clock.night,minute=game.clock.minutes;
  const current=()=>game===owner&&game.clock.night===night&&game.clock.minutes===minute&&!ST.dupontConversationReason(game);
  if(!npcIsPresent("dupont")){const plan=A.waitPlan("dupont",game.clock);askMenu("Pierre Dupont no está presente","Volvé durante su horario de atención (noche "+plan.night+", "+String(Math.floor(plan.target/60)).padStart(2,"0")+":00) o seguí investigando.",[{label:"Esperar al periodista",action:()=>{if(current())waitForNPC(N.byLocation.hemeroteca);}},{label:"Explorar otros lugares",action:()=>{}}],"HORARIOS DE PARÍS");return;}
  const verified=game.arc.clues.filter(id=>game.arc.findings?.[id]?.quality==="verified").length;
  const difficulty=(key,a)=>Math.max(4,a.difficulty-(key==="persuade"&&verified>=2?1:0));
  const options=Object.entries(C.investigation.approaches).map(([key,a])=>({
   label:a.label+" · "+a.attr+" + "+a.skill+" (dif. "+difficulty(key,a)+") · "+Math.round(M.huntForecast(diceProfile(JSON.parse(JSON.stringify(game)),a.attr,a.skill).count,difficulty(key,a),3).success*100)+"% · 20 min"+(key==="threaten"?" · riesgo para Humanidad y Mascarada":""),
   action:()=>{
    if(!current()||!npcIsPresent("dupont"))return;
    const actualDifficulty=difficulty(key,a),roll=dicePool(a.attr,a.skill,actualDifficulty);
    const success=roll.success;
    let favor=0,rel=0,risk=0;
    if(key==="persuade"){favor=success?34:-14;rel=success?3:-1;risk=success?-3:4;}
    if(key==="steal"){favor=success?39:-17;rel=success?0:-2;risk=success?0:17;}
    if(key==="threaten"){favor=success?24:-27;rel=-3;risk=success?18:32;}
    game.relations.dupont=clamp(game.relations.dupont+rel,-5,5);
    game.npcRelations.dupont=clamp(game.relations.dupont,-3,3);
    if(risk)exposure(risk,key==="threaten"?"Amenazaste a un testigo humano.":"Se dejaron rastros durante el encuentro.");
    game.arc.outcome={approach:key,success,dice:roll.dice,detail:success?a.success:a.failure,relationDelta:rel,exposureDelta:risk};
    let moralText="";if(key==="threaten"&&ST?.moralTest){const morality=ST.moralTest(game,1);moralText=morality.degeneration?" La Conciencia no resistió: perdés un punto de Humanidad.":" Tu Conciencia resistió; conservás la Humanidad.";log(moralText.trim());}
    const detail=(success?a.success:a.failure)+" Dados: ["+roll.dice.join(", ")+"] · éxitos netos: "+roll.net+"."+moralText;
    game.readyReport={id:"archivos",success,praise:favor,detail,dice:roll.dice,net:roll.net,skill:a.skill,attribute:a.attr,difficulty:actualDifficulty};
    log("Confrontación con Pierre Dupont: "+(success?"éxito":"complicaciones")+".");
    advanceClock(20);hud();save();
    askMenu("El destino de las pruebas",detail+"\n\nAhora debés informar a tu Domitor.",
      [{label:"Regresar con los resultados",action:()=>{}}],"CONSECUENCIAS");
   }
  }));
  options.push({label:"Aplazar la confrontación",action:()=>{}});
  askMenu("Pierre Dupont","Dupont abre su carpeta y sostiene tu mirada. «¿Qué es lo que querés de mí?».\n\nTenés "+game.arc.clues.length+
   " fuentes reunidas; "+verified+" verificadas en esta investigación. "+(verified>=2?"El respaldo documental facilita negociar. ":"Las pistas parciales o antiguas permiten conversar pero no conceden esa ventaja. ")+"\n¿Qué precio estás dispuesto a pagar para proteger la Mascarada?",options,"DECISIÓN IMPORTANTE");
 }
 function enterCaseInterior(id,token){
  const p=CI?.byId(id);
  if(!p||!ELI?.portalContextReason||ELI.portalContextReason(game,id,token))return;
  game.caseReturn={scene:game.scene,venue:game.venue,district:game.district,x:game.x,y:game.y};
  game.scene=id;game.x=p.start.x;game.y=p.start.y;walkTarget=null;walkRoute=[];keys.clear();
  if(ACT)ACT.ensure(game,id,P);
  advanceClock(8);log("Entraste a "+p.title+".");hud();save();
 }
 function leaveCaseInterior(){
  const ret=game.caseReturn||{};
  if(ret.scene==="venue"&&D.locations.some(l=>l.id===ret.venue)){
    game.scene="venue";game.venue=ret.venue;if(Object.prototype.hasOwnProperty.call(ret,"district"))game.district=ret.district;
  }else if(ret.scene==="district"&&T?.byId[ret.district]){
    game.scene="district";game.district=ret.district;if(Object.prototype.hasOwnProperty.call(ret,"venue"))game.venue=ret.venue;
  }else{
    game.scene="paris";game.venue=null;
  }
  game.x=Number.isFinite(ret.x)?ret.x:game.cityPos.x;
  game.y=Number.isFinite(ret.y)?ret.y:game.cityPos.y;
  if(P&&!P.canStand(physicsScene(),game.x,game.y)){const safe=P.nearestFree(physicsScene(),game.x,game.y);game.x=safe.x;game.y=safe.y;}
  game.caseReturn=null;keys.clear();walkTarget=null;walkRoute=[];
  advanceClock(5);hud();save();
 }
 function caseAfterBattle(){
  if(!game||game.combat?.records?.bapthiste!=="won")return;
  const state=ELI?.init(game);
  if(!state||["captured","escaped"].includes(state.bapthisteOutcome))return;
  askMenu("Bapthiste ha sido reducido",
   "El Brujah está incapacitado. Derrotarlo no permite asumir que su destrucción esté autorizada. La custodia corresponde a la autoridad del Principado.",
   [{label:"Entregarlo vivo a Lord Thomas Wyndham",action:()=>{
      if(game?.combat?.records?.bapthiste!=="won"||state!==game.elizabeth||state.bapthisteOutcome)return;
      state.bapthisteOutcome="captured";
      state.history.push("Noche "+game.clock.night+": Bapthiste fue capturado con vida.");
      increaseFaction("camarilla",3,"El acusado fue entregado vivo al Sheriff.");
      log("Bapthiste está bajo custodia del Sheriff.");hud();save();
      askMenu("La custodia del Sheriff","Wyndham recibe a Bapthiste. Pierre Duvalier debe decidir sus responsabilidades y el destino del acusado.",[{label:"Continuar",action:()=>{}}],"JUSTICIA DEL PRINCIPADO");
    }},
    {label:"Retirarte sin custodiarlo",action:()=>{
      if(game?.combat?.records?.bapthiste!=="won"||state!==game.elizabeth||state.bapthisteOutcome)return;
      state.bapthisteOutcome="escaped";state.alert=Math.min(6,state.alert+1);
      state.history.push("Noche "+game.clock.night+": Bapthiste escapó después de recuperarse.");
      log("Bapthiste logró escapar después del enfrentamiento.");hud();save();
      askMenu("Un enemigo libre","El Brujah consigue escapar después de recuperar fuerzas. Las pruebas de la investigación permanecen.",[{label:"Continuar",action:()=>{}}],"CONSECUENCIAS");
    }}],"RESULTADO · BAPTHISTE");
 }
 function caseBapthisteEncounter(){
  if(game.combat?.records?.bapthiste==="won"){
    if(!game.elizabeth.bapthisteOutcome)caseAfterBattle();
    else askMenu("Refugio de Bapthiste","El encuentro ya terminó. Consultá el diario para conocer sus consecuencias.",[{label:"Continuar",action:()=>{}}],"EXPEDIENTE");
    return;
  }
  const reason=ELI.canConfront(game);
  askMenu("Bapthiste","El Brujah intenta desacreditar al Sheriff. Podés intentar una confrontación documentada, un combate o retirarte.",
    [{label:"Confrontarlo con las pruebas"+(reason?" · "+reason:""),disabled:!!reason,action:ELI.confrontation},
     {label:"Intentar reducirlo en combate"+(ELI.canBattle?.(game)?" · "+ELI.canBattle(game):""),disabled:!!ELI.canBattle?.(game),action:()=>TACTUI.battleEntry("bapthiste")},
     {label:"Retirarte y conservar el expediente · 8 min",action:()=>{if(ELI.withdrawEncounter?.(game)){advanceClock(8);save();}}}],"ENCUENTRO · BRUJAH");return;
 }
 function caseInteriorInteract(){
  const spot=CI?.nearest(game),actor=ACT?.nearby(game,37);
  if(spot?.id==="exit"&&spot.d<24){leaveCaseInterior();return;}
  const talk=()=>{if(actor.id==="bapthiste")caseBapthisteEncounter();else ACT.talk(actor.id);};
  if(actor&&spot&&spot.id!=="exit"){
   askMenu("Elegir interacción","Tenés a una persona y un objeto al alcance.",[
    {label:"Hablar con "+actor.name,action:talk},{label:"Examinar · "+spot.name,action:()=>caseInteriorObject(spot)},
    {label:"Cancelar",action:()=>{}}],"INTERACCIÓN");
   return;
  }
  if(actor){talk();return;}
  if(!spot){notice("Acercate a una pista, a una persona o a la salida.");return;}
  if(spot.id==="exit"){leaveCaseInterior();return;}
  caseInteriorObject(spot);
 }
 function caseInteriorObject(spot){
  const apartment=game.scene==="case-apartment",garage=game.scene==="case-garage";
  const known=new Set(game.elizabeth?.evidence||[]),alternatives=ELI.interiorChoices?.(game,spot.id)||[];
  const source=apartment&&spot.id==="desk"?"apartment":garage&&spot.id==="ledger"?"garage":null;
  if(source&&!ELI.canAttempt(game,source))alternatives.unshift({label:"Contrastar la fuente por investigación convencional",action:()=>ELI.investigate(source)});
  if(game.scene==="case-hideout"&&spot.id==="bapthiste"){
   if(game.combat?.records?.bapthiste==="won")caseBapthisteEncounter();
   else notice("Bapthiste se está moviendo. Acercate a él para hablar.");
   return;
  }
  const clues={
    desk:known.has("apartment")?"Ya cotejaste las notas y mensajes del apartamento. El recibo apunta a un viaje nocturno.":"Sobre el escritorio hay notas y papeles de uso personal. Todavía falta contrastarlos.",
    phone:known.has("apartment")?"Los mensajes cotejados reflejan la preocupación de Elizabeth por las visitas insistentes. No prueban el asesinato.":"El teléfono forma parte de los objetos pendientes de comprobar. Un mensaje aislado no identifica al autor de un crimen.",
    photos:"Fotografías personales muestran a Elizabeth con amigos. Era ajena al mundo de los Vástagos.",
    window:"Desde la ventana al patio podían oírse discusiones. Un vecino podría aportar información.",
    car:known.has("mathieu")?"Tenés una descripción parcial de Mathieu para comparar con el vehículo. No basta para incriminar a nadie.":"El vehículo debe cotejarse con las referencias del caso; no podés atribuirle un recorrido sin contrastarlo.",
    ledger:"Los registros del garaje requieren ser contrastados con otros testimonios.",
    camera:"La cámara apunta al acceso de servicio. Sin una cadena documental, no prueba quién ordenó el asesinato.",
    service:"El acceso de servicio conecta con el exterior. No sabés qué uso tuvo durante los hechos.",
    documents:"Quedan documentos sobre comunicaciones y visitas. No prueban por sí solos quién organizó el asesinato.",
    escape:"Una ruta de retirada permite escapar del refugio sin utilizar la puerta principal."
  };
  if(!game.elizabeth.spotsSeen)game.elizabeth.spotsSeen=[];
  const key=game.scene+":"+spot.id;
  if(!game.elizabeth.spotsSeen.includes(key)){
    game.elizabeth.spotsSeen.push(key);log("Examinaste "+spot.name+".");save();
  }
  askMenu(spot.name,clues[spot.id]||"No encontrás nada concluyente.",
   [...alternatives,{label:"Seguir investigando",action:()=>{}}],"EXPEDIENTE · OBJETO");
 }
 function enterVenue(location){
   game.venueReturn=game.scene==="district"?{scene:"district",district:game.district,x:game.x,y:game.y}:null;
   game.venue=location.id;if(game.scene==="paris")game.cityPos={x:game.x,y:game.y};game.scene="venue";const room=pilotRoom();game.x=room?.spawn?.x??240;game.y=room?.spawn?.y??237;if(room&&P){const safe=P.nearestFree(physicsScene(),game.x,game.y);game.x=safe.x;game.y=safe.y;}walkTarget=null;walkRoute=[];
   if(!game.arc.visited.includes(location.id))game.arc.visited.push(location.id);
   log("Visitaste "+location.name+".");
   const beauty=VITAE?.observeBeauty(game);
   advanceClock(12+(beauty?.lost||0));hud();save();
 }
 function venueInteract(){
  const npc=N.byLocation[game.venue],env=N.environments[game.venue];
  const location=D.locations.find(l=>l.id===game.venue);
  const interaction=N.nearby(game);
  if(interaction?.role==="exit"){
   const ret=game.venueReturn;
   if(ret?.scene==="district"&&T?.byId[ret.district]){
     game.scene="district";game.district=ret.district;
     game.x=ret.x;game.y=ret.y;
     if(P){const safe=P.nearestFree(physicsScene()||"district",game.x,game.y);game.x=safe.x;game.y=safe.y;}
   }else{
     game.scene="paris";game.x=game.cityPos.x;game.y=game.cityPos.y;
   }
   game.venue=null;game.venueReturn=null;walkTarget=null;walkRoute=[];keys.clear();
   advanceClock(5);hud();save();return;
  }
  if(interaction?.role==="workfield"){
   inspectLocationActions(location);return;
  }
  if(interaction?.role==="npc"){
   if(npcIsPresent(npc.id)){meetNPC(npc);}
   else {const plan=A.waitPlan?.(npc.id,game.clock),owner=game,night=game.clock.night,minute=game.clock.minutes;
     askMenu("Ahora no está "+npc.name,
     "Son las "+formatClock()+". "+npc.name+" vuelve a las "+String(A.schedules[npc.id].start).padStart(2,"0")+":00 de la noche "+plan?.night+". "+(plan?.nextNight?"Esperar implica dejar transcurrir otra noche"+(game.embraced?" y consumir Vitae":"")+". Los encargos y obligaciones siguen su curso.":"Podés esperar "+plan?.minutes+" minutos sin cambiar de noche.")+" También podés explorar por tu cuenta.",
     [{label:"Esperar hasta su llegada",action:()=>{if(npc.id!=="dupont"||game===owner&&game.clock.night===night&&game.clock.minutes===minute&&!ST.earlyAnchorReason(game,"hemeroteca","npc"))waitForNPC(npc);}},
      {label:"Explorar por tu cuenta",action:()=>{}}],"HORARIOS DE PARÍS");}
   return;
  }
  if(interaction?.role==="display"){
   const key="inspect_"+game.venue;
   if(!game.flags[key]){game.flags[key]=true;log("Examinaste "+location.name+".");save();}
   const archive=ST.archiveObservation?.(game,"display");if(archive){log(archive.text);advanceClock(archive.minutes);save();}
   const signal=VITAE?.huntSignal?.(game),huntReason=VITAE?.huntAccess?.(game),opts=[];
   if(signal){opts.push({label:"Consultar la caza del lugar"+(huntReason?" · "+huntReason:""),disabled:!!huntReason,action:traitsHunt});opts.push({label:"Consultar la Sangre y la Bestia",action:VITAE.menu});}
   opts.push({label:"Continuar explorando",action:()=>{}});
   askMenu("Detalles del lugar",env.description+"\n\n"+location.detail+(archive?"\n\n"+archive.text:"")+(signal?"\n\n"+signal.label+" · "+signal.message:""),opts,"OBSERVACIÓN");return;
  }
  notice("Acercate al personaje, examiná los objetos o regresá por la salida.");
 }
 function reportQuest(){
  if(!game?.readyReport||game.readyReport.id!==game.activeQuest)return;
  const service=domitorServiceContext();if(service.reason){notice(service.reason);return;}
  const r=game.readyReport,owner=game,expectedIndex=game.questIndex,master=D.clans[game.character.clan].master;
  const current=()=>game===owner&&game.questIndex===expectedIndex&&game.readyReport===r&&game.activeQuest===r.id;
  const learning=window.VTM_MAIN_LEARNING?.describe(game,r)||"";
  askMenu("Tu informe al Domitor",master+": «"+D.domitorDialogue[game.character.clan].report+"»\n\n"+r.detail+(learning?"\n\n"+learning:"")+"\n\n¿Cómo presentarás tu informe?",
    [domitorServiceOption(service,"Informar con honestidad (aprecio "+(r.praise>=0?"+":"")+r.praise+")",()=>{if(current())endQuest(r.praise,"Presentaste un informe veraz.","honest");}),
     domitorServiceOption(service,"Disimular las dificultades (arriesgado)",()=>{
      if(!current())return;
      const test=dicePool("Manipulación","Subterfugio",7),n=test.success?Math.round(r.praise*.7)-2:-19;
      const detail="Tu versión "+(test.success?"resultó convincente.":"fue cuestionada.")+" Dados: "+test.dice.join(", ")+".";
      endQuest(n,detail,"conceal");
     })],"INFORME FINAL");
 }
 function endQuest(points,reason,reportChoice=null){
  if(!game?.readyReport||domitorServiceReason()||game.readyReport.id!==game.activeQuest)return;
  const last=game.readyReport.id;
  if(reportChoice)ST.recordMentorReport?.(game,reportChoice,game.readyReport.success);
  const learning=window.VTM_MAIN_LEARNING?.settle(game,game.readyReport);
  if(learning?.points)log("Aprendizaje del servicio: +"+learning.points+" PX.");
  if(last){const honorarium=ECON.creditOnce(game,"main:"+game.questIndex+":"+last,points>=0?30:10,"Servicio para el Domitor");if(honorarium)log("Compensación por el encargo: +"+honorarium+" €.");}
  game.activeQuest=null;game.readyReport=null;game.questIndex++;addAppreciation(points,reason);
  const nextService=domitorServiceContext();
  askMenu("Una sentencia del maestro",reason+(learning?.points?"\n\nAprendizaje +"+learning.points+" PX · disponibles "+game.story.xp+".":"")+(game.appreciation>=100&&!game.embraced?"\n\nHas ganado su favor. El Abrazo es ahora una posibilidad, nunca una obligación.":"\n\nTodavía quedan pruebas por superar."),
    [game.appreciation>=100&&!game.embraced?domitorServiceOption(nextService,"Hablar del Abrazo",offerEmbrace):{label:"Continuar mi servicio",action:()=>{}}],"APRECIO "+game.appreciation+" / 100");
  save();
 }
 function offerEmbrace(){
  if(!game||game.appreciation<100||game.embraced)return;
  const service=domitorServiceContext();if(service.reason){notice(service.reason);return;}
  const m=D.clans[game.character.clan].master;
  askMenu("El precio de la eternidad",m+" ha preparado una ceremonia privada. Aceptar significará dejar atrás tu vida mortal y entrar en el clan "+game.character.clan+". La decisión será irreversible para este personaje. Cada despertar consumirá Vitae; la Bestia, la debilidad de tu clan y la Mascarada condicionarán tus decisiones. Podrás elegir tres círculos entre "+ST.clanPowers(game).join(", ")+". Si todavía no querés aceptar, podés seguir sirviendo como ghoul.",
  [domitorServiceOption(service,"Acepto el Abrazo y sus consecuencias",()=>{
    if(game.appreciation<100||game.embraced)return;
    game.embraced=true;embraceFxUntil=visualTime+4;game.character.disciplines={};game.character.status="Vástago";
    M.init(game).blood=10;
    ST.beginInitialDisciplines(game);
    const vitae=VITAE?.init(game);if(vitae)vitae.lastNight=game.clock.night;
    log("Recibiste el Abrazo. Ya pertenecés al clan "+game.character.clan+".");
    save();hud();disciplineCeremony();
   }),
   domitorServiceOption(service,"Rechazo por ahora. Conservaré mi condición de ghoul",()=>{if(game.appreciation<100||game.embraced)return;log("Pospusiste el Abrazo. Tu Domitor sigue aguardando tu decisión.");save();})],"CEREMONIA DEL ABRAZO");
 }
 function disciplineCeremony(){
  if(!game||!ST.initialDisciplinesPending(game))return;
  const owner=game,available=ST.clanPowers(game);
  const make=()=>{
   if(game!==owner)return;
   const state=ST.disciplineDraft(game);if(!state)return;
   const spent=Object.values(state.draft).reduce((a,b)=>a+b,0),options=[];
   for(const name of available){
    const rank=state.draft[name]||0,next=TACT.POWERS[name]?.[rank];
    options.push({label:"Añadir 1 · "+name+" "+rank+" → "+(rank+1)+(next?" · "+next[0]+" · "+next[2]+" Sangre":""),disabled:spent>=3||rank>=3,
     action:()=>{if(game===owner&&ST.editInitialDiscipline(game,name,1)){save();make();}}});
    if(rank>0)options.push({label:"Quitar 1 · "+name+" "+rank+" → "+(rank-1),action:()=>{if(game===owner&&ST.editInitialDiscipline(game,name,-1)){save();make();}}});
   }
   options.push({label:"Reiniciar distribución",action:()=>{if(game===owner&&ST.resetInitialDisciplines(game)){save();make();}}});
   options.push({label:"Confirmar Disciplinas y continuar",disabled:spent!==3,action:()=>{
    if(game!==owner||!ST.commitInitialDisciplines(game))return;
    log("Completaste la asignación inicial de Disciplinas.");save();hud();notice("Sos un Vástago del clan "+game.character.clan+".");
   }});
   const weakness=VITAE?.CANON?.[game.character.clan]||"Cada clan tiene obligaciones y limitaciones propias.";
   askMenu("Primeros dones de la sangre","Distribuí tres círculos entre "+available.join(", ")+". Hasta confirmar, el borrador guarda tu elección sin adquirir poderes. Después podrás progresar con PX.\n\nDebilidad del clan: "+weakness+
    "\n\nCírculos asignados: "+spent+"/3. Los costes indicados corresponden a las acciones del juego; Potencia y Fortaleza son pasivas en combate.",options,"EL ABRAZO · CLAN "+game.character.clan.toUpperCase());
  };make();
 }

 function interact(){
  if(!game||overlayOpen())return;
  if(ST.initialDisciplinesPending(game)){disciplineCeremony();return;}
  if(game.combat?.active){TACTUI.battleMenu();return;}
  const room=game.scene;
  if(CI?.byId(room)){caseInteriorInteract();return;}
  if(room==="venue"){venueInteract();return;}
  if(room==="sidevenue"){shopInteract();return;}
  if(room==="district"){districtInteract();return;}
  if(["house","study","quarters"].includes(room)){
   if(room==="house"){
    if(Math.hypot(game.x-240,game.y-98)<62){speak();return;}
    if(Math.hypot(game.x-240,game.y-269)<45){
      stopWalking();game.scene="paris";game.x=46;game.y=267;notice("La noche de París te espera.");hud();save();return;
    }
    if(Math.hypot(game.x-44,game.y-233)<47){changeRoom("study");return;}
    if(Math.hypot(game.x-436,game.y-233)<47){changeRoom("quarters");return;}
   }else if(residenceExitNear()){changeRoom("house");return;}
   const objects=residenceObjects(room);
   const nearby=objects.map(o=>({item:o,d:Math.hypot(game.x-o.x,game.y-o.y)})).sort((a,b)=>a.d-b.d)[0];
   if(nearby&&nearby.d<52){const ep=window.VTM_PARKER_POLITICS?.closureStatus?.(game);if(ep?.stage==="court"&&ep.available&&["journal","dossier"].includes(nearby.item.id)){askMenu(nearby.item.title,"Podés conservar aquí el cierre del EP/47 o continuar examinando el objeto.",[{label:"Registrar el cierre EP/47",action:ELI.parkerClosureMenu},{label:"Examinar el objeto",action:()=>observeObject(nearby.item)}],"REFUGIO");return;}observeObject(nearby.item);return;}
   notice(room==="house"?"Acercate al maestro, una puerta o un objeto señalado.":"Examiná los objetos o volvé al salón por la puerta.");
   return;
  }
  if(room==="paris"){
   if(Math.hypot(game.x-46,game.y-269)<44){
    stopWalking();game.scene="house";game.x=240;game.y=232;hud();save();notice("Regresaste a la residencia.");return;
   }
   let nearest=null,best=999;
   for(const location of D.locations){
    const x=(location.x+location.w/2)/2.1,y=(location.y+location.h/2)/2;
    const d=Math.hypot(game.x-x,game.y-y);
    if(d<best){best=d;nearest=location;}
   }
   if(nearest&&best<43){locationAction(nearest);return;}
   if(B){
     const spot=B.nearestStreetPoint(game.x,game.y,25);
     if(spot){
       game.flags=game.flags||{};
       const key="street:"+spot.id,already=!!game.flags[key];
       if(!already){
         game.flags[key]=true;
         log("Exploraste las calles: "+spot.title+".");
         save();
       }
       askMenu(spot.title,spot.description+(already?"\n\nYa examinaste este rincón de París.":""),
         [{label:"Continuar mi recorrido",action:()=>{}}],"ECOS DE LA CIUDAD");
       return;
     }
   }
   notice("Acercate a alguno de los lugares del mapa.");
  }
 }
 function changeRoom(name){
  stopWalking();game.scene=name;const room=pilotRoom();game.x=room?.spawn?.x??240;game.y=room?.spawn?.y??(name==="house"?222:name==="study"?260:238);if(P&&room){const safe=P.nearestFree(physicsScene(),game.x,game.y);game.x=safe.x;game.y=safe.y;}hud();save();
  const r=C.residences[game.character.clan];
  notice(name==="study"?r.study:name==="quarters"?r.quarters:"Regresaste al salón.");
 }
 function observeObject(obj){
   const clan=game.character.clan,r=C.residences[clan],already=!!game.observed[obj.id],text=r.objects[obj.id];
   if(!already){game.observed[obj.id]=true;log("Observaste: "+obj.title+".");save();}
   const bonus=obj.id==="dossier"&&game.activeQuest==="archivos"?"\n\nUna referencia al periodista Pierre Dupont confirma que el encargo es delicado.":obj.id==="journal"?"\n\nLos sirvientes parecen conocer detalles que no aparecen en los documentos oficiales.":"";
   askMenu(obj.title,text+bonus+(already?"\n\nYa examinaste este objeto.":""),
     [{label:"Memorizar y continuar",action:()=>{}}],"OBJETO EXAMINABLE");
 }
 function pixel(x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));}
 function tileBackground(seed){
  pixel(0,0,480,300,seed);
  for(let y=0;y<300;y+=16)for(let x=0;x<480;x+=16){
   pixel(x,y,15,15,((x/16+y/16)%4===0)?"#342b36":"#2d2831");
   if((x+y)%7===0)pixel(x+4,y+7,3,1,"#4b3b48");
  }
 }
 function portrait(x,y,type,accent){
  if(G){
    const npc=type==="master"&&game.scene==="venue"?N.byLocation[game.venue]:null;
    G.character(g,x,y,{master:type==="master",npc,clan:npc?.clan||game.character.clan,
      embraced:!!game.embraced,facing:type==="player"?(game.facing||"down"):"down",
      walking:type==="player"&&!!game.walking,cycle:game.walkCycle||0,time:visualTime,
      mapScale:game.scene==="paris",districtScale:game.scene==="district",streetScale:pilotStreet(),groundAnchor:!!pilotRoom()||(type==="player"&&(game.scene==="case-garage"||(game.scene==="house"&&(game.character.clan==="Toreador"||game.character.clan==="Ventrue"||game.character.clan==="Tremere")))),interiorScale:["house","study","quarters","venue"].includes(game.scene)||!!CI?.byId(game.scene),seated:type==="master"&&game.scene==="house"&&window.VTM_NOIR_INTERIORS?.status(game.character.clan+":house")==="ready",
      appearance:type==="player"?game.character.appearance:null});
    return;
  }
  pixel(x-9,y+5,18,19,type==="master"?"#181722":"#50565c");pixel(x-13,y+10,5,12,type==="master"?"#272431":"#4b5457");
  pixel(x+8,y+10,5,12,type==="master"?"#28232b":"#4f5458");
  pixel(x-5,y-10,10,12,type==="master"?"#c9b6a8":"#c1a389");
  pixel(x-6,y-15,12,6,type==="master"?"#18181f":"#2a252b");
  pixel(x-6,y+8,12,9,accent);
  pixel(x-3,y-7,2,2,"#161016");pixel(x+3,y-7,2,2,"#161016");
  if(type==="master"){pixel(x-14,y+19,28,4,"#15121b");pixel(x-7,y+23,6,3,"#14131a");pixel(x+2,y+23,6,3,"#14131a");}
  else{pixel(x-7,y+22,6,5,"#222128");pixel(x+2,y+22,6,5,"#222128");}
 }

 function drawHouse(){drawResidence(game.scene);}
 function drawResidence(room){
  if(G){
    G.drawResidence(g,room,game.character.clan,C,game,visualTime,effectsEnabled);
    if(room==="house")portrait(240,98,"master",D.clans[game.character.clan].accent);
    portrait(game.x,game.y,"player",game.embraced?"#9c505e":"#8a8a74");
    return;
  }
  const info=C.residences[game.character.clan],walls=info.wall,floor=info.floor,metal=info.metal,wood=info.furniture;
  pixel(0,0,480,300,"#0f0e15");
  // Mosaico de piedra / tablones, con grano pixelado.
  for(let y=30;y<300;y+=18)for(let x=4;x<480;x+=28){
   pixel(x,y,27,17,floor);pixel(x+2,y+1,23,1,"#30252f");
   if((x*7+y*3)%5===0)pixel(x+5,y+9,3,2,"#695361");
  }
  pixel(0,0,480,40,walls);pixel(0,35,480,5,metal);
  pixel(0,0,15,300,walls);pixel(465,0,15,300,walls);
  for(let x=22;x<475;x+=73){pixel(x,0,9,220,"#16131c");pixel(x+2,0,3,212,wood);pixel(x-6,38,21,6,metal);}
  // Ventanas arqueadas y reflejos
  for(const x of [72,361]){
    pixel(x-22,42,49,74,"#211925");pixel(x-17,47,39,64,"#5c586b");
    pixel(x-13,51,31,56,room==="study"?"#5a5369":"#53536a");
    pixel(x+2,51,3,57,metal);pixel(x-13,78,31,3,metal);
    pixel(x-9,55,6,19,"#8d8191");pixel(x+9,85,5,13,"#73627d");
    pixel(x-27,109,60,7,wood);
  }
  // Alfombra y baldosas: color de cada clan.
  pixel(142,175,196,100,info.rug);pixel(151,181,178,87,"#211b27");pixel(159,187,162,75,info.rug);
  for(let y=195;y<259;y+=13)for(let x=172;x<307;x+=21){pixel(x,y,8,3,"#d2b89b66");}
  // Luminarias de pared
  for(const x of [22,453]){
   pixel(x-6,99,12,5,"#201b22");pixel(x-2,89,5,14,metal);
   pixel(x-5,82,11,8,"#e0b36f");pixel(x-2,79,5,4,"#f0db9e");
   pixel(x-12,81,24,24,"#e8b77618");
  }
  if(room==="house"){
   // Trono discreto del maestro.
   pixel(196,64,88,63,wood);pixel(203,55,74,49,"#231d29");pixel(209,66,62,29,info.rug);
   pixel(183,103,22,33,metal);pixel(275,103,22,33,metal);
   pixel(169,146,142,58,wood);pixel(177,153,126,12,"#b08c78");pixel(185,166,110,32,"#352530");
   pixel(23,145,121,65,wood);pixel(28,151,109,51,"#382932");
   pixel(338,131,114,70,wood);pixel(345,137,100,56,"#42333d");
   // Libro antiguo, mapa o carta interactiva sobre una mesa.
   pixel(81,144,58,24,"#b2a094");pixel(87,148,46,16,"#e5d4ae");
   pixel(87,151,46,2,"#7b4a4b");
   pixel(336,128,58,45,"#9e7c72");pixel(342,132,46,36,"#4b3b42");
   pixel(348,137,34,26,"#d8bb9b");pixel(353,139,24,22,"#43323e");
   portrait(240,98,"master",D.clans[game.character.clan].accent);
   textPixel("DOMITOR",240,51,"#e4c7ae",9,"center");
   // Puertas laterales y principal.
   pixel(15,215,28,42,"#160e16");pixel(19,220,20,34,"#6a4b53");
   pixel(437,215,28,42,"#160e16");pixel(440,220,21,34,"#6a4b53");
   pixel(209,267,62,33,"#160d18");pixel(217,269,46,31,wood);
   textPixel("DESPACHO",34,213,8,"#ddbf9e","left");
   textPixel("HABITACIONES",449,212,8,"#ddbf9e","right");
   textPixel("PARÍS",240,290,"#f1d1af",9,"center");
  }else if(room==="study"){
   // Estantes y archivo del maestro.
   for(const x of [49,317]){
    pixel(x,112,115,70,wood);pixel(x+5,118,105,58,"#241b28");
    for(let yy=123;yy<170;yy+=20)for(let xx=x+9;xx<x+101;xx+=8){
     const c=(xx+yy)%3;pixel(xx,yy,6,15,["#816973","#9d7c64","#696884"][c]);
    }
    pixel(x+4,138,107,3,metal);pixel(x+4,163,107,3,metal);
   }
   pixel(187,196,106,42,wood);pixel(196,199,90,32,"#997868");
   pixel(207,206,64,18,"#d9c1a0");pixel(223,208,30,14,"#63566e");
   pixel(118,121,55,39,"#d2ae86");pixel(128,126,34,28,"#e2cfb3");pixel(133,131,10,2,"#504659");
   pixel(316,127,46,40,"#24202a");pixel(324,133,30,22,metal);pixel(339,138,4,6,"#1d161b");
   textPixel(info.study.toUpperCase(),240,22,metal,12,"center");
   pixel(212,267,56,33,"#160d18");pixel(220,269,40,28,wood);textPixel("SALÓN",240,291,"#f0d1b4",9,"center");
  }else{
   // Cuartos privados: cama, baúl, espejo, mesa de lectura.
   pixel(47,118,136,78,wood);pixel(53,124,124,66,"#ded0b7");pixel(60,130,44,28,"#a1a09e");
   pixel(290,113,133,74,wood);pixel(298,122,117,56,"#6c515d");
   pixel(303,126,107,47,"#b5aa98");pixel(330,130,60,32,"#d9c9b0");
   pixel(113,117,57,32,"#5e483d");pixel(119,121,45,23,"#a17e65");
   pixel(304,130,58,22,"#e0cab2");pixel(315,133,37,14,"#534451");
   pixel(219,74,46,51,metal);pixel(225,80,34,39,"#584960");pixel(231,84,21,31,"#78849d");
   textPixel(info.quarters.toUpperCase(),240,22,metal,12,"center");
   pixel(212,267,56,33,"#160d18");pixel(220,269,40,28,wood);textPixel("SALÓN",240,291,"#f0d1b4",9,"center");
  }
  const items=residenceObjects(room);
  for(const item of items){
   const seen=game.observed[item.id];
   pixel(item.x-4,item.y-35,8,8,seen?"#829b7b":"#e3bd75");
   textPixel(seen?"✓":"?",item.x,item.y-28,"#171420",8,"center");
  }
  portrait(game.x,game.y,"player",game.embraced?"#9c505e":"#9a9b83");
  pixel(0,0,480,3,metal);
 }
 function drawVenue(){
  if(G){
    const npc=N.byLocation[game.venue];
    G.drawVenue(g,game.venue,N,game,visualTime,effectsEnabled);
    const room=pilotRoom(),pos=room?.anchors?.npc||{x:240,y:104};
    if(B&&!room)B.interior(g,game.venue,visualTime,game,effectsEnabled);
    if(npc&&npcIsPresent(npc.id))portrait(pos.x,pos.y,"master",npc.color);
    else {if(!room)pixel(216,96,48,25,"#332b36");textPixel("AUSENTE",pos.x,pos.y-14,"#d0a2a0",9,"center");}
    portrait(game.x,game.y,"player",game.embraced?"#a65164":"#8fa2a0");
    return;
  }
  const location=D.locations.find(l=>l.id===game.venue);
  const npc=N.byLocation[game.venue],env=N.environments[game.venue];
  if(!location||!env){pixel(0,0,480,300,"#1a1820");return;}
  pixel(0,0,480,300,env.room);
  // Piso de piedra y reflejos de la iluminación nocturna.
  for(let y=42;y<300;y+=18)for(let x=16;x<461;x+=30){
    pixel(x,y,29,17,(x+y)%3===0?"#40353f":"#342d38");
    pixel(x+3,y+3,19,1,"#5d4a55");
  }
  pixel(0,0,480,40,env.room);pixel(0,38,480,5,env.accent);
  pixel(0,41,18,259,"#201823");pixel(462,41,18,259,"#201823");
  for(let x=25;x<460;x+=84){pixel(x,65,15,136,"#211a27");pixel(x+3,67,7,126,env.accent);}
  // Los salones tienen ventanas y vitrinas; los túneles, conductos.
  for(const x of [86,345]){
    pixel(x-34,69,68,80,"#584751");pixel(x-27,77,54,66,"#231f2c");
    pixel(x-20,82,40,53,game.venue==="tuneles"?"#283d3e":"#4d5367");
    pixel(x-2,82,4,53,"#9b857e");pixel(x-20,107,40,3,"#9b857e");
  }
  // Mesa del archivo, legajos y puntos de interacción.
  pixel(50,162,160,73,"#231c27");pixel(61,166,139,62,env.accent);
  pixel(72,172,116,49,"#53434c");
  for(let i=0;i<5;i++){pixel(80+i*20,179,15,28,"#b1a091");pixel(83+i*20,182,7,2,"#665866");}
  pixel(303,148,132,81,"#241d29");pixel(309,156,119,68,"#6a525b");
  pixel(317,165,100,48,"#342732");
  if(env.object==="barra"){
   for(let i=0;i<8;i++)pixel(323+i*11,162,5,26,i%2?"#d5ae84":"#89949c");
  }else if(env.object==="terminal"){
   pixel(340,169,58,35,"#171b26");pixel(346,175,46,22,"#4d7e70");pixel(355,185,27,3,"#a6be9c");
  }else if(env.object==="estatua"){
   pixel(349,166,35,45,"#d2bda8");pixel(338,201,58,10,"#a38f85");pixel(359,153,15,17,"#e3d0b8");
  }else if(env.object==="calle"){
   pixel(320,175,93,15,"#222831");pixel(350,149,7,29,"#a69d9c");pixel(343,140,20,9,"#e6bf81");
  }else{
   pixel(337,167,61,38,"#d1bca5");pixel(350,173,39,26,"#65505a");
  }
  textPixel("EXAMINAR",130,138,"#ebd7b1",9,"center");
  textPixel("OBSERVAR",366,132,"#dbc0b0",9,"center");
  // Sprite distinguible por el atuendo y la paleta del PNJ.
  if(npcIsPresent(npc.id)){
    portrait(240,104,"master",npc.color);
    pixel(238,93,5,3,npc.hair);pixel(235,90,11,4,npc.hair);
    pixel(236,101,3,2,npc.skin);pixel(243,101,3,2,npc.skin);
    if(["isabelle","guardiana","marcus"].includes(npc.id)){pixel(229,110,6,11,"#c9a885");pixel(246,110,6,11,"#c9a885");}
    textPixel(npc.name.toUpperCase(),240,66,"#f3dcb4",Math.min(9,480/(npc.name.length+12)),"center");
  }else{
    pixel(219,113,42,9,"#55404b");pixel(223,99,34,15,"#2c222f");
    textPixel("AUSENTE",240,67,"#d1a7a3",9,"center");
  }
  pixel(207,265,66,35,"#19141f");pixel(216,271,48,29,env.accent);
  textPixel("SALIR",240,286,"#f0d3b1",9,"center");
  portrait(game.x,game.y,"player",game.embraced?"#ac5f6c":"#889b98");
  textPixel(env.label.toUpperCase(),240,24,"#f1d7bd",12,"center");
 }
 function textPixel(t,x,y,color,size,align){g.font="bold "+(size||9)+"px monospace";g.fillStyle=color;g.textAlign=align||"left";g.fillText(t,x,y);}
 function drawShop(){
   if(!K)return;
   const shop=K.byId[game.sidevenue];if(!shop)return;
   const room=pilotRoom(),keeper=room?.clerk||room?.npc||room?.keeper||{x:240,y:104};K.draw(g,game,visualTime,effectsEnabled);
   if(!room)window.VTM_ART_POLISH?.shop(g,shop.kind,visualTime,effectsEnabled);
   if(CITY)CITY.shopDraw(g,game,visualTime);
   if(G){
     G.character(g,keeper.x,keeper.y,{npc:{id:"keeper-"+shop.id,name:shop.keeper,color:"#746176",skin:"#caa691",hair:"#3b313b"},clan:"Toreador",groundAnchor:!!room,facing:"down",walking:false});
   }
   portrait(game.x,game.y,"player",game.embraced?"#a65164":"#8fa2a0");
 }
 function drawDistrict(){
   if(!T){drawParis();return;}
   T.draw(g,game,visualTime,effectsEnabled);
   if(game.district==="tuneles")window.VTM_NOIR_FAUNA?.draw(g,ST.faunaView?.(game,{time:visualTime,fx:effectsEnabled}),{time:visualTime,fx:effectsEnabled});
   if(CITY)CITY.districtDraw(g,game,visualTime,effectsEnabled);
   if(REACT)REACT.draw(g,game,visualTime);
   if(REGION)REGION.draw(g,game,visualTime);
   if(CIV)CIV.draw(g,game,visualTime);
   if(CHASE)CHASE.draw(g,game,visualTime);
   if(HUNTERS)HUNTERS.draw(g,game,visualTime);
   portrait(game.x,game.y,"player",game.embraced?"#a65164":"#8fa2a0");
 }
 function drawParis(){
  if(G){
    G.drawCity(g,game,D,N,visualTime,{target:walkTarget,route:walkRoute,compact:!!canvas.clientWidth&&canvas.clientWidth<450});
    // En el plano ilustrado, los taxis del atlas anterior cruzaban edificios y ríos.
    // Los rincones investigables siguen activos; sólo se omite tráfico decorativo.
    if(B)B.landmarkMarkers(g,game,visualTime,effectsEnabled);
    portrait(game.x,game.y,"player",game.embraced?"#a65164":"#8fa2a0");
    return;
  }
  pixel(0,0,480,300,"#23232e");
  // Manzanas de París por la noche: techos inclinados, ventanas y chimeneas.
  for(let y=0;y<300;y+=38)for(let x=0;x<480;x+=53){
    const k=Math.floor((x*71+y*13)/19)%7;
    const c=["#353443","#41404c","#44373f","#4a3c48","#39323c","#423a49","#34343d"][(k+7)%7];
    pixel(x+1,y+3,47,31,"#1a1a26");
    pixel(x+4,y+5,40,25,c);
    pixel(x+7,y+7,34,4,"#5d5057");
    for(let w=0;w<4;w++){
      pixel(x+8+w*8,y+13,4,8,(w+k)%3===0?"#e9ba80":"#23222c");
      pixel(x+7+w*8,y+12,6,2,"#776671");
    }
    pixel(x+9,y+25,30,3,"#25212a");
    if((x+y)%4===0){pixel(x+14,y-3,9,9,"#57444b");pixel(x+16,y-5,5,2,"#211b24");}
  }
  // Avenidas con marcas viales y aceras.
  for(let y=70;y<300;y+=72){
    pixel(0,y,480,15,"#4e505a");pixel(0,y+1,480,2,"#8c8181");
    for(let x=0;x<480;x+=28)pixel(x+6,y+8,14,1,"#c5ad8b");
    pixel(0,y+13,480,1,"#7b6976");
  }
  for(let x=110;x<480;x+=118){
    pixel(x,0,19,300,"#4d5058");pixel(x,0,2,300,"#807a7f");
    for(let y=0;y<300;y+=37)pixel(x+9,y+7,2,17,"#c1a27d");
  }
  // Sena: reflejos sobre el agua y tres pasos elevados.
  for(let x=0;x<480;x+=10){
    const sy=157+Math.sin(x/80)*28;
    pixel(x,sy,11,25,"#303f53");pixel(x+2,sy+11,7,1,"#748fa5");
    pixel(x+3,sy+20,5,1,"#a7a18e");
  }
  for(const x of [104,228,350]){
    const sy=157+Math.sin(x/80)*28;
    pixel(x,sy-6,20,39,"#69636a");pixel(x+2,sy-4,16,35,"#8b8180");
    pixel(x+5,sy+3,10,2,"#baac93");
  }
  // Farolas, bancos y árboles de las avenidas.
  for(let x=22;x<480;x+=81)for(const y of [59,213]){
    pixel(x,y-18,2,23,"#b5a59a");pixel(x-3,y-21,8,5,"#e9c18b");
    pixel(x-7,y-23,17,2,"#725d53");pixel(x-10,y-26,24,15,"#e8c27a19");
    if((x+y)%3!==0){pixel(x+20,y-8,12,8,"#394b40");pixel(x+24,y-13,6,17,"#46614a");pixel(x+25,y+1,3,7,"#695349");}
  }
  // Render de emergencia, con las mismas proporciones compactas del motor principal.
  const mapLabel={hemeroteca:"Hemeroteca",stjuly:"St. July",elysee:"Elíseo",
   saintdenis:"Saint-Denis",tuneles:"Túneles",policia:"Archivo policial",
   passy:"Casa de Passy",bastilla:"Bastilla"};
  for(const l of D.locations){
   const cx=Math.round((l.x+l.w/2)/2.1),cy=Math.round((l.y+l.h/2)/2);
   const env=N.environments[l.id],quest=game.activeQuest&&questObj(game.activeQuest);
   const active=quest?.place===l.id||(game.activeQuest==="archivos"&&["policia","stjuly","hemeroteca"].includes(l.id))||personalAtLocation(l.id).length>0;
   const name=mapLabel[l.id]||l.name;
   const width=Math.max(39,Math.min(82,Math.ceil(name.length*4.25+12)));
   pixel(cx-13,cy-14,26,18,"#151924");
   pixel(cx-12,cy-14,24,3,env?.accent||"#78667a");
   pixel(cx-10,cy-9,20,13,"#332d3a");
   pixel(cx-8,cy-5,5,5,"#e0bd94");pixel(cx+3,cy-5,5,5,"#ae9ba6");
   pixel(cx-3,cy-3,6,7,"#141926");
   pixel(cx-width/2-1,cy+5,width+2,13,"#11141d");
   pixel(cx-width/2,cy+6,width,11,"#272432");
   pixel(cx-width/2,cy+6,width,1,active?"#e8bf89":env?.accent||"#75616b");
   textPixel(name,cx,cy+14,"#ecd8bf",7,"center");
   if(active){pixel(cx-3,cy-25,6,7,"#ecc48a");textPixel("!",cx,cy-19,"#292633",6,"center");}
  }
  // Residencia a la misma escala que los otros edificios, sin bloquear al personaje.
  pixel(29,242,27,5,"#ac8c81");pixel(31,247,24,17,"#503b49");
  pixel(35,252,5,6,"#e4b68d");pixel(45,252,5,6,"#a798a4");
  pixel(10,220,70,13,"#141620");pixel(11,221,68,11,"#302835");
  textPixel("RESIDENCIA",45,229,"#f1d9b9",7,"center");
  pixel(0,0,480,3,"#c3a283");
  portrait(game.x,game.y,"player",game.embraced?"#a65164":"#8fa2a0");
 }
 function rainOverlay(){
  // Lluvia pixelada determinista que mantiene la animación sin bibliotecas externas.
  const phase=visualTime*32;
  for(let i=0;i<80;i++){
   const x=(i*73+Math.floor(phase*1.3))%480;
   const y=(i*47+Math.floor(phase*2.2))%300;
   pixel(x,y,1,4,i%5===0?"#afbbcd99":"#7a8a9c60");
  }
 }
 function drawCaseInterior(){
  if(!CI?.byId(game.scene))return;
  CI.draw(g,game.scene,visualTime,game);
  if(VIS&&!window.VTM_NOIR_INTERIORS?.active())VIS.draw(g,game.scene,visualTime,game,effectsEnabled);
  if(ACT)ACT.draw(g,game,visualTime,G);
  portrait(game.x,game.y,"player",game.embraced?"#a65164":"#8fa2a0");
 }
 function drawWorld(){
  if(!game)return;
  // Reparar la escala del Canvas en CADA fotograma. Otros módulos o
  // modificaciones del tamaño pueden reiniciar el transform del contexto.
  // Mantener todas las coordenadas lógicas en 480x300 sin tocar las partidas.
  if(typeof g.setTransform==="function"){
   g.setTransform(canvas.width/480,0,0,canvas.height/300,0,0);
  }
  const visualReady=game.scene==="paris"?window.VTM_NOIR_CITY_MAP?.status()==="ready":game.scene==="district"?window.VTM_NOIR_BACKPLATE?.status(game.district)==="ready":game.scene==="venue"?window.VTM_NOIR_INTERIORS?.status("venue:"+game.venue)==="ready":game.scene==="sidevenue"&&pilotRoom()?window.VTM_NOIR_INTERIORS?.status("sidevenue:"+game.sidevenue)==="ready":["house","study","quarters"].includes(game.scene)?window.VTM_NOIR_INTERIORS?.status(game.character.clan+":"+game.scene)==="ready":!!CI?.byId(game.scene)&&window.VTM_NOIR_INTERIORS?.status(game.scene)==="ready";
  window.VTM_NOIR_TRANSITIONS?.begin(canvas,game,visualTime,effectsEnabled,visualReady);
  canvas.classList.toggle("map-illustrated",game.scene==="paris");
  g.imageSmoothingEnabled=game.scene==="paris";
  if(["house","study","quarters"].includes(game.scene))drawHouse();else if(game.scene==="venue")drawVenue();else if(game.scene==="sidevenue")drawShop();else if(game.scene==="district")drawDistrict();else if(CI?.byId(game.scene))drawCaseInterior();else{drawParis();if(!G&&effectsEnabled)rainOverlay();}
  const noirScene=game.scene==="paris"?window.VTM_NOIR_CITY_MAP?.active():game.scene==="district"?(window.VTM_NOIR_BACKPLATE?.status(game.district)==="ready"||pilotStreet()):(["house","study","quarters","venue"].includes(game.scene)||CI?.byId(game.scene)||!!pilotRoom())&&(window.VTM_NOIR_INTERIORS?.active()||!!pilotRoom());
  if(G&&effectsEnabled){const handled=noirScene&&window.VTM_NOIR_ATMOSPHERE?.draw(g,game,visualTime,true);if(!handled)G.effects(g,(game.scene==="paris"||game.scene==="district")?"paris":"interior",visualTime,game.scene==="venue"?game.venue:game.character.clan,game.scene);}
  if(G&&effectsEnabled&&visualTime<embraceFxUntil)G.transformation(g,game.x,game.y,visualTime,embraceFxUntil-visualTime,game.character.clan);

  if(B&&G&&!noirScene)B.foreground(g,game.scene,game.scene==="district"?game.district:game.scene==="venue"?game.venue:game.character.clan,visualTime,effectsEnabled,{x:game.x,y:game.y});
  // Legacy decoration is omitted over the original pictorial art. Exposure comes only from game state.
  if(noirScene)window.VTM_NOIR_TENSION?.draw(g,game,visualTime,effectsEnabled);
  else{pixel(0,0,480,3,"#b69581");pixel(0,297,480,3,"#b69581");}
  window.VTM_NOIR_TRANSITIONS?.end(g,visualTime,effectsEnabled);
  if(dialogOpen){pixel(0,0,480,300,"#15101b25");}
 }

 function nearInteractive(){
  if(!game)return "";
  const room=game.scene;
  if(CI?.byId(room)){
   const spot=CI.nearest(game),actor=ACT?.nearby(game,37);
   if(spot?.id==="exit"&&spot.d<24)return "E · "+spot.name;
   if(actor)return "E · Hablar con "+actor.name;
   return spot?"E · "+spot.name:"";
  }
  if(room==="sidevenue"){
    const spot=K?.nearest(game);
    if(spot?.type==="exit"&&spot.d<27)return "E · "+spot.name;
    const visitor=CITY?.nearShopVisitor(game,visualTime);
    if(visitor)return "E · Hablar con cliente nocturno";
    if(spot?.type==="shelf"&&game.sidevenue==="hemeroteca-libreria"&&!ST.archiveWalk?.(game)?.shelf)return "E · Examinar las ediciones de prensa";
    return spot?"E · "+spot.name:"";
  }
  if(room==="district"){
    const spot=T?.nearby(game);
    if(!spot&&HUNTERS?.canConfront(game,P))return "E · Hablar o retirarte ante un desconocido";
    if(!spot&&REACT){

     const situation=REACT.near(game);

     if(situation)return "E · "+situation.title;

    }
    if(!spot&&REGION){
     const situation=REGION.near(game);
     if(situation)return "E · "+situation.title;
    }
    if(!spot&&CHASE){
     const p=CHASE.init(game)?.patrols?.[game.district];
     if(p?.mode==="pursuit")return "Una patrulla te persigue · C sigilo · Shift correr";
    }
    if(!spot&&CIV){
     const situation=CIV.near(game);
     if(situation)return "E · "+situation.title;
    }

    if(!spot&&CITY){
      const event=CITY.nearEvent(game);
      if(event)return "E · Suceso: "+event.title;
      const passerby=CITY.nearWalker(game,visualTime);
      if(passerby)return "E · Hablar con "+passerby.name;
    }
    return spot?"E · "+(  spot.type==="neighbour"?"Ir a "+spot.name:(spot.type==="venue"||spot.type==="shop")?"Entrar a "+spot.name:spot.name):"";
  }
  if(["house","study","quarters"].includes(room)){
   if(room==="house"){
    if(Math.hypot(game.x-240,game.y-98)<62)return "E · Hablar con "+D.clans[game.character.clan].master;
    if(Math.hypot(game.x-240,game.y-269)<45)return "E · Salir a París";
    if(Math.hypot(game.x-44,game.y-233)<47)return "E · Entrar al despacho";
    if(Math.hypot(game.x-436,game.y-233)<47)return "E · Entrar a las habitaciones";
   }else if(residenceExitNear())return "E · Regresar al salón";
   for(const obj of residenceObjects(room))if(Math.hypot(game.x-obj.x,game.y-obj.y)<52)return "E · "+obj.title;
   return "";
  }
  if(room==="venue"){
   const role=N.nearby(game)?.role;
   if(role==="exit")return "E · Regresar a las calles";
   if(role==="workfield")return ST.archiveWalkReady?.(game)?"E · Cotejar las ediciones":"E · "+(game.activeQuest&&questObj(game.activeQuest)?.place===game.venue?"Investigar el encargo":"Examinar archivos");
   if(role==="npc")return npcIsPresent(N.byLocation[game.venue].id)?"E · Hablar con "+N.byLocation[game.venue].name:"E · Consultar cuándo regresa "+N.byLocation[game.venue].name;
   if(role==="display")return game.venue==="hemeroteca"&&!ST.archiveWalk?.(game)?.display?"E · Examinar el material de consulta":game.embraced?"E · Observar el entorno y la sed":"E · Observar el entorno";
   return "";
  }
  if(Math.hypot(game.x-46,game.y-269)<42)return "E · Regresar a la residencia";
  for(const l of D.locations){
   const x=(l.x+l.w/2)/2.1,y=(l.y+l.h/2)/2;
   if(Math.hypot(game.x-x,game.y-y)<44)return "E · "+l.name;
  }
  if(B){
   const streetSpot=B.nearestStreetPoint(game.x,game.y,25);
   if(streetSpot)return "E · "+streetSpot.title;
  }
  return "";
 }
 function moveStep(dt){
  if(!game)return;
  if(overlayOpen()){if(game.walking||walkTarget||keys.size||touchMove||touchSprint)stopWalking();return;}
  if(game.combat?.active||ST.initialDisciplinesPending(game)){game.walking=false;return;}
  let dx=0,dy=0;
  if(keys.has("w")||keys.has("arrowup")||touchMove==="up")dy--;
  if(keys.has("s")||keys.has("arrowdown")||touchMove==="down")dy++;
  if(keys.has("a")||keys.has("arrowleft")||touchMove==="left")dx--;
  if(keys.has("d")||keys.has("arrowright")||touchMove==="right")dx++;
  if((dx||dy)&&walkTarget){walkTarget=null;walkRoute=[];}
  if(!dx&&!dy&&walkTarget){
   const dd=Math.hypot(walkTarget.x-game.x,walkTarget.y-game.y),reach=game.scene==="paris"&&window.VTM_ATLAS_NAV?0.75:5;
   if(dd<reach){
    walkTarget=walkRoute.shift()||null;
    if(walkTarget){dx=walkTarget.x-game.x;dy=walkTarget.y-game.y;}
   }else{dx=walkTarget.x-game.x;dy=walkTarget.y-game.y;}
  }
  const length=Math.hypot(dx,dy);
  game.walking=length>.01;
  if(length){
   if(Math.abs(dx)>Math.abs(dy))game.facing=dx<0?"left":"right";
   else game.facing=dy<0?"up":"down";
   const accelerated=game.embraced&&game.worldPowers?.sprintNight===game.clock.night;
   const pilot=pilotStreet(),baseSpeed=pilot?(game.stealthChase?.crouched?22*.57:sprinting()?40:22):(70+Math.min(15,3*(game.character.attr.Destreza||1)))*(typeof CHASE!=="undefined"?(CHASE?.speed(game,keys.has("shift"))||1):1);
   const speed=baseSpeed*(accelerated?1.35:game.mechanics?.power?.name==="Celeridad"?1.2:1)*dt;
   const mx=dx/length*Math.min(speed,length),my=dy/length*Math.min(speed,length);
   const pos=P?P.slide(physicsScene(),game.x,game.y,mx,my):{
     x:clamp(game.x+mx,["house","study","quarters","venue"].includes(game.scene)?22:11,["house","study","quarters","venue"].includes(game.scene)?458:470),
     y:clamp(game.y+my,["house","study","quarters","venue"].includes(game.scene)?48:13,["house","study","quarters","venue"].includes(game.scene)?280:290),
     moved:true};
   const walked=Math.hypot(pos.x-game.x,pos.y-game.y);game.x=pos.x;game.y=pos.y;game.walking=pos.moved;if(pos.moved)audioMotion(physicsScene(),walked,dt);
   if(pos.moved)game.walkCycle=(game.walkCycle||0)+(pilot?walked*4/(14*1.55):dt*5.1);
   if(!pos.moved&&walkTarget){walkTarget=null;walkRoute=[];}
  }
  const near=nearInteractive();const nextHint=near||"";if(typeof renderRumbo==="function"&&renderRumbo.lastHint!==nextHint){renderRumbo.lastHint=nextHint;renderRumbo(near);}if(near)$("floatingHint").textContent=near;
  else $("floatingHint").textContent=["house","study","quarters"].includes(game.scene)?"WASD: mover · E: explorar la residencia":"WASD: mover · E: investigar / regresar";
  const use=$("touchUse");if(use){const label=near?String(near).replace(/^E\s*[·:–-]\s*/i,""):"INTERACTUAR";if(use.textContent!==label){use.textContent=label;use.setAttribute("aria-label",label);}}
 }
 let caseSaveSeconds=0,cityRealSeconds=0,chaseSaveSeconds=0;
  let audioView={screen:null,menu:null,owner:null,sceneKey:null};
 function syncAudio(){
   const a=window.VTM_AMBIENT_AUDIO;if(!a)return;
   const playing=!!game&&!document.hidden&&!$("play").classList.contains("hidden"),menu=playing&&(overlayOpen()||!!game.combat?.active);
   if(audioView.screen!==!playing){a.setPaused("screen",!playing);audioView.screen=!playing;}
   if(audioView.menu!==!!menu){a.setPaused("menu",!!menu);audioView.menu=!!menu;}
   const key=playing?[game.scene,game.district||"",game.venue||"",game.sidevenue||"",game.character?.clan||""].join(":"):null;
   if(audioView.owner!==game||audioView.sceneKey!==key){
     const old=audioView.sceneKey,transition=!!old&&!!key&&audioView.owner===game&&!menu;
     const district=playing&&game.scene==="district",underground=district&&game.district==="tuneles",refuge=playing&&["house","study","quarters"].includes(game.scene),interior=playing&&(["venue","sidevenue"].includes(game.scene)||!!CI?.byId(game.scene));
     a.sceneChange({kind:refuge?"refuge":district&&!underground?"street":interior||underground?"interior":"silent",surface:refuge||interior?"wood":underground?"stone":"asphalt",rain:district&&!underground?0.7:0});
     const prior=old?.split(":")[0],next=key?.split(":")[0];if(transition&&prior!=="paris"&&next!=="paris"&&(prior!=="district"||next!=="district"))a.event("door");
     audioView={...audioView,owner:game,sceneKey:key};
   }
 }
 function audioMotion(scene,walked,dt){
   const a=window.VTM_AMBIENT_AUDIO,units=P?.sceneInfo?.(scene)?.unitsPerMeter;if(!a||!units||!Number.isFinite(walked)||!dt)return;
   const layout=game.scene==="district"?window.VTM_URBAN_LAYOUT?.byId?.[game.district]:null;
   const onRoad=layout?.roads?.some(r=>game.x>=r.x&&game.x<=r.x+r.w&&game.y>=r.y&&game.y<=r.y+r.h);
   const surface=game.scene==="district"?(onRoad?"asphalt":"stone"):"wood";
   a.step(walked/units,walked/units/dt,surface);
 }

 function frame(time){
  const dt=Math.max(0,Math.min(.045,(time-lastTime)/1000||0));lastTime=time;syncAudio();
  // Suspend the entire simulation and renderer in menus or background tabs.
  // Keep lastTime current; on resume no accumulated movement, clock or encounter.
  if(!game||document.hidden||$("play").classList.contains("hidden")){
   window.requestAnimationFrame(frame);return;
  }
  visualTime+=dt;moveStep(dt);
  // El tiempo transcurre aunque el personaje permanezca quieto (1 minuto cada 30 s reales).
  // Los diálogos y los combates pausan el avance automático para permitir leer y decidir.
  if(game&&CITY&&!$("play").classList.contains("hidden")&&!overlayOpen()&&!game.combat?.active&&!ST.initialDisciplinesPending(game)){
    cityRealSeconds+=dt;
    if(cityRealSeconds>=30){cityRealSeconds-=30;advanceClock(1);}
  }
  if(game&&CHASE&&P&&game.scene==="district"&&!overlayOpen()&&!game.combat?.active){
   const events=CHASE.step(game,dt,P,{moving:!!game.walking,sprinting:pilotStreet()?!!game.walking&&sprinting():sprinting()});
   for(const event of events){
    log(event.text);
    if(event.type==="confrontation")CHASE.encounter(game);
    hud();save();
   }
   chaseSaveSeconds+=dt;
   if(chaseSaveSeconds>=12){chaseSaveSeconds=0;save();}
  }else chaseSaveSeconds=0;
  if(game&&HUNTERS&&P&&game.scene==="district"&&!overlayOpen()&&!game.combat?.active){
   const reports=HUNTERS.step(game,dt,P,{moving:!!game.walking,sprinting:pilotStreet()?!!game.walking&&sprinting():sprinting()});
   for(const report of reports){log(report.text);hud();save();}
  }
  if(game&&ACT&&CI?.byId(game.scene)&&!overlayOpen()&&!game.combat?.active){
   const events=ACT.step(game,dt,P);
   for(const event of events){
    if(event.type==="suspicion"){
     if(game.elizabeth)game.elizabeth.alert=Math.min(6,(game.elizabeth.alert||0)+1);
     exposure(3,event.text);
    }else if(event.type==="fled")log(event.text);
    hud();save();
   }
   caseSaveSeconds+=dt;
   if(caseSaveSeconds>12){caseSaveSeconds=0;save();}
  }else caseSaveSeconds=0;
  drawWorld();
  if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("notice").classList.add("hidden");}
  window.requestAnimationFrame(frame);
 }
 function sheetModal(){
  const c=game.character,sections=[["Atributos",c.attr],["Habilidades",c.skills],["Trasfondos",c.backgrounds],["Virtudes",c.virtues],["Disciplinas",c.disciplines]];
  const root=$("sheetDetail");root.innerHTML="";
  const header=document.createElement("p");header.textContent=c.name+" · "+c.concept+" · "+c.nature+" / "+c.demeanor+" · "+(game.embraced?"Vástago":"Ghoul")+" del clan "+c.clan;root.appendChild(header);
  const grid=document.createElement("div");grid.className="sheet-detail-grid";root.appendChild(grid);
  const note=document.createElement("p");note.textContent="RASGOS JUGABLES · "+M.summary(game)+" · "+SU.summary()+" · "+TACT.status(game);root.insertBefore(note,grid);
  const training=document.createElement("button");training.textContent="Mejorar rasgos con experiencia";training.addEventListener("click",()=>{$("sheetModal").classList.add("hidden");SU.training();});root.appendChild(training);
  for(const [title,entries] of sections){
   const section=document.createElement("section");const h=document.createElement("h4");h.textContent=title;section.appendChild(h);
   const raw=Object.entries(entries);if(!raw.length){const p=document.createElement("p");p.textContent="Todavía no adquiridas.";section.appendChild(p);}
   for(const [k,v] of raw){const p=document.createElement("p");p.textContent=k+" · "+"●".repeat(v)+"○".repeat(Math.max(0,5-v));section.appendChild(p);}
   grid.appendChild(section);
  }
  stopWalking();$("sheetModal").classList.remove("hidden");
 }
 function journalModal(){
  const root=$("journalDetail");root.innerHTML="";
  const nb=window.VTM_NOTEBOOK?.collect(root,game);nb?.mark("night","Prioridades de esta noche");
  const p=document.createElement("p");p.textContent="Domitor: "+D.clans[game.character.clan].master+" · Aprecio: "+game.appreciation+"/100 · Encargos completados: "+game.questIndex+" · Estado: "+(game.embraced?"Vástago":"Ghoul");root.appendChild(p);
  const priorities=document.createElement("p");priorities.textContent="Prioridad de esta noche: "+domitorObjective()+" "+(ST.noviceGuidance?.(game)||"");root.appendChild(priorities);
  const campaign=window.VTM_CAMPAIGN_GUIDE?.derive(game);
  if(campaign){
   const line=document.createElement("p");line.textContent="Crónica · "+campaign.primary.title+". "+campaign.primary.detail+" "+campaign.primary.menu+".";root.appendChild(line);
   if(campaign.closed.length){const done=document.createElement("p");done.textContent="Registro de la crónica: "+campaign.closed.join(" · ")+ ".";root.appendChild(done);}
   if(campaign.alternatives.length||campaign.optional){const alternate=document.createElement("p");alternate.textContent="Otras vías: "+campaign.alternatives.map(a=>a.title+" ("+a.menu+")").concat(campaign.optional?[campaign.optional]:[]).join(" · ")+ ".";root.appendChild(alternate);}
  }
  const archival=ST.archiveGuidance?.(game);if(archival){const note=document.createElement("p");note.textContent=archival;root.appendChild(note);}
  const nightEntry=document.createElement("p");nightEntry.textContent="Agenda nocturna: "+(ST.nightIntent?.(game)?.label||"sin preparación elegida")+(game.story?.nightReport?" · "+game.story.nightReport.message:"");root.appendChild(nightEntry);const agendaButton=document.createElement("button");agendaButton.textContent="Consultar prioridades nocturnas";agendaButton.addEventListener("click",()=>{$("journalModal").classList.add("hidden");nightPlanMenu();});root.appendChild(agendaButton);
  const early=ST.earlyObjectives?.(game);if(early){
   const optional=document.createElement("p");optional.textContent="Opcional · "+early.optional;root.appendChild(optional);
   const spatial=ST.spatialGuidance?.(game);if(spatial){const clue=document.createElement("p");clue.textContent=spatial;root.appendChild(clue);}
   const info=text=>{const line=document.createElement("p");line.textContent=text;root.appendChild(line);};
   const owner=game,night=game.clock.night,minute=game.clock.minutes,place=game.venue;
   const current=()=>game===owner&&game.clock.night===night&&game.clock.minutes===minute&&game.scene==="venue"&&game.venue===place;
   if(game.activeQuest==="archivos"&&!game.readyReport){
    if(early.available?.length)info("Fuentes por consultar: "+early.available.map(x=>D.locations.find(l=>l.id===x.id)?.name||x.label).join(", ")+".");
    if(early.total>=2){const schedule=A.schedules.dupont;if(schedule)info("Pierre Dupont · Hemeroteca · horario "+String(schedule.start).padStart(2,"0")+":00–"+String(schedule.end).padStart(2,"0")+":00.");}
   }
   if(game.scene==="venue"&&game.activeQuest==="archivos"&&!ST.earlySourceReason(game,place)){
    const reason=ST.earlySourceActionReason(game,place);
    if(reason)info(reason);else{const field=document.createElement("button");field.textContent="Consultar la fuente de este lugar";field.addEventListener("click",()=>{if(!current()||ST.earlySourceActionReason(game,place))return;$("journalModal").classList.add("hidden");researchLead(D.locations.find(x=>x.id===place));});root.appendChild(field);}
   }
   if(game.scene==="venue"&&place==="hemeroteca"&&early.total>=2){
    const reason=ST.dupontConversationReason(game);
    if(reason)info(reason);else{const talk=document.createElement("button");talk.textContent="Hablar con Dupont o consultar su horario";talk.addEventListener("click",()=>{if(!current()||ST.dupontConversationReason(game))return;$("journalModal").classList.add("hidden");confrontDupont();});root.appendChild(talk);}
   }
  }
  if(ST.mentorGuidance?.(game)){const mentor=document.createElement("p");mentor.textContent=ST.mentorGuidance(game);root.appendChild(mentor);}
  if(ST.developmentGuidance?.(game)){const development=document.createElement("p");development.textContent=ST.developmentGuidance(game);root.appendChild(development);const learn=document.createElement("button");learn.textContent="Consultar aprendizaje pendiente";learn.addEventListener("click",()=>{$("journalModal").classList.add("hidden");SU.disciplineProgress?.();});root.appendChild(learn);}
  if(game.activeQuest){const q=questObj(game.activeQuest),r=document.createElement("p");r.textContent="Misión actual: "+q.title+" — "+q.summary+(game.readyReport?" / Regresá a informar.":"");root.appendChild(r);}
  if(game.activeQuest==="archivos"||game.arc.outcome){
   nb?.case("dupont",{title:"Caso Dupont",kind:"Investigación",status:game.arc.outcome?"Resolución registrada":"En investigación",state:"active",count:game.arc.clues.length,unit:"fuentes investigadas"});
   const p=document.createElement("p");p.textContent="Caso Dupont: "+game.arc.clues.length+" fuentes investigadas · "+game.arc.clues.map(k=>C.investigation.sources[k]?.name||k).join(", ")+". "+(game.arc.outcome?"Resolución: "+game.arc.outcome.approach+".":"Visitá dos fuentes y hablá con Dupont en la hemeroteca.");
   root.appendChild(p);
   const record=document.createElement("p");record.textContent="Calidad de las fuentes: "+game.arc.clues.map(id=>C.investigation.sources[id]?.name+": "+(game.arc.findings?.[id]?.quality==="verified"?"contrastada":game.arc.findings?.[id]?.quality==="partial"?"parcial":"sin clasificación")).join(" · ")+". "+domitorObjective();root.appendChild(record);
  }
  nb?.mark("relations","Mascarada, política y encargos personales");
  const rep=document.createElement("p");rep.textContent="Exposición de la Mascarada: "+game.exposure+"/100 · Relación con Dupont: "+game.relations.dupont+" (−5 a +5) · Objetos examinados en la residencia: "+Object.keys(game.observed).filter(k=>game.observed[k]).length;root.appendChild(rep);
  const f=document.createElement("p");f.textContent="Reputación política: "+Object.keys(A.factions).map(id=>A.factions[id].name+" "+(game.factions[id]>0?"+":"")+(game.factions[id]||0)).join(" · ")+". Noche "+game.clock.night+", "+formatClock()+".";root.appendChild(f);
  if(game.embraced&&POL.agenda){for(const item of POL.agenda(game)){const row=document.createElement("p");const place=D.locations.find(l=>l.id===item.place)?.name||item.place;row.textContent=item.kind==="debt"?"Obligación política · "+item.name+" · "+item.status+" · noche "+item.dueNight+" · "+place:"Encargo político · "+item.title+" · "+item.status+" · "+place;root.appendChild(row);}}
  for(const quest of Object.values(game.sideQuests)){
    const arc=A.personal[quest.id];if(!arc)continue;
    const row=document.createElement("p");row.textContent="Encargo personal · "+arc.title+": "+(quest.status==="done"?"Finalizado":quest.status==="ready"?"Volvé con "+N.byLocation[arc.origin].name:arc.objective)+".";
    root.appendChild(row);
  }
  nb?.mark("exploration","Exploración y red secundaria");
  if(T){
    const progress=document.createElement("p");
    progress.textContent="Barrios explorados: "+game.districtVisited.length+"/"+T.defs.length+" · Rincones descubiertos: "+Object.keys(game.districtNotes).filter(k=>game.districtNotes[k]).length+"/"+T.defs.reduce((a,b)=>a+b.details.length,0)+".";
    root.appendChild(progress);
    if(game.districtVisited.length){
      const visited=document.createElement("p");
      visited.textContent="Recorriste: "+game.districtVisited.map(id=>T.byId[id]?.name||id).join("; ")+".";
      root.appendChild(visited);
    }
  }
  if(K){
    const places=Object.values(game.localPlaces||{});
    const paragraph=document.createElement("p");
    paragraph.textContent="Establecimientos secundarios: "+places.length+"/"+K.definitions.length+" visitados · "+places.filter(p=>p.decision).length+" decisiones tomadas · "+(game.localClues||[]).length+" informaciones obtenidas.";
    root.appendChild(paragraph);
  }
  if(H){
    const summary=H.summary(game);
    const p=document.createElement("p");
    p.textContent="Red secundaria: "+summary.known+" contactos conocidos · "+summary.ready+" novedades de noches anteriores · "+summary.introductions+" presentaciones · "+summary.leads+" referencias comerciales · "+summary.rumors+" rumores escuchados · "+summary.friendly+" contactos cordiales · "+summary.hostile+" contactos recelosos.";
    root.appendChild(p);
    const outstanding=Object.entries(game.contactMemory||{}).filter(([id,e])=>e.followup==="ready"&&K?.byId[id])
      .map(([id])=>K.byId[id].keeper+" ("+K.byId[id].name+")").slice(0,5);
    if(outstanding.length){
      const row=document.createElement("p");
      row.textContent="Contactos que esperan una conversación: "+outstanding.join("; ")+".";
      root.appendChild(row);
    }
  }
  if(CASES){
    const cases=CASES.summary(game);
    nb?.mark("local-summary","Expedientes locales");
    const caption=document.createElement("p");
    caption.textContent="Expedientes locales: "+cases.completed+"/"+cases.total+" resueltos · "+cases.evidence+"/"+cases.maxEvidence+" pruebas contrastadas.";
    root.appendChild(caption);
    for(const c of cases.cases){
      nb?.case("local:"+c.id,{title:c.title,kind:"Expediente local",state:c.complete?"closed":"active",status:c.complete?"Cerrado":c.ready?"Listo para resolver":c.count?"En investigación":"Por descubrir",count:c.count,target:c.total,unit:"fuentes"});
      const line=document.createElement("p");
      line.textContent=c.title+" · "+c.count+"/"+c.total+" fuentes · "+(c.complete?"Cerrado ("+c.mode+")":
         c.ready?"Listo para resolver; regresá a "+K.byId[c.steps[c.steps.length-1]].name:
         "Siguiente: "+(c.nextShop?.name||"Por descubrir")+
           " ("+(T?.byId[c.nextShop?.district]?.name||c.nextShop?.district||"París")+")")+".";
      root.appendChild(line);
    }
  }
  if(ELI){
    const ep=ELI.summary(game);
    nb?.case("parker",{title:"Elizabeth Parker",kind:"Investigación · EP/47",state:ep.status==="dormant"?"available":ep.status==="reported"?"reported":"active",status:ep.status==="dormant"?"Encargo pendiente en Passy":ep.status==="reported"?"Informe entregado":"Investigación abierta",count:ep.count,target:ep.total,unit:"pistas"});
    const line=document.createElement("p");
    line.textContent="Elizabeth Parker: "+(ep.status==="dormant"?"Encargo pendiente en Passy":ep.status==="reported"?"Informe entregado":"Investigación abierta")+" · "+ep.count+"/"+ep.total+" pistas · alerta "+ep.alert+"/6. "+(ep.objective||"");
    root.appendChild(line);
    if(ep.bapthisteOutcome){const b=document.createElement("p");b.textContent="Bapthiste: "+({captured:"capturado con vida",escaped:"escapó del refugio"})[ep.bapthisteOutcome];root.appendChild(b);}
    for(const clue of ep.clues){const entry=document.createElement("p");entry.textContent="• Prueba Elizabeth: "+clue;root.appendChild(entry);}
    if(ep.court){const court=document.createElement("p");court.textContent="Audiencia celebrada: "+ep.court;root.appendChild(court);}
    if(ep.hunters){const h=document.createElement("p");h.textContent="Nueva amenaza: se detectó vigilancia humana sobre un refugio de Bapthiste.";root.appendChild(h);}
  }
  if(HCASE?.unlocked(game)){
    const report=HCASE.progress(game),row=document.createElement("p");
    nb?.case("hunters",{title:"Caso 03 · Los cazadores de la noche",kind:"Investigación",state:report.decision?"reported":"active",status:report.decision?"Informe preliminar "+(report.decision==="archive"?"resguardado":"comunicado"):"Identidad y fuente sin verificar",count:report.found,target:report.total,unit:"fuentes contrastadas"});
    row.textContent="Caso 03 · Los cazadores de la noche: "+report.found+"/"+report.total+" fuentes contrastadas · "+(report.decision?"informe preliminar "+(report.decision==="archive"?"resguardado":"comunicado"):"identidad y fuente sin verificar")+".";
    root.appendChild(row);
    if(HCASE.nextObjective){const next=document.createElement("p");next.textContent=HCASE.nextObjective(game);root.appendChild(next);}
    for(const entry of report.evidence){const line=document.createElement("p");line.textContent="• Caso 03: "+entry;root.appendChild(line);}
    if(report.decision){for(const person of report.suspects){const line=document.createElement("p");line.textContent="• Persona de interés: "+person.name+" · "+person.status+" (sin acusación).";root.appendChild(line);}}
    if(report.followupDecision){const note=document.createElement("p");note.textContent="• Comprobaciones posteriores: "+report.crosschecked+"/"+report.checksTotal+" · "+(report.followupDecision==="protect"?"testigos protegidos":"observación discreta");root.appendChild(note);}
   }
   if(window.VTM_PARKER_POLITICS){const p=window.VTM_PARKER_POLITICS.summary(game);if(p.verdict||p.protection){nb?.case("parker",null,"Consecuencias y cierre EP/47");const title=document.createElement("p");title.textContent="Consecuencias del expediente Parker: "+(p.verdict||"sin audiencia")+" · custodia de testigos: "+(p.protection||"sin asignar");root.appendChild(title);if(p.closure){const closing=document.createElement("p");closing.textContent="Cierre EP/47 · "+p.closure.objective;root.appendChild(closing);if(p.closure.available&&p.closure.stage!=="done"){const action=document.createElement("button");action.textContent="Retomar cierre del expediente EP/47";action.addEventListener("click",()=>{$("journalModal").classList.add("hidden");ELI.parkerClosureMenu();});root.appendChild(action);}}for(const next of p.paths){const entry=document.createElement("p");entry.textContent="• Nueva línea política: "+next.title+" — "+next.description;root.appendChild(entry);}}}
  if(CONSP){
   const descriptions=CONSP.journal(game);
   if(descriptions.length)nb?.case("conspiracy",{title:"Conspiración del Principado",kind:"Crónica",state:game.conspiracy?.ending?"closed":"active",status:game.conspiracy?.ending?"Desenlace registrado":"Crónica en investigación"});
   for(const description of descriptions){
    const row=document.createElement("p");row.textContent=description;root.appendChild(row);
   }
  }
  postVerdictJournal(root,nb);
  if(PRINC){
   const state=PRINC.summary(game),line=document.createElement("p");
   nb?.case("principado",{title:"Coincidencias del Principado",kind:"Pesquisa independiente",state:state.dossier?"reported":"active",status:state.dossier?"Dossier presentado":"Sin dossier",count:state.found,target:state.total,unit:"fuentes corroboradas"});
   line.textContent="Conspiración del Principado: "+state.found+"/"+state.total+
    " fuentes corroboradas · "+(state.dossier?"dossier presentado":"sin dossier")+". "+(PRINC.nextObjective?.(game)||"");
   root.appendChild(line);
  }
  nb?.mark("vitae","Vida de Vástago, persecución y Mascarada");
  if(VITAE){
   const line=document.createElement("p");
   line.textContent="Vida de Vástago: "+VITAE.summary(game);
   root.appendChild(line);
  }
  if(CHASE){
   const status=CHASE.summary(game),line=document.createElement("p");
   line.textContent="Persecución y sigilo: "+(status.crouched?"discreto":"normal")+
    " · capturas "+status.captures+" · huidas "+status.escapes;
   root.appendChild(line);
   for(const fact of status.history){
    const entry=document.createElement("p");entry.textContent="• "+fact;root.appendChild(entry);
   }
  }
  if(CIV){
   const summary=CIV.summary(game),line=document.createElement("p");
   line.textContent="Mascarada y policía: "+(summary.district||"París")+" · vigilancia "+summary.local+"/100 · testigos "+summary.witnesses;
   root.appendChild(line);
   for(const text of summary.logs){
    const note=document.createElement("p");note.textContent="• "+text;root.appendChild(note);
   }
  }
  nb?.mark("world","Sucesos nocturnos y vigilancia");
  if(REGION){
   for(const item of REGION.overview(game)){
    const row=document.createElement("p");
    row.textContent=item.name+" — "+item.title+": "+(item.outcome||item.stage)+".";
    root.appendChild(row);
   }
  }
  if(REACT){
    const state=REACT.summary(game),row=document.createElement("p");
    row.textContent="París reactivo: robo de Bastilla · "+(state.outcome||state.stage)+" · decisiones: "+state.actions+" · rumores: "+state.rumors;
    root.appendChild(row);
    for(const item of state.timeline){const entry=document.createElement("p");entry.textContent="• Bastilla: "+item;root.appendChild(entry);}
  }
  if(CITY){
    const entries=CITY.recent(game,null,12),line=document.createElement("p");
    line.textContent="Vida nocturna: "+CITY.summary(game).events+" sucesos esta noche · "+CITY.summary(game).shopsOpen+" comercios abiertos.";
    root.appendChild(line);
    for(const incident of entries){
      const note=document.createElement("p");
      note.textContent="• "+CITY.hhmm(incident.minute)+" · "+incident.district+": "+incident.title;
      root.appendChild(note);
    }
  }
  if(CITY){
   const observations=CITY.surveillanceJournal(game);
   if(observations.length){
    const heading=document.createElement("p");
    heading.textContent="Vigilancia civil sin verificar · anotaciones personales:";
    root.appendChild(heading);
    for(const description of observations){
     const row=document.createElement("p");
     row.textContent="• "+description;
     root.appendChild(row);
    }
   }
  }
  if(HUNTERS){
   const watch=HUNTERS.summary(game);
   const until=game.hunters?.cooldownUntilNight;
   const night=Math.floor(Number(game.clock?.night)||0);
   const respite=Number.isInteger(until)&&night>0&&night<=until;
   if(watch.active||watch.history.length||respite){
    const heading=document.createElement("p");
    heading.textContent="Seguimiento civil sin identificar · "+(watch.active?"observador activo":"sin observador activo")+". "+
     (respite?"Tras una confrontación, evitás nuevos seguimientos hasta finalizar la noche "+until+".":"");
    root.appendChild(heading);
    for(const event of watch.history){
     const row=document.createElement("p");
     row.textContent="• "+event;
     root.appendChild(row);
    }
   }
  }
  nb?.mark("resources","Contactos, recursos, corte y favores");
  const contacts=document.createElement("p");
  contacts.textContent="Contactos conocidos ("+game.knownNpcs.length+"/8): "+(game.knownNpcs.map(id=>Object.values(N.byLocation).find(n=>n.id===id)).filter(Boolean).map(n=>n.name+" ["+(game.npcRelations[n.id]||0)+"]").join("; ")||"Ninguno");
  root.appendChild(contacts);
  const resources=document.createElement("p");resources.textContent="Recursos mecánicos: "+M.summary(game)+" · "+SU.summary()+" · "+TACT.status(game)+" · "+ECON.summary(game)+" · "+POL.summary(game)+" · "+COURT.summary(game);root.appendChild(resources);
  const courtLine=document.createElement("p");courtLine.textContent="La corte de París: "+COURT.summary(game)+" · consultá la sección Corte en Acciones para audiencias y expedientes.";root.appendChild(courtLine);
  const politics=document.createElement("p");politics.textContent="Deudas y favores: "+POL.summary(game)+". Consultá Política en Acciones para ver vencimientos y acreedores.";root.appendChild(politics);
  for(const [place,state] of Object.entries(ST.init(game).locations)){
   const entry=document.createElement("p");entry.textContent="Escena "+(D.locations.find(l=>l.id===place)?.name||place)+": "+(state.success?"resuelta":"pendiente")+" · "+state.method+" · noche "+state.night;root.appendChild(entry);
  }
  const favours=Object.entries(game.access).filter(([k,v])=>v).map(([k])=>favorDescription(k));
  const favors=document.createElement("p");favors.textContent="Referencias y favores: "+(favours.join("; ")||"Ninguno");root.appendChild(favors);
  nb?.mark("history","Historial íntegro");
  game.history.forEach(entry=>{const r=document.createElement("p");r.textContent="• "+entry;root.appendChild(r);});
  nb?.finish();
  stopWalking();$("journalModal").classList.remove("hidden");
 }
 function setup(){
  COURTUI.bind({getGame:()=>game,ask:askMenu,roll:dicePool,log,save,refresh:hud,advance:advanceClock});
  POLUI.bind({getGame:()=>game,ask:askMenu,roll:dicePool,log,save,refresh:hud,advance:advanceClock,actions:traitsMenu});
  ECONUI.bind({getGame:()=>game,ask:askMenu,log,save,refresh:hud,advance:advanceClock,actions:traitsMenu});
  WORLDUI.bind({getGame:()=>game,ask:askMenu,roll:dicePool,forecast:(a,s,d)=>decisionForecast(game,a,s,d),log,save,refresh:hud,advance:advanceClock,exposure,actions:traitsMenu,observedPower:(name,result)=>{CIV?.power(game,name,result);VITAE?.ritual(game,name);}});
  TACTUI.bind({getGame:()=>game,ask:askMenu,roll:dicePool,log,save,refresh:hud,advance:advanceClock,exposure,faction:increaseFaction,scene:id=>id==="bapthiste"?ELI.menu():SU.openScene(D.locations.find(l=>l.id===id)),bapthisteOutcome:caseAfterBattle,actions:traitsMenu,vitaeFrenzy:(reason)=>VITAE?.frenzy(game,reason),vitaeRitual:(name)=>VITAE?.ritual(game,name)});
  SU.bind({getGame:()=>game,ask:askMenu,roll:dicePool,exposure,log,faction:increaseFaction,advance:advanceClock,refresh:hud,save,visualTime:()=>visualTime});
  if(ELI)ELI.bind({getGame:()=>game,ask:askMenu,roll:dicePool,forecast:(attr,skill,difficulty,bonus)=>{const p=decisionForecast(game,attr,skill,difficulty,bonus);return p.dice+" dados · "+p.chance+"% de éxito";},forecastInfo:(a,s,d,b)=>decisionForecast(game,a,s,d,b),exposure,log,faction:increaseFaction,advance:advanceClock,refresh:hud,save,enterInterior:enterCaseInterior});
  if(HCASE)HCASE.bind({getGame:()=>game,ask:askMenu,roll:dicePool,exposure,log,advance:advanceClock,refresh:hud,save});
  window.VTM_PARKER_DOSSIER?.bind({getGame:()=>game,save,refresh:hud,advance:advanceClock});
  if(ACT)ACT.bind({getGame:()=>game,ask:askMenu,roll:dicePool,exposure,log,refresh:hud,save,advance:advanceClock,bapthiste:caseBapthisteEncounter});
  if(CITY)CITY.bind({getGame:()=>game,ask:askMenu,roll:dicePool,exposure,log,refresh:hud,save,advance:advanceClock});
  if(REACT)REACT.bind({getGame:()=>game,ask:askMenu,roll:dicePool,log,refresh:hud,save,advance:advanceClock,exposure});
  if(REGION)REGION.bind({getGame:()=>game,ask:askMenu,roll:dicePool,log,refresh:hud,save,advance:advanceClock,exposure});
  if(CIV)CIV.bind({getGame:()=>game,ask:askMenu,roll:dicePool,log,refresh:hud,save,advance:advanceClock,faction:increaseFaction});
  if(CHASE)CHASE.bind({getGame:()=>game,ask:askMenu,roll:dicePool,log,refresh:hud,save,advance:advanceClock});
  if(VITAE)VITAE.bind({getGame:()=>game,ask:askMenu,log,refresh:hud,save});
  if(PRINC)PRINC.bind({getGame:()=>game,ask:askMenu,roll:dicePool,log,refresh:hud,save,advance:advanceClock,exposure});
  if(CONSP)CONSP.bind({getGame:()=>game,ask:askMenu,roll:dicePool,forecast:(a,s,d,b)=>decisionForecast(game,a,s,d,b),log,refresh:hud,save,advance:advanceClock,exposure,faction:increaseFaction});
  if(CITY){const line=document.createElement("p");line.id="cityLifeStatus";line.className="caption";
    document.querySelector(".exploration-panel")?.appendChild(line);}
  if(REACT){const line=document.createElement("p");line.id="reactiveStatus";line.className="caption";
    document.querySelector(".exploration-panel")?.appendChild(line);}
  if(REGION){const line=document.createElement("p");line.id="regionalReactiveStatus";line.className="caption";
    document.querySelector(".exploration-panel")?.appendChild(line);}
  if(CIV){const line=document.createElement("p");line.id="consequencesStatus";line.className="caption";
    document.querySelector(".exploration-panel")?.appendChild(line);}
  if(CHASE){const line=document.createElement("p");line.id="stealthStatus";line.className="caption";
    document.querySelector(".exploration-panel")?.appendChild(line);}
  if(VITAE){const line=document.createElement("p");line.id="vitaeStatus";line.className="caption";
    document.querySelector(".exploration-panel")?.appendChild(line);}
  if(CONSP){const line=document.createElement("p");line.id="conspiracyStatus";line.className="caption";
    document.querySelector(".exploration-panel")?.appendChild(line);}
  const actionButton=document.createElement("button");actionButton.id="actionsBtn";actionButton.textContent="✦ Acciones";actionButton.title="Usar las capacidades de la ficha";
  $("characterBtn").after(actionButton);actionButton.addEventListener("click",traitsMenu);
  // El resumen completo incluye datos de combate y economía: mantenerlo accesible
  // sin forzar una columna estrecha del panel de personaje.
  const details=document.createElement("details");details.className="mechanics-details";
  const summary=document.createElement("summary");summary.textContent="Estado y recursos detallados";
  const state=document.createElement("p");state.id="mechanicsSummary";state.className="caption mechanics-summary";
  details.append(summary,state);
  document.querySelector(".character-panel")?.appendChild(details);
  $("startNew").addEventListener("click",()=>{creator=freshDraft();step=0;renderCreator();});
  $("continueGame").addEventListener("click",()=>{
   const persisted=loadForEntry(),status=$("portable-save-status");
   if(!persisted){if(status)status.textContent="No hay partida guardada recuperable.";notice("No hay partida guardada recuperable.");return;}
   const recovered=loadedFromBackup;
   if(recovered&&!window.confirm("El guardado principal está ausente o dañado. Hay una copia de respaldo válida. ¿Querés recuperarla?"))return;
   game=persisted;
   try{
    const saved=enterGame();
    if(recovered&&saved)notice("Se recuperó la última copia válida de tu partida.");
   }catch(e){
    // Una migración incompleta nunca debe quedar activa en el menú ni
    // exponerse a los autoguardados de blur/visibilitychange.
    game=null;saveBaseline=undefined;saveConflict=false;stopWalking();show("welcome");
    if(status)status.textContent="No se pudo abrir la partida. No se guardará una carga incompleta; conservá tus archivos de respaldo.";
    return;
   }
   if(status)status.textContent="";
   if(ST.initialDisciplinesPending(game))disciplineCeremony();
  });
  $("previousStep").addEventListener("click",()=>{if(step>0){step--;renderCreator();}});
  $("nextStep").addEventListener("click",()=>{if(validation(step))return;if(step===5)startStory();else{step++;renderCreator();}});
  $("dialogClose").addEventListener("click",()=>{closeDialog();if(game&&ST.initialDisciplinesPending(game))disciplineCeremony();});
  $("characterBtn").addEventListener("click",sheetModal);
  $("districtMapBtn").addEventListener("click",()=>{if(game?.scene==="district")leaveDistrict();});
  $("stageDestinations")?.addEventListener("click",()=>{
   if(!game||game.scene!=="paris"||overlayOpen()||game.combat?.active)return;
   const go=(x,y)=>{if(game.scene!=="paris"||game.combat?.active)return;stopWalking();const target={x:clamp(x,12,469),y:clamp(y,25,285)},route=P?P.path("paris",{x:game.x,y:game.y},target):[target];walkTarget=route.shift()||null;walkRoute=route;};
   askMenu("Destinos de París","Marcá el destino y caminá por el atlas simbólico. El Sena se cruza por los puentes; no hay teletransporte.",[
    {label:"Volver a la residencia",action:()=>go(46,269)},
    ...D.locations.map(l=>({label:l.name,action:()=>go((l.x+l.w/2)/2.1,(l.y+l.h/2)/2)})),
    {label:"Cancelar",action:()=>{}}
   ],"MAPA NOCTURNO");
  });
  $("stageMapExit").addEventListener("click",()=>{
   if(game?.scene!=="district"||overlayOpen()||game.combat?.active)return;
   leaveDistrict(); // La misma salida ya existente: tiempo, guardado y escena.
  });
  $("restNightBtn").addEventListener("click",restUntilTomorrow);
  $("appearanceBtn").addEventListener("click",openAppearance);
  $("appearanceCancel").addEventListener("click",closeAppearance);
  $("appearanceApply").addEventListener("click",()=>{
    if(!game||!pendingLook)return;
    game.character.appearance=V.normalize(pendingLook.appearance);
    const saved=save();closeAppearance();if(saved)notice("Apariencia guardada.");
  });
  $("sheetClose").addEventListener("click",()=>$("sheetModal").classList.add("hidden"));
  $("journalBtn").addEventListener("click",journalModal);
  $("journalClose").addEventListener("click",()=>$("journalModal").classList.add("hidden"));
  $("manualSaveBtn").addEventListener("click",()=>{if(save())notice("Partida guardada.");});
  $("visualEffectsBtn").addEventListener("click",()=>{
    effectsEnabled=!effectsEnabled;
    try{localStorage.setItem("cronicas-paris-visual-fx",effectsEnabled?"1":"0");}catch(e){}
    updateFxButton();
    notice(effectsEnabled?"Efectos ambientales activados.":"Efectos ambientales desactivados.");
  });
  updateFxButton();
  $("titleBtn").addEventListener("click",()=>{
   // No abandonar la partida si falló la escritura o no se puede recuperar.
   if(!save()){
    // Una partida activa obsoleta no puede sobrescribir la última guardada.
    // Sólo salir sin guardar tras consentimiento explícito y copia recuperable.
    if(saveConflict&&load()&&window.confirm("Otra pestaña modificó la partida guardada. ¿Volver al menú para cargarla? Se perderán los cambios sin guardar de esta pestaña.")){
     if(!load()){notice("La versión guardada dejó de ser recuperable. Seguís en esta partida.");return;}
     stopWalking();game=null;saveBaseline=undefined;saveConflict=false;show("welcome");$("continueGame").disabled=false;
    }
    return;
   }
   if(!load()){
    notice("No se pudo verificar el guardado. Seguís en la partida para evitar perder el progreso.");
    return;
   }
   stopWalking();game=null;show("welcome");$("continueGame").disabled=false;
  });
  $("touchUse").addEventListener("click",interact);
  $("touchSprint")?.addEventListener("click",()=>{if(!pilotStreet()||overlayOpen()||game.combat?.active)return;touchSprint=!touchSprint;updateTouchSprint();});
  for(const b of document.querySelectorAll("[data-move]")){
   const dir=b.dataset.move;b.addEventListener("pointerdown",e=>{if(overlayOpen())return;e.preventDefault();touchMove=dir;b.setPointerCapture?.(e.pointerId);});
   ["pointerup","pointercancel","lostpointercapture"].forEach(evt=>b.addEventListener(evt,()=>{if(touchMove===dir)touchMove=null;}));
  }
  window.addEventListener("keydown",e=>{
   if(window.VTM_AUDIO_UI?.isOpen())return;
   const k=e.key.toLowerCase();
   if(k==="escape"&&game&&!$("play").classList.contains("hidden")&&overlayOpen()){
    if(!$("dialog").classList.contains("hidden"))closeDialog();
    $("sheetModal").classList.add("hidden");$("journalModal").classList.add("hidden");closeAppearance();
    stopWalking();if(ST.initialDisciplinesPending(game))disciplineCeremony();return;
   }
   if(["INPUT","SELECT","TEXTAREA"].includes(e.target?.tagName)||e.target?.isContentEditable)return;
   // Mantener el foco accesible del botón tras cerrar una ficha o un diario.
   // WASD/flechas y los atajos sin activación nativa siguen jugando; Espacio
   // y Enter permanecen reservados para activar el control enfocado.
   if(["BUTTON","A"].includes(e.target?.tagName)&&!["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift","e","c"].includes(k))return;
   if(e.ctrlKey||e.altKey||e.metaKey)return;
   if(!game||$("play").classList.contains("hidden")||overlayOpen())return;
   if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();
   keys.add(k);if(e.repeat)return;
   if(k==="c"&&CHASE&&game.scene==="district"){CHASE.toggle(game);hud();save();notice(CHASE.summary(game).crouched?"Modo sigilo activado.":"Modo sigilo desactivado.");return;}
   if(k==="e"||k===" ")interact();
  });
  window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener("blur",()=>{stopWalking();if(game)save();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&game){stopWalking();save();}});
  canvas.addEventListener("pointerdown",e=>{
   if(!game||overlayOpen())return;
   const r=canvas.getBoundingClientRect();
   const x=(e.clientX-r.left)/r.width*480,y=(e.clientY-r.top)/r.height*300;
   if(game.scene==="paris"&&window.VTM_ATLAS_NAV&&!window.VTM_ATLAS_NAV.canStand(x,y))notice("El Sena sólo se cruza por puentes. Marcamos un punto accesible.");
   if(P){
      const route=routeToInteraction({x,y});
      walkTarget=route.shift()||null;walkRoute=route;
   }else{
      walkTarget={x:clamp(x,12,469),y:clamp(y,25,285)};walkRoute=[];
   }
  });
  // Import preflight runs full existing migration on a temporary state. No
  // storage writes are allowed during preflight; restore active state in finally.
  try{window.VTM_PORTABLE_UI?.bind({clans:D.clans,key:SAVE_KEY,storage:localStorage,
   preflight:(candidate)=>{
    const previous=game;portablePreflight=true;
    try{game=candidate;expandSave();return game;}
    finally{game=previous;portablePreflight=false;}
   },
   onImported:()=>{game=null;stopWalking();window.location.reload();}
  });}catch(e){}
  $("continueGame").disabled=!load();window.requestAnimationFrame(frame);
 }
 setup();
})();