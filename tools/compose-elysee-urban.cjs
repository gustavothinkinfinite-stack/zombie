const {createCanvas,loadImage}=require("@napi-rs/canvas");
const W=480,H=300;
const frac=(im,x0,y0,x1,y1)=>[Math.round(im.width*x0),Math.round(im.height*y0),Math.round(im.width*(x1-x0)),Math.round(im.height*(y1-y0))];
function cut(im,region=null,alpha=140){const [rx,ry,rw,rh]=region||[0,0,im.width,im.height],v=createCanvas(rw,rh),c=v.getContext("2d");c.drawImage(im,rx,ry,rw,rh,0,0,rw,rh);const d=c.getImageData(0,0,rw,rh).data,rs=new Uint32Array(rh),cs=new Uint32Array(rw);for(let y=0;y<rh;y++)for(let x=0;x<rw;x++)if(d[(y*rw+x)*4+3]>alpha){rs[y]++;cs[x]++;}let x0=rw,x1=0,y0=rh,y1=0;for(let x=0;x<rw;x++)if(cs[x]>3){x0=Math.min(x0,x);x1=Math.max(x1,x);}for(let y=0;y<rh;y++)if(rs[y]>3){y0=Math.min(y0,y);y1=Math.max(y1,y);}if(x1<x0||y1<y0)throw Error("empty cutout");return{im:v,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};}
function draw(c,p,x,y,w,h){c.drawImage(p.im,p.x,p.y,p.w,p.h,x,y,w,h);}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function line(c,x,y,X,Y,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke();}
function light(c,x,y,r,color,alpha,sx=1,sy=1){c.save();c.translate(x,y);c.scale(sx,sy);let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,"rgba("+color+","+alpha+")");g.addColorStop(1,"rgba("+color+",0)");c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();}
function texture(c,im,q,tile,rects){const hw=Math.floor(im.width/2),hh=Math.floor(im.height/2),x=q%2*hw,y=Math.floor(q/2)*hh;c.save();c.beginPath();for(const r of rects)c.rect(r.x,r.y,r.w,r.h);c.clip();for(let j=-1;j<=H/tile+1;j++)for(let i=-1;i<=W/tile+1;i++){c.save();c.translate(i*tile,j*tile);if((i+j)%2){c.translate(tile,0);c.scale(-1,1);}c.drawImage(im,x+2,y+2,hw-4,hh-4,0,0,tile,tile);c.restore();}c.restore();}
function roofPatch(c,im,region,x,y,w,h){c.drawImage(im,...region,x,y,w,h);}
function label(c,x,y,s,w){c.save();c.fillStyle="#25242cda";c.fillRect(x-w/2,y-5,w,6.5);c.strokeStyle="#b7a08070";c.lineWidth=.4;c.strokeRect(x-w/2,y-5,w,6.5);c.fillStyle="#e1c3a1";c.font="bold 3.6px Georgia";c.textAlign="center";c.fillText(s,x,y);c.restore();}
function grain(c,seed,n,rects,colors){let r=seed>>>0;const rnd=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296);for(let i=0;i<n;i++){const a=rects[Math.floor(rnd()*rects.length)],x=a.x+rnd()*a.w,y=a.y+rnd()*a.h;c.fillStyle=colors[Math.floor(rnd()*colors.length)];c.fillRect(x,y,.3+rnd()*.8,.22+rnd()*.55);}}
async function build(args){
 const I={};for(const [k,v]of Object.entries(args.images))I[k]=await loadImage(Buffer.from(v,"base64"));
 const l=args.layout,cv=createCanvas(960,600),c=cv.getContext("2d");c.scale(2,2);c.imageSmoothingEnabled=true;
 rect(c,0,0,480,300,"#4d5360");texture(c,I.materials,1,33,[{x:0,y:0,w:480,h:300}]);
 c.globalAlpha=.83;texture(c,I.materials,2,44,[l.plaza,{x:112,y:92,w:256,h:40},{x:0,y:206,w:202,h:30},{x:278,y:206,w:202,h:30},{x:286,y:236,w:28,h:64}]);c.globalAlpha=1;
 texture(c,I.materials,3,32,[{x:0,y:92,w:108,h:40},{x:370,y:92,w:110,h:40},{x:174,y:236,w:28,h:64}]);
 texture(c,I.materials,0,73,l.roads);rect(c,0,0,480,300,"#16223624");
 // Formal plaza, dark geometric inlaid borders, never collision.
 c.save();c.strokeStyle="#524f58b0";c.lineWidth=2.1;c.strokeRect(295,137,162,96);c.strokeStyle="#b9a486a0";c.lineWidth=.7;c.strokeRect(298,140,156,90);
 c.beginPath();c.ellipse(376,186,59,37,0,0,Math.PI*2);c.strokeStyle="#59576385";c.lineWidth=1.7;c.stroke();c.beginPath();c.ellipse(376,186,52,32,0,0,Math.PI*2);c.strokeStyle="#a3957890";c.lineWidth=.7;c.stroke();
 for(const [x,y]of [[310,151],[442,151],[310,220],[442,220]]){c.beginPath();c.moveTo(x-5,y);c.lineTo(x,y-5);c.lineTo(x+5,y);c.lineTo(x,y+5);c.closePath();c.strokeStyle="#746b63a0";c.stroke();}
 c.restore();
 // Axis to court doorway, inlaid stone walkway rather than a vehicular extension.
 rect(c,228,92,24,40,"#b0a48c32");for(const x of [227,253])line(c,x,93,x,132,"#6a6471aa",1);
 for(let y=101;y<132;y+=10){c.beginPath();c.moveTo(234,y);c.lineTo(240,y-4);c.lineTo(246,y);c.lineTo(240,y+4);c.closePath();c.strokeStyle="#8f7c67bb";c.lineWidth=.65;c.stroke();}
 // The west curb breaks at the real parked-limo layby; both road widths remain exact.
 for(const [x,y,X,Y]of [[0,132,11,132],[78,132,278,132],[278,132,278,300],[0,206,202,206],[202,206,202,300]]){line(c,x,y,X,Y,"#182230c9",3.2);line(c,x,y,X,Y,"#b5aa98c0",1.5);line(c,x,y,X,Y,"#e1d4bb88",.4);}
 texture(c,I.materials,0,72,[{x:11,y:107,w:67,h:25}]);c.strokeStyle="#b8ad9988";c.lineWidth=.6;c.strokeRect(12,108,61,23);line(c,11,131,78,131,"#92909b66",.6);
 c.save();c.strokeStyle="#e6d9c486";c.lineWidth=.8;c.setLineDash([7,10]);c.beginPath();c.moveTo(24,170);c.lineTo(204,170);c.quadraticCurveTo(240,170,240,206);c.lineTo(240,300);c.stroke();c.restore();
 for(let y=139;y<=201;y+=7)rect(c,15,y,8,3,"#d9d3c486");
 for(let x=209;x<=271;x+=8)rect(c,x,217,3.4,8,"#d9d3c486");
 for(const [x,y]of [[105,129],[202,129],[260,129],[276,194],[193,203]]){rect(c,x,y,7,2.2,"#1b2632");for(let i=0;i<5;i++)rect(c,x+.7+i*1.2,y+.3,.4,1.5,"#78868d");}
 // Ground lights from windows and court threshold; wet road only receives local reflections.
 for(const[x,y,r,rgb,a]of [[240,101,53,"240,194,124",.34],[154,96,32,"226,180,121",.24],[325,97,33,"226,180,121",.23],[61,98,30,"200,180,145",.18],[420,97,30,"223,191,136",.19],[376,186,43,"146,188,214",.19],[94,230,33,"234,190,129",.24],[391,230,31,"230,191,139",.25]]){light(c,x,y,r,rgb,a,1,.72);light(c,x,y+12,r*.72,rgb,a*.34,.68,1.34);}
 c.save();c.beginPath();for(const a of l.roads)c.rect(a.x,a.y,a.w,a.h);c.clip();for(const[x,y,r,rgb,a]of [[240,147,41,"239,193,128",.20],[154,142,23,"217,174,119",.14],[55,141,21,"188,176,157",.11]]){light(c,x,y,r,rgb,a,.6,1.12);for(let i=0;i<7;i++){let dx=Math.sin(i*2.5)*5;c.strokeStyle="rgba("+rgb+","+(a*(1-i/8))+")";c.lineWidth=.6;c.beginPath();c.moveTo(x+dx-3,y+i*3.2);c.lineTo(x+dx+3,y+i*3.2+.2);c.stroke();}}c.restore();
 const B=Object.fromEntries(l.obstacles.map(o=>[o.id,o]));
 function building(o,p,lift){light(c,o.x+o.w/2,o.y+o.h,o.w*.5,"7,13,21",.50,1,.13);rect(c,o.x,o.y,o.w,o.h,"#323642");c.save();c.filter="brightness(.83) saturate(.91)";draw(c,p,o.x,o.y-lift,o.w,o.h+lift);c.restore();line(c,o.x,o.y+o.h,o.x+o.w,o.y+o.h,"#18232b9c",.6);}
 building(B.court,cut(I.court),20);
 building(B["west-chancery"],cut(I.aux,frac(I.aux,0,0,.5,.56)),12);
 building(B["east-chancery"],cut(I.aux,frac(I.aux,.51,0,1,.56)),12);
 building(B.gallery,cut(I.aux,frac(I.aux,0,.58,.495,1)),0);
 building(B.notary,cut(I.aux,frac(I.aux,.50,.58,1,1)),0);
 rect(c,230,92,20,2.6,"#c8bba4");line(c,230,94.6,250,94.6,"#e5d9bb",.45);label(c,240,65,"ELÍSEO",28);
 // Physical northern entrances recessed into roof, threshold connected to plaza/sidewalk.
 for(const[id,x,r,sign]of [["gallery",94,[0,0,.49,1],"GALERÍA"],["notary",391,[.51,0,1,1],"NOTARÍA"]]){
  const o=B[id],p=cut(I.ports,frac(I.ports,...r)),w=22,h=20;rect(c,x-w/2,o.y,w,h,"#353341");draw(c,p,x-w/2,o.y,w,h);rect(c,x-8,o.y-3,16,3,"#c6b69a");line(c,x-8,o.y-3,x+8,o.y-3,"#e2cdb0",.5);label(c,x+30,o.y+9,sign,27);
 }
 // Clean translucent light background of generated plaza props by an explicit
 // alpha remap; source remains intact for future editing. Strong silhouettes stay opaque.
 const propCV=createCanvas(I.plaza.width,I.plaza.height),pctx=propCV.getContext("2d");pctx.drawImage(I.plaza,0,0);const md=pctx.getImageData(0,0,propCV.width,propCV.height);
 for(let i=3;i<md.data.length;i+=4)md.data[i]=Math.round(Math.max(0,Math.min(1,(md.data[i]-158)/76))*255);
 pctx.putImageData(md,0,0);
 for(const [id,r,lift]of [["fountain",[0,0,.32,1],8],["planter-west",[.34,0,.65,1],5],["planter-east",[.675,0,1,1],5]]){
  const o=B[id],p=cut(propCV,frac(propCV,...r),140);light(c,o.x+o.w/2,o.y+o.h,o.w*.58,"8,17,26",.42,1,.22);c.save();c.filter="brightness(.85) saturate(.85)";draw(c,p,o.x,o.y-lift,o.w,o.h+lift);c.restore();
 }
 // Existing parked diplomat: use the exact original painted limo atlas.
 const limo=B["diplomatic-car"];light(c,limo.x+limo.w/2,limo.y+limo.h/2,limo.w*.5,"7,13,21",.36,1,.35);c.drawImage(I.vehicles,192,0,192,96,limo.x,limo.y,limo.w,limo.h);
 // Pedestrian egress (not another district).
 line(c,286,281,286,300,"#b9ac9675",.8);line(c,314,281,314,300,"#b9ac9675",.8);rect(c,286,298,28,2,"#b4aa9699");
 const ov=createCanvas(960,600),q=ov.getContext("2d");q.drawImage(cv,0,0);q.scale(2,2);q.lineWidth=.7;q.strokeStyle="#edc89f";q.setLineDash([3,2]);for(const o of l.obstacles)q.strokeRect(o.x,o.y,o.w,o.h);q.strokeStyle="#acd1d3";for(const a of l.roads)q.strokeRect(a.x,a.y,a.w,a.h);q.setLineDash([]);
 const pts={...l.anchors,...l.exits,spawn:l.spawn,...Object.fromEntries(l.events.map((p,i)=>["CITY-"+i,p])),...Object.fromEntries(Object.entries(l.consequences).map(([k,p])=>["CIV-"+k,p])),...Object.fromEntries(Object.entries(l.regional).map(([k,p])=>["REG-"+k,p]))};
 for(const[k,a]of Object.entries(pts)){q.fillStyle="#1c202b";q.beginPath();q.arc(a.x,a.y,3,0,Math.PI*2);q.fill();q.strokeStyle="#ebd0a0";q.stroke();q.font="6px Georgia";q.fillStyle="#f4dec6";q.textAlign="center";q.fillText(k.replace("elysee-",""),a.x,a.y-5);}
 return {PLATE:cv.toBuffer("image/webp",92),QA:cv.toBuffer("image/jpeg",89),OVERLAY:ov.toBuffer("image/jpeg",87)};
}
module.exports={build};if(require.main===module){let s="";process.stdin.setEncoding("utf8");process.stdin.on("data",x=>{s+=x;if(s.endsWith("\n"))build(JSON.parse(s)).then(a=>{for(const[k,b]of Object.entries(a))console.log(k+":"+b.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})});}