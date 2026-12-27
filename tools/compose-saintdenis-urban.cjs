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
 const I={};for(const[k,v]of Object.entries(args.images))I[k]=await loadImage(Buffer.from(v,"base64"));
 const l=args.layout,cv=createCanvas(960,600),c=cv.getContext("2d");c.scale(2,2);c.imageSmoothingEnabled=true;
 rect(c,0,0,480,300,"#424a53");texture(c,I.materials,1,29,[{x:0,y:0,w:480,h:300}]);texture(c,I.materials,3,34,[{x:150,y:213,w:177,h:76},{x:173,y:28,w:29,h:64}]);texture(c,I.materials,2,74,[l.plaza,{x:0,y:166,w:280,h:70}]);texture(c,I.materials,1,24,[{x:0,y:213,w:150,h:23},{x:320,y:213,w:160,h:23},{x:224,y:235,w:32,h:65}]);
 texture(c,I.materials,0,60,l.roads);rect(c,0,0,480,300,"#14232f24");
 // Street and north feeder. A curb opening allows access to the real loading apron, no new destination.
 for(const[x,y,X,Y]of [[0,92,202,92],[202,0,202,92],[278,0,278,96],[278,153,278,164],[0,164,278,164]]){line(c,x,y,X,Y,"#1b2029bb",3.1);line(c,x,y,X,Y,"#a7a9a0b4",1.4);line(c,x,y,X,Y,"#d4c9aa70",.45);}
 texture(c,I.materials,2,35,[{x:278,y:96,w:15,h:57}]);line(c,278,96,293,96,"#a9a18d80",.65);line(c,278,153,293,153,"#a9a18d80",.65);
 c.save();c.strokeStyle="#c6bca38f";c.lineWidth=.8;c.setLineDash([7,10]);c.beginPath();c.moveTo(23,128);c.lineTo(204,128);c.quadraticCurveTo(240,128,240,92);c.lineTo(240,0);c.stroke();c.restore();
 for(let y=98;y<159;y+=7)rect(c,15,y,8,3.1,"#d1c8b17a");
 for(let x=209;x<274;x+=8)rect(c,x,32,3.5,8,"#d1c8b17a");
 // Industrial loading markings; all paint remains flat and walkable.
 for(const[x,y,w,h]of [[300,166,72,34],[376,166,49,34],[421,170,35,25]]){c.strokeStyle="#b29b617d";c.lineWidth=.75;c.strokeRect(x,y,w,h);for(let d=0;d<4;d++)line(c,x+d*4,y,x+d*4+7,y+7,"#b89c6255",.5);}
 for(const [x,y]of [[294,104],[452,104],[294,232],[452,232]]){line(c,x,y,x+8*(x<400?1:-1),y,"#b39a639c",1);line(c,x,y,x,y+8*(y<160?1:-1),"#b39a639c",1);}
 // Abandoned short service rail, embedded flush with concrete; both ends visually terminate.
 texture(c,I.materials,3,24,[{x:260,y:201,w:24,h:84}]);for(let y=203;y<285;y+=6){rect(c,261,y,22,2.6,"#655648");line(c,261,y+.25,283,y+.25,"#96836d8c",.45);}
 for(const x of [265,279]){rect(c,x-.9,201,1.8,83,"#2c333b");line(c,x,201,x,284,"#aeb1ad8e",.75);line(c,x+.5,201,x+.5,284,"#474447",.5);}
 rect(c,261,284,23,2,"#524d48");line(c,261,286,283,286,"#a0978780",.7);
 // Egress walkway independent from the former rail route.
 for(const x of [224,256])line(c,x,251,x,300,"#b5a48d8e",.7);rect(c,224,298,32,2,"#ad9b807c");
 for(const[x,y]of [[96,89],[185,89],[277,87],[273,162],[85,167],[379,231]]){rect(c,x,y,7,2.1,"#202d35");for(let i=0;i<5;i++)rect(c,x+.7+i*1.2,y+.3,.4,1.4,"#79848b");}
 // Practical warehouse lights, moonlit slate and local wet reflections.
 for(const[x,y,r,rgb,a]of [[95,72,37,"224,161,100",.22],[380,84,48,"238,177,98",.32],[342,167,35,"214,154,89",.20],[441,184,24,"208,165,105",.14],[84,231,34,"207,184,139",.23],[395,231,35,"231,161,102",.23],[272,208,27,"165,184,205",.12]]){light(c,x,y,r,rgb,a,1,.68);light(c,x,y+14,r*.72,rgb,a*.36,.6,1.35);}
 c.save();c.beginPath();for(const a of l.roads)c.rect(a.x,a.y,a.w,a.h);c.clip();for(const[x,y,r,rgb,a]of [[95,111,24,"232,174,108",.13],[257,107,25,"169,197,216",.13],[274,130,23,"229,168,105",.14]]){light(c,x,y,r,rgb,a,.64,1.2);for(let j=0;j<7;j++){const dx=Math.sin(j*2.6)*5;c.strokeStyle="rgba("+rgb+","+(a*(1-j/8))+")";c.lineWidth=.65;c.beginPath();c.moveTo(x+dx-3,y+j*3.3);c.lineTo(x+dx+3,y+j*3.3+.4);c.stroke();}}c.restore();
 const B=Object.fromEntries(l.obstacles.map(o=>[o.id,o]));
 function building(o,p,lift){light(c,o.x+o.w/2,o.y+o.h,o.w*.5,"7,12,19",.45,1,.13);rect(c,o.x,o.y,o.w,o.h,"#30363d");c.save();c.filter="brightness(.87) saturate(.87)";draw(c,p,o.x,o.y-lift,o.w,o.h+lift);c.restore();line(c,o.x,o.y+o.h,o.x+o.w,o.y+o.h,"#17232ba3",.6);}
 building(B["closed-workshop"],cut(I.buildings,frac(I.buildings,0,0,.49,.52)),14);
 building(B.warehouse,cut(I.buildings,frac(I.buildings,.51,0,1,.52)),19);
 building(B.laundry,cut(I.buildings,frac(I.buildings,0,.57,.49,1)),0);
 building(B.repairs,cut(I.buildings,frac(I.buildings,.51,.57,1,1)),0);
 // Main single portal for existing district encounter, distinct from conditional ELI case garage.
 rect(c,369,81,22,3,"#ada28c");line(c,369,84,391,84,"#c7b69a",.55);label(c,380,62,"DEPÓSITO",31);label(c,95,51,"TALLER CERRADO",48);
 for(const[id,x,r,sign]of [["laundry",84,[0,0,.49,1],"LAVANDERÍA"],["repairs",395,[.51,0,1,1],"REPARACIONES"]]){
 const o=B[id],p=cut(I.ports,frac(I.ports,...r)),w=22,h=20;
 rect(c,x-w/2,o.y,w,h,"#323239");draw(c,p,x-w/2,o.y,w,h);rect(c,x-8,o.y-3,16,3,"#b6aa93");line(c,x-8,o.y-3,x+8,o.y-3,"#e0c8a9",.45);label(c,x+28,o.y+9,sign,id==="laundry"?35:42);
 }
 // Unmarked stationary 6m cargo vehicle and physical yard props; no clue baked into art.
 const truck=B["cargo-truck"];light(c,truck.x+truck.w/2,truck.y+truck.h*.7,truck.w*.54,"8,13,19",.45,1,.3);c.save();c.filter="brightness(.84) saturate(.8)";draw(c,cut(I.truck),truck.x,truck.y,truck.w,truck.h);c.restore();
 for(const[id,r,lift]of [["loading-pallet",[0,0,.42,.54],7],["yard-crates",[.44,0,1,.54],8],["stored-pipes",[0,.57,.52,1],6],["rail-buffer",[.55,.57,1,1],5]]){
 const o=B[id],p=cut(I.props,frac(I.props,...r),160);light(c,o.x+o.w/2,o.y+o.h,o.w*.60,"7,14,22",.40,1,.22);draw(c,p,o.x,o.y-lift,o.w,o.h+lift);
 }
 // Existing note "cruce" now corresponds to an actual tiny signal on a known collision footprint.
 const q0=B.signal;rect(c,q0.x,q0.y,q0.w,q0.h,"#767a74");rect(c,q0.x+1.4,q0.y-13,1.3,14,"#62686c");rect(c,q0.x-.3,q0.y-14,4.7,9,"#202630");for(let i=0;i<3;i++){c.beginPath();c.arc(q0.x+2,q0.y-12.1+i*2.5,.82,0,Math.PI*2);c.fillStyle=i===0?"#c26b45":"#596164";c.fill();}
 light(c,q0.x+2,q0.y-11,6,"230,115,49",.15);
 const ov=createCanvas(960,600),q=ov.getContext("2d");q.drawImage(cv,0,0);q.scale(2,2);q.lineWidth=.7;q.strokeStyle="#edc89f";q.setLineDash([3,2]);for(const o of l.obstacles)q.strokeRect(o.x,o.y,o.w,o.h);q.strokeStyle="#acd1d3";for(const a of l.roads)q.strokeRect(a.x,a.y,a.w,a.h);q.setLineDash([]);
 const pts={...l.anchors,...l.exits,spawn:l.spawn,...Object.fromEntries(l.events.map((p,i)=>["CITY-"+i,p])),...Object.fromEntries(Object.entries(l.consequences).map(([k,p])=>["CIV-"+k,p])),...Object.fromEntries(Object.entries(l.regional).map(([k,p])=>["REG-"+k,p]))};
 for(const[k,a]of Object.entries(pts)){q.fillStyle="#1b232b";q.beginPath();q.arc(a.x,a.y,3,0,Math.PI*2);q.fill();q.strokeStyle="#ebd0a0";q.stroke();q.font="6px Georgia";q.fillStyle="#f4dec6";q.textAlign="center";q.fillText(k.replace("saintdenis-",""),a.x,a.y-5);}
 return {PLATE:cv.toBuffer("image/webp",92),QA:cv.toBuffer("image/jpeg",89),OVERLAY:ov.toBuffer("image/jpeg",87)};
}
module.exports={build};if(require.main===module){let s="";process.stdin.setEncoding("utf8");process.stdin.on("data",x=>{s+=x;if(s.endsWith("\n"))build(JSON.parse(s)).then(a=>{for(const[k,b]of Object.entries(a))console.log(k+":"+b.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})});}
