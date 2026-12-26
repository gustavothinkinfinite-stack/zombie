"use strict";
/* Original small icon family. Coordinates stay anchored to existing interaction spots. */
window.VTM_NOIR_GLYPHS=(()=>{
 function line(c,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();}
 function symbol(c,label){
  c.lineWidth=.85;c.lineCap="round";c.lineJoin="round";
  if(label==="✓"){line(c,-2.7,.1,-.6,2.2,3.2,-2.5);return;}
  if(label==="!"||label==="?"){c.font="bold 8px Georgia";c.textAlign="center";c.fillText(label,0,2.7);return;}
  if(label==="🔒"||label==="lock"){c.beginPath();c.ellipse(0,-1.2,1.65,2.1,0,Math.PI,0);c.stroke();c.strokeRect(-2.6,-.8,5.2,4.3);c.beginPath();c.arc(0,1.3,.5,0,Math.PI*2);c.fill();return;}
  const angle={"↑":0,"→":Math.PI/2,"↓":Math.PI,"↧":Math.PI,"←":-Math.PI/2}[label];
  if(angle!==undefined){c.save();c.rotate(angle);line(c,0,3,0,-3.2);line(c,-2,-.8,0,-3.2,2,-.8);if(label==="↧")line(c,-2.7,3.8,2.7,3.8);c.restore();return;}
  c.font="bold 7px Georgia";c.textAlign="center";c.fillText(label,0,2.5);
 }
 function marker(c,x,y,label,seen=false,r=6.3){
  if(!c?.arc||!c?.ellipse||!c?.rotate)return false;
  c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r+1.5,0,Math.PI*2);c.fillStyle="#0a0e18a0";c.fill();
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle="#111720ee";c.fill();c.strokeStyle=seen?"#90c2b2":"#d3b17e";c.lineWidth=.85;c.stroke();
  c.strokeStyle=seen?"#c4ead8":"#f4dfb8";c.fillStyle=c.strokeStyle;symbol(c,label);c.restore();return true;
 }
 return Object.freeze({marker});
})();