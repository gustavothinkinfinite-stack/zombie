const {createCanvas,loadImage}=require("@napi-rs/canvas");
async function build({images,layout}){
 const [empty,tables,seating,lucien]=await Promise.all(images.map(b=>loadImage(b))),by=Object.fromEntries(layout.obstacles.map(o=>[o.id,o]));
 const c=createCanvas(960,600),g=c.getContext("2d");g.scale(2,2);g.fillStyle="#111722";g.fillRect(0,0,480,300);g.imageSmoothingEnabled=true;
 // The painted empty room is rectified to the shared physical wall/door contract.
 const kx=[0,38,1061,1085,1197,1225,1547,1586],dx=[0,17,316,323,365,372,463,480];
 const ky=[0,235,829,855,945,992],dy=[0,42,269,278,285,300];
 for(let i=0;i<kx.length-1;i++)for(let j=0;j<ky.length-1;j++)g.drawImage(empty,kx[i],ky[j],kx[i+1]-kx[i],ky[j+1]-ky[j],dx[i],dy[j],dx[i+1]-dx[i]+.07,dy[j+1]-dy[j]+.07);
 // Warm worn working-class wood, cool shadows and a legible floor.
 g.fillStyle="rgba(9,15,26,.21)";g.fillRect(0,0,480,300);
 const v=g.createRadialGradient(240,158,50,240,158,285);v.addColorStop(0,"rgba(10,16,25,0)");v.addColorStop(1,"rgba(8,14,21,.26)");g.fillStyle=v;g.fillRect(0,0,480,300);
 function bbox(im,r){const q=createCanvas(im.width,im.height),p=q.getContext("2d");p.drawImage(im,0,0);const d=p.getImageData(0,0,im.width,im.height).data;const [x0,y0,x1,y1]=[Math.floor(r[0]*im.width),Math.floor(r[1]*im.height),Math.floor(r[2]*im.width),Math.floor(r[3]*im.height)];let l=x1,t=y1,rr=x0,b=y0,n=0;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(d[(y*im.width+x)*4+3]>128){l=Math.min(l,x);t=Math.min(t,y);rr=Math.max(rr,x);b=Math.max(b,y);n++}
 if(n<500)throw Error("bad cell "+r);
 l=Math.max(x0,l-2);t=Math.max(y0,t-2);rr=Math.min(x1-1,rr+2);b=Math.min(y1-1,b+2);return [l,t,rr-l+1,b-t+1];}
 function shadow(o){g.save();g.fillStyle="rgba(3,7,12,.41)";g.filter="blur(2.5px)";g.fillRect(o.x+2,o.y+2,o.w,o.h);g.restore()}
 for(const o of layout.obstacles)shadow(o);
 function put(im,r,id,lift){const o=by[id];g.drawImage(im,...bbox(im,r),o.x,o.y-lift,o.w,o.h+lift);}
 // The display is a low paper rack beneath the window, not a doorway.
 put(seating,[0,0,.29,1],"locker-west",18);
 put(tables,[.35,.51,1,1],"display",10);
 put(tables,[0,0,.423,.5],"workfield",18);
 put(tables,[0,.505,.35,1],"meeting-chair-west",12);
 put(tables,[0,.505,.35,1],"meeting-chair-east",12);
 put(tables,[.425,0,1,.5],"meeting-table",12);
 put(tables,[0,.505,.35,1],"reading-chair",12);
 put(seating,[.29,0,.48,1],"bench-east",8);
 put(seating,[.49,0,1,1],"settee-west",14);
 // Reflected task lights improve reading and spatial orientation without adding obstacles.
 function light(x,y,r,rgb,a){const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,"rgba("+rgb+","+a+")");v.addColorStop(1,"rgba("+rgb+",0)");g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r)}
 light(118,109,40,"244,177,102",.12);light(264,174,45,"231,181,123",.055);
 light(344,279,22,"187,180,160",.07);
 // Neutral plaque and doorway threshold, no narrative text/data painted in.
 g.save();g.fillStyle="#c6bba72d";g.fillRect(323,284,42,2);g.restore();
 const actor=createCanvas(480,840),ag=actor.getContext("2d"),ab=bbox(lucien,[0,0,1,1]),scale=Math.min(466/ab[2],824/ab[3]);ag.drawImage(lucien,...ab,(480-ab[2]*scale)/2,840-ab[3]*scale-6,ab[2]*scale,ab[3]*scale);
 const overlay=createCanvas(960,600),q=overlay.getContext("2d");q.drawImage(c,0,0);q.scale(2,2);q.lineWidth=.8;q.strokeStyle="#e7c99a";q.setLineDash([3,2]);for(const o of layout.obstacles){q.strokeRect(o.x,o.y,o.w,o.h)}q.setLineDash([]);
 for(const [id,p] of Object.entries({...layout.anchors,spawn:layout.spawn,door:layout.door})){q.fillStyle="#171c26";q.beginPath();q.arc(p.x,p.y,4,0,Math.PI*2);q.fill();q.strokeStyle="#e5d4b2";q.stroke();q.font="7px Georgia";q.fillStyle="#f5e7c7";q.textAlign="center";q.fillText(id,p.x,p.y-7)}
 const foot=createCanvas(960,600),f=foot.getContext("2d");f.drawImage(c,0,0);f.scale(2,2);
 const p=layout.anchors.npc,h=47*layout.actorScale,w=h*480/840;f.beginPath();f.ellipse(p.x,p.y,w*.64,2.2,0,0,Math.PI*2);f.fillStyle="#080d135e";f.fill();f.drawImage(actor,p.x-w/2,p.y-h,w,h);
 f.save();f.font="7px Georgia";f.textAlign="center";f.fillStyle="#f0d9b4";f.fillText("LUCIEN",p.x,p.y-h-4);f.restore();
 const mobile=createCanvas(522,326),mg=mobile.getContext("2d");mg.drawImage(foot,0,0,522,326);
 return {PLATE:c.toBuffer("image/webp",91),ACTOR:actor.toBuffer("image/webp",91),QA:c.toBuffer("image/jpeg",88),OVERLAY:overlay.toBuffer("image/jpeg",88),FOOT:foot.toBuffer("image/jpeg",88),MOBILE:mobile.toBuffer("image/jpeg",88)};
}
module.exports={build};if(require.main===module){let s="";process.stdin.setEncoding("utf8");process.stdin.on("data",x=>{s+=x;if(s.endsWith("\n")){const a=JSON.parse(s);build({layout:a.layout,images:a.images.map(b=>Buffer.from(b,"base64"))}).then(out=>{for(const[k,b]of Object.entries(out))console.log(k+":"+b.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)});}});}
