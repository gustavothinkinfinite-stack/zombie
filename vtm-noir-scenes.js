"use strict";
/* Two illustrations of the actual hunt roll result. Pure presentation, no simulation,
 * no extra choice or hidden information. Clear on every dialog opening/closing.
 */
window.VTM_NOIR_SCENES=(()=>{
 const files={hunt_success:{path:"hunt-success.webp",alt:"La noche recupera su calma después de la cacería."},hunt_failed:{path:"hunt-failed.webp",alt:"Una figura se aleja hacia el bulevar iluminado."}};
 let serial=0;
 function clear(){serial++;document.getElementById("noirSceneIllustration")?.remove();}
 function present(key){
  clear();const f=files[key],dialog=document.getElementById("dialog"),title=document.getElementById("dialogTitle"),text=document.getElementById("dialogText"),token=serial;
  if(!f||!dialog||!text||title?.textContent!=="La sed de sangre"||dialog.classList.contains("hidden"))return false;
  const img=document.createElement("img");img.alt=f.alt;img.id="noirSceneIllustration";img.decoding="async";
  img.onload=()=>{if(token!==serial||dialog.classList.contains("hidden")||title.textContent!=="La sed de sangre")return;text.before(img);};
  img.src="art-prototype/scenes/"+f.path;return true;
 }
 return Object.freeze({present,clear});
})();