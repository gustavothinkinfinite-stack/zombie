"use strict";
/* Filmic atmosphere driven only by the visible scene and player-facing FX setting.
 * No hidden NPC/case state; no per-frame canvas allocation or random texture.
 */
window.VTM_NOIR_ATMOSPHERE=(()=>{
 const colors={"sidevenue:hemeroteca-libreria":["229,172,109",.07],paris:["113,146,168",.035],passy:["218,185,145",.08],stjuly:["190,88,137",.09],elysee:["221,198,153",.07],hemeroteca:["206,159,111",.08],bastilla:["216,126,89",.09],saintdenis:["145,177,201",.07],policia:["131,174,207",.08],tuneles:["90,159,142",.09],Toreador:["211,137,111",.06],Ventrue:["145,171,196",.055],Tremere:["151,115,194",.07],Nosferatu:["87,157,142",.07],Brujah:["202,117,90",.065],Gangrel:["134,157,112",.055],Malkavian:["174,143,200",.065],"case-apartment":["147,174,203",.06],"case-garage":["124,169,194",.06],"case-hideout":["150,177,201",.07]};
 const districtLight={
 passy:{pools:[[70,139,35],[399,137,31],[240,119,28]],rgb:"237,198,149",surface:"garden"},
 stjuly:{pools:[[169,99,32],[240,100,45],[398,104,32],[89,222,28],[257,222,34]],rgb:"220,106,174",surface:"neon"},
 elysee:{pools:[[80,106,28],[240,104,44],[376,186,36],[94,232,26],[391,232,28]],rgb:"237,207,156",surface:"court"},
 hemeroteca:{pools:[[155,138,34],[415,138,30],[250,220,30]],rgb:"222,172,121",surface:"stone"},
 bastilla:{pools:[[70,139,28],[410,185,33],[238,120,26]],rgb:"230,151,90",surface:"brick"},
 saintdenis:{pools:[[95,80,32],[380,91,38],[342,157,32],[84,231,28],[395,231,31]],rgb:"172,186,214",surface:"industry"},
 policia:{pools:[[344,112,34],[403,112,25],[72,232,25],[390,218,26]],rgb:"160,202,218",surface:"stone"},
 tuneles:{pools:[[105,139,36],[365,184,32],[240,118,28]],rgb:"133,188,169",surface:"underground"}
 };
 // Clock is the same player-facing clock used in the HUD. Repression is an
 // explicitly public neighborhood stage, not evidence of any person's identity.
 function profile(g){
  const minutes=Number(g?.clock?.minutes),m=Number.isFinite(minutes)?((minutes%1440)+1440)%1440:1215;
  const phase=m>=1080?(m<1320?"evening":"night"):(m<120?"night":m<270?"deep":"late");
  let stage="quiet";if(g?.scene==="district"){
   const s=window.VTM_CITY_CONSEQUENCES?.repressionStatus?.(g,g.district)?.stage;
   if(s==="warning"||s==="pressure")stage=s;
  }
  const evening=phase==="evening",late=phase==="late",deep=phase==="deep";
  return {phase,stage,retained:stage==="pressure"?.58:stage==="warning"?.82:1,
   warmth:evening?1:deep?.77:late?.68:.89,air:late?"126,164,197":deep?"101,132,169":"131,154,178"};
 }
 const districtSpec=g=>g?.district==="bastilla"&&window.VTM_URBAN_LAYOUT?.byId?.bastilla?{pools:[[148,132,34],[265,85,24],[324,241,29],[432,241,26]],rgb:"230,151,90",surface:"brick"}:g?.district==="tuneles"&&window.VTM_URBAN_LAYOUT?.byId?.tuneles?{pools:[[102,137,29],[222,137,30],[374,157,35],[310,62,28],[39,160,28],[223,267,25],[272,158,26],[333,100,18],[294,198,20]],rgb:"171,199,174",surface:"underground"}:g?.district==="passy"&&window.VTM_URBAN_LAYOUT?.byId?.passy?{pools:[[145,122,34],[92,122,25],[345,122,30],[353,218,34],[106,185,18]],rgb:"237,190,129",surface:"garden"}:districtLight[g?.district];
 const fixed=new Map(),circle=(c,x,y,r,rgb,strength)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"rgba("+rgb+","+strength+")");g.addColorStop(1,"rgba("+rgb+",0)");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 const locations=(g)=>{if(g.scene==="paris")return [[103,181,38],[238,181,42],[376,181,38]];if(g.scene==="district")return districtSpec(g)?.pools||[[186,132,32],[292,182,40]];
  if(g.scene==="house")return [[58,142,57],[364,138,50],[240,86,41]];
  if(g.character?.clan==="Tremere"&&window.VTM_URBAN_LAYOUT?.rooms?.["Tremere:"+g.scene]){if(g.scene==="study")return [[137,120,37],[244,74,32],[390,100,35]];if(g.scene==="quarters")return [[240,63,50],[331,113,35],[240,278,23]];}
  if(g.character?.clan==="Nosferatu"&&window.VTM_URBAN_LAYOUT?.rooms?.["Nosferatu:"+g.scene]){if(g.scene==="study")return [[138,89,36],[335,188,40],[342,79,32],[240,44,40]];if(g.scene==="quarters")return [[151,136,43],[240,68,35],[240,278,23]];}
  if(g.character?.clan==="Malkavian"&&window.VTM_URBAN_LAYOUT?.rooms?.["Malkavian:"+g.scene]){if(g.scene==="study")return [[327,152,43],[119,194,33],[240,72,40],[82,48,52]];if(g.scene==="quarters")return [[150,139,43],[350,66,68],[240,278,23]];}
  if(g.character?.clan==="Gangrel"&&window.VTM_URBAN_LAYOUT?.rooms?.["Gangrel:"+g.scene]){if(g.scene==="study")return [[119,95,45],[288,164,43],[385,84,36],[118,43,50]];if(g.scene==="quarters")return [[155,176,43],[320,75,55],[240,278,23]];}
  if(g.character?.clan==="Brujah"&&window.VTM_URBAN_LAYOUT?.rooms?.["Brujah:"+g.scene]){if(g.scene==="study")return [[121,105,44],[245,164,43],[379,88,35],[119,42,50]];if(g.scene==="quarters")return [[318,177,43],[256,70,55],[240,278,23]];}
  if(g.character?.clan==="Ventrue"&&g.scene==="quarters"&&window.VTM_URBAN_LAYOUT?.rooms?.["Ventrue:quarters"])return [[240,55,54],[355,174,40],[137,39,32],[240,278,23]];
  if(g.scene==="study")return g.character?.clan==="Ventrue"&&window.VTM_URBAN_LAYOUT?.rooms?.["Ventrue:study"]?[[92,70,40],[388,70,40],[260,190,42],[240,65,55]]:[[132,113,55],[220,198,43],[344,120,45]];
  if(g.scene==="quarters")return [[240,79,65],[420,111,47]];
  if(g.scene==="sidevenue"&&g.sidevenue==="passy-anticuario"&&window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:passy-anticuario"])return [[310,87,45],[136,151,42],[370,170,40],[244,188,40]];
  if(g.scene==="sidevenue"&&g.sidevenue==="hemeroteca-libreria")return [[87,76,38],[391,76,38],[235,80,40],[155,155,32]];
  if(g.scene==="venue"&&g.venue==="hemeroteca"&&window.VTM_URBAN_LAYOUT?.rooms?.["venue:hemeroteca"])return [[102,132,43],[240,143,45],[378,132,43],[240,65,50]];
  if(g.scene==="venue"&&g.venue==="passy"&&window.VTM_URBAN_LAYOUT?.rooms?.["venue:passy"])return [[260,102,39],[101,156,39],[383,146,34],[112,232,26],[139,36,36],[341,36,36]];
  if(g.scene==="venue"&&g.venue==="tuneles"&&window.VTM_URBAN_LAYOUT?.rooms?.["venue:tuneles"])return [[138,145,35],[384,183,32],[300,100,28],[126,275,24]];
  if(g.scene==="venue"&&g.venue==="saintdenis"&&window.VTM_URBAN_LAYOUT?.rooms?.["venue:saintdenis"])return [[139,123,42],[380,179,35],[300,102,30],[240,278,24]];
  if(g.scene==="venue"&&g.venue==="elysee"&&window.VTM_URBAN_LAYOUT?.rooms?.["venue:elysee"])return [[90,42,44],[390,42,44],[240,76,42],[174,178,32],[240,264,39],[414,221,29]];
  if(g.scene==="venue")return g.venue==="elysee"?[[65,156,56],[240,72,72],[423,154,55]]:[[82,163,47],[374,168,45],[239,110,70]];
  if(g.scene==="case-apartment")return [[240,80,65],[95,110,35],[360,190,38]];
  if(g.scene==="case-garage")return [[35,44,48],[240,43,60],[405,83,48]];
  if(g.scene==="case-hideout")return [[125,62,52],[240,70,60],[420,68,49],[195,196,32]];
  return [[240,95,68]];};
 function key(g){return g.scene==="sidevenue"&&g.sidevenue==="hemeroteca-libreria"?"sidevenue:hemeroteca-libreria":g.scene==="paris"?"paris":g.scene==="district"?g.district:g.scene==="venue"?g.venue:g.scene.startsWith("case-")?g.scene:g.character?.clan||"Toreador";}
 function layer(g){
  const p=profile(g),id=g.scene+":"+key(g)+":"+p.phase+":"+p.stage;if(fixed.has(id))return fixed.get(id);
  if(typeof document==="undefined"||!document.createElement)return null;
  const cv=document.createElement("canvas");cv.width=480;cv.height=300;const c=cv.getContext("2d");
  if(!c?.createRadialGradient)return null;
  const [defaultRgb,strength]=colors[key(g)]||["195,170,148",.045],rgb=g.scene==="district"?(districtLight[g.district]?.rgb||defaultRgb):defaultRgb;
  for(const [x,y,r] of locations(g))circle(c,x,y,r,rgb,strength*1.5*p.warmth*p.retained);
  const edge=c.createRadialGradient(240,150,115,240,150,285);edge.addColorStop(0,"rgba(6,9,15,0)");edge.addColorStop(1,g.scene==="district"?"rgba(6,9,15,.10)":"rgba(6,9,15,.20)");c.fillStyle=edge;c.fillRect(0,0,480,300);
  if(g.scene==="district"){
   if(p.phase==="late")circle(c,240,10,225,p.air,.115);
   if(p.stage!=="quiet"){const shadow=p.stage==="pressure"?.095:.045;for(const [x,y,r] of locations(g))circle(c,x,y,r*1.2,"19,30,43",shadow);}
  }
  if(fixed.size>=44)fixed.delete(fixed.keys().next().value);fixed.set(id,cv);return cv;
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
 function ground(c,g,time=0,enabled=true){
  if(!enabled||g?.scene!=="district"||!districtLight[g.district]||!c?.createRadialGradient||!c.ellipse)return false;
  const d=districtSpec(g),p=profile(g);c.save();const cv=layer(g);if(cv)c.drawImage(cv,0,0,480,300);
  // Reflections adhere to street surfaces and their sources, never to actors.
  for(let i=0;i<d.pools.length;i++){const [x,y,r]=d.pools[i],fade=(.027+.013*Math.sin(time*.8+i*1.23))*p.retained*p.warmth;
   c.save();c.translate(x,y+14);c.scale(1,.29);circle(c,0,0,r*.85,d.rgb,fade);c.restore();}
  if(d.surface==="underground"){
   // Condensation, not rain inside the tunnels; soft, localized vapor near infrastructure.
   const wet=window.VTM_URBAN_LAYOUT?.byId?.[g.district]?.surface==="underground"?[[294,201],[310,97],[403,183]]:[[83,178],[241,207],[391,145]];for(let i=0;i<3;i++){const x=wet[i][0]+Math.sin(time*.28+i)*8,y=wet[i][1];
    c.save();c.translate(x,y);c.scale(1,.3);circle(c,0,0,33,d.rgb,.042);c.restore();}
  }else if(d.surface==="neon"){
   // Club frontage reflected in the wet paving, with a restrained breathing light.
   for(let i=0;i<4;i++){const x=225+i*9,y=142+i%2*5;c.save();c.translate(x,y);c.scale(.55,1);circle(c,0,0,16,d.rgb,.035+.01*Math.sin(time*.72+i));c.restore();}
  }
  c.restore();return true;
 }
 // Draw pose only: same pedestrian position, interaction and route. A local
 // civilian may glance at a nearby protagonist under public tension.
 function headlight(c,g,x,y,direction){
  if(g?.scene!=="district"||!c?.createRadialGradient)return false;
  // Light cast by the already-rendered decorative car. Geometry and actors unchanged.
  c.save();c.translate(x+direction*21,y);c.scale(1,.27);circle(c,0,0,20,"236,219,176",.13);c.restore();return true;
 }
 function civilianPose(g,w,facing,time=0,index=0){
  const p=profile(g);if(p.stage==="quiet"||!w||!g)return facing;
  const dx=g.x-w.x,dy=g.y-w.y,r=Math.hypot(dx,dy),range=p.stage==="pressure"?38:25;
  if(r>range||r<6||Math.sin(time*1.5+index*1.8)<.35)return facing;
  return Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
 }
 function draw(c,g,time,enabled=true){
  if(!enabled||!g?.scene||!c?.createRadialGradient||!c.ellipse)return false;
  c.save();const cv=g.scene==="district"?null:layer(g),strength=.86+.07*Math.sin(time*.77);if(cv){c.globalAlpha=strength;c.drawImage(cv,0,0,480,300);c.globalAlpha=1;}
  if(g.scene==="district"||g.scene==="paris"){if(g.district!=="tuneles"||g.scene==="paris")rain(c,time,g.scene==="paris");if(g.scene==="paris"){c.beginPath();for(let i=0;i<12;i++){const x=15+(i*37)%450,y=179+(i*13)%29;if([102,238,376].some(v=>Math.abs(x-v)<16))continue;const wobble=.6*Math.sin(time*.7+i);c.moveTo(x+wobble,y);c.lineTo(x+4+i%4+wobble,y);}c.strokeStyle="rgba(163,207,221,.13)";c.lineWidth=.4;c.stroke();}}
  else{const points=locations(g);for(let i=0;i<points.length;i++){const [x,y,r]=points[i];const [rgb]=colors[key(g)]||["209,181,148"];circle(c,x,y,r*.58,rgb,.014+.008*Math.sin(time*.65+i*1.8));}}
  c.restore();return true;
 }
 return Object.freeze({draw,ground,key,profile,civilianPose,headlight,version:"noir-atmosphere-02"});
})();