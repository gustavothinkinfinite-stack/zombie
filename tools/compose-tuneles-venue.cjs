const {createCanvas,loadImage}=require("@napi-rs/canvas");
async function build({layout:l,images}){
 const [empty,utility,furniture,ingrid]=await Promise.all(images.map(b=>loadImage(b))),by=Object.fromEntries(l.obstacles.map(o=>[o.id,o]));
 const cv=createCanvas(960,600),g=cv.getContext("2d");g.scale(2,2);g.imageSmoothingEnabled=true;
 // Rectify only shell to exact floor edges and left-of-center physical threshold.
 const kx=[0,28,329,348,469,488,1558,1586],dx=[0,17,100,106,146,152,463,480],ky=[0,240,838,862,935,970,992],dy=[0,42,278,280,285,294,300];
 for(let i=0;i<kx.length-1;i++)for(let j=0;j<ky.length-1;j++)g.drawImage(empty,kx[i],ky[j],kx[i+1]-kx[i],ky[j+1]-ky[j],dx[i],dy[j],dx[i+1]-dx[i]+.07,dy[j+1]-dy[j]+.07);
 function light(x,y,r,rgb,a){const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,"rgba("+rgb+","+a+")");v.addColorStop(1,"rgba("+rgb+",0)");g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r);}
 light(244,156,170,"92,138,153",.075);
 function crop(im,r,threshold=155){const x0=Math.floor(r[0]*im.width),y0=Math.floor(r[1]*im.height),x1=Math.ceil(r[2]*im.width),y1=Math.ceil(r[3]*im.height),c=createCanvas(x1-x0,y1-y0),q=c.getContext("2d");q.drawImage(im,x0,y0,x1-x0,y1-y0,0,0,x1-x0,y1-y0);const d=q.getImageData(0,0,c.width,c.height).data;let left=c.width,right=0,top=c.height,bottom=0,n=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>threshold){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);n++;}if(n<500)throw Error("bad crop "+r);return {c,x:Math.max(0,left-2),y:Math.max(0,top-2),w:Math.min(c.width-1,right+2)-Math.max(0,left-2)+1,h:Math.min(c.height-1,bottom+2)-Math.max(0,top-2)+1};}
 const U={west:crop(utility,[0,0,.49,.41]),east:crop(utility,[.505,0,1,.41]),cabinet:crop(utility,[0,.435,.49,1])};
 const F={work:crop(furniture,[0,0,.333,.5]),terminal:crop(furniture,[.337,0,.743,.5]),chair:crop(furniture,[.748,0,1,.5]),bench:crop(furniture,[0,.515,.333,1]),crates:crop(furniture,[.337,.515,.743,1]),shelf:crop(furniture,[.748,.515,1,1])};
 function shadow(o){g.save();g.fillStyle="#08141965";g.filter="blur(2px)";g.fillRect(o.x+1,o.y+1,o.w,o.h);g.restore();}
 function put(id,s,lift){const o=by[id];shadow(o);g.save();g.filter="brightness(.89) saturate(.85)";g.drawImage(s.c,s.x,s.y,s.w,s.h,o.x,o.y-lift,o.w,o.h+lift);g.restore();}
 put("pipes-west",U.west,11);put("pipes-east",U.east,9);shadow(by["utility-cabinet"]);const cab=by["utility-cabinet"];g.save();g.filter="brightness(.84) saturate(.84)";for(let i=0;i<2;i++)g.drawImage(U.cabinet.c,U.cabinet.x,U.cabinet.y,U.cabinet.w,U.cabinet.h,cab.x+i*cab.w/2,cab.y-14,cab.w/2,cab.h+14);g.restore();
 put("archive-shelf",F.shelf,0);
 put("work-chair",F.chair,9);put("workfield",F.work,15);
 put("terminal-stool",F.chair,9);put("terminal",F.terminal,15);
 put("tool-crates",F.crates,8);put("bench",F.bench,8);
 // Task lighting clarifies the actual file consultation and terminal display, as
 // well as the known conversation site. No clues, symbols or role labels baked.
 light(138,145,46,"242,178,104",.15);light(384,183,36,"106,169,134",.12);light(300,100,33,"132,169,147",.10);light(126,278,30,"136,172,157",.10);
 const actor=createCanvas(480,840),ag=actor.getContext("2d"),a=crop(ingrid,[0,0,1,1],150),scale=Math.min(466/a.w,824/a.h);ag.drawImage(a.c,a.x,a.y,a.w,a.h,(480-a.w*scale)/2,840-a.h*scale-6,a.w*scale,a.h*scale);
 const ov=createCanvas(960,600),q=ov.getContext("2d");q.drawImage(cv,0,0);q.scale(2,2);q.lineWidth=.7;q.strokeStyle="#edc89f";q.setLineDash([3,2]);for(const o of l.obstacles)q.strokeRect(o.x,o.y,o.w,o.h);q.setLineDash([]);
 for(const[k,p]of Object.entries({...l.anchors,spawn:l.spawn,exit:l.exitApproach,door:l.door})){q.fillStyle="#18242b";q.beginPath();q.arc(p.x,p.y,3,0,Math.PI*2);q.fill();q.stroke();q.font="7px Georgia";q.fillStyle="#f2d8b4";q.textAlign="center";q.fillText(k,p.x,p.y-6)}
 return {PLATE:cv.toBuffer("image/webp",92),INGRID:actor.toBuffer("image/webp",92),QA:cv.toBuffer("image/jpeg",90),OVERLAY:ov.toBuffer("image/jpeg",88)};
}
module.exports={build};if(require.main===module){let b="";process.stdin.on("data",s=>{b+=s;if(b.endsWith("\n"))build(JSON.parse(b)).then(o=>{for(const[k,v]of Object.entries(o))console.log(k+":"+v.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})})}