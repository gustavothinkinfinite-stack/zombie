"use strict";
/* Original interior maps, rectified to existing vtm-physics furniture rectangles.
 * The image is decor only: no state, object, lock or collision changes.
 */
window.VTM_NOIR_INTERIORS=(()=>{
 const maps={
  "Toreador:house":{file:"toreador-house",sx:[0,40,165,480,634,950,1097,1442,1545,1586],dx:[0,17,24,153,180,300,329,456,463,480],sy:[0,330,337,524,540,704,845,950,992],dy:[0,42,68,137,143,210,260,285,300]},
  "Toreador:study":{file:"toreador-study",sx:[0,50,170,580,649,923,1004,1421,1535,1586],dx:[0,17,34,171,201,279,309,451,463,480],sy:[0,322,423,430,650,660,686,860,992],dy:[0,42,106,108,187,189,200,240,300]},
  "Toreador:quarters":{file:"toreador-quarters",sx:[0,18,86,620,1000,1467,1570,1586],dx:[0,17,41,192,286,440,463,480],sy:[0,155,373,410,720,742,992],dy:[0,42,110,117,200,206,300]},
  "venue:stjuly":{file:"stjuly-venue",sx:[0,55,154,703,965,1433,1530,1586],dx:[0,17,50,208,302,432,463,480],sy:[0,150,500,504,776,940,992],dy:[0,42,154,156,234,285,300]}
 };
 const entries=new Map();let current=null,ready=false;
 function ensure(key){
  if(!maps[key])return null;if(entries.has(key))return entries.get(key);
  const a={state:"unavailable",img:null,rectified:null};entries.set(key,a);
  if(typeof Image==="function"){const img=new Image();a.img=img;a.state="loading";img.onload=()=>{a.state=img.naturalWidth===1586&&img.naturalHeight===992?"ready":"invalid"};img.onerror=()=>{a.state="failed"};img.src="art-prototype/interiors/"+maps[key].file+".webp";}
  return a;
 }
 function tiles(c,a,m,scale=1){for(let j=0;j<m.sy.length-1;j++)for(let i=0;i<m.sx.length-1;i++)c.drawImage(a.img,m.sx[i],m.sy[j],m.sx[i+1]-m.sx[i],m.sy[j+1]-m.sy[j],m.dx[i]*scale,m.dy[j]*scale,(m.dx[i+1]-m.dx[i])*scale,(m.dy[j+1]-m.dy[j])*scale);}
 function draw(c,key){
  current=key;ready=false;const a=ensure(key),m=maps[key];if(!a||a.state!=="ready"||!c.drawImage)return false;
  if(!a.rectified&&typeof document!=="undefined"&&document.createElement){const cv=document.createElement("canvas");cv.width=960;cv.height=600;const ctx=cv.getContext("2d");if(ctx){ctx.imageSmoothingEnabled=true;tiles(ctx,a,m,2);a.rectified=cv;}}
  const old=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;
  if(a.rectified)c.drawImage(a.rectified,0,0,480,300);else tiles(c,a,m);
  c.imageSmoothingEnabled=old;ready=true;return true;
 }
 function marker(c,x,y,label,seen=false){
  if(!c?.arc)return;
  c.save();c.beginPath();c.arc(x,y,6.2,0,Math.PI*2);c.fillStyle="#151923ef";c.fill();c.strokeStyle=seen?"#9dc7b6":"#d8bb88";c.lineWidth=.8;c.stroke();
  c.font="bold 8px Georgia";c.textAlign="center";c.fillStyle=seen?"#b5e2ce":"#f0d9b4";c.fillText(label,x,y+2.8);c.restore();
 }
 function door(c,x,y,label){
   marker(c,x,y,"↧");c.save();c.fillStyle="#e8d0a9";c.textAlign="center";c.font="bold 7px Georgia";c.fillText(label,x,y+13);c.restore();
 }
 function title(c,label){c.save();c.textAlign="center";c.font="10px Georgia";c.fillStyle="#dfc7a5";c.fillText(label,240,22);c.restore();}
 return Object.freeze({draw,active:()=>ready&&!!current,clear:()=>{current=null;ready=false;},marker,door,title,status:key=>ensure(key)?.state||"unavailable"});
})();