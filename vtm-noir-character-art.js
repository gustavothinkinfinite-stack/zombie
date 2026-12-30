"use strict";
/* Painted full-body cutouts for fixed, known characters. The customizable
 * protagonist and moving actors keep the articulated renderer, never a single skin.
 */
window.VTM_NOIR_CHARACTER_ART=(()=>{
 const assets=new Map(),files={john:"john-standing.webp",ingrid:"ingrid-standing.webp",lucien:"lucien-standing.webp",archivista:"archivista-standing.webp",guardiana:"guardiana-standing.webp",marcus:"marcus-standing.webp","domitor-toreador":"duvalier-seated.webp","domitor-ventrue":"wyndham-seated.webp","domitor-tremere":"marcus-seated.webp","domitor-nosferatu":"erebos-seated.webp","domitor-brujah":"lucien-seated.webp","domitor-gangrel":"gabriel-seated.webp","domitor-malkavian":"marianne-seated.webp",isabelle:"isabelle-standing.webp",dupont:"dupont-standing.webp","keeper-hemeroteca-libreria":"juliette-standing.webp","keeper-passy-anticuario":"margot-bellier-standing.webp","keeper-passy-conserjeria":"emile-standing.webp","keeper-hemeroteca-encuadernacion":"paul-dufour-standing.webp","keeper-stjuly-cafe":"nadia-morel-standing.webp","keeper-stjuly-floristeria":"camille-riviere-standing.webp","keeper-saintdenis-lavanderia":"malik-benali-standing.webp","keeper-tuneles-electronica":"remi-garnier-standing.webp","keeper-bastilla-estudio":"zoe-martin-standing.webp","keeper-elysee-galeria":"anais-fournier-standing.webp","keeper-elysee-notaria":"benoit-lemaire-standing.webp","keeper-policia-copisteria":"thierry-caron-standing.webp","keeper-tuneles-almacen":"mireille-roche-standing.webp","keeper-bastilla-bar":"sofiane-petit-standing.webp","keeper-policia-cafeteria":"claire-dubois-standing.webp","keeper-saintdenis-reparaciones":"hugo-perrin-standing.webp"};
 function idFor(o){
  if(o?.walking||o?.mapScale||o?.districtScale)return null;
  if(o?.npc?.id==="ingrid"&&o?.groundAnchor&&!o?.seated)return "ingrid";
  if(o?.npc?.id==="john"&&o?.groundAnchor&&!o?.seated)return "john";
  if(o?.npc?.id==="lucien"&&o?.groundAnchor&&!o?.seated)return "lucien";
  if(o?.npc?.id==="guardiana"&&o?.groundAnchor&&!o?.seated)return "guardiana";
  if(o?.npc?.id==="archivista"&&o?.groundAnchor&&!o?.seated)return "archivista";
  if(o?.npc?.id==="marcus"&&o?.groundAnchor&&!o?.seated)return "marcus";
  if(o?.npc?.id==="keeper-hemeroteca-libreria"&&o?.groundAnchor)return "keeper-hemeroteca-libreria";
  if(o?.npc?.id==="keeper-passy-anticuario"&&o?.groundAnchor&&!o?.seated)return "keeper-passy-anticuario";
  if(o?.npc?.id==="keeper-passy-conserjeria"&&o?.groundAnchor&&!o?.seated)return "keeper-passy-conserjeria";
  if(o?.npc?.id==="keeper-tuneles-electronica"&&o?.groundAnchor&&!o?.seated)return "keeper-tuneles-electronica";
  if(o?.npc?.id==="keeper-bastilla-estudio"&&o?.groundAnchor&&!o?.seated)return "keeper-bastilla-estudio";
  if(o?.npc?.id==="keeper-elysee-galeria"&&o?.groundAnchor&&!o?.seated)return "keeper-elysee-galeria";
  if(o?.npc?.id==="keeper-elysee-notaria"&&o?.groundAnchor&&!o?.seated)return "keeper-elysee-notaria";
  if(o?.npc?.id==="keeper-policia-copisteria"&&o?.groundAnchor&&!o?.seated)return "keeper-policia-copisteria";
  if(o?.npc?.id==="keeper-tuneles-almacen"&&o?.groundAnchor&&!o?.seated)return "keeper-tuneles-almacen";
  if(o?.npc?.id==="keeper-bastilla-bar"&&o?.groundAnchor&&!o?.seated)return "keeper-bastilla-bar";
  if(o?.npc?.id==="keeper-policia-cafeteria"&&o?.groundAnchor&&!o?.seated)return "keeper-policia-cafeteria";
  if(o?.npc?.id==="keeper-saintdenis-reparaciones"&&o?.groundAnchor&&!o?.seated)return "keeper-saintdenis-reparaciones";
  if(o?.npc?.id==="keeper-saintdenis-lavanderia"&&o?.groundAnchor&&!o?.seated)return "keeper-saintdenis-lavanderia";
  if(o?.npc?.id==="keeper-stjuly-floristeria"&&o?.groundAnchor&&!o?.seated)return "keeper-stjuly-floristeria";
  if(o?.npc?.id==="keeper-stjuly-cafe"&&o?.groundAnchor&&!o?.seated)return "keeper-stjuly-cafe";
  if(o?.npc?.id==="keeper-hemeroteca-encuadernacion"&&o?.groundAnchor&&!o?.seated)return "keeper-hemeroteca-encuadernacion";
  if(o?.npc?.id==="isabelle")return "isabelle";if(o?.npc?.id==="dupont"&&o?.groundAnchor)return "dupont";
  if(o?.master&&o?.clan&&o?.seated&&!o?.npc){const id="domitor-"+String(o.clan).toLowerCase();if(files[id])return id;}
  return null;
 }
 function get(id){
  if(!files[id]||typeof Image!=="function")return null;if(assets.has(id))return assets.get(id);
  const img=new Image(),a={img,state:"loading"};assets.set(id,a);
  img.onload=()=>{a.state=img.naturalWidth>0&&img.naturalHeight>0?"ready":"invalid"};
  img.onerror=()=>{a.state="failed"};img.src="art-prototype/characters/"+files[id];return a;
 }
 function draw(c,x,y,o={}){
  const id=idFor(o);if(!id||!c?.drawImage||!c.save)return false;
  const a=get(id);if(a?.state!=="ready")return false;
  const seated=id.startsWith("domitor-"),scale=Number(o.scale)||.83,h=(seated?49:47)*scale,w=h*a.img.naturalWidth/a.img.naturalHeight,bottom=o.groundAnchor&&!seated?y:y+(seated?27:21);
  c.save();c.imageSmoothingEnabled=true;
  if(!seated&&c.ellipse){c.beginPath();c.ellipse(x,bottom-.4,w*.64,2.2,0,0,Math.PI*2);c.fillStyle="#080d135e";c.fill();}
  c.drawImage(a.img,x-w/2,bottom-h,w,h);c.restore();return true;
 }
 return Object.freeze({draw,idFor,status:id=>get(id)?.state||"unavailable"});
})();