"use strict";
/* Original pilot vehicle cutouts. Decorative movement remains in the shared
 * ground plan. Separate fleets load only when their district is visited. */
window.VTM_URBAN_CARS=(()=>{
 const assets=new Map(),files={hemeroteca:"hemeroteca-vehicles.webp",passy:"passy-vehicles.webp",bastilla:"bastilla-vehicles.webp",policia:"policia-vehicles.webp",elysee:"passy-vehicles.webp",stjuly:"bastilla-vehicles.webp"};
 function get(district="hemeroteca"){if(!files[district]||typeof Image!=="function")return null;if(assets.has(district))return assets.get(district);const a={img:new Image(),state:"loading"};assets.set(district,a);
  a.img.onload=()=>{a.state=a.img.naturalWidth===(["bastilla","stjuly"].includes(district)?576:384)&&a.img.naturalHeight===96?"ready":"failed";};a.img.onerror=()=>{a.state="failed";};a.img.src="art-prototype/"+files[district];return a;}
 function draw(c,variant,district="hemeroteca"){if(district==="saintdenis"){return variant==="compact"?draw(c,"compact","bastilla"):draw(c,variant==="van"?"van":"sedan","policia");}const a=get(district);if(a?.state!=="ready"||!c?.drawImage||!c.ellipse)return false;
  const isPolicia=district==="policia",isPassy=["passy","elysee"].includes(district),isBastilla=["bastilla","stjuly"].includes(district),i=isBastilla?(variant==="taxi"?1:variant==="sedan"?2:0):isPassy?(variant==="limo"?1:0):(variant==="van"?1:0),L=isPolicia?23.5/1.35:isBastilla?[20,22.5,23.5][i]/1.35:isPassy?(i?26:23.5)/1.35:(i?17:12),W=isPolicia?(i?10:9.5)/1.35:isBastilla?[8.5,9,9.5][i]/1.35:isPassy?(i?9.5:9)/1.35:(i?8:6.4);
  c.save();c.imageSmoothingEnabled=true;c.beginPath();c.ellipse(0,W-.1,L+.5,1.6,0,0,Math.PI*2);c.fillStyle="#050c1488";c.fill();
  c.drawImage(a.img,i*192,0,192,96,-L,-W,L*2,W*2);c.restore();return true;}
 return Object.freeze({draw,status:(district="hemeroteca")=>{if(district==="saintdenis"){const s=[get("policia")?.state,get("bastilla")?.state];return s.every(x=>x==="ready")?"ready":s.includes("failed")?"failed":s.every(Boolean)?"loading":"unavailable";}return get(district)?.state||"unavailable";}});
})();