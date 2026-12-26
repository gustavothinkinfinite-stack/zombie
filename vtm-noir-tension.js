"use strict";
/* Visual expression of public exposure, no hidden-state inference or gameplay effects. */
window.VTM_NOIR_TENSION=(()=>{
 function level(exposure){return Math.max(0,Math.min(1,((Number(exposure)||0)-30)/70))}
 function draw(c,g,time=0,enabled=true){
  if(!enabled||!c?.createRadialGradient)return false;const v=level(g?.exposure);if(v<=0)return false;
  const grad=c.createRadialGradient(240,150,140,240,150,286);
  grad.addColorStop(0,"rgba(43,18,30,0)");grad.addColorStop(.65,"rgba(38,16,27,"+(v*.045)+")");grad.addColorStop(1,"rgba(79,19,29,"+(v*.32)+")");
  c.save();c.fillStyle=grad;c.fillRect(0,0,480,300);c.restore();return true;
 }
 return Object.freeze({draw,level});
})();