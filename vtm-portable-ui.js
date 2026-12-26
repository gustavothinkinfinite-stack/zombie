"use strict";
/* Main-menu only import/export. No network. Data preview rendered as text. */
window.VTM_PORTABLE_UI=Object.freeze({
 bind({clans,key,storage,preflight,onImported}){
  const P=window.VTM_PORTABLE_SAVE,menu=document.getElementById("portable-save-actions");
  if(!P||!menu||menu.dataset.bound)return;
  menu.dataset.bound="true";
  const get=id=>document.getElementById(id),status=get("portable-save-status"),input=get("portable-save-file");
  const say=text=>{status.textContent=text;};
  function download(text,suffix){
   const url=URL.createObjectURL(new Blob([text],{type:"application/json"})),a=document.createElement("a");
   a.href=url;a.download="cronicas-paris-"+suffix+".json";a.hidden=true;document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  get("portable-save-export").addEventListener("click",()=>{
   try{const out=P.exportStored(storage,key,clans);download(out.text,"partida");say(out.fromBackup?"Respaldo recuperable descargado.":"Partida guardada descargada.");}catch(e){say(e.message);}
  });
  get("portable-save-previous").addEventListener("click",()=>{
   try{download(P.exportPrevious(storage,key,clans),"anterior");say("Partida anterior descargada.");}catch(e){say(e.message);}
  });
  get("portable-save-import").addEventListener("click",()=>input.click());
  input.addEventListener("change",async()=>{
   const file=input.files?.[0];input.value="";if(!file)return;
   try{
    if(file.size>P.maxBytes)throw Error("Archivo demasiado grande.");
    if(document.getElementById("welcome").classList.contains("hidden"))throw Error("Importá únicamente desde el menú principal.");
    const inspected=P.inspect(await file.text(),clans),s=inspected.summary;
    // Never render arbitrary imported strings as markup.
    say("Partida: "+s.name+" · "+s.clan+" · noche "+s.night+".");
    const approved=window.confirm("Importar la partida de "+s.name+" ("+s.clan+", noche "+s.night+")? Reemplaza la partida principal; conservaremos la anterior y el respaldo si hay espacio. Cerrá otras pestañas de Crónicas de París antes de aceptar.");
    if(!approved){say("Importación cancelada. Tu partida no cambió.");return;}
    if(document.getElementById("welcome").classList.contains("hidden"))throw Error("Volvé al menú principal para importar.");
    P.commit(storage,key,inspected.game,clans,preflight);
    say("Partida importada. La anterior sigue disponible para descargar.");
    onImported();
   }catch(e){say(e?.message||"No se pudo importar. Revisá el archivo y el almacenamiento.");}
  });
 }
});
