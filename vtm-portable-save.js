"use strict";
/* Portable local save: no network and no writes.
 * Existing VTM_SAVE remains sole writer. Imported data is never executable.
 * An explicit UI confirmation and migration preflight are needed before use. */
window.VTM_PORTABLE_SAVE=(()=>{
 const format="cronicas-paris-save", envelopeVersion=1, maxBytes=2*1024*1024;
 const forbidden=new Set(["__proto__","prototype","constructor"]);
 const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 function validateTree(root){
  const stack=[[root,0]];let count=0;
  while(stack.length){
   const [value,depth]=stack.pop();
   if(++count>100000||depth>40)throw Error("Partida demasiado compleja.");
   if(typeof value==="number"&&!Number.isFinite(value))throw Error("Valor numérico no válido.");
   if(typeof value==="string"&&/<\s*[!/?a-z]/i.test(value))throw Error("Marcado HTML no permitido en partidas portátiles.");
   if(typeof value==="object"&&value!==null){
    for(const key of Object.keys(value)){
     if(forbidden.has(key))throw Error("Clave de datos no permitida.");
     stack.push([value[key],depth+1]);
    }
   }
  }
 }
 function inspect(text,clans){
  if(typeof text!=="string"||new TextEncoder().encode(text).length>maxBytes)throw Error("Archivo de partida demasiado grande o no válido.");
  let root;
  try{root=JSON.parse(text);}catch{throw Error("El archivo no contiene JSON válido.");}
  validateTree(root);
  const wrapped=root?.format===format;
  if(wrapped&&root.envelopeVersion!==envelopeVersion)throw Error("Formato de respaldo incompatible.");
  const game=wrapped?root.game:root;
  if(!plain(game)||game.version!==1||!plain(game.character)||!Object.prototype.hasOwnProperty.call(clans||{},game.character.clan))throw Error("Partida incompatible: versión o clan no válido.");
  if(window.VTM_SAVE?.parse&&!window.VTM_SAVE.parse(JSON.stringify(game),clans))throw Error("La partida contiene estructuras de datos inválidas.");
  const character=game.character;
  if(typeof character.name!=="string"||!character.name.trim()||character.name.length>200||!plain(character.attr)||!plain(character.skills)||!plain(character.virtues)||!Array.isArray(game.history)||typeof game.scene!=="string"||!Number.isFinite(game.x)||!Number.isFinite(game.y))throw Error("La partida no contiene una ficha y un escenario completos.");
  if(game.history.some(x=>typeof x!=="string"))throw Error("Historial de partida no válido.");
  if(game.clock!==undefined&&(!plain(game.clock)||!Number.isFinite(game.clock.night)||!Number.isFinite(game.clock.minutes)))throw Error("Reloj de partida no válido.");
  // Preview never divulges evidence or narrative secrets.
  return {game,summary:{name:character.name,clan:character.clan,scene:game.scene,night:game.clock?.night??1,embraced:game.embraced===true},wrapped};
 }
 function serialize(game,clans){
  const text=JSON.stringify({format,envelopeVersion,game},null,2);
  inspect(text,clans);
  return text;
 }
 function exportStored(storage,key,clans){
  const saver=window.VTM_SAVE,result=saver?.load(storage,key,clans);
  if(!result)throw Error("No hay una partida válida para exportar.");
  try{return {text:serialize(result.game,clans),fromBackup:result.fromBackup};}
  catch(primaryError){
   // El formato portátil es más estricto que la lectura local histórica.
   // Si el principal no se puede exportar, la copia válida no debe quedar
   // inaccesible. No recuperar ni modificar ninguna entrada al descargar.
   if(!result.fromBackup){
    try{
     const backup=saver.parse(storage.getItem(saver.backupKey(key)),clans);
     if(backup)return {text:serialize(backup,clans),fromBackup:true};
    }catch{}
   }
   throw primaryError;
  }
 }
 function archiveKey(key){return key+"-import-previous";}
 // Require an explicit, successful preflight supplied by the game integration.
 // Archive both previous raw entries before altering the primary. The existing
 // backup is deliberately untouched, even when it is corrupt.
 function commit(storage,key,game,clans,preflight){
  if(typeof preflight!=="function")throw Error("Falta verificar la partida con el motor.");
  const checked=inspect(serialize(game,clans),clans).game;
  const candidate=preflight(checked);
  if(!candidate)throw Error("El motor no pudo validar la partida.");
  const payload=JSON.stringify(inspect(serialize(candidate,clans),clans).game);
  const previous=storage.getItem(key),backup=storage.getItem(window.VTM_SAVE.backupKey(key));
  // Keep the newest archived previous pair; retain existing archive when
  // importing into an otherwise empty profile.
  if(previous!==null||backup!==null){
   const archive=JSON.stringify({format:"cronicas-paris-previous",primary:previous,backup});
   storage.setItem(archiveKey(key),archive);
   if(storage.getItem(archiveKey(key))!==archive)throw Error("No se pudo conservar la partida anterior. No se importó nada.");
  }
  // Re-read after writing archive; concurrent writes must not be replaced.
  if(storage.getItem(key)!==previous||storage.getItem(window.VTM_SAVE.backupKey(key))!==backup)throw Error("La partida cambió en otra pestaña. Cerrá las otras pestañas y volvé a intentar.");
  storage.setItem(key,payload);
  if(storage.getItem(key)!==payload)throw Error("No se pudo verificar la importación. La copia anterior sigue disponible.");
  return true;
 }
 function exportPrevious(storage,key,clans){
  let archive;
  try{archive=JSON.parse(storage.getItem(archiveKey(key)));}catch{}
  if(archive?.format!=="cronicas-paris-previous")throw Error("No hay partida anterior archivada.");
  for(const raw of [archive.primary,archive.backup]){
   try{return serialize(inspect(raw,clans).game,clans);}catch{}
  }
  throw Error("La partida anterior no es recuperable con este formato.");
 }
 return Object.freeze({format,maxBytes,inspect,serialize,exportStored,archiveKey,commit,exportPrevious});
})();
