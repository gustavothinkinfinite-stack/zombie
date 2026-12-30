"use strict";
/* Original interior maps, rectified to existing vtm-physics furniture rectangles.
 * The image is decor only: no state, object, lock or collision changes.
 */
window.VTM_NOIR_INTERIORS=(()=>{
 const maps={
  "venue:bastilla":{file:"bastilla-venue-pilot",direct:true},
  "venue:policia":{file:"policia-venue-pilot",direct:true},
  "venue:passy":{file:"passy-venue-pilot",direct:true},
  "sidevenue:hemeroteca-libreria":{file:"hemeroteca-libreria-pilot",direct:true},
  "venue:hemeroteca":{file:"hemeroteca-venue-pilot",direct:true},
  "Ventrue:study":{file:"ventrue-study-pilot",direct:true},
  "Ventrue:house":{"file":"ventrue-house","sx":[0,45,120,531,594,1006,1076,1498,1545,1586],"dx":[0,17,24,153,180,300,329,456,463,480],"sy":[0,171,418,915,992],"dy":[0,68,137,285,300],"columns":[{"end":4,"sy":[0,256,379,733,915,992],"dy":[0,42,143,210,285,300]},{"end":5,"sy":[0,171,418,915,992],"dy":[0,68,137,285,300]},{"end":9,"sy":[0,256,445,733,915,992],"dy":[0,42,130,211,285,300]}]},
  "Tremere:house":{"file":"tremere-house","sx":[0,50,108,535,582,1023,1092,1490,1548,1586],"dx":[0,17,24,153,180,300,329,456,463,480],"sy":[0,143,404,866,992],"dy":[0,68,137,285,300],"columns":[{"end":4,"sy":[0,282,365,693,866,992],"dy":[0,42,143,210,285,300]},{"end":5,"sy":[0,143,404,866,992],"dy":[0,68,137,285,300]},{"end":9,"sy":[0,282,369,700,866,992],"dy":[0,42,130,211,285,300]}]},
  "Nosferatu:house":{"file":"nosferatu-house","sx":[0,45,122,553,571,1016,1064,1476,1545,1586],"dx":[0,17,24,153,180,300,329,456,463,480],"sy":[0,187,409,883,992],"dy":[0,68,137,285,300],"columns":[{"end":4,"sy":[0,256,460,697,883,992],"dy":[0,42,143,210,285,300]},{"end":5,"sy":[0,187,409,883,992],"dy":[0,68,137,285,300]},{"end":9,"sy":[0,256,445,690,883,992],"dy":[0,42,130,211,285,300]}]},
  "Brujah:house":{"file":"brujah-house","sx":[0,35,112,546,570,1030,1087,1486,1545,1586],"dx":[0,17,24,153,180,300,329,456,463,480],"sy":[0,211,432,886,992],"dy":[0,68,137,285,300],"columns":[{"end":4,"sy":[0,290,423,713,886,992],"dy":[0,42,143,210,285,300]},{"end":5,"sy":[0,211,432,886,992],"dy":[0,68,137,285,300]},{"end":9,"sy":[0,290,449,698,886,992],"dy":[0,42,130,211,285,300]}]},
  "Gangrel:house":{"file":"gangrel-house","sx":[0,45,136,559,567,1016,1103,1504,1545,1586],"dx":[0,17,24,153,180,300,329,456,463,480],"sy":[0,180,405,911,992],"dy":[0,68,137,285,300],"columns":[{"end":4,"sy":[0,279,427,702,911,992],"dy":[0,42,143,210,285,300]},{"end":5,"sy":[0,180,405,911,992],"dy":[0,68,137,285,300]},{"end":9,"sy":[0,279,305,696,911,992],"dy":[0,42,130,211,285,300]}]},
  "Malkavian:house":{"file":"malkavian-house","sx":[0,40,92,500,590,1036,1086,1518,1545,1586],"dx":[0,17,24,153,180,300,329,456,463,480],"sy":[0,157,370,925,992],"dy":[0,68,137,285,300],"columns":[{"end":4,"sy":[0,256,447,738,925,992],"dy":[0,42,143,210,285,300]},{"end":5,"sy":[0,157,370,925,992],"dy":[0,68,137,285,300]},{"end":9,"sy":[0,256,449,688,925,992],"dy":[0,42,130,211,285,300]}]},
  "Toreador:house":{file:"toreador-house",sx:[0,40,165,480,634,950,1097,1442,1545,1586],dx:[0,17,24,153,180,300,329,456,463,480],sy:[0,330,337,524,540,704,845,950,992],dy:[0,42,68,137,143,210,260,285,300]},
  "Toreador:study":{file:"toreador-study",sx:[0,50,170,580,649,923,1004,1421,1535,1586],dx:[0,17,34,171,201,279,309,451,463,480],sy:[0,322,423,430,650,660,686,860,992],dy:[0,42,106,108,187,189,200,240,300]},
  "Toreador:quarters":{file:"toreador-quarters",sx:[0,18,86,620,1000,1467,1570,1586],dx:[0,17,41,192,286,440,463,480],sy:[0,155,373,410,720,742,992],dy:[0,42,110,117,200,206,300]},
  "case-apartment":{file:"case-apartment",sx:[0,50,105,193,444,525,680,909,1106,1124,1479,1502,1545,1586],dx:[0,17,30,70,139,185,210,275,295,300,418,425,463,480],sy:[0,140,510,700,932,992],dy:[0,42,160,200,285,300],columns:[{end:5,sy:[0,140,200,480,565,866,932,992],dy:[0,42,85,150,182,224,285,300]},{end:8,sy:[0,140,510,700,932,992],dy:[0,42,160,200,285,300]},{end:13,sy:[0,145,500,616,866,932,992],dy:[0,70,145,190,225,285,300]}]},
  "case-garage":{file:"case-garage",sx:[0,50,215,721,943,1048,1358,1436,1450,1530,1586],dx:[0,17,70,220,285,320,415,440,443,463,480],sy:[0,158,198,241,469,522,578,768,930,992],dy:[0,42,75,85,150,175,180,225,285,300]},
  "case-hideout":{file:"case-hideout",sx:[0,55,100,134,433,444,589,974,1126,1145,1461,1484,1538,1586],dx:[0,17,40,49,144,150,178,303,325,338,432,445,463,480],sy:[0,240,275,521,537,618,634,658,784,819,837,886,992],dy:[0,42,101,163,171,188,203,209,218,250,253,285,300]},
  "venue:elysee":{file:"elysee-venue",sx:[0,36,57,379,1192,1505,1548,1586],dx:[0,17,50,208,302,432,463,480],sy:[0,255,454,545,872,942,992],dy:[0,42,145,154,234,285,300]},
  "venue:stjuly":{file:"stjuly-venue",sx:[0,55,154,703,965,1433,1530,1586],dx:[0,17,50,208,302,432,463,480],sy:[0,150,500,504,776,940,992],dy:[0,42,154,156,234,285,300]}
 };
 if(window.VTM_URBAN_LAYOUT?.rooms?.["venue:stjuly"])maps["venue:stjuly"]={file:"stjuly-venue-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["venue:elysee"])maps["venue:elysee"]={file:"elysee-venue-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["venue:tuneles"])maps["venue:tuneles"]={file:"tuneles-venue-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["venue:saintdenis"])maps["venue:saintdenis"]={file:"saintdenis-venue-pilot",direct:true};
 for(const room of ["study","quarters"])if(window.VTM_URBAN_LAYOUT?.rooms?.["Tremere:"+room])maps["Tremere:"+room]={file:"tremere-"+room+"-pilot",direct:true};
 for(const room of ["study","quarters"])if(window.VTM_URBAN_LAYOUT?.rooms?.["Nosferatu:"+room])maps["Nosferatu:"+room]={file:"nosferatu-"+room+"-pilot",direct:true};
 for(const room of ["study","quarters"])if(window.VTM_URBAN_LAYOUT?.rooms?.["Malkavian:"+room])maps["Malkavian:"+room]={file:"malkavian-"+room+"-pilot",direct:true};
 for(const room of ["study","quarters"])if(window.VTM_URBAN_LAYOUT?.rooms?.["Gangrel:"+room])maps["Gangrel:"+room]={file:"gangrel-"+room+"-pilot",direct:true};
 for(const room of ["study","quarters"])if(window.VTM_URBAN_LAYOUT?.rooms?.["Brujah:"+room])maps["Brujah:"+room]={file:"brujah-"+room+"-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:passy-anticuario"])maps["sidevenue:passy-anticuario"]={file:"passy-anticuario-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:passy-conserjeria"])maps["sidevenue:passy-conserjeria"]={file:"passy-conserjeria-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:saintdenis-lavanderia"])maps["sidevenue:saintdenis-lavanderia"]={file:"saintdenis-lavanderia-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:tuneles-electronica"])maps["sidevenue:tuneles-electronica"]={file:"tuneles-electronica-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:bastilla-estudio"])maps["sidevenue:bastilla-estudio"]={file:"bastilla-estudio-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:elysee-galeria"])maps["sidevenue:elysee-galeria"]={file:"elysee-galeria-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:elysee-notaria"])maps["sidevenue:elysee-notaria"]={file:"elysee-notaria-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:policia-copisteria"])maps["sidevenue:policia-copisteria"]={file:"policia-copisteria-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:tuneles-almacen"])maps["sidevenue:tuneles-almacen"]={file:"tuneles-almacen-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:bastilla-bar"])maps["sidevenue:bastilla-bar"]={file:"bastilla-bar-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:policia-cafeteria"])maps["sidevenue:policia-cafeteria"]={file:"policia-cafeteria-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:saintdenis-reparaciones"])maps["sidevenue:saintdenis-reparaciones"]={file:"saintdenis-reparaciones-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:stjuly-floristeria"])maps["sidevenue:stjuly-floristeria"]={file:"stjuly-floristeria-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:stjuly-cafe"])maps["sidevenue:stjuly-cafe"]={file:"stjuly-cafe-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["sidevenue:hemeroteca-encuadernacion"])maps["sidevenue:hemeroteca-encuadernacion"]={file:"hemeroteca-encuadernacion-pilot",direct:true};
 if(window.VTM_URBAN_LAYOUT?.rooms?.["Ventrue:quarters"])maps["Ventrue:quarters"]={file:"ventrue-quarters-pilot",direct:true};
 const entries=new Map();let current=null,ready=false;
 function ensure(key){
  if(!maps[key])return null;if(entries.has(key))return entries.get(key);
  const a={state:"unavailable",img:null,rectified:null};entries.set(key,a);
  if(typeof Image==="function"){const img=new Image();a.img=img;a.state="loading";img.onload=()=>{a.state=img.naturalWidth===(maps[key].direct?960:1586)&&img.naturalHeight===(maps[key].direct?600:992)?"ready":"invalid"};img.onerror=()=>{a.state="failed"};img.src="art-prototype/interiors/"+maps[key].file+".webp";}
  return a;
 }
 function tiles(c,a,m,scale=1){for(let i=0;i<m.sx.length-1;i++){const band=m.columns?.find(b=>i<b.end)||m;for(let j=0;j<band.sy.length-1;j++)c.drawImage(a.img,m.sx[i],band.sy[j],m.sx[i+1]-m.sx[i],band.sy[j+1]-band.sy[j],m.dx[i]*scale,band.dy[j]*scale,(m.dx[i+1]-m.dx[i])*scale,(band.dy[j+1]-band.dy[j])*scale);}}
 function draw(c,key){
  current=key;ready=false;const a=ensure(key),m=maps[key];if(!a||a.state!=="ready"||!c.drawImage)return false;
  if(m.direct){const old=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;c.drawImage(a.img,0,0,960,600,0,0,480,300);c.imageSmoothingEnabled=old;ready=true;return true;}
  if(!a.rectified&&typeof document!=="undefined"&&document.createElement){const cv=document.createElement("canvas");cv.width=960;cv.height=600;const ctx=cv.getContext("2d");if(ctx){ctx.imageSmoothingEnabled=true;tiles(ctx,a,m,2);a.rectified=cv;}}
  const old=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;
  if(a.rectified)c.drawImage(a.rectified,0,0,480,300);else tiles(c,a,m);
  c.imageSmoothingEnabled=old;ready=true;return true;
 }
 function marker(c,x,y,label,seen=false){
  if(window.VTM_NOIR_GLYPHS?.marker(c,x,y,label,seen))return;
  if(!c?.arc)return;
  c.save();c.beginPath();c.arc(x,y,6.2,0,Math.PI*2);c.fillStyle="#151923ef";c.fill();c.strokeStyle=seen?"#9dc7b6":"#d8bb88";c.lineWidth=.8;c.stroke();
  c.font="bold 8px Georgia";c.textAlign="center";c.fillStyle=seen?"#b5e2ce":"#f0d9b4";c.fillText(label,x,y+2.8);c.restore();
 }
 function door(c,x,y,label){
   marker(c,x,y,"↧");c.save();c.fillStyle="#e8d0a9";c.textAlign="center";c.font="bold 7px Georgia";c.fillText(label,x,y+13);c.restore();
 }
 // Reuse the same original doorway texture in the two existing front-wall accesses. No collider or route changes.
 function threshold(c,key,x){const a=entries.get(key);if(!["Toreador:house","Ventrue:house","Tremere:house"].includes(key)||a?.state!=="ready"||!a.rectified||!c?.drawImage)return false;if(key==="Toreador:house"){c.drawImage(a.rectified,376,534,208,66,x-27,267,54,33);return true;}
 if(key==="Tremere:house"){
 const left=x===44;if(!left&&x!==436)return false;
 const sx=left?[0,50,108,535]:[1092,1490,1548,1586],dx=left?[0,17,68,153]:[329,426,463,480],sy=left?[693+173/75,866,992]:[700,866,992],dy=[211,285,300];
 const side=left?"left":"right",w=dx.at(-1)-dx[0],h=89;if(!a.tremerePortals)a.tremerePortals=Object.create(null);
 if(!a.tremerePortals[side]){const cv=document.createElement("canvas");cv.width=w*2;cv.height=h*2;const q=cv.getContext("2d");if(!q)return false;q.imageSmoothingEnabled=true;for(let i=0;i<sx.length-1;i++)for(let j=0;j<sy.length-1;j++)q.drawImage(a.img,sx[i],sy[j],sx[i+1]-sx[i],sy[j+1]-sy[j],(dx[i]-dx[0])*2,(dy[j]-211)*2,(dx[i+1]-dx[i])*2,(dy[j+1]-dy[j])*2);a.tremerePortals[side]=cv;}
 c.drawImage(a.tremerePortals[side],dx[0],211,w,h);return true;}
 // Ventrue already has painted side doorways. Only undo the narrow lower-side rectification for these portals; furniture, rear walls and central exit unchanged.
 const left=x===44;if(!left&&x!==436)return false;
 const sx=left?[0,45,120,531]:[1076,1498,1545,1586],dx=left?[0,17,68,153]:[329,426,463,480],sy=[733,915,992],dy=[211,285,300];
 const side=left?"left":"right",w=dx.at(-1)-dx[0],h=89;if(!a.ventruePortals)a.ventruePortals=Object.create(null);
 if(!a.ventruePortals[side]){const cv=document.createElement("canvas");cv.width=w*2;cv.height=h*2;const q=cv.getContext("2d");if(!q)return false;q.imageSmoothingEnabled=true;for(let i=0;i<sx.length-1;i++)for(let j=0;j<sy.length-1;j++)q.drawImage(a.img,sx[i],sy[j],sx[i+1]-sx[i],sy[j+1]-sy[j],(dx[i]-dx[0])*2,(dy[j]-211)*2,(dx[i+1]-dx[i])*2,(dy[j+1]-dy[j])*2);a.ventruePortals[side]=cv;}
 c.drawImage(a.ventruePortals[side],dx[0],211,w,h);return true;}
 function title(c,label){c.save();c.textAlign="center";c.font="10px Georgia";c.fillStyle="#dfc7a5";c.fillText(label,240,22);c.restore();}
 return Object.freeze({draw,threshold,active:()=>ready&&!!current,clear:()=>{current=null;ready=false;},marker,door,title,status:key=>ensure(key)?.state||"unavailable"});
})();