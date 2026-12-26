"use strict";
/* Original painted four-direction avatar. Source poses/independent RGB material
 * masks are generated offline, appearance changes only the cached paint layer.
 * No gameplay state, geometry or saved profile is changed. */
window.VTM_PAINTED_AVATAR=(()=>{
 const W=176,H=256,COLS=5,ROWS=4,assets=new Map(),cache=new Map();
 const dirs={down:0,right:1,up:2,left:3};
 const accents={Toreador:"#be778f",Ventrue:"#b5b5a3",Tremere:"#a68abe",Nosferatu:"#729a80",Brujah:"#c57e77",Gangrel:"#657b60",Malkavian:"#baa1c8"};
 const color=(id,key)=>window.VTM_APPEARANCE?.palettes?.[key]?.find(v=>v.id===id)?.color||({skin:"#d9ae96",hair:"#222029",coat:"#313442"}[key]);
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),clamp=n=>Math.max(0,Math.min(255,n)),luma=(r,g,b)=>.2126*r+.7152*g+.0722*b;
 function style(look){return ["corto","largo","recogido"].includes(look?.hairstyle)?look.hairstyle:"corto";}
 function get(id){
  if(assets.has(id))return assets.get(id);if(typeof Image!=="function"||typeof document==="undefined")return null;
  const a={state:"loading",image:new Image(),mask:new Image(),callbacks:new Set(),decoded:null};assets.set(id,a);let remaining=2;
  const finish=()=>{if(a.state!=="loading")return;if(--remaining)return;
   if([a.image,a.mask].every(v=>v.naturalWidth===W*COLS&&v.naturalHeight===H*ROWS)){try{const c=document.createElement("canvas");c.width=W*COLS;c.height=H*ROWS;const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(a.image,0,0);const art=ctx.getImageData(0,0,c.width,c.height);ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(a.mask,0,0);a.decoded={art,mask:ctx.getImageData(0,0,c.width,c.height)};a.state="ready";}catch{a.state="failed";}}else a.state="failed";
   const callbacks=[...a.callbacks];a.callbacks.clear();for(const f of callbacks)try{f(a.state)}catch{}
  };
  const fail=()=>{a.state="failed";a.callbacks.clear();};
  for(const img of [a.image,a.mask]){img.onload=finish;img.onerror=fail;}
  const base="art-prototype/characters/avatar-rig/"+id;a.image.src=base+".webp";a.mask.src=base+"-mask.png";return a;
 }
 function ready(look,cb){const a=get(style(look));if(a?.state==="loading"&&typeof cb==="function")a.callbacks.add(cb);return a?.state||"unavailable";}
 function recolor(a,look,o){
  const id=[style(look),look.skin,look.hair,look.coat,o.embraced?(o.clan==="Nosferatu"?"n":"e"):"m"].join(":");if(cache.has(id)){const cv=cache.get(id);cache.delete(id);cache.set(id,cv);return cv;}
  if(!a?.decoded||typeof document==="undefined")return null;
  const out=document.createElement("canvas");out.width=W*COLS;out.height=H*ROWS;const c=out.getContext("2d",{willReadFrequently:true}),d=c.createImageData(out.width,out.height),src=a.decoded.art.data,mask=a.decoded.mask.data;
  const skin=rgb(color(look.skin,"skin")),hair=rgb(color(look.hair,"hair")),coat=rgb(color(look.coat,"coat")),v=o.embraced?(o.clan==="Nosferatu"?(look.skin==="oscuro"?.92:.84):.92):1;for(let k=0;k<3;k++)skin[k]*=v;
  for(let i=0;i<src.length;i+=4){d.data[i+3]=src[i+3];if(!src[i+3])continue;const l=luma(src[i],src[i+1],src[i+2]),s=mask[i]/255,h=mask[i+1]/255,b=mask[i+2]/255;for(let k=0;k<3;k++)d.data[i+k]=clamp(src[i+k]*(1-s-h-b)+(skin[k]+(l-124)*.95)*s+(hair[k]+(l-46)*1.12)*h+(coat[k]+(l-60)*.88)*b);}
  c.putImageData(d,0,0);if(cache.size>=3)cache.delete(cache.keys().next().value);cache.set(id,out);return out;
 }
 function accessory(c,o,look,dir){
  // Coordinates use the atlas's logical 176x256 cell before scaling. The
  // fabric/metal is shaded; no accessory is painted over the back of a face.
  const side=dir===1||dir===3,sign=dir===3?-1:1,cx=W/2+(side?-sign*(o.walking?12:5):0),headCx=W/2+(side?sign*8:0);
  if(look.detail==="lentes"&&dir!==2){c.save();c.strokeStyle="#222733";c.lineWidth=1;const y=38;if(side){c.beginPath();c.ellipse(headCx+sign*3,y,4.6,2.3,0,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(headCx-sign*1,y);c.lineTo(headCx-sign*10,y-1);c.stroke();}else{for(const i of [-1,1]){c.beginPath();c.ellipse(cx+i*6,y,4.6,2.5,0,0,Math.PI*2);c.stroke();}c.beginPath();c.moveTo(cx-1.6,y);c.lineTo(cx+1.6,y);c.stroke();}c.restore();}
  if(look.detail==="broche"&&dir!==2){const x=cx+(side?sign*3:11),y=78;c.save();let g=c.createLinearGradient(x-2,y-2,x+2,y+2);g.addColorStop(0,"#f2dba8");g.addColorStop(.5,o.embraced?(accents[o.clan]||"#caa984"):"#c2a06e");g.addColorStop(1,"#60482e");c.fillStyle=g;c.beginPath();c.ellipse(x,y,2.6,3.2,-.4,0,Math.PI*2);c.fill();c.restore();}
  if(look.detail==="bufanda"){const x=cx,y=side?64:60;c.save();const g=c.createLinearGradient(x-13,y-5,x+15,y+12);g.addColorStop(0,"#b2919b");g.addColorStop(.28,"#6a495a");g.addColorStop(.56,"#957380");g.addColorStop(1,"#3f2938");c.fillStyle=g;c.beginPath();c.moveTo(x-13,y-4);c.quadraticCurveTo(x,y+2,x+13,y-5);c.lineTo(x+11,y+6);c.quadraticCurveTo(x,y+11,x-12,y+6);c.closePath();c.fill();if(dir!==2){const t=o.walking?Math.sin(Number(o.cycle)*7)*1.5:0;c.beginPath();c.moveTo(x+2,y+4);c.quadraticCurveTo(x+10,y+12,x+8+t,y+26);c.lineTo(x+1+t,y+29);c.quadraticCurveTo(x+3,y+17,x-3,y+7);c.closePath();c.fill();}c.strokeStyle="#c4a6ad55";c.lineWidth=.7;for(let i=0;i<4;i++){c.beginPath();c.moveTo(x-10+i*6,y);c.lineTo(x-9+i*6,y+5);c.stroke();}c.restore();}
  if(o.embraced&&look.detail!=="broche"&&dir!==2){c.save();c.fillStyle=accents[o.clan]||"#b7a4a3";c.beginPath();c.ellipse(cx+(side?sign*3:11),80,1.45,1.45,0,0,Math.PI*2);c.fill();c.restore();}
 }
 function frame(o={}){const dir=dirs[o.facing]??0,i=o.walking?1+((Math.floor((Number(o.cycle)||0)*1.55)%4+4)%4):0;return{dir,index:i};}
 function draw(c,x,y,o={}){
  if(!c?.drawImage||!c.ellipse||!o.appearance||o.npc||o.master||o.mapScale)return false;const look=window.VTM_APPEARANCE?.normalize?.(o.appearance)||o.appearance,a=get(style(look));if(a?.state!=="ready")return false;let atlas;try{atlas=recolor(a,look,o);}catch{return false;}if(!atlas)return false;
  const {dir,index}=frame(o),k=Math.max(.3,Math.min(1,Number(o.scale)||.83)),height=45*k,width=height*W/H,bottom=o.groundAnchor?y:y+21*k,bob=o.walking?Math.abs(Math.sin((Number(o.cycle)||0)*3))*.22:Math.sin((Number(o.time)||0)*1.15)*.18;
  c.save();c.imageSmoothingEnabled=true;c.beginPath();c.ellipse(x,bottom+.4,Math.max(3,7.4*k),Math.max(1.3,2.5*k),0,0,Math.PI*2);c.fillStyle="#080b1385";c.fill();if(!o.preview){c.beginPath();c.ellipse(x,bottom+.4,8.2*k,2.8*k,0,0,Math.PI*2);c.strokeStyle="#e2c28e";c.lineWidth=.7;c.stroke();}c.drawImage(atlas,index*W,dir*H,W,H,x-width/2,bottom-height-bob,width,height);c.translate(x-width/2,bottom-height-bob);c.scale(width/W,height/H);accessory(c,o,look,dir);c.restore();return true;
 }
 return Object.freeze({draw,ready,frame,status:look=>get(style(look))?.state||"unavailable",version:"painted-avatar-01"});
})();