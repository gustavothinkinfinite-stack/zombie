const {createCanvas,loadImage}=require("@napi-rs/canvas");
async function build({images,layout}){const [empty,shelves,desks,display,marcus]=await Promise.all(images.map(b=>loadImage(b)));const byId=Object.fromEntries(layout.obstacles.map(o=>[o.id,o]));
 const c=createCanvas(960,600),g=c.getContext('2d');g.scale(2,2);g.fillStyle="#171723";g.fillRect(0,0,480,300);
 const kx=[0,.045,.455,.55,.955,1],dx=[0,17,223,257,463,480],ky=[0,.24,.94,1],dy=[0,42,285,300];
 for(let i=0;i<kx.length-1;i++)for(let j=0;j<ky.length-1;j++)g.drawImage(empty,kx[i]*empty.width,ky[j]*empty.height,(kx[i+1]-kx[i])*empty.width,(ky[j+1]-ky[j])*empty.height,dx[i],dy[j],dx[i+1]-dx[i]+.08,dy[j+1]-dy[j]+.08);
 function bounds(im,region=[0,0,1,1]){const q=createCanvas(im.width,im.height),p=q.getContext('2d');p.drawImage(im,0,0);const d=p.getImageData(0,0,im.width,im.height).data;const [x0,y0,x1,y1]=[Math.floor(region[0]*im.width),Math.floor(region[1]*im.height),Math.floor(region[2]*im.width),Math.floor(region[3]*im.height)];let l=x1,t=y1,r=x0,bt=y0,n=0;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(d[(y*im.width+x)*4+3]>32){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);bt=Math.max(bt,y);n++;}if(n<500)throw Error("Empty furniture cell "+region);return [l,t,r-l+1,bt-t+1]}
 function obj(im,region,x,y,w,h){g.drawImage(im,...bounds(im,region),x,y,w,h)}
 function shadow(x,y,w,h){g.save();g.fillStyle="rgba(4,3,7,.38)";g.filter="blur(3px)";g.fillRect(x+2,y+2,w,h);g.restore()}
 const physical=layout.obstacles.map(o=>[o.x,o.y,o.w,o.h]);for(const a of physical)shadow(...a);function furniture(im,region,id,lift){const o=byId[id];obj(im,region,o.x,o.y-lift,o.w,o.h+lift)}
 // Place backs before fronts within their physical planimetric rectangles.
 furniture(shelves,[0,0,.5,1],"shelf-west",10);furniture(shelves,[.5,0,1,1],"shelf-east",10);
 furniture(desks,[.68,0,1,.5],"regent-chair",10);
 furniture(desks,[0,0,.68,.5],"regent-desk",11);
 furniture(desks,[.68,.5,1,1],"reading-chair",12);
 furniture(desks,[0,.5,.68,1],"workfield",12);
 furniture(display,[0,0,.46,.5],"display",11);
 furniture(display,[.47,0,1,.5],"settee",12);
 furniture(display,[0,.5,.5,1],"armchair",12);
 furniture(display,[.5,.5,1,1],"side-table",12);
 // Subtle local illumination, physically tied to existing sconces and table lamps.
 function light(x,y,r,rgb,a){const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,"rgba("+rgb+","+a+")");v.addColorStop(1,"rgba("+rgb+",0)");g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);}
 for(const [x,y,r,a]of [[260,102,27,.09],[101,156,33,.075],[383,146,30,.06],[112,232,23,.14]])light(x,y,r,"239,177,109",a);
 // All props occupy the same real footprints used in the layout precontract.
 const actor=createCanvas(480,840),ag=actor.getContext("2d"),box=bounds(marcus),r=Math.min(464/box[2],824/box[3]);ag.drawImage(marcus,...box,(480-box[2]*r)/2,840-box[3]*r-6,box[2]*r,box[3]*r);
 const qa=createCanvas(960,600),q=qa.getContext("2d");q.drawImage(c,0,0);q.scale(2,2);q.lineWidth=.8;q.strokeStyle="#e0c6a1b0";q.setLineDash([3,2]);for(const [x,y,w,h]of physical)q.strokeRect(x,y,w,h);q.setLineDash([]);for(const [id,x,y]of Object.entries({...layout.anchors,spawn:layout.spawn,door:layout.door}).map(([id,p])=>[id,p.x,p.y])){q.fillStyle="#171b24";q.beginPath();q.arc(x,y,4,0,Math.PI*2);q.fill();q.strokeStyle="#ecd6b5";q.stroke();q.fillStyle="#ecd6b5";q.font="7px Georgia";q.textAlign="center";q.fillText(id,x,y-7);}
 return {PLATE:c.toBuffer("image/webp",91),ACTOR:actor.toBuffer("image/webp",90),QA:c.toBuffer("image/jpeg",88),OVERLAY:qa.toBuffer("image/jpeg",86)};
}
module.exports={build};if(require.main===module){let s="";process.stdin.on("data",x=>{s+=x;if(s.endsWith("\n"))build((()=>{const a=JSON.parse(s);return {layout:a.layout,images:a.images.map(b=>Buffer.from(b,"base64"))}})()).then(out=>{for(const[k,b]of Object.entries(out))console.log(k+":"+b.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})});}