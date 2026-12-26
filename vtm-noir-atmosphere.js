"use strict";
/* Filmic atmosphere driven only by the visible scene and player-facing FX setting.
 * No hidden NPC/case state; no per-frame canvas allocation or random texture.
 */
window.VTM_NOIR_ATMOSPHERE=(()=>{
 const colors={paris:["113,146,168",.035],passy:["218,185,145",.08],stjuly:["190,88,137",.09],elysee:["221,198,153",.07],hemeroteca:["206,159,111",.08],bastilla:["216,126,89",.09],saintdenis:["145,177,201",.07],policia:["131,174,207",.08],tuneles:["90,159,142",.09],Toreador:["211,137,111",.06],Ventrue:["145,171,196",.055],Tremere:["151,115,194",.07],Nosferatu:["87,157,142",.07],Brujah:["202,117,90",.065],Gangrel:["134,157,112",.055],Malkavian:["174,143,200",.065],"case-apartment":["147,174,203",.06],"case-garage":["124,169,194",.06],"case-hideout":["150,177,201",.07]};
 const fixed=new Map(),circle=(c,x,y,r,rgb,strength)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"rgba("+rgb+","+strength+")");g.addColorStop(1,"rgba("+rgb+",0)");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 const locations=(g)=>{if(g.scene==="paris")return [[103,181,38],[238,181,42],[376,181,38]];if(g.scene==="district")return [[28,114,32],[449,114,32],[186,132,32],[292,182,40],[240,115,40]];
  if(g.scene==="house")return [[58,142,57],[364,138,50],[240,86,41]];
  if(g.scene==="study")return [[132,113,55],[220,198,43],[344,120,45]];
  if(g.scene==="quarters")return [[240,79,65],[420,111,47]];
  if(g.scene==="venue")return g.venue==="elysee"?[[65,156,56],[240,72,72],[423,154,55]]:[[82,163,47],[374,168,45],[239,110,70]];
  if(g.scene==="case-apartment")return [[240,80,65],[95,110,35],[360,190,38]];
  if(g.scene==="case-garage")return [[35,44,48],[240,43,60],[405,83,48]];
  if(g.scene==="case-hideout")return [[125,62,52],[240,70,60],[420,68,49],[195,196,32]];
  return [[240,95,68]];};
 function key(g){return g.scene==="paris"?"paris":g.scene==="district"?g.district:g.scene==="venue"?g.venue:g.scene.startsWith("case-")?g.scene:g.character?.clan||"Toreador";}
 function layer(g){
  const id=g.scene+":"+key(g);if(fixed.has(id))return fixed.get(id);
  if(typeof document==="undefined"||!document.createElement)return null;
  const cv=document.createElement("canvas");cv.width=480;cv.height=300;const c=cv.getContext("2d");
  if(!c?.createRadialGradient)return null;
  const [rgb,strength]=colors[key(g)]||["195,170,148",.045];
  for(const [x,y,r] of locations(g))circle(c,x,y,r,rgb,strength);
  const edge=c.createRadialGradient(240,150,115,240,150,285);edge.addColorStop(0,"rgba(6,9,15,0)");edge.addColorStop(1,"rgba(6,9,15,.24)");c.fillStyle=edge;c.fillRect(0,0,480,300);
  fixed.set(id,cv);return cv;
 }
 function rain(c,time,atlas=false){
  // Two batched paths. Far mist/rain and nearby longer streaks, no strobe.
  for(let layer=0;layer<2;layer++){
   c.beginPath();const n=layer?16:30;const v=layer?84:55;
   for(let i=0;i<n;i++){const x=((i*71+time*13+layer*117)%510+510)%510-15,y=((i*47+time*v+layer*67)%320+320)%320-10;c.moveTo(x,y);c.lineTo(x-1.7-(layer*.8),y+5+3*layer);}
   c.lineWidth=layer?.46:.34;c.strokeStyle=layer?"rgba(192,210,223,.25)":"rgba(163,188,212,.13)";c.stroke();
  }
  // A few reflection rings only in the two broad streets.
  c.lineWidth=.45;c.strokeStyle="rgba(192,203,212,.16)";
  for(let i=0;i<6;i++){const phase=(time*.55+i*.193)%1,x=35+(i*83)%420,y=atlas?180+(i*17)%24:135+(i*31)%44;c.beginPath();c.ellipse(x,y,phase*5+.25,phase*1.5+.15,0,0,Math.PI*2);c.stroke();}
 }
 function draw(c,g,time,enabled=true){
  if(!enabled||!g?.scene||!c?.createRadialGradient||!c.ellipse)return false;
  c.save();const cv=layer(g),strength=.86+.07*Math.sin(time*.77);if(cv){c.globalAlpha=strength;c.drawImage(cv,0,0,480,300);c.globalAlpha=1;}
  if(g.scene==="district"||g.scene==="paris"){rain(c,time,g.scene==="paris");if(g.scene==="paris"){c.beginPath();for(let i=0;i<12;i++){const x=15+(i*37)%450,y=179+(i*13)%29;if([102,238,376].some(v=>Math.abs(x-v)<16))continue;const wobble=.6*Math.sin(time*.7+i);c.moveTo(x+wobble,y);c.lineTo(x+4+i%4+wobble,y);}c.strokeStyle="rgba(163,207,221,.13)";c.lineWidth=.4;c.stroke();}}
  else{const points=locations(g);for(let i=0;i<points.length;i++){const [x,y,r]=points[i];const [rgb]=colors[key(g)]||["209,181,148"];circle(c,x,y,r*.58,rgb,.014+.008*Math.sin(time*.65+i*1.8));}}
  c.restore();return true;
 }
 return Object.freeze({draw,key,version:"noir-atmosphere-01"});
})();