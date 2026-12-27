"use strict";
/* Original tiny environmental fauna for the existing Tunnels drain.
 * Presentation only. The caller supplies the pure observable model view;
 * this module never reads game state, changes clock/save, creates roles,
 * exposes identity, decides activation or awards evidence. */
window.VTM_NOIR_FAUNA=(()=>{
 const FILE="art-prototype/fauna/tuneles-rats.webp",FW=96,FH=32,FRAMES=3;
 // Narrow dry floor strip plus grate / endcap. The channel water between these sites is
 // never crossed. Length includes tail, about 45–48cm at 10u/m.
 const sites=Object.freeze([
  {x:262.8,y:193.6,home:260.7,homeY:199.6,len:4.8,restFacing:1,delay:0},
  {x:263.3,y:206.2,home:260.7,homeY:206.2,len:4.55,restFacing:-1,delay:.09},
  {x:326.65,y:193.7,home:327.45,homeY:202.7,len:4.60,restFacing:-1,delay:.16}
 ].map(Object.freeze));
 const clamp=n=>Math.max(0,Math.min(1,n)),ease=t=>t*t*(3-2*t),states=new Set(["rest","scatter","return","hidden"]);
 let asset=null;
 function ensure(){
  if(asset)return asset;if(typeof Image!=="function")return null;
  const a={img:new Image(),state:"loading"};asset=a;
  a.img.onload=()=>{a.state=a.img.naturalWidth===FW*FRAMES&&a.img.naturalHeight===FH?"ready":"invalid";};
  a.img.onerror=()=>{a.state="failed";};a.img.src=FILE;return a;
 }
 function samples(view,options={}){
  options=options||{};
  if(!view||!states.has(view.state)||view.state==="hidden"||!Number.isFinite(view.progress))return [];
  let state=view.state,p=clamp(view.progress),moving=state!=="rest";
  if(options.fx===false&&moving){if((state==="scatter"&&p>=.5)||(state==="return"&&p<.5))return [];state="rest";moving=false;}
  const time=Number.isFinite(options.time)?options.time:0;
  return sites.map((s,i)=>{
   const toward=state==="scatter"?p:state==="return"?1-p:0;
   const t=moving?clamp((toward-s.delay)/(1-s.delay)):0,alpha=1-clamp((t-.70)/.30);
   const scatterFacing=s.home<s.x?-1:1,facing=state==="scatter"?scatterFacing:state==="return"?-scatterFacing:s.restFacing;
   const frame=moving&&t>0&&t<1?1+((Math.floor(time*7+i)%2+2)%2):0;
   const dir=Math.atan2(s.homeY-s.y,s.home-s.x),angle=moving&&t>0?(state==="return"?dir+Math.PI:dir):s.restFacing===1?0:Math.PI;
   return {x:s.x+(s.home-s.x)*ease(t),y:s.y+(s.homeY-s.y)*ease(t),len:s.len,width:s.len*FH/FW,alpha,angle,facing,frame};
  }).filter(s=>s.alpha>.001);
 }
 function fallback(c,len){
  // Legible natural silhouette, not a UI glyph. The same dimensions and
  // observable states are used if the optional image cannot be loaded.
  c.strokeStyle="#625951";c.lineWidth=.20;c.lineCap="round";
  c.beginPath();c.moveTo(-len*.13,.06);c.quadraticCurveTo(-len*.32,-.30,-len*.47,.11);c.stroke();
  c.fillStyle="#79756a";c.beginPath();c.ellipse(len*.10,0,len*.245,len*.13,0,0,Math.PI*2);c.fill();
  c.fillStyle="#827a6b";c.beginPath();c.ellipse(len*.31,0,len*.12,len*.09,0,0,Math.PI*2);c.fill();
  c.fillStyle="#73655c";for(const y of [-.38,.38]){c.beginPath();c.ellipse(len*.20,y,.23,.20,0,0,Math.PI*2);c.fill();}
 }
 function draw(c,view,options={}){
  const rats=samples(view,options);
  if(!rats.length||!c?.save||!c?.translate||!c?.ellipse)return false;
  const a=ensure();
  for(const s of rats){
   c.save();c.globalAlpha*=s.alpha;
   c.translate(s.x,s.y);c.rotate(s.angle);c.fillStyle="#080b1059";c.beginPath();c.ellipse(s.len*.09,.16,s.len*.24,s.len*.09,0,0,Math.PI*2);c.fill();c.imageSmoothingEnabled=true;
   if(a?.state==="ready"&&c.drawImage)c.drawImage(a.img,s.frame*FW,0,FW,FH,-s.len/2,-s.width/2,s.len,s.width);
   else fallback(c,s.len);
   c.restore();
  }
  return true;
 }
 return Object.freeze({draw,samples,status:()=>asset?.state||"unloaded",file:FILE,frameWidth:FW,frameHeight:FH});
})();