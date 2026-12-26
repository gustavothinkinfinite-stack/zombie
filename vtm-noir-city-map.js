"use strict";
/* Original illustrated travel atlas: no changes to locations, navigation or hitboxes. */
window.VTM_NOIR_CITY_MAP=(()=>{
 let asset=null;
 function ensure(){if(asset)return asset;asset={state:"unavailable",image:null};if(typeof Image!=="function")return asset;const im=new Image();asset.image=im;asset.state="loading";im.onload=()=>{asset.state=im.naturalWidth===960&&im.naturalHeight===600?"ready":"invalid"};im.onerror=()=>{asset.state="failed"};im.src="art-prototype/paris-atlas.webp";return asset}
 function status(){return ensure().state}
 function draw(c){const a=ensure();if(a.state!=="ready"||!c?.drawImage)return false;const prev=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;c.drawImage(a.image,0,0,960,600,0,0,480,300);c.imageSmoothingEnabled=prev;return true}
 function route(c,g,travel){
  if(!travel?.target||!c?.setLineDash||g?.scene!=="paris"||!Number.isFinite(g.x)||!Number.isFinite(g.y))return false;
  const pts=[travel.target,...(Array.isArray(travel.route)?travel.route:[])].filter(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)).slice(0,80);if(!pts.length)return false;
  c.save();c.beginPath();c.moveTo(g.x,g.y);for(const p of pts)c.lineTo(p.x,p.y);c.setLineDash([3,3]);c.lineWidth=.8;c.strokeStyle="#e7c88fc9";c.stroke();c.setLineDash([]);
  const p=pts.at(-1);c.beginPath();c.arc(p.x,p.y,4.8,0,Math.PI*2);c.strokeStyle="#eacb91";c.lineWidth=.9;c.stroke();c.restore();return true;
 }
 function token(c,x,y,o={}){
  if(!c?.arc||!c.rotate)return false;
  const angles={up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2},ang=angles[o.facing]??Math.PI;
  c.save();c.translate(x,y);c.beginPath();c.arc(0,0,5.9,0,Math.PI*2);c.fillStyle="#0a131df3";c.fill();c.strokeStyle="#a4d8d0";c.lineWidth=1;c.stroke();
  c.rotate(ang);c.beginPath();c.moveTo(0,-3.6);c.lineTo(2.5,2.7);c.lineTo(0,1.7);c.lineTo(-2.5,2.7);c.closePath();c.fillStyle="#e4f4ed";c.fill();c.restore();return true;
 }
 return Object.freeze({draw,status,route,token,active:()=>asset?.state==="ready"});
})();