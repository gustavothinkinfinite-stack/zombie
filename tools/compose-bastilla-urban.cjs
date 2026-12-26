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
 rect(c,0,0,W,H,"#41464a");
 texture(c,I.materials,1,29,[{x:0,y:0,w:480,h:300}]);
 texture(c,I.materials,3,24,[{x:0,y:0,w:332,h:40},{x:396,y:0,w:84,h:40},{x:138,y:228,w:22,h:72},{x:224,y:230,w:58,h:70},{x:386,y:254,w:19,h:46}]);
 texture(c,I.materials,0,68,l.roads);
 rect(c,0,0,W,H,"#10233640");texture(c,I.materials,2,22,[l.plaza]);rect(c,l.plaza.x,l.plaza.y,l.plaza.w,l.plaza.h,"#2b24202a");light(c,351,214,74,"234,170,104",.12,1,.55);
 // Flat ornamental borders: these are not physical fences.
 for(const [x,y,X,Y] of [[292,180,458,180],[458,180,458,246],[292,246,458,246],[292,180,292,246]]){line(c,x,y,X,Y,"#b49a7560",1.4);line(c,x,y,X,Y,"#3b332b8a",.5);}
 // Exact union perimeter of offset streets; curved traffic bends remain open.
 const curbs=[[0,142,216,142],[216,96,216,142],[216,96,332,96],[396,96,480,96],[332,0,332,96],[396,0,396,96],[280,160,480,160],[280,160,280,206],[0,206,160,206],[224,206,280,206],[160,206,160,300],[224,206,224,300]];
 for(const [x,y,X,Y] of curbs){line(c,x,y,X,Y,"#20272e99",3.4);line(c,x,y,X,Y,"#ad9c84b9",1.4);line(c,x,y,X,Y,"#d8c3a67f",.43);}
 c.save();c.setLineDash([7,12]);for(const z of [[5,174,185,174],[305,128,475,128],[364,0,364,69],[192,230,192,300]])line(c,...z,"#cfc5a578",.75);c.restore();
 for(let yy=148;yy<201;yy+=7)rect(c,21,yy,8,3,"#dbc9a85c");
 for(let yy=102;yy<155;yy+=7)rect(c,451,yy,8,3,"#dbc9a85c");
 for(let xx=338;xx<391;xx+=7)rect(c,xx,34,3,7,"#dbc9a85c");
 for(let xx=166;xx<219;xx+=7)rect(c,xx,279,3,7,"#dbc9a85c");
 // Flush storm drains and small stone wear, not collidable street furniture.
 for(const [x,y,hor]of [[201,141,true],[287,159,true],[151,206,true],[222,92,true],[397,72,false],[159,255,false],[442,158,true]]){if(hor){rect(c,x,y,7,2.3,"#222a2f");for(let j=0;j<5;j++)rect(c,x+.7+j*1.25,y+.3,.45,1.6,"#797c72");}else{rect(c,x,y,2.3,7,"#222a2f");for(let j=0;j<5;j++)rect(c,x+.3,y+.7+j*1.25,1.6,.45,"#797c72");}}
 // Small localized pools and reflections in evening stone; not luminous vector stripes.
 for(const [x,y,r,a]of [[148,125,42,.42],[78,128,29,.22],[266,83,31,.24],[436,83,21,.14],[72,222,27,.16],[324,247,45,.38],[432,247,33,.29],[359,207,47,.21],[409,180,25,.15],[39,175,22,.10],[190,267,20,.11],[365,62,19,.14]]){
 light(c,x,y,r,"234,165,88",a,1,.75);light(c,x,y+8,r*.82,"215,150,76",a*.45,.84,1.15);}
 for(const [x,y,r]of [[100,173,28],[259,167,34],[396,126,28],[191,258,24],[360,72,23]])light(c,x,y,r,"145,177,207",.075,1,.55);
 for(const [x,y]of [[86,164],[130,155],[243,184],[265,151],[343,144],[424,123],[188,270]]){line(c,x,y,x+6,y+.2,"#cbb28a46",.6);line(c,x+8,y+3,x+15,y+3.2,"#c8aa8b23",.45);}
 for(const [x,y,a] of [[148,146,.14],[78,146,.095],[263,104,.105],[323,237,.17],[431,236,.12],[360,191,.08]]){light(c,x,y,19,"247,175,94",a,.44,1.45);for(let j=0;j<4;j++){line(c,x-1+j*1.1,y-5+j*2,x-1+j*1.1,y+5+j*1.8,"#d9a87632",.6);}}
 grain(c,1138,260,[l.plaza,{x:24,y:124,w:174,h:18}],["#c6a47831","#17222b42","#bcb0a02b"]);
 // Painted architecture attached to measured ground footprints. Northern roofs may rise
 // into the non-walkable visual margin, while facade bases align exactly to walls.
 const north=cut(I.north),northL=cut(I.secondary,frac(I.secondary,0,0,.70,1)),northR=cut(I.secondary,frac(I.secondary,.72,0,1,1)),sw=cut(I.sw);
 const cafeBody=cut(I.shops,frac(I.shops,0,.390,.65,1)),studioBody=cut(I.shops,frac(I.shops,.66,.390,1,1));
 const cafePorch=cut(I.shops,frac(I.shops,.23,0,.43,.405)),studioPorch=cut(I.shops,frac(I.shops,.765,0,.895,.385));
 const blocks=l.obstacles.slice(0,6);
 for(const o of blocks){texture(c,I.materials,3,19,[o]);rect(c,o.x,o.y,o.w,o.h,"#291e2580");light(c,o.x+o.w/2,o.y+o.h,o.w*.58,"5,9,17",.45,1,.13);line(c,o.x,o.y+o.h,o.x+o.w,o.y+o.h,"#161d24b0",1.0);}
 // Distant rooftop silhouettes outside the player's physical y>=50 boundary.
 c.save();c.filter="brightness(.48) saturate(.63)";c.beginPath();c.rect(0,0,332,29);c.rect(396,0,84,29);c.clip();
 rect(c,0,0,332,29,"#20242a");rect(c,396,0,84,29,"#20242a");
 for(const [x,y,w,h,piece] of [[-4,-33,123,64,sw],[117,-29,99,58,northL],[216,-30,116,61,northL],[396,-25,84,54,northR]])draw(c,piece,x,y,w,h);c.restore();
 line(c,0,30,332,30,"#19222d8a",1.5);line(c,396,30,480,30,"#19222d8a",1.5);
 c.save();c.filter="brightness(.89) saturate(.90)";
 // Main building door measured x148; split wings at the actual source door center.
 const center=Math.round(north.w*.725);c.drawImage(north.im,north.x,north.y,center,north.h,22,28,126,94);c.drawImage(north.im,north.x+center,north.y,north.w-center,north.h,148,28,50,94);
 draw(c,northL,218,32,94,44);
 // Narrow quiet facade centred inside measured footprint with visible stone sides.
 rect(c,416,37,42,39,"#4e4442");draw(c,northR,421,23,32,53);line(c,416,75.8,458,75.8,"#9e897266",.55);
 draw(c,sw,22,228,116,57);
 draw(c,cafeBody,282,254,104,31);draw(c,studioBody,405,254,53,31);
 c.restore();
 // A small abstract fresh painted patch sits against the existing graffiti note.
 c.save();c.globalAlpha=.72;roofPatch(c,I.north,frac(I.north,.014,.53,.095,.89),68,101,16,20);c.restore();
 // North-facing access is a true recessed cutout at the building's measured north edge.
 // Crop both roof bodies below the generated porch so there is exactly one opening,
 // then align each separately cut porch to the measured anchor. No rectangular roof patch.
 // A flat level exterior step meets the open plaza, no blocker.
 function northPortal(x,porch,color){rect(c,x-9,250,18,4,"#82745e");line(c,x-9,250,x+9,250,"#c9b088aa",.75);line(c,x-8.7,252,x+8.7,252,"#c3ab8b88",.5);line(c,x-9,254,x+9,254,"#272329",.65);
 rect(c,x-10,254,20,12.7,"#14202b");rect(c,x-8.8,254,17.6,11.8,"#37322e");
 line(c,x-10,254,x-10,267,"#9b8b75",.8);line(c,x+10,254,x+10,267,"#9b8b75",.8);line(c,x-10,267,x+10,267,"#20232a",1.0);
 c.save();c.filter="brightness(.96) saturate(.92)";draw(c,porch,x-8.7,254,17.4,12.3);c.restore();
 line(c,x-7,254.7,x+7,254.7,color,.9);light(c,x,252,17,"241,170,89",.23,.9,.55);}
 northPortal(324,cafePorch,"#a16a65");northPortal(432,studioPorch,"#6f8497");
 // Visible southern frontage of venue and shutters: ground thresholds inside sidewalk.
 rect(c,141,122,14,2.3,"#a18c71");line(c,141,124.3,155,124.3,"#57473b",.7);light(c,148,124,17,"239,171,88",.17,1,.52);
 // No extra sign or label; the existing scene markers label public entries.
 // Real-scale terrace furnishings: tight alpha cutouts in exact collision footprints.
 const tableA=cut(I.tables,frac(I.tables,0,0,.49,1)),tableB=cut(I.tables,frac(I.tables,.52,0,1,1)),bench=cut(I.props,frac(I.props,0,.50,.50,1)),planter=cut(I.props,frac(I.props,.53,.50,1,1));
 for(const [id,piece] of [["terrace-table-a",tableA],["terrace-table-b",tableB],["plaza-bench",bench],["plaza-planter",planter]]){const o=l.obstacles.find(z=>z.id===id);light(c,o.x+o.w/2,o.y+o.h/2,o.w*.77,"7,12,18",.35,1,.65);c.save();c.filter="brightness(.90) saturate(.90)";draw(c,piece,o.x,o.y,o.w,o.h);c.restore();}
 // Small wall-mounted lanterns: mounted on architecture, no false physical street columns.
 for(const [x,y]of [[137,110],[159,110],[271,67],[440,68],[306,260],[414,260]]){rect(c,x-1.1,y-1.5,2.2,3.5,"#564638");rect(c,x-.7,y-1.2,1.4,2.4,"#ead0a0");light(c,x,y,8,"239,183,113",.38);}
 // One lamp anchored inside the existing planter footprint, never a new obstacle.
 rect(c,445.45,176,1.1,10,"#22252a");line(c,446,176,446,185,"#9d8770",.35);rect(c,444.3,173.2,3.4,3.7,"#544a37");rect(c,445,174,2,2.3,"#f1cd92");light(c,446,175,10,"247,191,111",.33);
 const shade=c.createRadialGradient(247,155,160,247,155,294);shade.addColorStop(0,"#08132000");shade.addColorStop(1,"#08132058");c.fillStyle=shade;c.fillRect(0,0,W,H);
 // Vehicle cutouts, 3 exact frames. No cars baked into the environment.
 const cars=createCanvas(576,96),cc=cars.getContext("2d");
 const carRegions=[[0,0,.285,1],[.299,0,.63,1],[.65,0,1,1]];
 const cuts=carRegions.map(a=>cut(I.cars,frac(I.cars,...a),40));
 for(let i=0;i<3;i++){cc.save();cc.filter="brightness(1.13) saturate(.95)";draw(cc,cuts[i],i*192,0,192,96);cc.restore();}
 const cvqa=createCanvas(960,220),cq=cvqa.getContext("2d");cq.fillStyle="#38404b";cq.fillRect(0,0,960,220);cq.drawImage(cars,0,0,960,160);cq.fillStyle="#e5d2b6";cq.font="bold 15px sans-serif";cq.textAlign="center";["Compacto 40×17u","Taxi 45×18u","Sedán 47×19u"].forEach((s,i)=>cq.fillText(s,(i+.5)*320,193));
 const qa=createCanvas(960,600),q=qa.getContext("2d");q.drawImage(cvs,0,0);q.scale(2,2);q.lineWidth=.7;q.strokeStyle="#ffc38acb";q.setLineDash([3,2]);for(const o of l.obstacles)q.strokeRect(o.x,o.y,o.w,o.h);q.strokeStyle="#8adad9b8";for(const r of l.roads)q.strokeRect(r.x,r.y,r.w,r.h);q.setLineDash([]);
 for(const [k,a]of Object.entries({...l.anchors,...l.exits,...Object.fromEntries(Object.entries(l.reactive).map(([k,v])=>["R-"+k,v]))})){q.fillStyle="#161c25";q.beginPath();q.arc(a.x,a.y,3.2,0,Math.PI*2);q.fill();q.strokeStyle="#ebd0a0";q.stroke();q.fillStyle="#f4dec6";q.font="6px Georgia";q.textAlign="center";q.fillText(k.replace("bastilla-",""),a.x,a.y-5);}
 const mobile=createCanvas(522,326),mc=mobile.getContext("2d");mc.drawImage(cvs,0,0,522,326);
 return {PLATE:cvs.toBuffer("image/webp",91),QA:cvs.toBuffer("image/jpeg",88),OVERLAY:qa.toBuffer("image/jpeg",86),CARS:cars.toBuffer("image/webp",90),CARSQA:cvqa.toBuffer("image/jpeg",90),MOBILE:mobile.toBuffer("image/jpeg",88)};
}
module.exports={build};if(require.main===module){let s="";process.stdin.on("data",x=>{s+=x;if(s.endsWith("\n"))build(JSON.parse(s)).then(a=>{for(const[k,b]of Object.entries(a))console.log(k+":"+b.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})});}
