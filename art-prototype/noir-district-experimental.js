"use strict";
/* Visual-only 2× district backplate: exact logical geometry (480×300).
 * No state, collision, story, or save writes. Calls return false for unsupported contexts.
 */
window.VTM_NOIR_DISTRICT=(()=>{
 const W=480,H=300;
 const hash=(x,y,s=0)=>{let n=Math.imul(x+31,374761393)^Math.imul(y+7,668265263)^Math.imul(s+9,1274126177);n=Math.imul(n^(n>>>13),1597334677);return ((n^(n>>>16))>>>0)/4294967295};
 const rect=(c,x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
 function grad(c,x,y,x2,y2,stops){let g=c.createLinearGradient(x,y,x2,y2);for(const s of stops)g.addColorStop(...s);return g}
 function polygon(c,pts,fill){c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fillStyle=fill;c.fill()}
 function radial(c,x,y,r,col,alpha){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"rgba("+col+","+alpha+")");g.addColorStop(1,"rgba("+col+",0)");rect(c,x-r,y-r,r*2,r*2,g)}
 function block(c,x,y,w,h,d,seed){
   const noble=["passy","elysee","hemeroteca"].includes(d.id),work=["policia","saintdenis","tuneles"].includes(d.id);
   const stone=noble?"#80766f":work?"#465161":"#63504d",dark=noble?"#403e43":"#222b35";
   polygon(c,[[x+4,y+5],[x+w+6,y+8],[x+w+6,y+h+5],[x+4,y+h+5]],"#060811a0");
   rect(c,x,y,w,h,grad(c,x,y,x+w,y+h,[[0,stone],[.4,dark],[.72,stone],[1,"#272933"]]));
   rect(c,x+2,y+2,w-4,h*.23,grad(c,x,y,x,y+h*.24,[[0,"#727882"],[.26,"#383d49"],[.7,"#35313c"],[1,"#161b27"]]));
   for(let k=0;k<w;k+=3){rect(c,x+k,y+3,.7,h*.16,"#c9c0b416");rect(c,x+k+1,y+4,.5,h*.16,"#01040a26")}
   const roof=y+h*.23;rect(c,x,roof,w,1.8,"#a4a094b8");rect(c,x,roof+1.8,w,1.6,"#171d2b");
   let count=Math.max(4,Math.floor(w/19)),pitch=w/count;
   for(let yy=roof+6;yy<y+h-9;yy+=15){
    rect(c,x+1,yy+11,w-2,.6,"#c6b3a44a");
    for(let i=0;i<count;i++){
      const xx=x+i*pitch+pitch*.27,ww=pitch*.45,lit=hash(i,Math.floor(yy),seed)>.59;
      rect(c,xx-1,yy-1,ww+2,9,"#161921");
      rect(c,xx,yy,ww,7,grad(c,xx,yy,xx+ww,yy+7,[[0,lit?"#b37a4c":"#151e2d"],[.45,lit?"#f9c58a":"#35495f"],[1,lit?"#623b32":"#172330"]]));
      rect(c,xx+ww*.48,yy,.65,7,"#493f39");rect(c,xx,yy+3.1,ww,.4,"#493f39");
      if(lit)radial(c,xx+ww/2,yy+3,10,"235,160,84",.12);
      if(noble){rect(c,xx-1.5,yy+7,ww+3,1.2,"#a99a85");for(let z=xx-1;z<xx+ww+1;z+=1.5)rect(c,z,yy+7,.35,2.5,"#201b22")}
    }
   }
   rect(c,x,y+h-5,w,5,"#21242f");rect(c,x,y+h-5,w,1.1,"#a38b7770");
 }
 function draw(c,d){
   if(!c?.createLinearGradient||!c?.createRadialGradient||!c?.beginPath)return false;
   let tone=d.id==="stjuly"?"#73364c":d.id==="tuneles"?"#35585a":"#3f4456";
   rect(c,0,0,W,H,grad(c,0,0,W,H,[[0,"#121927"],[.45,tone],[1,"#141622"]]));
   rect(c,0,127,W,66,"#6e777c");rect(c,179,40,122,260,"#676873");
   rect(c,0,139,W,43,grad(c,0,139,0,182,[[0,"#222733"],[.45,"#3d4751"],[.75,"#303744"],[1,"#222936"]]));
   rect(c,191,40,98,260,grad(c,191,40,289,300,[[0,"#252a38"],[.43,"#414b5b"],[.68,"#30343e"],[1,"#171e2b"]]));
   // Individual paving stones, discontinuous specular glints and curb contrast.
   for(let yy=40;yy<H;yy+=3.4)for(let xx=0;xx<W;xx+=6.2){
     if(!((yy>126&&yy<194)||(xx>178&&xx<302)))continue;
     const k=hash(Math.round(xx),Math.round(yy),d.x+d.y*12);
     let x=xx+(Math.round(yy)%2?1.7:0);rect(c,x,yy,5.48,2.9,k>.72?"#b6afa624":k<.30?"#070b1433":"#a79d9510");
   }
   for(const y of [128,135,183,191])rect(c,0,y,W,.8,"#c2b8a86b");
   for(const x of [179,188,290,299])rect(c,x,40,.8,260,"#b2ad9d80");
   for(const [x,y,w,h] of [[19,51,151,70],[310,51,151,70],[19,198,151,50],[310,198,151,50]])block(c,x,y,w,h,d,x+y);
   for(const [x,y] of [[190,130],[293,184],[30,135],[453,184]]){
     radial(c,x,y,42,"239,159,81",.2);radial(c,x,y+16,25,"236,139,62",.12);
     for(let i=0;i<22;i++){const xx=x+(hash(i,y,x)-.5)*18,yy=y+hash(i,x,y)*27;rect(c,xx,yy,2+hash(i,x)*4,.55,"#f7c98935")}
   }
   for(let x=0;x<W;x+=36)if(x<154||x>304)rect(c,x+5,160,16,.8,"#b8b7a35a");
   for(let y=45;y<296;y+=38)if(y<127||y>192)rect(c,239.4,y+8,1.5,18,"#b9ab915b");
   for(const x of [157,315])for(let y=143;y<179;y+=7)rect(c,x,y,18,2,"#d9cdb767");
   for(const y of [116,195])for(let x=202;x<281;x+=11)rect(c,x,y,4,12,"#d8c9b063");
   return true;
 }
 return Object.freeze({draw,version:"noir-backplate-01"});
})();