"use strict";
/* Rebuild runtime district plates from preserved PNG originals. Optional tool-only
 * dependency: @napi-rs/canvas (install separately; not needed by browser runtime).
 * Run from repository root: node tools/compose-noir-districts.cjs [district id].
 */
const fs=require("node:fs"),path=require("node:path"),{createCanvas,loadImage}=require("@napi-rs/canvas");
const specs=require("../art-prototype/district-composition-v6.json");
const ids=process.argv[2]?[process.argv[2]]:Object.keys(specs);
async function rebuild(id){
 const m=specs[id];if(!m)throw Error("Unknown district: "+id);
 const asset=path.join(__dirname,"../art-prototype",m.file.replace(".webp",".png")),out=path.join(__dirname,"../art-prototype",m.file);
 const img=await loadImage(fs.readFileSync(asset)),cv=createCanvas(1586,992),ctx=cv.getContext("2d");ctx.drawImage(img,0,0,1586,992);
 const tint={stjuly:[.88,.93],passy:[.94,.91],elysee:[.95,.92],bastilla:[.95,.95],hemeroteca:[.96,.97]}[id]||[.99,1];
 if(tint[0]!==1||tint[1]!==1){let d=ctx.getImageData(0,0,1586,992),p=d.data;for(let i=0;i<p.length;i+=4){const l=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2];for(let j=0;j<3;j++)p[i+j]=(l+(p[i+j]-l)*tint[0])*tint[1];}ctx.putImageData(d,0,0);}
 const im=await loadImage(cv.toBuffer("image/webp",85));
let base=createCanvas(960,600),c=base.getContext("2d");
 const y0=m.sy[3],y1=m.sy[4],rs=y1-y0;
 // Build a mirrored seamless paving tile from clean lane texture, not from lampposts or structures.
 const L0=m.lower,laneW=L0[4]-L0[3],sw=id==="elysee"?35:Math.min(175,laneW-20),sh=155,tx=id==="elysee"?5:L0[3]+(laneW-sw)/2,ty=id==="elysee"?130:650,tw=Math.max(45,Math.round(sw*.6)),th=93;
 const texture=createCanvas(tw,th),tc0=texture.getContext("2d");tc0.drawImage(im,tx,ty,sw,sh,0,0,tw,th);
 // Remove broad highlights in only the background tile. Preserve high-frequency cobblestones.
 const pixels=tc0.getImageData(0,0,tw,th),d=pixels.data,orig=new Uint8ClampedArray(d),mean=[0,0,0];for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)mean[k]+=d[i+k]/(tw*th);
 const radius=7,integrals=[0,1,2].map(()=>new Float64Array((tw+1)*(th+1)));
 for(let k=0;k<3;k++)for(let y=1;y<=th;y++)for(let x=1;x<=tw;x++){let j=y*(tw+1)+x;integrals[k][j]=orig[((y-1)*tw+x-1)*4+k]+integrals[k][j-1]+integrals[k][j-tw-1]-integrals[k][j-tw-2];}
 for(let y=0;y<th;y++)for(let x=0;x<tw;x++){const x0=Math.max(0,x-radius),x1=Math.min(tw,x+radius+1),y0=Math.max(0,y-radius),y1=Math.min(th,y+radius+1),n=(x1-x0)*(y1-y0),p=(y*tw+x)*4;for(let k=0;k<3;k++){const a=integrals[k],stride=tw+1,blur=(a[y1*stride+x1]-a[y0*stride+x1]-a[y1*stride+x0]+a[y0*stride+x0])/n;d[p+k]=Math.max(0,Math.min(255,mean[k]+(orig[p+k]-blur)*.76+(blur-mean[k])*.05));}}
 tc0.putImageData(pixels,0,0);const tile=createCanvas(tw*2,th*2),tc=tile.getContext("2d");for(let j=0;j<2;j++)for(let i=0;i<2;i++){tc.save();tc.translate(i?tw*2:0,j?th*2:0);tc.scale(i?-1:1,j?-1:1);tc.drawImage(texture,0,0);tc.restore();}
 c.fillStyle=c.createPattern(tile,"repeat");c.fillRect(0,0,960,600);
 // Feather original image strips into paving so no rectangular seams or stretched lamp posts are visible.
 function blend(sx,sy,w,h,x,y,W,H,edge=[4,4,4,4]){const ww=Math.ceil(W*2),hh=Math.ceil(H*2),buf=createCanvas(ww,hh),bc=buf.getContext("2d");bc.drawImage(im,sx,sy,w,h,0,0,ww,hh);bc.globalCompositeOperation="destination-in";const [l,r,t,b]=edge;for(const [n,reverse,horiz] of [[l,false,true],[r,true,true],[t,false,false],[b,true,false]]){if(n<=0)continue;const size=horiz?ww:hh,len=Math.min(n,size*.45),g=bc.createLinearGradient(horiz?(reverse?size:0):0,horiz?0:(reverse?size:0),horiz?(reverse?size-len:len):0,horiz?0:(reverse?size-len:len));g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,1)");bc.fillStyle=g;bc.fillRect(0,0,ww,hh);}c.drawImage(buf,x*2,y*2,ww,hh);}
 // The upper blocks can retain their whole roof silhouettes in the inaccessible top margin.
 const U=m.upper,L=m.lower,Y=m.sy;
 blend(U[1],0,U[2]-U[1],Y[2],19,0,151,121,[6,6,0,2]);
 blend(U[7],0,U[8]-U[7],Y[2],310,0,151,121,[6,6,0,2]);
 // Preserve the central avenue and the actual light reflections across the crossing.
 blend(0,y0,1586,rs*(id==="hemeroteca"?.54:.83),0,127,480,66,[0,0,13,13]);
 blend(U[2],0,U[7]-U[2],m.center.sy[1],170,0,140,74,[18,18,0,15]);
 blend(L[2],Y[4],L[5]-L[2],992-Y[4],170,193,140,107,[20,20,13,0]);
 // Low fenced lower areas align exactly with physical blocks; the margins remain paving.
 blend(L[1],Y[5],L[2]-L[1],Y[6]-Y[5],19,198,151,50,[3,3,2,3]);
 blend(L[5],Y[5],L[6]-L[5],Y[6]-Y[5],310,198,151,50,[3,3,2,3]);
 blend(m.center.x,m.center.sy[1],m.center.w,m.center.sy[2]-m.center.sy[1],206,74,68,47,[3,3,2,2]);
 // Narrow curb edges keep the transition legible, muted and not a physical new obstacle.
 c.fillStyle="#090d1425";for(const [x,y,w] of [[19,121,151],[310,121,151],[206,121,68],[19,248,151],[310,248,151]])c.fillRect(x*2,y*2,w*2,1.3);

 const wp=base.toBuffer("image/webp",90);fs.writeFileSync(out,wp);console.log(id,base.width,base.height,wp.length);
}
(async()=>{for(const id of ids)await rebuild(id)})().catch(e=>{console.error(e);process.exitCode=1});
