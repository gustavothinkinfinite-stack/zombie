const {createCanvas,loadImage}=require("@napi-rs/canvas");
async function build({images,layout}){const [empty,statue,column,benches,protocol,guardiana]=await Promise.all(images.map(b=>loadImage(b)));const byId=Object.fromEntries(layout.obstacles.map(o=>[o.id,o]));
 const c=createCanvas(960,600),g=c.getContext("2d");g.scale(2,2);g.fillStyle="#171d26";g.fillRect(0,0,480,300);
 // The generated ceremonial plate is rectified to the exact floor and double door, not stretched blindly.
 const kx=[0,.073,.438,.562,.927,1],dx=[0,layout.bounds.x,layout.door.x-layout.door.width/2,layout.door.x+layout.door.width/2,layout.bounds.x+layout.bounds.w,480],ky=[0,.233,.91,1],dy=[0,layout.bounds.y,layout.bounds.y+layout.bounds.h,300];for(let i=0;i<kx.length-1;i++)for(let j=0;j<ky.length-1;j++)g.drawImage(empty,kx[i]*empty.width,ky[j]*empty.height,(kx[i+1]-kx[i])*empty.width,(ky[j+1]-ky[j])*empty.height,dx[i],dy[j],dx[i+1]-dx[i]+.08,dy[j+1]-dy[j]+.08);
 // A restrained dark bronze title inlay on the actual north wall and a flat stone threshold support legibility without a HUD overlay.
 const plaque=g.createLinearGradient(0,9,0,25);plaque.addColorStop(0,"#6b5941");plaque.addColorStop(.22,"#332e29");plaque.addColorStop(.82,"#272927");plaque.addColorStop(1,"#8f7854");g.fillStyle=plaque;g.fillRect(205,9,70,17);g.strokeStyle="#b89a60";g.lineWidth=.7;g.strokeRect(205.5,9.5,69,16);g.strokeStyle="#d7ba8688";g.lineWidth=.4;g.strokeRect(207,11,66,13);
 g.fillStyle="#3a4242b0";g.fillRect(layout.door.x-layout.door.width/2,layout.bounds.y+layout.bounds.h,layout.door.width,300-layout.bounds.y-layout.bounds.h);g.strokeStyle="#b39a6e99";g.lineWidth=.6;g.strokeRect(layout.door.x-layout.door.width/2+.5,layout.bounds.y+layout.bounds.h+.5,layout.door.width-1,299-layout.bounds.y-layout.bounds.h);
 function bounds(im,region=[0,0,1,1]){const q=createCanvas(im.width,im.height),p=q.getContext("2d");p.drawImage(im,0,0);const d=p.getImageData(0,0,im.width,im.height).data;const [x0,y0,x1,y1]=[Math.floor(region[0]*im.width),Math.floor(region[1]*im.height),Math.floor(region[2]*im.width),Math.floor(region[3]*im.height)];let l=x1,t=y1,r=x0,bt=y0,n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(d[(y*im.width+x)*4+3]>32){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);bt=Math.max(bt,y);n++;}if(n<500)throw Error("Empty asset "+region);return [l,t,r-l+1,bt-t+1]}
 function obj(im,region,x,y,w,h){g.drawImage(im,...bounds(im,region),x,y,w,h)}
 function furniture(im,region,id,lift){const o=byId[id];obj(im,region,o.x,o.y-lift,o.w,o.h+lift);}
 function shadow(x,y,w,h){g.save();g.fillStyle="rgba(11,13,21,.28)";g.filter="blur(3px)";g.fillRect(x+2,y+2,w,h);g.restore();}
 for(const o of layout.obstacles)shadow(o.x,o.y,o.w,o.h);
 // The column footprint remains 20u. Its apparent decorated height is projected independently of physical scale, and ends at exact plinth base.
 furniture(statue,[0,0,1,1],"statue-plinth",23);
 furniture(column,[0,0,1,1],"column-NW",32);furniture(column,[0,0,1,1],"column-NE",32);
 furniture(benches,[0,0,.5,1],"bench-W",8);furniture(benches,[.5,0,1,1],"bench-E",8);
 furniture(protocol,[.47,0,.66,1],"protocol-chair",10);furniture(protocol,[0,0,.455,1],"protocol-desk",11);
 furniture(column,[0,0,1,1],"column-W",32);furniture(column,[0,0,1,1],"column-E",32);
 furniture(protocol,[.675,0,1,1],"console-E",8);
 function light(x,y,r,rgb,a){const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,"rgba("+rgb+","+a+")");v.addColorStop(1,"rgba("+rgb+",0)");g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);}
 // Layered warm sconces and the ceremonial focal point. No luminous floor effects obscuring the central axis.
 for(const [x,y,r,a]of [[90,42,44,.10],[390,42,44,.10],[240,76,42,.11],[174,178,32,.095],[240,264,39,.08],[414,221,29,.065]])light(x,y,r,"237,188,112",a);
 const actor=createCanvas(480,840),ag=actor.getContext("2d"),box=bounds(guardiana),r=Math.min(464/box[2],824/box[3]);ag.drawImage(guardiana,...box,(480-box[2]*r)/2,840-box[3]*r-6,box[2]*r,box[3]*r);
 const ov=createCanvas(960,600),q=ov.getContext("2d");q.drawImage(c,0,0);q.scale(2,2);q.lineWidth=.8;q.strokeStyle="#ddb780d0";q.setLineDash([3,2]);for(const o of layout.obstacles)q.strokeRect(o.x,o.y,o.w,o.h);q.setLineDash([]);for(const [id,p]of Object.entries({...layout.anchors,spawn:layout.spawn,door:layout.door})){q.fillStyle="#1a1e27";q.beginPath();q.arc(p.x,p.y,4,0,Math.PI*2);q.fill();q.strokeStyle="#e9cda0";q.stroke();q.font="7px Georgia";q.fillStyle="#342d29";q.textAlign="center";q.fillText(id,p.x,p.y-7);}
 return {PLATE:c.toBuffer("image/webp",91),ACTOR:actor.toBuffer("image/webp",90),QA:c.toBuffer("image/jpeg",88),OVERLAY:ov.toBuffer("image/jpeg",86)};
}
module.exports={build};if(require.main===module){let s="";process.stdin.on("data",x=>{s+=x;if(s.endsWith("\n"))build((()=>{const a=JSON.parse(s);return {layout:a.layout,images:a.images.map(b=>Buffer.from(b,"base64"))}})()).then(out=>{for(const[k,b]of Object.entries(out))console.log(k+":"+b.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})});}