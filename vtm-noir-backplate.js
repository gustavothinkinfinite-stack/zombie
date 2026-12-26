"use strict";
/* Original generated St. July plate, geometrically rectified to collision footprints.
 * Does not mutate game state. The source PNG remains intact for reproducibility.
 */
window.VTM_NOIR_BACKPLATE=(()=>{
 const sx=[0,55,570,650,680,910,937,1010,1530,1586],dx=[0,19,170,179,206,274,301,310,461,480];
 const sy=[0,150,204,403,438,598,632,805,992],dy=[0,51,74,121,127,193,198,248,300];
 let image=null,state="unavailable";
 if(typeof Image==="function"){
   image=new Image();state="loading";image.onload=()=>{state=image.naturalWidth===1586&&image.naturalHeight===992?"ready":"invalid"};image.onerror=()=>{state="failed"};image.src="art-prototype/stjuly-backplate.png";
 }
 function draw(c,id){
   if(id!=="stjuly"||state!=="ready"||!c.drawImage)return false;
   const old=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;
   for(let i=0;i<sx.length-1;i++)for(let j=0;j<sy.length-1;j++)
     c.drawImage(image,sx[i],sy[j],sx[i+1]-sx[i],sy[j+1]-sy[j],dx[i],dy[j],dx[i+1]-dx[i],dy[j+1]-dy[j]);
   c.imageSmoothingEnabled=old;return true;
 }
 return Object.freeze({draw,status:()=>state,version:"stjuly-noir-01"});
})();