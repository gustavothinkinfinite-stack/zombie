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
  bastilla:{file:"bastille-backplate.webp",sy:[0,116,186,423,452,576,593,856,992],dy:basicY,upper:[0,55,576,650,685,897,935,1005,1536,1586],upperD:basicX,lower:[0,47,606,705,879,979,1535,1586],lowerD:lowerX}
 };
 const assets=new Map();let current=null;
 function ensure(id){
  if(!maps[id])return null;
  if(assets.has(id))return assets.get(id);
  const a={image:null,state:"unavailable"};assets.set(id,a);
  if(typeof Image==="function"){
   const im=new Image();a.image=im;a.state="loading";im.onload=()=>{a.state=im.naturalWidth===1586&&im.naturalHeight===992?"ready":"invalid"};im.onerror=()=>{a.state="failed"};im.src="art-prototype/"+maps[id].file;
  }
  return a;
 }
 function status(id="stjuly"){return ensure(id)?.state||"unavailable"}
 function markDistrict(id){current=id;}
 function active(){return !!current&&status(current)==="ready"}
 function draw(c,id){
  const a=ensure(id),m=maps[id];if(!a||a.state!=="ready"||!c.drawImage)return false;
  const old=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;
  for(let j=0;j<m.sy.length-1;j++){
   const useLower=!!m.lower&&j>=5,sx=useLower?m.lower:m.upper,dx=useLower?m.lowerD:m.upperD;
   for(let i=0;i<sx.length-1;i++)c.drawImage(a.image,sx[i],m.sy[j],sx[i+1]-sx[i],m.sy[j+1]-m.sy[j],dx[i],m.dy[j],dx[i+1]-dx[i],m.dy[j+1]-m.dy[j]);
  }
  c.imageSmoothingEnabled=old;return true;
 }
 return Object.freeze({draw,status,markDistrict,active,version:"noir-backplates-03"});
})();