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
 const I={};for(const [k,b64] of Object.entries(args.images))I[k]=await loadImage(Buffer.from(b64,"base64"));const l=args.layout,cvs=createCanvas(960,600),c=cvs.getContext("2d");c.scale(2,2);c.imageSmoothingEnabled=true;const byId=Object.fromEntries(l.obstacles.map(o=>[o.id,o]));
 // Cutaway vault: inaccessible masonry is dark; only the dry passage union is floor. No surface asphalt or road markings.
 rect(c,0,0,W,H,"#131c23");texture(c,I.textures,1,31,[{x:0,y:0,w:480,h:300}]);rect(c,0,0,W,H,"#0c171d9a");
 c.save();c.filter="brightness(1.12) saturate(.94)";texture(c,I.textures,0,35,l.passages);c.restore();for(const r of l.passages)rect(c,r.x,r.y,r.w,r.h,"#182f3430");
 // Different thermal strata and shadow pockets on the sealed vaults; exact footprints are retained.
 for(const o of l.obstacles.filter(o=>o.id.startsWith("vault")||o.id==="egress-wall-west"||o.id==="deadend-east")){
  texture(c,I.textures,1,28,[o]);rect(c,o.x,o.y,o.w,o.h,"#0b191c70");
  // Vault roof/cutaway mass, with subtle structural bands clipped entirely to the blocked volume. It is not a literal floor or navigable room.
  c.save();c.beginPath();c.rect(o.x,o.y,o.w,o.h);c.clip();const dark=c.createLinearGradient(o.x,o.y,o.x,o.y+o.h);dark.addColorStop(0,"#0711179f");dark.addColorStop(.65,"#09171b42");dark.addColorStop(1,"#64716018");c.fillStyle=dark;c.fillRect(o.x,o.y,o.w,o.h);
  if(o.w>65){for(let x=o.x+17;x<o.x+o.w-8;x+=47){c.beginPath();c.moveTo(x,o.y-3);c.quadraticCurveTo(x+10,o.y+o.h*.46,x,o.y+o.h+3);c.strokeStyle="#030a1080";c.lineWidth=5.2;c.stroke();c.beginPath();c.moveTo(x+2,o.y-3);c.quadraticCurveTo(x+12,o.y+o.h*.46,x+2,o.y+o.h+3);c.strokeStyle="#82918425";c.lineWidth=1.4;c.stroke();}}
  c.restore();
 }
 // Soft overhead structural shadows at openings; passage remains physically open, cap stones stay in the adjoining wall.
 function opening(x,y,w,h,vertical){const sh=vertical?c.createLinearGradient(x,y,x+w,y):c.createLinearGradient(x,y,x,y+h);sh.addColorStop(0,"#0c171e00");sh.addColorStop(.5,"#0f1a2063");sh.addColorStop(1,"#0c171e00");c.fillStyle=sh;c.fillRect(x,y,w,h);}
 opening(164,128,12,66,true);opening(278,122,64,12,false);opening(336,148,12,67,true);opening(197,209,53,12,false);
 const wall=cut(I.wall);
 function face(o){const h=26,tiles=Math.max(1,Math.round(o.w/125));for(let i=0;i<tiles;i++){const x=o.x+i*o.w/tiles;draw(c,wall,x,o.y+o.h-h,o.w/tiles,h)}}
 face(byId["vault-nw"]);face(byId["vault-ne"]);
 // Walls whose front is hidden still read as a real cutaway retaining edge, not a doorway facing the wrong way.
 for(const id of ["vault-sw","vault-se","egress-wall-west"]){const o=byId[id];rect(c,o.x,o.y,o.w,4,"#544f45");line(c,o.x,o.y,o.x+o.w,o.y,"#a69c7977",.85);line(c,o.x,o.y+4,o.x+o.w,o.y+4,"#111b20aa",1.5);}
 for(const [x,y,X,Y]of [[278,42,278,128],[342,42,342,148],[170,194,170,215],[197,215,197,285],[250,215,250,285],[425,148,425,215]]){line(c,x,y,X,Y,"#111a20cc",3);line(c,x,y,X,Y,"#66746a99",1.1);}
 // True walkable stair surfaces, three physical exits: north Bastilla, west Archivo Policial, south surface/map only.
 const stair=cut(I.stairs);
 draw(c,stair,288,0,44,65);
 c.save();c.translate(26,160);c.rotate(-Math.PI/2);draw(c,stair,-21,-26,42,52);c.restore();
 c.save();c.translate(223.5,281);c.rotate(Math.PI);draw(c,stair,-21.5,-19,43,38);c.restore();
 for(const [x,y,w,h]of [[288,64,44,2],[50,139,2,42],[202,262,43,2]])rect(c,x,y,w,h,"#b1a68c66");
 // Sealed rooms have only the actual existing three interactive portals, each physically on its wall line.
 const doors=I.doors,dw=doors.width,dh=doors.height,portalA=cut(doors,[0,0,Math.floor(dw*.37),dh]),portalB=cut(doors,[Math.floor(dw*.39),0,Math.floor(dw*.23),dh]),portalC=cut(doors,[Math.floor(dw*.63),0,dw-Math.floor(dw*.63),dh]);
 for(const [p,x,y,w,h]of [[portalA,94,105,16,23],[portalB,214,105,16,23],[portalC,364,123,20,25]]){draw(c,p,x,y,w,h);rect(c,x+2,y+h,w-4,2,"#958b72aa");}
 // Precise wet channel, grate covers at ends do not invite crossing.
 const drain=byId["drain-channel"];texture(c,I.textures,2,31,[drain]);rect(c,drain.x,drain.y,drain.w,drain.h,"#132d2855");c.strokeStyle="#272e2d";c.lineWidth=2.1;c.strokeRect(drain.x+1,drain.y+1,drain.w-2,drain.h-2);c.strokeStyle="#83938999";c.lineWidth=.55;c.strokeRect(drain.x+.8,drain.y+.8,drain.w-1.6,drain.h-1.6);
 texture(c,I.textures,3,16,[{x:drain.x+1,y:drain.y+1,w:7,h:drain.h-2},{x:drain.x+drain.w-8,y:drain.y+1,w:7,h:drain.h-2}]);for(let i=0;i<5;i++)line(c,drain.x+2,drain.y+2+i*2.1,drain.x+7,drain.y+2+i*2.1,"#8c938d66",.6);
 // Pump and conduit are all within real blocked footprints.
 const props=I.props,pw=props.width,ph=props.height,pump=cut(props,[0,0,Math.floor(pw*.29),ph]),vent=cut(props,[Math.floor(pw*.30),0,Math.floor(pw*.27),ph]),lamp=cut(props,[Math.floor(pw*.59),0,Math.floor(pw*.16),ph]),pipe=cut(props,[Math.floor(pw*.77),0,pw-Math.floor(pw*.77),ph]);
 const b=byId["pump-island"];light(c,b.x+b.w/2,b.y+b.h-2,17,"3,7,10",.4,1,.45);draw(c,pump,b.x,b.y-3,b.w,b.h+3);
 draw(c,vent,344,87,11,25);draw(c,pipe,428,154,27,52);draw(c,pipe,179,222,15,49);
 // Narrow conduit traces are attached to masonry, never crossing dry traversal space.
 for(const [x,y,X,Y]of [[23,103,85,103],[110,103,207,103],[231,103,270,103],[347,122,361,122],[387,122,454,122],[253,226,420,226],[24,205,162,205]]){line(c,x,y,X,Y,"#111e20",3.1);line(c,x,y,X,Y,"#80715a99",1.1);}
 for(const [x,y]of [[88,116],[236,116],[357,133],[407,133],[278,68],[342,67],[23,181],[190,215],[252,218],[425,181]]){draw(c,lamp,x-2.4,y-8,4.8,8.3);light(c,x,y-4,6,"242,198,115",.25);}
 // Local light pools tied to real fixtures, dark void stays dark, dry circulation remains readable.
 for(const [x,y,r,a,rgb]of [[220,177,68,.11,"166,192,170"],[102,137,32,.29,"226,167,87"],[222,137,32,.27,"233,179,104"],[374,157,39,.31,"230,172,91"],[310,62,31,.20,"173,207,190"],[39,160,31,.19,"180,201,188"],[223,267,28,.27,"221,174,108"],[272,158,34,.27,"91,189,163"],[333,100,28,.23,"109,190,170"],[294,199,32,.24,"79,168,147"],[412,184,27,.13,"190,144,90"]]){
  light(c,x,y,r,rgb,a);light(c,x,y+5,r*.72,rgb,a*.52,1,.42);
 }
 // Water stays in its physical channel. A few elongated reflected highlights remain within the basin, not a fake traversable surface.
 c.save();c.beginPath();c.rect(drain.x+2,drain.y+2,drain.w-4,drain.h-4);c.clip();for(const [x,y,w,a]of [[269,199,16,.38],[293,203,22,.28],[308,199,12,.29],[282,206,18,.20]])line(c,x,y,x+w,y+.2,"rgba(110,199,171,"+a+")",.6);c.restore();
 for(const [x,y,r,rgb]of [[102,148,15,"232,168,87"],[222,148,15,"236,178,99"],[374,172,17,"235,174,92"],[272,176,15,"88,185,158"],[327,109,13,"119,185,173"]]){light(c,x,y,r,rgb,.15,.48,1.15);line(c,x-2,y-4,x-2,y+5,rgb.startsWith("8")?"#92d2b243":"#d5b16c36",.65);}
 for(const [x,y]of [[70,161],[141,151],[193,184],[238,175],[318,147],[367,193],[407,168],[310,96],[223,242]]){line(c,x,y,x+7,y+.3,"#a8b9ac2b",.6);line(c,x+10,y+2,x+15,y+2,"#cebd9030",.5);}
 // Restrained physical plaques off doorways, no text or role secrets baked into the floor.
 label(c,119,113,"DÉPÔT",19);label(c,239,112,"ATELIER",22);label(c,396,133,"ACCÈS",20);
 const edge=c.createRadialGradient(245,153,165,245,153,300);edge.addColorStop(0,"#08131b00");edge.addColorStop(1,"#05101755");c.fillStyle=edge;c.fillRect(0,0,W,H);
 const qa=createCanvas(960,600),q=qa.getContext("2d");q.drawImage(cvs,0,0);q.scale(2,2);q.lineWidth=.8;q.strokeStyle="#edc49bbd";q.setLineDash([3,2]);for(const o of l.obstacles)q.strokeRect(o.x,o.y,o.w,o.h);q.strokeStyle="#7cc6bcc4";for(const o of l.passages)q.strokeRect(o.x,o.y,o.w,o.h);q.setLineDash([]);for(const [k,p]of Object.entries({...l.anchors,...l.exits})){q.fillStyle="#101924";q.beginPath();q.arc(p.x,p.y,3.5,0,Math.PI*2);q.fill();q.strokeStyle="#f4d7a8";q.stroke();q.font="6px Georgia";q.fillStyle="#f4d7a8";q.textAlign="center";q.fillText(k.replace("tuneles-",""),p.x,p.y-6);}
 return {PLATE:cvs.toBuffer("image/webp",91),QA:cvs.toBuffer("image/jpeg",88),OVERLAY:qa.toBuffer("image/jpeg",86)};
}
module.exports={build};if(require.main===module){let s="";process.stdin.on("data",x=>{s+=x;if(s.endsWith("\n"))build(JSON.parse(s)).then(a=>{for(const[k,b]of Object.entries(a))console.log(k+":"+b.toString("base64"));process.exit()}).catch(e=>{console.error(e);process.exit(1)})});}
