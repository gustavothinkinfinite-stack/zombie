const {createCanvas,loadImage}=require("@napi-rs/canvas");
async function build({images,layout:l}){
 const [room,bar,lounge]=await Promise.all(images.map(b=>loadImage(b))),by=Object.fromEntries(l.obstacles.map(o=>[o.id,o]));
 const cv=createCanvas(960,600),g=cv.getContext("2d");g.scale(2,2);g.imageSmoothingEnabled=true;
 const kx=[0,28,693,720,866,893,1558,1586],dx=[0,17,211,218,262,269,463,480],ky=[0,220,911,938,971,992],dy=[0,42,267,278,285,300];
 for(let i=0;i<kx.length-1;i++)for(let j=0;j<ky.length-1;j++)g.drawImage(room,kx[i],ky[j],kx[i+1]-kx[i],ky[j+1]-ky[j],dx[i],dy[j],dx[i+1]-dx[i]+.08,dy[j+1]-dy[j]+.08);
 function light(x,y,r,rgb,a){let v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,"rgba("+rgb+","+a+")");v.addColorStop(1,"rgba("+rgb+",0)");g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)}
 light(240,155,175,"125,128,154",.13);
 function cut(im,r){
  let x0=Math.floor(r[0]*im.width),y0=Math.floor(r[1]*im.height),x1=Math.ceil(r[2]*im.width),y1=Math.ceil(r[3]*im.height),c=createCanvas(x1-x0,y1-y0),q=c.getContext("2d");q.drawImage(im,x0,y0,x1-x0,y1-y0,0,0,x1-x0,y1-y0);
  let a=q.getImageData(0,0,c.width,c.height).data,left=c.width,right=0,top=c.height,bottom=0,n=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]>160){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);n++}
  if(n<500)throw Error("cut blank "+r);
  return {c,x:left,y:top,w:right-left+1,h:bottom-top+1};
 }
 const sprites={
 backbar:cut(bar,[0,0,.488,.49]),counter:cut(bar,[.51,.04,1,.49]),ledger:cut(bar,[0,.51,.50,1]),stool:cut(bar,[.51,.51,1,1]),
 sofa:cut(lounge,[0,0,.59,.49]),table:cut(lounge,[.60,0,1,.49]),chair:cut(lounge,[0,.51,.58,1]),round:cut(lounge,[.59,.51,1,1])
 };
 function put(id,key,lift=0,rotate=false){const o=by[id],s=sprites[key];g.save();g.fillStyle="#12090e60";g.filter="blur(2px)";g.fillRect(o.x+1,o.y+1,o.w,o.h);g.restore();
  if(!rotate)g.drawImage(s.c,s.x,s.y,s.w,s.h,o.x,o.y-lift,o.w,o.h+lift);
  else{g.save();g.translate(o.x+o.w/2,o.y+o.h/2);g.rotate(-Math.PI/2);g.drawImage(s.c,s.x,s.y,s.w,s.h,-o.h/2,-o.w/2,o.h,o.w);g.restore();}
 }
 put("backbar","backbar",24);put("bar-counter","counter",12);put("banquette","sofa",10);
 put("salon-chair","chair",7);put("salon-table","table",9);put("ledger-chair","chair",7);put("ledger-counter","ledger",11);put("stool1","stool",10);put("stool2","stool",10);put("sofa-east","sofa",0,true);put("club-table","round",11);put("chair-east","chair",7);
 light(92,119,35,"244,184,123",.09);light(76,189,36,"249,180,116",.08);light(376,103,52,"208,114,151",.10);light(391,222,35,"243,190,127",.08);light(240,278,35,"230,190,137",.08);
 const ov=createCanvas(960,600),q=ov.getContext("2d");q.drawImage(cv,0,0);q.scale(2,2);q.lineWidth=.7;q.strokeStyle="#ecd5ae";q.setLineDash([3,2]);for(const a of l.obstacles)q.strokeRect(a.x,a.y,a.w,a.h);q.setLineDash([]);
 for(const [k,p]of Object.entries({...l.anchors,spawn:l.spawn,exit:l.exitApproach,door:l.door})){q.fillStyle="#1a1923";q.beginPath();q.arc(p.x,p.y,3,0,Math.PI*2);q.fill();q.stroke();q.font="7px Georgia";q.fillStyle="#f2d8b4";q.textAlign="center";q.fillText(k,p.x,p.y-6)}
 return {PLATE:cv.toBuffer("image/webp",92),QA:cv.toBuffer("image/jpeg",90),OVERLAY:ov.toBuffer("image/jpeg",88)};
}
module.exports={build};if(require.main===module){let b="";process.stdin.on("data",s=>{b+=s;if(b.endsWith("\n"))build(JSON.parse(b)).then(o=>{for(const [k,v]of Object.entries(o))console.log(k+":"+v.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})})}