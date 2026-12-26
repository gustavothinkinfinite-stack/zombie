const {createCanvas,loadImage}=require("@napi-rs/canvas");
const W=176,H=256,G=5,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
const RGB=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),Y=(r,g,b)=>.2126*r+.7152*g+.0722*b;
const palette={skin:{marfil:"#eed2bc",claro:"#d9ae96",oliva:"#bc987a",cobrizo:"#986b56",oscuro:"#6e4c42"},hair:{ebano:"#222029",castano:"#533c39",cobrizo:"#91574c",ceniza:"#7d7881",plata:"#b9b6bd"},coat:{negro:"#313442",azul:"#465b75",borgona:"#70414f",gris:"#65636c",verde:"#47625c"}};
function cut(img,i,mirror=false){
 const sw=Math.floor(img.width/4),src=createCanvas(sw,img.height),c=src.getContext("2d"); c.drawImage(img,i*sw,0,sw,img.height,0,0,sw,img.height);const d=c.getImageData(0,0,sw,img.height).data;
 let x0=sw,x1=0,y0=img.height,y1=0;const rows=new Uint32Array(img.height),cols=new Uint32Array(sw);for(let y=0;y<img.height;y++)for(let x=0;x<sw;x++)if(d[(y*sw+x)*4+3]>160){rows[y]++;cols[x]++;}
 for(let x=0;x<sw;x++)if(cols[x]>3){x0=Math.min(x0,x);x1=Math.max(x1,x);}
 for(let y=0;y<img.height;y++)if(rows[y]>4){y0=Math.min(y0,y);y1=Math.max(y1,y);}
 const hh=y1-y0+1,ww=x1-x0+1;let hx=0,n=0;for(let y=y0+Math.floor(hh*.035);y<y0+hh*.10;y++)for(let x=x0;x<=x1;x++)if(d[(y*sw+x)*4+3]>160){hx+=x;n++;}hx=n?hx/n:(x0+x1)/2;
 const height=246,k=height/hh,ox=W/2-(hx-x0)*k,oy=5,out=createCanvas(W,H),ctx=out.getContext("2d");if(mirror){ctx.translate(W,0);ctx.scale(-1,1);}ctx.drawImage(src,x0,y0,ww,hh,ox,oy,ww*k,height);
 return out;
}
function weights(r,g,b,x,y,dir,style){
 const l=Y(r,g,b),dx=x-W/2,ax=Math.abs(dx),warm=smooth((r-g-2)/12)*smooth((g-b-1)/10),head=y<76;
 const side=dir===1||dir===3,sign=dir===3?-1:1,faceOffset=side?sign*11:0;
 const faceRegion=head&&dir!==2?smooth((y-22)/8)*smooth((65-y)/10)*smooth((23-Math.abs(dx-faceOffset))/7):0;
 const hands=smooth((y-103)/12)*smooth((183-y)/14);
 const handWarm=smooth((r-b-2)/12)*smooth((l-50)/30);let skin=Math.max(faceRegion*warm*smooth((l-55)/40),hands*handWarm);
 const top=smooth((34-y)/9)*smooth((31-ax)/6), dark=smooth((116-l)/38);
 let hair=top*(1-skin);
 const hLong=style==="largo"?(smooth((63-y)/12)*smooth((y-22)/5)*smooth((32-ax)/6)*dark):0;
 const hBack=dir===2?smooth((style==="largo"?60:48)-y>=0?((style==="largo"?60:48)-y)/8:0)*smooth((30-ax)/7):0;
 const hTied=style==="recogido"&&side?smooth((53-y)/10)*smooth((y-20)/10)*smooth((24-Math.abs(dx+sign*12))/7)*dark:0;
 hair=Math.max(hair,hLong,hBack,hTied)*(1-skin);hair=clamp(hair,0,1-skin);
 const upper=smooth((y-28)/15)*smooth((190-y)/19),low=smooth((y-122)/18)*smooth((205-y)/20)*smooth((ax-9)/12);
 let coat=Math.max(upper,low)*(1-skin-hair)*smooth((l-13)/30);
 return [clamp(skin,0,1),clamp(hair,0,1),clamp(coat,0,1)];
}
function compose(body,idle,dir,style){
 const cv=createCanvas(W,H),c=cv.getContext("2d");c.drawImage(body,0,0);
 let base=c.getImageData(0,0,W,H),src=idle.getContext("2d").getImageData(0,0,W,H);
 for(let y=0;y<76;y++)for(let x=0;x<W;x++){
  let i=(y*W+x)*4,ax=Math.abs(x-W/2),[s,h]=weights(src.data[i],src.data[i+1],src.data[i+2],x,y,dir,style);
  const top=smooth((40-y)/8)*smooth((35-ax)/6),head=Math.max(top,s,h)*smooth((73-y)/6)*smooth((36-ax)/7);
  const original=smooth((39-y)/7)*smooth((34-ax)/7);
  const a=src.data[i+3]/255*head;
  // Remove source short head only; leave collar and shoulders intact.
  const ba=base.data[i+3]/255*(1-original)*(1-a);const oa=a+ba;
  for(let k=0;k<3;k++)base.data[i+k]=oa?Math.round((src.data[i+k]*a+base.data[i+k]*ba)/oa):0;
  base.data[i+3]=Math.round(oa*255);
 }
 c.putImageData(base,0,0);return cv;
}
function mask(cv,dir,style){
 const d=cv.getContext("2d").getImageData(0,0,W,H),out=createCanvas(W,H),c=out.getContext("2d"),m=c.createImageData(W,H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d.data[i+3]){const v=weights(d.data[i],d.data[i+1],d.data[i+2],x,y,dir,style);for(let k=0;k<3;k++)m.data[i+k]=Math.round(v[k]*255);}m.data[i+3]=255;}
 c.putImageData(m,0,0);return out;
}
function recolor(cv,m,look){
 const out=createCanvas(W,H),c=out.getContext("2d");c.drawImage(cv,0,0);let d=c.getImageData(0,0,W,H),md=m.getContext("2d").getImageData(0,0,W,H).data;
 const sk=RGB(palette.skin[look.skin]),ha=RGB(palette.hair[look.hair]),co=RGB(palette.coat[look.coat]);
 for(let i=0;i<d.data.length;i+=4){if(!d.data[i+3])continue;const l=Y(d.data[i],d.data[i+1],d.data[i+2]),s=md[i]/255,h=md[i+1]/255,b=md[i+2]/255;
  for(let k=0;k<3;k++)d.data[i+k]=clamp(d.data[i+k]*(1-s-h-b)+(sk[k]+(l-124)*.95)*s+(ha[k]+(l-46)*1.12)*h+(co[k]+(l-60)*.88)*b,0,255);}
 c.putImageData(d,0,0);return out;
}
async function build(args){const imgs={};for(const[k,v]of Object.entries(args))if(k!=="target")imgs[k]=await loadImage(Buffer.from(v,"base64"));
 const dirs=["front","side","back","side"],styles=["corto","largo","recogido"],srcs=["short","long","tied"],mont=createCanvas(960,660),q=mont.getContext("2d");q.fillStyle="#161d27";q.fillRect(0,0,960,1000);
 const looks=[{skin:"marfil",hair:"castano",coat:"azul"},{skin:"claro",hair:"ebano",coat:"borgona"},{skin:"oliva",hair:"plata",coat:"verde"}];
 for(let n=0;n<3;n++){if(args.target!==styles[n])continue;const art=createCanvas(W*G,H*4),masks=createCanvas(W*G,H*4),a=art.getContext("2d"),m=masks.getContext("2d");for(let d=0;d<4;d++){const idle=cut(imgs[srcs[n]],d);for(let i=0;i<5;i++){let frame=i===0?idle:compose(cut(imgs[dirs[d]],i-1,d===3),idle,d,styles[n]);let ma=mask(frame,d,styles[n]);a.drawImage(frame,W*i,H*d);m.drawImage(ma,W*i,H*d);{let r=recolor(frame,ma,looks[n]),x=i*192,y=d*163;q.drawImage(r,x+52,y+1,88,128);q.fillStyle="#d8c6ad";q.font="11px Georgia";q.textAlign="center";q.fillText(styles[n]+" "+["frente","derecha","espalda","izquierda"][d]+" · "+(i===0?"idle":i),x+96,y+145);}}}
 fs.writeFileSync(path.join(dest,styles[n]+".webp"),art.toBuffer("image/webp",90));fs.writeFileSync(path.join(dest,styles[n]+"-mask.png"),masks.toBuffer("image/png"));}
 fs.writeFileSync(path.join(dest,"qa-"+args.target+".jpg"),mont.toBuffer("image/jpeg",90)); }
const fs=require("node:fs"),path=require("node:path"),base=path.join(__dirname,"../art-prototype/characters"),dest=process.argv[2]||path.join(base,"avatar-rig");fs.mkdirSync(dest,{recursive:true});
const src={front:"avatar-rig-source/walk-front.png",back:"avatar-rig-source/walk-back.png",side:"avatar-rig-source/walk-side.png"}; (async()=>{for(const [target,id] of [["corto","short"],["largo","long"],["recogido","tied"]]){const files={...src,[id]:"avatar-prototype/"+id+".png"},args={target};for(const [k,p] of Object.entries(files))args[k]=fs.readFileSync(path.join(base,p)).toString("base64");await build(args);}})().catch(e=>{console.error(e);process.exit(1)});
