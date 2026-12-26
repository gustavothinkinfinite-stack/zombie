"use strict";
/* Original pilot vehicle cutouts at the exact existing decorative car footprint.
 * Only Hemeroteca uses this module; route and physics remain in urban layout. */
window.VTM_URBAN_CARS=(()=>{
 let asset=null;
 function get(){if(asset)return asset;if(typeof Image!=="function")return null;const a={img:new Image(),state:"loading"};asset=a;
  a.img.onload=()=>{a.state=a.img.naturalWidth===384&&a.img.naturalHeight===96?"ready":"failed";};a.img.onerror=()=>{a.state="failed";};a.img.src="art-prototype/hemeroteca-vehicles.webp";return a;}
 function draw(c,variant){const a=get();if(a?.state!=="ready"||!c?.drawImage||!c.ellipse)return false;
  const i=variant==="van"?1:0,L=i?17:12,W=i?8:6.4;c.save();c.imageSmoothingEnabled=true;c.beginPath();c.ellipse(0,W-.1,L+.5,1.6,0,0,Math.PI*2);c.fillStyle="#050c1488";c.fill();
  c.drawImage(a.img,i*192,0,192,96,-L,-W,L*2,W*2);c.restore();return true;}
 return Object.freeze({draw,status:()=>get()?.state||"unavailable"});
})();