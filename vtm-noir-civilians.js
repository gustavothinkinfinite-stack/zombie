"use strict";
/* Original hand-painted public civilian atlas. It never chooses or exposes
 * identities, affiliations, agendas, witness status or game state. */
window.VTM_NOIR_CIVILIANS=(()=>{
 const W=112,H=184,appearanceHeight=176,baseline=180,files=["civilian-man.webp","civilian-woman.webp","civilian-older.webp"],cache=new Map();
 const directions={down:0,left:1,right:2,up:3},stride=[1,0,2,0];
 function ensure(i){if(!Number.isInteger(i)||i<0||i>=files.length||typeof Image!=="function")return null;if(cache.has(i))return cache.get(i);
  const img=new Image(),a={img,state:"loading"};cache.set(i,a);img.onload=()=>{a.state=img.naturalWidth===W*4&&img.naturalHeight===H*3?"ready":"invalid"};img.onerror=()=>{a.state="failed"};img.src="art-prototype/civilians/"+files[i];return a;
 }
 function draw(c,x,y,o={}){
  if(!c?.drawImage||!c?.save||!c?.ellipse||!Number.isInteger(o.variant))return false;
  const i=((o.variant%files.length)+files.length)%files.length,a=ensure(i);if(a?.state!=="ready")return false;
  const k=Math.max(.3,Math.min(1,Number(o.scale)||.68)),cycle=Number(o.cycle)||0,frame=o.walking?stride[((Math.floor(cycle*7)%4)+4)%4]:0;
  // Existing public head glance is represented by a brief idle turn, not by a
  // path change. The feet remain anchored and the walking pose resumes.
  const direction=frame===0&&o.headFacing in directions?o.headFacing:o.facing,col=directions[direction]??0;
  const actualHeight=47*k,ratio=actualHeight/appearanceHeight,bottom=o.groundAnchor?y:y+(Number.isFinite(o.legacyOffset)?o.legacyOffset:21*k);
  c.save();c.imageSmoothingEnabled=true;c.beginPath();c.ellipse(x,bottom-.2,8*k,2.2*k,0,0,Math.PI*2);c.fillStyle="#080d1370";c.fill();
  c.drawImage(a.img,col*W,frame*H,W,H,x-W*ratio/2,bottom-baseline*ratio,W*ratio,H*ratio);c.restore();return true;
 }
 return Object.freeze({draw,status:i=>ensure(i)?.state||"unavailable",files:Object.freeze([...files]),frameWidth:W,frameHeight:H,baseline});
})();