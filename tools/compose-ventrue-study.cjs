const {createCanvas,loadImage}=require("@napi-rs/canvas");const W=480,H=300;
function cut(im,region=null){const [rx,ry,rw,rh]=region||[0,0,im.width,im.height],cv=createCanvas(rw,rh),c=cv.getContext("2d");c.drawImage(im,rx,ry,rw,rh,0,0,rw,rh);const d=c.getImageData(0,0,rw,rh).data;let x0=rw,x1=0,y0=rh,y1=0;const rows=new Uint32Array(rh),cols=new Uint32Array(rw);for(let y=0;y<rh;y++)for(let x=0;x<rw;x++)if(d[(y*rw+x)*4+3]>160){rows[y]++;cols[x]++;}for(let x=0;x<rw;x++)if(cols[x]>3){x0=Math.min(x0,x);x1=Math.max(x1,x);}for(let y=0;y<rh;y++)if(rows[y]>3){y0=Math.min(y0,y);y1=Math.max(y1,y);}return{im:cv,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};}
function draw(c,p,x,y,w,h){c.drawImage(p.im,p.x,p.y,p.w,p.h,x,y,w,h);}
function light(c,x,y,r,rgb,a,sx=1,sy=1){c.save();c.translate(x,y);c.scale(sx,sy);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,"rgba("+rgb+","+a+")");g.addColorStop(1,"rgba("+rgb+",0)");c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();}
async function build(a){const I={};for(const[k,v]of Object.entries(a.images))I[k]=await loadImage(Buffer.from(v,"base64"));const source=createCanvas(1586,992),sc=source.getContext("2d");sc.drawImage(I.empty,0,0,1586,992);const cv=createCanvas(960,600),c=cv.getContext("2d");c.scale(2,2);c.imageSmoothingEnabled=true;
 // Door opening source 748..837 maps exactly to 34 logical units (0.94m).
 const sx=[0,25,748,837,1560,1586],dx=[0,17,223,257,463,480],sy=[0,244,949,992],dy=[0,42,285,300];
 for(let x=0;x<sx.length-1;x++)for(let y=0;y<sy.length-1;y++)c.drawImage(source,sx[x],sy[y],sx[x+1]-sx[x],sy[y+1]-sy[y],dx[x],dy[y],dx[x+1]-dx[x],dy[y+1]-dy[y]);
 // Versailles floor panels in the source looked too large relative to furniture.
 // Repeat one original neutral panel at 54 units (~1.5m), keeping walls/door.
 c.save();c.beginPath();c.rect(17,42,446,243);c.clip();const tile=43.2;for(let j=0;j<6;j++)for(let i=0;i<11;i++){c.save();c.translate(17+i*tile,42+j*tile);if((i+j)%2){c.translate(tile,0);c.scale(-1,1);}c.drawImage(I.parquet,0,0,tile,tile);c.restore();}c.fillStyle="#14243d2b";c.fillRect(17,42,446,243);c.restore();
 // Window, lamps and practical reflections belong to room surfaces.
 light(c,240,64,80,"108,154,229",.18,1.5,1.1);
 for(const x of [208,240,272])light(c,x,91,55,"117,163,240",.075,.26,1.35);
 for(const [x,y,r,v]of [[45,62,42,.20],[435,62,42,.20],[92,72,46,.17],[388,72,46,.17]])light(c,x,y,r,"237,179,103",v);
 const rug=cut(I.rug);c.save();c.globalAlpha=.91;draw(c,rug,168,128,144,108);c.restore();
 const sh=I.shelves,split=Math.floor(sh.width/2),left=cut(sh,[0,0,split,sh.height]),right=cut(sh,[split,0,sh.width-split,sh.height]);const dc=I.deskchair,split2=Math.floor(dc.width*.72),desk=cut(dc,[0,0,split2,dc.height]),chair=cut(dc,[split2,0,dc.width-split2,dc.height]);
 // Floor-plane footprints (not projected tops): shelves y50..72; tall cabinet front extends into north wall.
 light(c,92,70,60,"3,8,15",.35,1,.17);light(c,388,70,60,"3,8,15",.35,1,.17);
 draw(c,left,38,10,108,62);draw(c,right,334,10,108,62);
 // Chair and desk projected north ≤8 units beyond physical top; R8 prevents standing inside their visual footprint behind them.
 light(c,240,174,22,"5,8,14",.42,1,.4);draw(c,chair,227,142,26,33);
 light(c,240,210,43,"4,8,14",.46,1,.20);draw(c,desk,203,167,74,44);
 light(c,263,181,24,"238,177,98",.095,.85,.7);
 const edge=c.createRadialGradient(240,148,125,240,148,300);edge.addColorStop(0,"#080d1400");edge.addColorStop(1,"#080d1445");c.fillStyle=edge;c.fillRect(0,0,480,300);
 fs.writeFileSync(path.join(dest,"ventrue-study-pilot.webp"),cv.toBuffer("image/webp",90));fs.writeFileSync(path.join(dest,"ventrue-study-pilot-qa.jpg"),cv.toBuffer("image/jpeg",90));const ov=createCanvas(960,600),o=ov.getContext("2d");o.drawImage(cv,0,0);o.scale(2,2);o.strokeStyle="#f5cf9da0";o.lineWidth=.85;o.setLineDash([3,2]);for(const r of a.layout.obstacles)o.strokeRect(r.x,r.y,r.w,r.h);o.strokeStyle="#82c7ccb0";o.strokeRect(a.layout.bounds.x,a.layout.bounds.y,a.layout.bounds.w,a.layout.bounds.h);o.setLineDash([]);for(const [id,p]of Object.entries(a.layout.anchors)){o.beginPath();o.arc(p.x,p.y,4,0,Math.PI*2);o.fillStyle="#161a24";o.fill();o.strokeStyle="#e8cda5";o.stroke();o.font="7px Georgia";o.textAlign="center";o.fillStyle="#e8cda5";o.fillText(id,p.x,p.y-7);}o.strokeStyle="#c3e5d9";o.beginPath();o.moveTo(223,288);o.lineTo(257,288);o.stroke();o.fillStyle="#c3e5d9";o.font="7px Georgia";o.fillText("0,94 m",240,298);fs.writeFileSync(path.join(dest,"ventrue-study-pilot-overlay.jpg"),ov.toBuffer("image/jpeg",90));}
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),root=path.join(__dirname,".."),dest=process.argv[2]||path.join(root,"art-prototype/interiors");fs.mkdirSync(dest,{recursive:true});const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,"vtm-urban-layout.js"),"utf8"),ctx);const images={};for(const name of ["empty","shelves","deskchair","rug","parquet"])images[name]=fs.readFileSync(path.join(root,"art-prototype/interiors/study-source/ventrue/"+name+".png")).toString("base64");build({images,layout:ctx.window.VTM_URBAN_LAYOUT.rooms["Ventrue:study"]}).catch(e=>{console.error(e);process.exit(1)});
