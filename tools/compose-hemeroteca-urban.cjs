const {createCanvas,loadImage}=require("@napi-rs/canvas");
const W=480,H=300;
function cut(im,region=null){const [rx,ry,rw,rh]=region||[0,0,im.width,im.height],v=createCanvas(rw,rh),c=v.getContext("2d");c.drawImage(im,rx,ry,rw,rh,0,0,rw,rh);const d=c.getImageData(0,0,rw,rh);let x0=rw,x1=0,y0=rh,y1=0;const rs=new Uint32Array(rh),cs=new Uint32Array(rw);for(let y=0;y<rh;y++)for(let x=0;x<rw;x++){const i=(y*rw+x)*4;if(d.data[i]>215&&d.data[i+1]<65&&d.data[i+2]<90){d.data[i+3]=0;}if(d.data[i+3]>140){rs[y]++;cs[x]++;}}c.putImageData(d,0,0);for(let x=0;x<rw;x++)if(cs[x]>3){x0=Math.min(x0,x);x1=Math.max(x1,x);}for(let y=0;y<rh;y++)if(rs[y]>3){y0=Math.min(y0,y);y1=Math.max(y1,y);}return{im:v,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};}
function draw(c,p,x,y,w,h){c.drawImage(p.im,p.x,p.y,p.w,p.h,x,y,w,h);}
function texture(c,im,q,tile,rects){const halfX=Math.floor(im.width/2),halfY=Math.floor(im.height/2),rx=q%2*halfX,ry=Math.floor(q/2)*halfY;c.save();c.beginPath();for(const r of rects)c.rect(r.x,r.y,r.w,r.h);c.clip();for(let j=0;j<=H/tile;j++)for(let i=0;i<=W/tile;i++){c.save();c.translate(i*tile,j*tile);if(q===0&&(i+j)%2){c.translate(tile,0);c.scale(-1,1);}c.drawImage(im,rx+2,ry+2,halfX-4,halfY-4,0,0,tile,tile);c.restore();}c.restore();}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function light(c,x,y,r,color,alpha,sx=1,sy=1){c.save();c.translate(x,y);c.scale(sx,sy);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,"rgba("+color+","+alpha+")");g.addColorStop(1,"rgba("+color+",0)");c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();}
function line(c,x1,y1,x2,y2,col,w=1){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function label(c,x,y,text,w){c.save();c.fillStyle="#252b2cdd";c.fillRect(x-w/2,y-5,w,7);c.strokeStyle="#bd9b6a66";c.lineWidth=.5;c.strokeRect(x-w/2,y-5,w,7);c.fillStyle="#cbbd9a";c.font="bold 4px Georgia";c.textAlign="center";c.fillText(text,x,y);c.restore();}
async function build(args){const I={};for(const[k,b64]of Object.entries(args.images))I[k]=await loadImage(Buffer.from(b64,"base64"));const l=args.layout,cvs=createCanvas(W*2,H*2),c=cvs.getContext("2d");c.scale(2,2);c.imageSmoothingEnabled=true;rect(c,0,0,W,H,"#313b45");texture(c,I.textures,1,24,[{x:0,y:0,w:480,h:300}]);texture(c,I.textures,0,84,l.roads);texture(c,I.textures,2,34,[l.plaza]);
 // Non-walkable frame represents adjacent roofs/medianeras, not empty pavement.
 texture(c,I.textures,3,18,[{x:0,y:0,w:270,h:29},{x:370,y:0,w:110,h:29},{x:0,y:285,w:102,h:15},{x:204,y:285,w:276,h:15}]);
 rect(c,0,0,17,300,"#222c37bb");rect(c,463,0,17,144,"#252d39a0");rect(c,463,212,17,88,"#252d39a0");line(c,0,29,270,29,"#141b25c0",2);line(c,370,29,480,29,"#141b25c0",2);
 // Preserved curb and road boundaries (only perimeter, never across a junction).
 const curbs=[[112,144,286,144],[350,144,480,144],[112,212,120,212],[184,212,480,212],[286,0,286,144],[350,0,350,144],[120,212,120,300],[184,212,184,300],[112,144,112,212]];
 for(const [x,y,X,Y] of curbs){line(c,x,y,X,Y,"#141c26a0",3);line(c,x,y,X,Y,"#a99f8aa8",1.3);line(c,x,y,X,Y,"#d3bea280",.4);}
 // Right-hand traffic, narrow and deliberately worn paint.
 c.save();c.setLineDash([8,11]);line(c,196,178,282,178,"#d0c4a87a",.8);line(c,355,178,475,178,"#d0c4a87a",.8);line(c,318,0,318,116,"#d0c4a864",.8);line(c,152,242,152,300,"#d0c4a864",.8);c.restore();
 for(let x=292;x<348;x+=7)rect(c,x,130,3.2,8,"#e0d9c588");for(let x=126;x<182;x+=7)rect(c,x,220,3.2,8,"#e0d9c588");for(let y=150;y<210;y+=7)rect(c,451,y,8,3.2,"#e0d9c575");
 // Exact low drains and stone kerbs, subtle wear and water glints, no new obstacle.
 for(const [x,y]of [[197,145],[377,145],[217,210],[401,210],[285,88],[184,276]]){rect(c,x,y,6,2,"#20262b");for(let i=0;i<4;i++)rect(c,x+.6+i*1.4,y+.2,.45,1.6,"#777b7b");}
 rect(c,0,0,W,H,"#22354e40");for(const [x,y,r,a]of [[155,137,37,.17],[415,137,27,.17],[250,219,35,.17],[45,143,28,.115],[276,131,26,.14],[362,130,24,.13],[212,218,27,.14],[449,219,31,.145],[111,224,25,.12]]){light(c,x,y,r,"241,184,108",a*1.55);light(c,x,y+10,r,"228,175,109",a*.80,.60,1.30);}
 for(const [x,y]of [[140,174],[235,199],[320,153],[412,188],[153,252]])light(c,x,y,23,"134,166,190",.12,1,.4);
 // damp cobbles around plaza fountain in a concentric surface inlay, not an obstacle.
 c.save();c.strokeStyle="#9d968b55";c.lineWidth=.8;c.beginPath();c.ellipse(72,172,24,19,0,0,Math.PI*2);c.stroke();c.strokeStyle="#252d3590";c.lineWidth=1.3;c.beginPath();c.ellipse(72,172,27,21,0,0,Math.PI*2);c.stroke();c.restore();
 // Real footprint shading, then original architecture cutouts.
 for(const o of l.obstacles){light(c,o.x+o.w/2,o.y+o.h-2,o.w*.55,"7,13,21",.33,1,.15);}
 // Contact shadows are feathered, never a black rectangle behind a cutout.
 const archive=cut(I.archive),bindery=cut(I.bindery),south=cut(I.southblock),pavilion=cut(I.pavilion);
 // Match main door at x155 precisely: split the cutout at its center, preserving the actual threshold.
 const avH=89,avY=37,half=Math.floor(archive.w/2);c.drawImage(archive.im,archive.x,archive.y,half,archive.h,22,avY,133,avH);c.drawImage(archive.im,archive.x+half,archive.y,archive.w-half,archive.h,155,avY,113,avH);
 draw(c,bindery,370,36,90,90);draw(c,pavilion,22,230,80,55);draw(c,south,204,230,256,55);
 const props=I.props,ww=props.width,hh=props.height,fountain=cut(props,[0,0,Math.floor(ww*.33),hh]),kiosk=cut(props,[Math.floor(ww*.34),0,Math.floor(ww*.22),hh]),lamp=cut(props,[Math.floor(ww*.59),0,Math.floor(ww*.10),hh]),bollard=cut(props,[Math.floor(ww*.72),0,Math.floor(ww*.28),hh]);
 draw(c,fountain,56,161,32,22);draw(c,kiosk,84,105,16,21);
 for(const [x,y]of [[45,143],[276,131],[362,130],[212,218],[449,219],[111,224]]){c.save();c.shadowColor="#0b111b88";c.shadowBlur=2;c.shadowOffsetY=1;draw(c,lamp,x-2.4,y-18,4.8,18);c.restore();light(c,x,y-14,6,"240,201,130",.22);}
 for(const y of [153,178,203]){c.save();c.translate(113,y);c.rotate(Math.PI/2);draw(c,bollard,-10,-2.5,20,5);c.restore();}
 // Discreet facade plaques; no labels baked onto the street or exits.
 label(c,155,113,"HÉMEROTHÈQUE",38);label(c,415,111,"RELIURE",24);label(c,250,238,"LIBRAIRIE",25);
 // Border only at unused canvas edge, no HUD.
 const edge=c.createRadialGradient(240,155,160,240,155,290);edge.addColorStop(0,"#06101a00");edge.addColorStop(1,"#06101a70");c.fillStyle=edge;c.fillRect(0,0,W,H);
 const wp=cvs.toBuffer("image/webp",90);fs.writeFileSync(path.join(dest,"hemeroteca-urban.webp"),wp);const qa=createCanvas(960,600),q=qa.getContext("2d");q.drawImage(cvs,0,0,960,600);fs.writeFileSync(path.join(dest,"hemeroteca-urban-qa.jpg"),qa.toBuffer("image/jpeg",90));
 const ov=createCanvas(960,600),o=ov.getContext("2d");o.drawImage(cvs,0,0);o.scale(2,2);o.lineWidth=.8;o.strokeStyle="#ffcf9cd0";o.setLineDash([3,2]);for(const r of l.obstacles)o.strokeRect(r.x,r.y,r.w,r.h);o.strokeStyle="#75c7d7d0";for(const r of l.roads)o.strokeRect(r.x,r.y,r.w,r.h);o.setLineDash([]);for(const [k,p]of Object.entries({...l.anchors,...l.exits})){o.fillStyle="#101924";o.beginPath();o.arc(p.x,p.y,4,0,Math.PI*2);o.fill();o.strokeStyle="#f4d7a8";o.stroke();o.font="6px Georgia";o.fillStyle="#f4d7a8";o.textAlign="center";o.fillText(k.replace("hemeroteca-",""),p.x,p.y-6);}
 fs.writeFileSync(path.join(dest,"hemeroteca-urban-overlay.jpg"),ov.toBuffer("image/jpeg",90));
}
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),root=path.join(__dirname,".."),dest=process.argv[2]||path.join(root,"art-prototype");fs.mkdirSync(dest,{recursive:true});const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,"vtm-urban-layout.js"),"utf8"),ctx);const images={};for(const name of ["archive","bindery","southblock","pavilion","textures","props"])images[name]=fs.readFileSync(path.join(root,"art-prototype/urban-source/hemeroteca/"+name+".png")).toString("base64");build({images,layout:ctx.window.VTM_URBAN_LAYOUT.byId.hemeroteca}).catch(e=>{console.error(e);process.exit(1)});
