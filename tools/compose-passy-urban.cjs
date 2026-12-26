const {createCanvas,loadImage}=require("@napi-rs/canvas");
const W=480,H=300;
function cut(im,region=null){const [rx,ry,rw,rh]=region||[0,0,im.width,im.height],v=createCanvas(rw,rh),c=v.getContext("2d");c.drawImage(im,rx,ry,rw,rh,0,0,rw,rh);const d=c.getImageData(0,0,rw,rh);let x0=rw,x1=0,y0=rh,y1=0;const rs=new Uint32Array(rh),cs=new Uint32Array(rw);for(let y=0;y<rh;y++)for(let x=0;x<rw;x++){const i=(y*rw+x)*4;if(d.data[i+3]>140){rs[y]++;cs[x]++;}}c.putImageData(d,0,0);for(let x=0;x<rw;x++)if(cs[x]>3){x0=Math.min(x0,x);x1=Math.max(x1,x);}for(let y=0;y<rh;y++)if(rs[y]>3){y0=Math.min(y0,y);y1=Math.max(y1,y);}return{im:v,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};}
function draw(c,p,x,y,w,h){c.drawImage(p.im,p.x,p.y,p.w,p.h,x,y,w,h);}
function texture(c,im,q,tile,rects){const halfX=Math.floor(im.width/2),halfY=Math.floor(im.height/2),rx=q%2*halfX,ry=Math.floor(q/2)*halfY;c.save();c.beginPath();for(const r of rects)c.rect(r.x,r.y,r.w,r.h);c.clip();for(let j=0;j<=H/tile;j++)for(let i=0;i<=W/tile;i++){c.save();c.translate(i*tile,j*tile);if(q===0&&(i+j)%2){c.translate(tile,0);c.scale(-1,1);}c.drawImage(im,rx+2,ry+2,halfX-4,halfY-4,0,0,tile,tile);c.restore();}c.restore();}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function light(c,x,y,r,color,alpha,sx=1,sy=1){c.save();c.translate(x,y);c.scale(sx,sy);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,"rgba("+color+","+alpha+")");g.addColorStop(1,"rgba("+color+",0)");c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();}
function line(c,x1,y1,x2,y2,col,w=1){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function label(c,x,y,text,w){c.save();c.fillStyle="#252b2cdd";c.fillRect(x-w/2,y-5,w,7);c.strokeStyle="#bd9b6a66";c.lineWidth=.5;c.strokeRect(x-w/2,y-5,w,7);c.fillStyle="#cbbd9a";c.font="bold 4px Georgia";c.textAlign="center";c.fillText(text,x,y);c.restore();}
async function build(args){
 const I={};for(const [k,b64] of Object.entries(args.images))I[k]=await loadImage(Buffer.from(b64,"base64"));const l=args.layout,cvs=createCanvas(960,600),c=cvs.getContext("2d");c.scale(2,2);c.imageSmoothingEnabled=true;
 rect(c,0,0,W,H,"#373a43");texture(c,I.textures,1,27,[{x:0,y:0,w:480,h:300}]);texture(c,I.textures,0,80,l.roads);
 texture(c,I.textures,3,21,[{x:0,y:0,w:480,h:29},{x:0,y:285,w:118,h:15},{x:222,y:285,w:258,h:15}]);
 rect(c,0,0,W,H,"#14263d4f");rect(c,0,0,17,300,"#27303588");rect(c,463,0,17,136,"#29323e99");rect(c,463,204,17,96,"#29323e99");line(c,0,29,480,29,"#18202a99",1.7);
 // L-shaped continuous kerb. No painted cross or road to the north/west.
 const curbs=[[130,136,480,136],[202,204,480,204],[130,136,130,204],[130,204,138,204],[138,204,138,300],[202,204,202,300]];
 for(const [x,y,X,Y]of curbs){line(c,x,y,X,Y,"#181d25ad",3);line(c,x,y,X,Y,"#b6aa91b8",1.25);line(c,x,y,X,Y,"#d2c6aa7f",.45);}
 c.save();c.setLineDash([8,14]);line(c,195,170,442,170,"#d8ccad4f",.72);line(c,170,242,170,300,"#d8ccad4f",.72);c.restore();
 for(let x=144;x<200;x+=7)rect(c,x,228,3.1,7,"#e2dbc37b");for(let y=142;y<202;y+=7)rect(c,450,y,7,3.1,"#e2dbc37b");
 for(const [x,y]of [[212,135],[391,135],[205,206],[416,205],[136,267]]){rect(c,x,y,6,2,"#24292b");for(let i=0;i<4;i++)rect(c,x+.6+i*1.4,y+.2,.45,1.6,"#777c7b");}
 // Private walled garden: all taller objects remain exactly on physical footprints.
 texture(c,I.textures,2,34,[l.plaza]);rect(c,26,155,78,64,"#243a2a47");
 c.save();c.beginPath();c.rect(26,155,78,64);c.clip();
 // Open gate path, level gravel. The path is terrain and is not a collision object.
 c.strokeStyle="#3d4437";c.lineCap="round";c.lineWidth=15;c.beginPath();c.moveTo(111,186);c.lineTo(83,190);c.lineTo(70,185);c.stroke();c.strokeStyle="#746b50c0";c.lineWidth=12;c.stroke();
 // Fine irregular gravel with seeded speckles; no flat vector fill.
 function segd(x,y,a,b){let dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);}
 for(let y=177;y<198;y+=.62)for(let x=63;x<111;x+=.62){const d=Math.min(segd(x,y,[111,186],[83,190]),segd(x,y,[83,190],[70,185]));const n=((Math.sin(x*151.29+y*43.19)*43758.5453)%1+1)%1;if(d<6.4&&n>.42){c.fillStyle=n>.8?"#c1aa7357":"#342e2a55";c.fillRect(x,y,.45,.38)}}
 c.strokeStyle="#8d886866";c.lineWidth=.8;c.beginPath();c.ellipse(83,167,15,13,0,0,Math.PI*2);c.stroke();c.restore();
 for(const [x,y,r,a] of [[92,128,29,.15],[145,128,38,.19],[345,128,31,.15],[353,213,34,.2],[104,186,18,.14],[22,190,15,.12],[84,231,20,.11],[270,128,24,.13],[444,128,18,.12],[421,213,23,.12]]){light(c,x,y,r,"237,177,106",a*1.55);light(c,x,y+7,r,"221,164,92",a*.65,.78,1.25);}
 for(const [x,y,r]of [[155,171,27],[273,184,35],[359,159,29],[434,185,29],[177,269,22]])light(c,x,y,r,"134,158,185",.095,1,.44);
 // Wet granite highlights are restrained, not bright road stripes.
 for(const [x,y]of [[145,147],[275,152],[347,198],[425,143],[147,247],[190,277]]){line(c,x,y,x+8,y+.4,"#d9a86c28",.55);line(c,x+12,y+4,x+18,y+4,"#c4b5a527",.5);}
 const mansion=cut(I.mansion),antiques=cut(I.antiques),concierge=cut(I.concierge),gatehouse=cut(I.gatehouse);
 for(const o of l.obstacles.filter(o=>["mansion","anticuario","gatehouse","conserjeria"].includes(o.id)))light(c,o.x+o.w/2,o.y+o.h,o.w*.57,"7,13,21",.35,1,.14);
 // Main entrance centered at x145. Stretch only the two broad wings to the measured door point.
 c.save();c.filter="brightness(.83) saturate(.89)";const center=Math.floor(mansion.w*.50);c.drawImage(mansion.im,mansion.x,mansion.y,center,mansion.h,22,35,123,83);c.drawImage(mansion.im,mansion.x+center,mansion.y,mansion.w-center,mansion.h,145,35,127,83);
 const third=Math.floor(antiques.w*.33);c.drawImage(antiques.im,antiques.x,antiques.y,third,antiques.h,292,35,53,83);c.drawImage(antiques.im,antiques.x+third,antiques.y,antiques.w-third,antiques.h,345,35,113,83);
 draw(c,gatehouse,22,230,96,55);draw(c,concierge,222,222,236,63);c.restore();
 // Real north-facing concierge threshold: portal inside the measured building footprint; only the flat two-unit landing meets the continuous sidewalk. No extra obstacle or moved anchor.
 rect(c,343,220,20,2,"#9a8a70");line(c,343,220,363,220,"#c8b18b99",.55);line(c,343,222,363,222,"#322b27aa",.65);// The north entry is a roof notch, not a porch pasted onto a continuous roof. A shaded recess and stone coping make the cutaway opening readable from this camera.
 rect(c,337.8,222,30.4,25.5,"#182027");rect(c,339,222,28,24.5,"#302d28");line(c,337.8,222,337.8,247.5,"#867665aa",1.05);line(c,368.2,222,368.2,247.5,"#867665aa",1.05);line(c,337.8,247.5,368.2,247.5,"#0c131b",1.8);line(c,338.5,246.8,367.5,246.8,"#696356",.75);const portal=cut(I.portal);c.save();c.filter="brightness(.84) saturate(.91)";draw(c,portal,340,222,26,24);c.restore();light(c,353,221,16,"242,180,100",.20,.85,.55);
 // Warm threshold glow touches the sidewalk, but remains beneath live actors.
 for(const [x,y,r]of [[145,117,19],[92,117,13],[345,117,22],[353,222,17],[72,231,11]])light(c,x,y,r,"241,183,101",.16,.88,.5);
 // Original hedge and fountain cutouts fitted to the collision footprint. Wrought-iron fence is exact vector metalwork and never closes the real gate.
 const p=I.garden,w=p.width,h=p.height,hedge=cut(p,[0,0,Math.floor(w*.25),h]),fountain=cut(p,[Math.floor(w*.25),0,Math.floor(w*.25),h]),lamp=cut(p,[Math.floor(w*.5),0,Math.floor(w*.25),h]),post=cut(p,[Math.floor(w*.75),0,w-Math.floor(w*.75),h]);
 for(const o of l.obstacles.filter(o=>o.id.startsWith("hedge")))draw(c,hedge,o.x,o.y-3,o.w,o.h+3);
 draw(c,fountain,74,159,18,14);
 function rail(o){const horizontal=o.w>o.h;rect(c,o.x,o.y,o.w,o.h,"#302d25");if(horizontal){line(c,o.x,o.y+1,o.x+o.w,o.y+1,"#837b62",1);line(c,o.x,o.y-5,o.x+o.w,o.y-5,"#2b302a",1.5);for(let x=o.x+1;x<=o.x+o.w;x+=4){line(c,x,o.y-7,x,o.y+1,"#171f1c",.9);line(c,x+.7,o.y-5,x+.7,o.y,"#a0865a77",.42);}}else{line(c,o.x+1,o.y,o.x+1,o.y+o.h,"#a08f6f99",1);line(c,o.x-2,o.y,o.x-2,o.y+o.h,"#273029",1.4);for(let y=o.y+1;y<=o.y+o.h;y+=4){line(c,o.x-2,y-3,o.x+2,y,"#171e19",.85);}}}
 for(const o of l.obstacles.filter(o=>o.id.startsWith("fence")))rail(o);
 for(const [x,y]of [[24,153],[106,153],[24,221],[106,221],[106,172],[106,200]])draw(c,post,x-2.3,y-10,4.6,11);
 // Lamps anchored on wall edges/physical fence posts, not new sidewalk obstacles.
 for(const [x,y]of [[24,153],[106,153],[24,221],[106,221]]){draw(c,lamp,x-2.1,y-16,4.2,16);light(c,x,y-13,7,"242,204,133",.28);}
 // Flat stone inlay and modest bronze threshold strip at private mansion.
 line(c,134,119,156,119,"#b2a08499",1.1);line(c,135,121,155,121,"#544a40aa",.65);
 label(c,168,107,"RÉSIDENCE",28);label(c,345,110,"ANTIQUITÉS",30);// The concierge portal is physically visible; no label over its roof.
 const edge=c.createRadialGradient(245,151,165,245,151,293);edge.addColorStop(0,"#07101a00");edge.addColorStop(1,"#07101a63");c.fillStyle=edge;c.fillRect(0,0,W,H);
 const qa=createCanvas(960,600),q=qa.getContext("2d");q.drawImage(cvs,0,0);q.scale(2,2);q.lineWidth=.8;q.strokeStyle="#ffcf9ccc";q.setLineDash([3,2]);for(const r of l.obstacles)q.strokeRect(r.x,r.y,r.w,r.h);q.strokeStyle="#82ccdbcc";for(const r of l.roads)q.strokeRect(r.x,r.y,r.w,r.h);q.setLineDash([]);for(const [k,p]of Object.entries({...l.anchors,...l.exits})){q.fillStyle="#101924";q.beginPath();q.arc(p.x,p.y,3.5,0,Math.PI*2);q.fill();q.strokeStyle="#f4d7a8";q.stroke();q.font="6px Georgia";q.fillStyle="#f4d7a8";q.textAlign="center";q.fillText(k.replace("passy-",""),p.x,p.y-6);}
 return {PLATE:cvs.toBuffer("image/webp",91),QA:cvs.toBuffer("image/jpeg",88),OVERLAY:qa.toBuffer("image/jpeg",86)};
}
module.exports={build};if(require.main===module){let s="";process.stdin.on("data",x=>{s+=x;if(s.endsWith("\n"))build(JSON.parse(s)).then(a=>{for(const[k,b]of Object.entries(a))console.log(k+":"+b.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})});}
