"use strict";
/* Painted full-body cutouts for fixed, known characters. The customizable
 * protagonist and moving actors keep the articulated renderer, never a single skin.
 */
window.VTM_NOIR_CHARACTER_ART=(()=>{
 const assets=new Map(),files={"domitor-toreador":"duvalier-seated.webp",isabelle:"isabelle-standing.webp"};
 function idFor(o){
  if(o?.walking||o?.mapScale||o?.districtScale)return null;
  if(o?.npc?.id==="isabelle")return "isabelle";
  if(o?.master&&o?.clan==="Toreador"&&o?.seated&&!o?.npc)return "domitor-toreador";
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
  const scale=Number(o.scale)||.83,h=(id==="domitor-toreador"?49:47)*scale,w=h*a.img.naturalWidth/a.img.naturalHeight,bottom=y+(id==="domitor-toreador"?27:21);
  c.save();c.imageSmoothingEnabled=true;
  if(id!=="domitor-toreador"&&c.ellipse){c.beginPath();c.ellipse(x,bottom-.4,w*.64,2.2,0,0,Math.PI*2);c.fillStyle="#080d135e";c.fill();}
  c.drawImage(a.img,x-w/2,bottom-h,w,h);c.restore();return true;
 }
 return Object.freeze({draw,idFor,status:id=>get(id)?.state||"unavailable"});
})();