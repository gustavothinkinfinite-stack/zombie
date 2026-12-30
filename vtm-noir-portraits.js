"use strict";
/* Original portrait art, explicitly keyed to known identities. The prior portrait remains
 * visible until asynchronous image load succeeds. Unknown identities never borrow faces. */
window.VTM_NOIR_PORTRAITS=(()=>{
 const files={"keeper-passy-anticuario":"margot-bellier","keeper-passy-conserjeria":"emile-laurent","keeper-stjuly-floristeria":"camille-riviere","keeper-stjuly-cafe":"nadia-morel","keeper-hemeroteca-encuadernacion":"paul-dufour","keeper-saintdenis-lavanderia":"malik-benali","keeper-tuneles-electronica":"remi-garnier","keeper-bastilla-estudio":"zoe-martin","keeper-elysee-galeria":"anais-fournier","keeper-elysee-notaria":"benoit-lemaire","keeper-policia-copisteria":"thierry-caron","keeper-tuneles-almacen":"mireille-roche","keeper-bastilla-bar":"sofiane-petit","keeper-policia-cafeteria":"claire-dubois","keeper-saintdenis-reparaciones":"hugo-perrin","keeper-hemeroteca-libreria":"juliette-bernard","domitor-ventrue":"wyndham","domitor-nosferatu":"erebos","domitor-gangrel":"gabriel","domitor-malkavian":"marianne",madeleine:"madeleine",claire:"claire",vasseur:"vasseur",bapthiste:"bapthiste",watchman:"watchman",archivista:"archivista",ingrid:"ingrid",john:"john",guardiana:"guardiana","domitor-toreador":"duvalier",isabelle:"isabelle",dupont:"dupont",marcus:"marcus","domitor-tremere":"marcus",lucien:"lucien","domitor-brujah":"lucien"};
 const cache=new Map(),requests=new WeakMap();
 function reset(canvas){
  if(!canvas)return;
  requests.set(canvas,Symbol());
  if(canvas.dataset)delete canvas.dataset.noirPortrait;
  if(canvas.width!==144)canvas.width=144;if(canvas.height!==176)canvas.height=176;
 }
 function paint(canvas,npc){
  const token=Symbol();requests.set(canvas,token);
  const slug=files[npc?.id];if(!slug||typeof Image!=="function")return false;
  const show=img=>{
   if(requests.get(canvas)!==token)return false;
   const dialog=typeof document!=="undefined"&&document.getElementById("dialog"),title=typeof document!=="undefined"&&document.getElementById("dialogTitle"),panel=typeof document!=="undefined"&&document.getElementById("portraitPanel");
   if(dialog?.classList.contains("hidden")||panel?.classList.contains("hidden")||(title&&title.textContent!==npc.name))return false;
   if(!img.naturalWidth||!img.naturalHeight)return false;
   canvas.width=432;canvas.height=528;const c=canvas.getContext("2d");c.imageSmoothingEnabled=true;
   const ratio=432/528,nr=img.naturalWidth/img.naturalHeight;
   let x=0,y=0,w=img.naturalWidth,h=img.naturalHeight;
   if(nr>ratio){w=h*ratio;x=(img.naturalWidth-w)/2;}else{h=w/ratio;y=(img.naturalHeight-h)/2;}
   c.drawImage(img,x,y,w,h,0,0,432,528);
   if(canvas.dataset)canvas.dataset.noirPortrait=slug;
   return true;
  };
  if(cache.has(slug)){const a=cache.get(slug);if(a.status==="ready")return show(a.img);if(a.status==="loading")a.callbacks.push(show);return false;}
  const img=new Image(),a={img,status:"loading",callbacks:[show]};cache.set(slug,a);
  img.onload=()=>{a.status=img.naturalWidth?"ready":"error";if(a.status==="ready")for(const fn of a.callbacks)fn(img);a.callbacks=[];};
  img.onerror=()=>{a.status="error";a.callbacks=[];};img.src="art-prototype/portraits/"+slug+".webp";return false;
 }
 return Object.freeze({reset,paint,known:id=>files[id]||null});
})();