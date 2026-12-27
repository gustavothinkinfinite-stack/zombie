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
 const all={x:0,y:0,w:480,h:300};rect(c,0,0,480,300,"#38343f");c.globalAlpha=.58;texture(c,I.materials,1,31,[all]);c.globalAlpha=.80;texture(c,I.materials,2,45,[l.plaza,{x:16,y:95,w:110,h:41},{x:348,y:93,w:116,h:43}]);texture(c,I.materials,3,28,[{x:0,y:204,w:326,h:24},{x:402,y:204,w:78,h:96},{x:164,y:228,w:32,h:72}]);c.globalAlpha=1;
 c.save();c.beginPath();for(const a of l.roads)c.rect(a.x,a.y,a.w,a.h);c.clip();const aw=I.materials.width/2,ah=I.materials.height/2;for(let y=0;y<300;y+=66)for(let x=0;x<480;x+=66)c.drawImage(I.materials,aw*.30,ah*.53,aw*.43,ah*.45,x,y,66,66);c.restore();rect(c,0,0,480,300,"#18233126");
 // Broad boulevard and southern feeder. No northbound road.
 for(const [x,y,X,Y]of [[0,136,480,136],[0,204,326,204],[402,204,480,204],[326,204,326,300],[402,204,402,300]]){line(c,x,y,X,Y,"#151b23a9",3.2);line(c,x,y,X,Y,"#b4a9a0b0",1.4);line(c,x,y,X,Y,"#e4c5ac80",.4);}
 // Crossing on both avenue approaches and southern side street.
 c.save();c.setLineDash([8,12]);line(c,28,170,463,170,"#c7b9ad72",.7);line(c,364,223,364,300,"#c7b9ad72",.7);c.restore();
 for(let y=143;y<201;y+=7){rect(c,15,y,8,3,"#d1bca799");rect(c,460,y,8,3,"#d1bca799");}
 for(let x=333;x<399;x+=8)rect(c,x,217,3.5,8,"#d1bca78a");
 // Decorative granite border of pedestrian promenade, a flat delimited surface.
 for(const a of [[126,134,348,134],[126,91,126,134],[348,91,348,134]])line(c,...a,"#baa18f9a",.7);
 rect(c,233,88,14,23,"#6e3849ac");line(c,233,88,233,111,"#b5936199",.6);line(c,247,88,247,111,"#b5936199",.6);
 for(const [x,y]of [[84,133],[201,133],[281,201],[438,201]]){rect(c,x,y,7,2.1,"#1c2029");for(let i=0;i<5;i++)rect(c,x+.7+i*1.2,y+.3,.4,1.4,"#857976");}
 // Only local light pools/reflections; no neon fog or false obstacles.
 for(const [x,y,r,rgb,a]of [[240,89,62,"231,150,153",.29],[175,96,40,"223,157,124",.19],[311,94,41,"225,146,146",.18],[400,95,35,"235,184,135",.24],[72,96,31,"219,180,144",.16],[89,224,34,"238,151,153",.20],[257,224,40,"235,173,121",.24],[438,244,28,"194,117,146",.11]]){light(c,x,y,r,rgb,a,1,.7);light(c,x,y+17,r*.75,rgb,a*.50,.55,1.45);}
 // Local wet-surface reflections from the venue lamps, never repeated in every tile.
 c.save();c.beginPath();for(const a of l.roads)c.rect(a.x,a.y,a.w,a.h);c.clip();
 for(const [x,y,r,rgb,a]of [[240,155,41,"227,103,154",.18],[188,149,26,"231,160,103",.13],[302,151,30,"205,111,145",.14],[401,148,28,"225,178,132",.13],[89,198,21,"195,100,143",.09],[257,198,23,"224,159,115",.12]]){light(c,x,y,r,rgb,a,.65,1.18);for(let j=0;j<8;j++){let dy=(j*4.2)%25,dx=Math.sin(j*2.7)*6;c.strokeStyle="rgba("+rgb+","+(a*.72*(1-j/10))+")";c.lineWidth=.6;c.beginPath();c.moveTo(x+dx-2.3,y+dy);c.lineTo(x+dx+3.1,y+dy+.15);c.stroke();}}
 c.restore();
 for(const [x,y,rgb]of [[238,139,"#c67c8f"],[304,140,"#af8475"],[400,140,"#c5a07e"],[89,202,"#9d7188"],[258,202,"#a98163"]])for(let j=0;j<5;j++)line(c,x+j*1.9,y+j*2.4,x+j*1.9+4,y+j*2.4+.6,rgb+"48",.65);
 const B=Object.fromEntries(l.obstacles.map(o=>[o.id,o]));
 function building(o,p,lift){light(c,o.x+o.w/2,o.y+o.h,o.w*.5,"12,9,17",.5,1,.13);rect(c,o.x,o.y,o.w,o.h,"#2c2731");c.save();c.filter="brightness(.80) saturate(.89)";draw(c,p,o.x,o.y-lift,o.w,o.h+lift);c.restore();line(c,o.x,o.y+o.h,o.x+o.w,o.y+o.h,"#211a25a2",.6);}
 building(B.club,cut(I.club),20);
 building(B["west-civic"],cut(I.north,frac(I.north,0,0,1,.50)),13);
 building(B.neighbor,cut(I.aux,frac(I.aux,.425,0,1,.658)),16);
 building(B.florist,cut(I.aux,frac(I.aux,0,.682,.48,1)),0);
 building(B.cafe,cut(I.aux,frac(I.aux,.49,.682,1,1)),0);
 // Main one door; central threshold and red carpet point to existing venue.
 rect(c,234,88,12,2.5,"#d2b38b");line(c,234,90.5,246,90.5,"#e9c79a",.4);label(c,240,67,"ST. JULY",36);
 // North-facing true vestibules: opening at north boundary, recessed door behind it.
 for(const [id,x,range,sign] of [["florist",89,[0,0,.32,1],"FLEURS"],["cafe",257,[.345,0,.645,1],"CAFÉ"]]){
  const o=B[id],p=cut(I.props,frac(I.props,...range)),w=24,h=21;
  rect(c,x-w/2,o.y,w,h,"#26202a");
  draw(c,p,x-w/2,o.y,w,h);rect(c,x-8,o.y-3,16,3,"#b49a86");line(c,x-8,o.y-3,x+8,o.y-3,"#dbc0a0",.5);label(c,x+28,o.y+9,sign,id==="florist"?25:20);
 }
 draw(c,cut(I.props,frac(I.props,.675,0,1,1)),B.planter.x,B.planter.y-4,B.planter.w,B.planter.h+4);
 // Egress is a real pedestrian approach only.
 line(c,164,283,164,300,"#ba9e888a",.7);line(c,196,283,196,300,"#ba9e888a",.7);rect(c,164,298,32,2,"#bd9d8f80");
 const ov=createCanvas(960,600),q=ov.getContext("2d");q.drawImage(cv,0,0);q.scale(2,2);q.lineWidth=.7;q.strokeStyle="#edc89f";q.setLineDash([3,2]);for(const o of l.obstacles)q.strokeRect(o.x,o.y,o.w,o.h);q.strokeStyle="#acd1d3";for(const a of l.roads)q.strokeRect(a.x,a.y,a.w,a.h);q.setLineDash([]);
 const pts={...l.anchors,...l.exits,spawn:l.spawn,...Object.fromEntries(l.events.map((p,i)=>["CITY-"+i,p])),...Object.fromEntries(Object.entries(l.consequences).map(([k,p])=>["CIV-"+k,p])),...Object.fromEntries(Object.entries(l.regional).map(([k,p])=>["REG-"+k,p]))};
 for(const [k,a]of Object.entries(pts)){q.fillStyle="#201b29";q.beginPath();q.arc(a.x,a.y,3,0,Math.PI*2);q.fill();q.strokeStyle="#ebd0a0";q.stroke();q.font="6px Georgia";q.fillStyle="#f4dec6";q.textAlign="center";q.fillText(k.replace("stjuly-",""),a.x,a.y-5);}
 return {PLATE:cv.toBuffer("image/webp",92),QA:cv.toBuffer("image/jpeg",89),OVERLAY:ov.toBuffer("image/jpeg",87)};
}
module.exports={build};if(require.main===module){let s="";process.stdin.setEncoding("utf8");process.stdin.on("data",x=>{s+=x;if(s.endsWith("\n"))build(JSON.parse(s)).then(a=>{for(const[k,b]of Object.entries(a))console.log(k+":"+b.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})});}
