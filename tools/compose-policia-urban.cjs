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
 const I={};for(const [k,b64] of Object.entries(args.images))I[k]=await loadImage(Buffer.from(b64,"base64"));
 const l=args.layout,cvs=createCanvas(960,600),c=cvs.getContext("2d");c.scale(2,2);c.imageSmoothingEnabled=true;
 rect(c,0,0,W,H,"#38444e");texture(c,I.materials,1,29,[{x:0,y:0,w:480,h:300}]);
 texture(c,I.materials,3,24,[{x:188,y:35,w:42,h:91},{x:230,y:108,w:228,h:18},{x:12,y:112,w:96,h:112},{x:270,y:194,w:188,h:28}]);
 texture(c,I.materials,0,67,l.roads);rect(c,0,0,W,H,"#10223732");
 texture(c,I.materials,2,23,[l.plaza,{x:19,y:128,w:87,h:92},{x:194,y:57,w:34,h:66}]);
 texture(c,I.materials,3,20,[{x:148,y:194,w:30,h:106},{x:24,y:220,w:92,h:16}]);
 // Civic pedestrian forecourt, no connection to another district.
 for(const [x,y,X,Y]of [[106,194,264,194],[264,194,264,285],[106,194,106,285],[106,285,148,285],[178,285,264,285]])line(c,x,y,X,Y,"#a7aeb36b",.85);
 // Exact N/E road union, two open curb breaks meet the physical service bays.
 const curbs=[[120,0,120,153],[120,190,120,194],[184,0,184,59],[184,107,184,126],[184,126,480,126],[120,194,480,194]];
 for(const [x,y,X,Y]of curbs){line(c,x,y,X,Y,"#1f2932b0",3.3);line(c,x,y,X,Y,"#b8bab0b6",1.4);line(c,x,y,X,Y,"#dce0ce75",.45);}
 // Flat driveway aprons; non-collidable, no new through road.
 for(const r of [{x:103,y:156,w:17,h:32},{x:184,y:61,w:14,h:45}]){texture(c,I.materials,3,20,[r]);rect(c,r.x,r.y,r.w,r.h,"#18242c27");}
 c.save();c.setLineDash([7,12]);line(c,152,0,152,107,"#c8c8bd71",.72);line(c,207,160,480,160,"#c8c8bd71",.72);c.restore();
 for(let x=126;x<=178;x+=7)rect(c,x,34,3,8,"#d7d7c36e");
 for(let y=132;y<=187;y+=7){rect(c,451,y,8,3,"#d7d7c375");rect(c,340,y,9,3,"#d7d7c366");}
 // Real parking bay outlines and approach lane, not traffic paths.
 for(const [x,y,w,h]of [[26,171,58,29],[199,63,27,55]]){c.strokeStyle="#b3b6ad9b";c.lineWidth=.7;c.strokeRect(x,y,w,h);line(c,x,y+h,x+w,y+h,"#d9d5b36e",.6);}
 for(const [x,y,hor] of [[118,116,false],[186,121,true],[256,124,true],[439,125,true],[196,195,true],[335,195,true],[100,186,false]]){if(hor){rect(c,x,y,7,2.2,"#202b33");for(let k=0;k<5;k++)rect(c,x+.8+k*1.2,y+.35,.4,1.5,"#818b86");}else{rect(c,x,y,2.2,7,"#202b33");for(let k=0;k<5;k++)rect(c,x+.35,y+.8+k*1.2,1.5,.4,"#818b86");}}
 // Entrance egress at bottom is a pedestrian walk/threshold, not roadway nor neighbour.
 line(c,148,284,148,300,"#b5b5aa88",1);line(c,178,284,178,300,"#b5b5aa88",1);rect(c,148,298,30,2,"#a8a99d9c");
 // Painted street lighting: cold civic ambient, subtle task/window reflections.
 for(const [x,y,r,a,rgb]of [[344,110,44,.34,"231,202,145"],[403,111,29,.24,"162,204,233"],[275,111,32,.22,"162,204,233"],[53,109,28,.15,"172,195,209"],[72,232,35,.30,"235,176,103"],[390,218,34,.24,"166,205,227"],[95,166,27,.15,"165,201,224"],[211,119,25,.12,"175,193,214"],[163,267,24,.13,"177,192,204"]]){light(c,x,y,r,rgb,a,1,.68);light(c,x,y+6,r*.7,rgb,a*.42,.65,1.25);}
 for(const [x,y] of [[343,135],[403,136],[280,132],[145,72],[427,178],[320,204]]){line(c,x,y,x+8,y+.15,"#c2d0d233",.55);line(c,x+6,y+3,x+14,y+3.2,"#b4bfcc21",.45);}
 grain(c,7206,260,[l.plaza,{x:20,y:128,w:86,h:90}],["#c4c5c431","#18242e42","#bdc2bd2b"]);
 const B=Object.fromEntries(l.obstacles.map(o=>[o.id,o]));
 const archive=cut(I.archive),office=cut(I.aux,frac(I.aux,0,0,.208,1)),cafe=cut(I.aux,frac(I.aux,.215,0,.475,1)),copy=cut(I.aux,frac(I.aux,.49,0,1,1));
 function building(o,p,lift){light(c,o.x+o.w/2,o.y+o.h,o.w*.51,"5,11,18",.43,1,.11);rect(c,o.x,o.y,o.w,o.h,"#38434c");c.save();c.filter="brightness(.93) saturate(.90)";draw(c,p,o.x,o.y-lift,o.w,o.h+lift);c.restore();line(c,o.x,o.y+o.h,o.x+o.w,o.y+o.h,"#18242d9c",.7);}
 // Main entrance central in the façade, matches centered P1 interior door.
 building(B.archive,archive,18);building(B["service-office"],office,13);building(B.cafeteria,cafe,0);building(B.copisteria,copy,0);
 rect(c,334,108,20,2.6,"#9ba099");line(c,334,110.6,354,110.6,"#d7cfb694",.6);light(c,344,111,19,"235,203,147",.22,1,.68);
 label(c,344,80,"ARCHIVO POLICIAL",48);
 // Both secondary shops have real north-side vestibules. The cropped lower part of
 // each isolated north-facing recess is inset behind a short physical threshold.
 const cafePorch=cut(I.props,frac(I.props,0,.315,.5,.715)),copyPorch=cut(I.props,frac(I.props,.50,.41,1,.715));
 function northPortal(x,y,p,rgb){rect(c,x-10,y-4,20,4,"#8d979a");line(c,x-10,y-4,x+10,y-4,"#cdd0c4a0",.75);line(c,x-10,y,x+10,y,"#26313a",.5);
 rect(c,x-11,y,22,17,"#182532");rect(c,x-9.4,y,18.8,16,"#353b3d");line(c,x-11,y,x-11,y+17,"#96a1a1",.7);line(c,x+11,y,x+11,y+17,"#96a1a1",.7);draw(c,p,x-9.5,y,19,16.5);light(c,x,y-2,18,rgb,.28,1,.65);}
 northPortal(72,236,cafePorch,"238,175,104");northPortal(390,222,copyPorch,"175,207,234");label(c,91,241,"CAFÉ",15);label(c,422,228,"COPIAS",20);
 // Parking is a separate static object with a real obstacle; no baked moving cars.
 const sedan=cut(I.cars,frac(I.cars,0,0,.49,1),40),van=cut(I.cars,frac(I.cars,.51,0,1,1),40);
 const o1=B["parked-service"],o2=B["delivery-van"];light(c,o1.x+o1.w/2,o1.y+o1.h/2,o1.w*.7,"5,11,18",.35,1,.5);
 draw(c,sedan,o1.x,o1.y,o1.w,o1.h);c.save();c.translate(o2.x+o2.w/2,o2.y+o2.h/2);c.rotate(Math.PI/2);draw(c,van,-o2.h/2,-o2.w/2,o2.h,o2.w);c.restore();
 // A modest public bench and planter, exact footprint.
 const bench=cut(I.props,frac(I.props,0,.743,.5,1)),planter=cut(I.props,frac(I.props,.5,.743,1,1));for(const [id,piece]of [["plaza-bench",bench],["planter",planter]]){const o=B[id];light(c,o.x+o.w/2,o.y+o.h/2,o.w*.7,"5,11,18",.35,1,.55);draw(c,piece,o.x,o.y,o.w,o.h);}
 // No added street lamps/obstacles; small lights mounted on façades.
 for(const [x,y,rgb] of [[334,105,"231,200,137"],[354,105,"231,200,137"],[76,233,"238,180,107"],[396,219,"180,209,228"]]){rect(c,x-1,y-1,2,3,"#617176");rect(c,x-.6,y-.6,1.2,2,"#ece5c9");light(c,x,y,8,rgb,.33);}
 const shade=c.createRadialGradient(245,154,180,245,154,298);shade.addColorStop(0,"#06111d00");shade.addColorStop(1,"#06111d44");c.fillStyle=shade;c.fillRect(0,0,W,H);
 const cars=createCanvas(384,96),cc=cars.getContext("2d");for(const [i,p]of [[0,sedan],[1,van]]){cc.save();cc.filter="brightness(1.12) saturate(.91)";draw(cc,p,i*192,0,192,96);cc.restore();}
 const cvqa=createCanvas(768,220),cq=cvqa.getContext("2d");cq.fillStyle="#38404b";cq.fillRect(0,0,768,220);cq.drawImage(cars,0,0,768,192);cq.fillStyle="#e5d2b6";cq.font="bold 14px sans-serif";cq.textAlign="center";cq.fillText("Servicio 47×19u",192,211);cq.fillText("Reparto 47×20u",576,211);
 const qa=createCanvas(960,600),q=qa.getContext("2d");q.drawImage(cvs,0,0);q.scale(2,2);q.lineWidth=.7;q.strokeStyle="#ffc38acb";q.setLineDash([3,2]);for(const o of l.obstacles)q.strokeRect(o.x,o.y,o.w,o.h);q.strokeStyle="#8adad9b8";for(const r of l.roads)q.strokeRect(r.x,r.y,r.w,r.h);q.setLineDash([]);
 const points={...l.anchors,...l.exits,spawn:l.spawn,...Object.fromEntries(l.events.map((p,i)=>["CITY-"+i,p])),...Object.fromEntries(Object.entries(l.consequences).map(([k,p])=>["CIV-"+k,p])),...Object.fromEntries(Object.entries(l.regional).map(([k,p])=>["REG-"+k,p]))};
 for(const [k,a]of Object.entries(points)){q.fillStyle="#161c25";q.beginPath();q.arc(a.x,a.y,3,0,Math.PI*2);q.fill();q.strokeStyle="#ebd0a0";q.stroke();q.fillStyle="#f4dec6";q.font="6px Georgia";q.textAlign="center";q.fillText(k.replace("policia-",""),a.x,a.y-5);}
 const mobile=createCanvas(522,326);mobile.getContext("2d").drawImage(cvs,0,0,522,326);
 return {PLATE:cvs.toBuffer("image/webp",91),QA:cvs.toBuffer("image/jpeg",88),OVERLAY:qa.toBuffer("image/jpeg",86),CARS:cars.toBuffer("image/webp",90),CARSQA:cvqa.toBuffer("image/jpeg",90),MOBILE:mobile.toBuffer("image/jpeg",88)};
}
module.exports={build};if(require.main===module){let s="";process.stdin.setEncoding("utf8");process.stdin.on("data",x=>{s+=x;if(s.endsWith("\n"))build(JSON.parse(s)).then(a=>{for(const[k,b]of Object.entries(a))console.log(k+":"+b.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})});}
