"use strict";
/* One snapshot only per actual scene/ready-state change; no control/gameplay delay.
 * FX off (and reduced-motion preference via existing setting) bypasses transition.
 */
window.VTM_NOIR_TRANSITIONS=(()=>{
 let prior=null,wasReady=false,snapshot=null,start=-Infinity,running=false;
 const identity=g=>g?.scene==="district"?"district:"+g.district:g?.scene==="venue"?"venue:"+g.venue:g?.scene==="sidevenue"?"sidevenue:"+g.sidevenue:["house","study","quarters"].includes(g?.scene)?g.scene+":"+g.character?.clan:g?.scene||"";
 function begin(canvas,g,time,enabled,ready){
  const key=identity(g),changed=prior!==null&&(key!==prior||(!wasReady&&ready));prior=key;wasReady=!!ready;
  if(!enabled){start=-Infinity;running=false;return false;}if(!changed||!canvas?.width||!canvas?.height||typeof document==="undefined"||!document.createElement)return false;
  if(!snapshot)snapshot=document.createElement("canvas");snapshot.width=canvas.width;snapshot.height=canvas.height;const c=snapshot.getContext("2d");
  if(!c?.drawImage)return false;try{c.drawImage(canvas,0,0);start=Number(time)||0;running=true;return true;}catch(e){start=-Infinity;return false;}
 }
 function end(c,time,enabled){
  const t=(Number(time)||0)-start;if(!enabled||!snapshot||t<0||t>=.24||!c?.drawImage){running=false;return false;}
  c.save();c.globalAlpha=.62*Math.pow(1-t/.24,1.35);c.drawImage(snapshot,0,0,480,300);c.restore();return true;
 }
 return Object.freeze({begin,end,identity,active:()=>running});
})();