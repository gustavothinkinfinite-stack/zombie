const {createCanvas,loadImage}=require("@napi-rs/canvas");
async function build({layout:l,images}){
 const [empty,furniture,john]=await Promise.all(images.map(b=>loadImage(b))),by=Object.fromEntries(l.obstacles.map(o=>[o.id,o]));
 const cv=createCanvas(960,600),g=cv.getContext("2d");g.scale(2,2);g.imageSmoothingEnabled=true;
 // Rectify only shell to exact floor edges and left-of-center physical threshold.
 const kx=[0,50,666,900,1535,1586],dx=[0,17,218,262,463,480],ky=[0,229,926,984,992],dy=[0,42,285,297,300];
 for(let i=0;i<kx.length-1;i++)for(let j=0;j<ky.length-1;j++)g.drawImage(empty,kx[i],ky[j],kx[i+1]-kx[i],ky[j+1]-ky[j],dx[i],dy[j],dx[i+1]-dx[i]+.07,dy[j+1]-dy[j]+.07);
 // Remove the open steel door leaf from the playable floor; align doorway itself, retain threshold.
 g.drawImage(empty,941,766,73,160,218,229,13,56);
 g.drawImage(empty,680,926,218,55,218,285,44,12);
 g.fillStyle="#172b3b20";g.fillRect(0,0,480,300);
 function light(x,y,r,rgb,a){const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,"rgba("+rgb+","+a+")");v.addColorStop(1,"rgba("+rgb+",0)");g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r);}
 light(244,156,170,"92,138,153",.075);
 function crop(im,r,threshold=155){const x0=Math.floor(r[0]*im.width),y0=Math.floor(r[1]*im.height),x1=Math.ceil(r[2]*im.width),y1=Math.ceil(r[3]*im.height),c=createCanvas(x1-x0,y1-y0),q=c.getContext("2d");q.drawImage(im,x0,y0,x1-x0,y1-y0,0,0,x1-x0,y1-y0);const d=q.getImageData(0,0,c.width,c.height).data;let left=c.width,right=0,top=c.height,bottom=0,n=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>threshold){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);n++;}if(n<500)throw Error("bad crop "+r);return {c,x:Math.max(0,left-2),y:Math.max(0,top-2),w:Math.min(c.width-1,right+2)-Math.max(0,left-2)+1,h:Math.min(c.height-1,bottom+2)-Math.max(0,top-2)+1};}
 const F={work:crop(furniture,[0,0,.41,.47]),terminal:crop(furniture,[.42,0,.80,.47]),chair:crop(furniture,[.81,0,1,.47]),pallet:crop(furniture,[0,.52,.41,1]),crates:crop(furniture,[.42,.49,.76,1]),shelf:crop(furniture,[.80,.48,1,1])};
 function shadow(o){g.save();g.fillStyle="#08141965";g.filter="blur(2px)";g.fillRect(o.x+1,o.y+1,o.w,o.h);g.restore();}
 function put(id,s,lift){const o=by[id];shadow(o);g.save();g.filter="brightness(.89) saturate(.85)";g.drawImage(s.c,s.x,s.y,s.w,s.h,o.x,o.y-lift,o.w,o.h+lift);g.restore();}
 put("racks-west",F.shelf,8);put("racks-east",F.shelf,10);put("stack-crates-north",F.pallet,14);
 put("ledger-chair",F.chair,9);put("ledger-table",F.work,16);
 put("bench-stool",F.chair,9);put("display-bench",F.terminal,12);
 put("cargo-low",F.pallet,9);put("cargo-east",F.crates,8);
 light(139,123,49,"239,174,100",.13);light(380,178,40,"142,168,181",.08);light(300,102,33,"142,169,181",.09);
 const actor=createCanvas(480,840),ag=actor.getContext("2d"),a=crop(john,[0,0,1,1],150),scale=Math.min(466/a.w,824/a.h);ag.drawImage(a.c,a.x,a.y,a.w,a.h,(480-a.w*scale)/2,840-a.h*scale-6,a.w*scale,a.h*scale);
 const ov=createCanvas(960,600),q=ov.getContext("2d");q.drawImage(cv,0,0);q.scale(2,2);q.lineWidth=.7;q.strokeStyle="#edc89f";q.setLineDash([3,2]);for(const o of l.obstacles)q.strokeRect(o.x,o.y,o.w,o.h);q.setLineDash([]);
 for(const[k,p]of Object.entries({...l.anchors,spawn:l.spawn,exit:l.exitApproach,door:l.door})){q.fillStyle="#18242b";q.beginPath();q.arc(p.x,p.y,3,0,Math.PI*2);q.fill();q.stroke();q.font="7px Georgia";q.fillStyle="#f2d8b4";q.textAlign="center";q.fillText(k,p.x,p.y-6)}
 return {PLATE:cv.toBuffer("image/webp",92),JOHN:actor.toBuffer("image/webp",92),QA:cv.toBuffer("image/jpeg",90),OVERLAY:ov.toBuffer("image/jpeg",88)};
}
module.exports={build};if(require.main===module){let b="";process.stdin.on("data",s=>{b+=s;if(b.endsWith("\n"))build(JSON.parse(b)).then(o=>{for(const[k,v]of Object.entries(o))console.log(k+":"+v.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})})}