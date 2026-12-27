"use strict";
/* Rectify original pictorial backplates to exact logical collision footprints.
 * Lazy loading one district at a time; one decoded image per district, static canvas
 * cached by vtm-districts.js. Source files are retained untouched.
 */
window.VTM_NOIR_BACKPLATE=(()=>{
 const basicX=[0,19,170,179,206,274,301,310,461,480],basicY=[0,51,74,121,127,193,198,248,300];
 const lowerX=[0,19,170,179,301,310,461,480];
 const maps={
  stjuly:{file:"stjuly-backplate.webp",sy:[0,150,204,403,438,598,632,805,992],dy:basicY,upper:[0,55,570,650,680,910,937,1010,1530,1586],upperD:basicX},
  passy:{file:"passy-backplate.webp",sy:[0,150,180,410,443,566,602,808,992],dy:basicY,upper:[0,40,586,638,675,914,950,1000,1550,1586],upperD:basicX,lower:[0,34,634,700,889,956,1554,1586],lowerD:lowerX},
  hemeroteca:{file:"hemeroteca-backplate.webp",sy:[0,159,420,448,564,575,792,992],dy:[0,51,121,127,193,198,248,300],upper:[0,49,568,597,660,934,990,1018,1534,1586],upperD:basicX,lower:[0,49,575,631,952,1009,1536,1586],lowerD:lowerX,lowerStart:4,center:{x:660,w:274,sy:[0,145,425,448],dy:[0,74,121,127]}},
  policia:{file:"policia-backplate.webp",sy:[0,151,421,455,563,575,817,992],dy:[0,51,121,127,193,198,248,300],upper:[0,32,590,620,655,934,964,1002,1559,1586],upperD:basicX,lower:[0,32,590,665,920,1004,1561,1586],lowerD:lowerX,lowerStart:4,center:{x:655,w:279,sy:[0,155,374,455],dy:[0,74,121,127]}},
  elysee:{file:"elysee-backplate.webp",sy:[0,118,431,451,540,550,874,992],dy:[0,51,121,127,193,198,248,300],upper:[0,42,601,615,668,903,950,965,1556,1586],upperD:basicX,lower:[0,39,611,669,907,924,1560,1586],lowerD:lowerX,lowerStart:4,center:{x:668,w:235,sy:[0,140,420,451],dy:[0,74,121,127]}},
  saintdenis:{file:"saintdenis-backplate.webp",sy:[0,124,434,444,520,552,872,992],dy:[0,51,121,127,193,198,248,300],upper:[0,24,593,608,651,910,955,977,1558,1586],upperD:basicX,lower:[0,18,639,680,886,925,1567,1586],lowerD:lowerX,lowerStart:4,center:{x:651,w:259,sy:[0,135,430,444],dy:[0,74,121,127]}},
  tuneles:{file:"tuneles-backplate.webp",sy:[0,117,431,443,535,552,874,992],dy:[0,51,121,127,193,198,248,300],upper:[0,34,617,631,658,925,950,975,1550,1586],upperD:basicX,lower:[0,34,643,660,910,936,1550,1586],lowerD:lowerX,lowerStart:4,center:{x:658,w:267,sy:[0,145,421,443],dy:[0,74,121,127]}},
  bastilla:{file:"bastille-backplate.webp",sy:[0,116,186,423,452,576,593,856,992],dy:basicY,upper:[0,55,576,650,685,897,935,1005,1536,1586],upperD:basicX,lower:[0,47,606,705,879,979,1535,1586],lowerD:lowerX}
 };
 const directFiles=Object.freeze({"stjuly":"stjuly-nocturne.webp","passy":"passy-estates.webp","hemeroteca":"hemeroteca-urban.webp","policia":"policia-civic.webp","elysee":"elysee-square.webp","saintdenis":"saintdenis-railyard.webp","tuneles":"tuneles-waterworks.webp","bastilla":"bastilla-courtyards.webp"});
 const assets=new Map();let current=null;
 function ensure(id){
  if(!maps[id])return null;
  if(assets.has(id))return assets.get(id);
  const a={image:null,state:"unavailable",mode:"direct"};assets.set(id,a);
  if(typeof Image==="function"){
   const load=(mode,file)=>{const im=new Image();a.image=im;a.mode=mode;a.state="loading";const fallback=()=>{if(mode==="direct"&&!window.VTM_URBAN_LAYOUT?.byId?.[id])load("legacy",maps[id].file);else a.state="failed";};im.onload=()=>{const w=mode==="direct"?960:1586,h=mode==="direct"?600:992;if(im.naturalWidth===w&&im.naturalHeight===h)a.state="ready";else fallback();};im.onerror=fallback;im.src="art-prototype/"+file;};
   load("direct",id==="saintdenis"&&window.VTM_URBAN_LAYOUT?.byId?.saintdenis?"saintdenis-urban.webp":id==="elysee"&&window.VTM_URBAN_LAYOUT?.byId?.elysee?"elysee-urban.webp":id==="stjuly"&&window.VTM_URBAN_LAYOUT?.byId?.stjuly?"stjuly-urban.webp":id==="policia"&&window.VTM_URBAN_LAYOUT?.byId?.policia?"policia-urban.webp":id==="bastilla"&&window.VTM_URBAN_LAYOUT?.byId?.bastilla?"bastilla-urban.webp":id==="tuneles"&&window.VTM_URBAN_LAYOUT?.byId?.tuneles?"tuneles-urban.webp":id==="passy"&&window.VTM_URBAN_LAYOUT?.byId?.passy?"passy-urban.webp":directFiles[id]);
  }
  return a;
 }
 function status(id="stjuly"){return ensure(id)?.state||"unavailable"}
 function markDistrict(id){current=id;}
 function active(){return !!current&&status(current)==="ready"}
 function draw(c,id){
  const a=ensure(id),m=maps[id];if(!a||a.state!=="ready"||!c.drawImage)return false;
  const old=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;
  if(a.mode==="direct"){c.drawImage(a.image,0,0,960,600,0,0,480,300);c.imageSmoothingEnabled=old;return true;}
  for(let j=0;j<m.sy.length-1;j++){
   const useLower=!!m.lower&&j>=(m.lowerStart??5),sx=useLower?m.lower:m.upper,dx=useLower?m.lowerD:m.upperD;
   for(let i=0;i<sx.length-1;i++)c.drawImage(a.image,sx[i],m.sy[j],sx[i+1]-sx[i],m.sy[j+1]-m.sy[j],dx[i],m.dy[j],dx[i+1]-dx[i],m.dy[j+1]-m.dy[j]);
  }
  if(m.center){const f=m.center;for(let i=0;i<f.sy.length-1;i++)c.drawImage(a.image,f.x,f.sy[i],f.w,f.sy[i+1]-f.sy[i],206,f.dy[i],68,f.dy[i+1]-f.dy[i]);}
  c.imageSmoothingEnabled=old;return true;
 }
 return Object.freeze({draw,status,markDistrict,active,version:"noir-backplates-06"});
})();