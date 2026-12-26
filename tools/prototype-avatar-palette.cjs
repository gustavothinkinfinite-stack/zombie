const {createCanvas,loadImage}=require("@napi-rs/canvas");
const colors={skin:{marfil:"#eed2bc",claro:"#d9ae96",oliva:"#bc987a",cobrizo:"#986b56",oscuro:"#6e4c42"},hair:{ebano:"#222029",castano:"#533c39",cobrizo:"#91574c",ceniza:"#7d7881",plata:"#b9b6bd"},coat:{negro:"#313442",azul:"#465b75",borgona:"#70414f",gris:"#65636c",verde:"#47625c"}};
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
function cut(img,dir){
 const sw=Math.floor(img.width/4),sx=dir*sw,src=createCanvas(sw,img.height),ctx=src.getContext("2d");ctx.drawImage(img,sx,0,sw,img.height,0,0,sw,img.height);const d=ctx.getImageData(0,0,sw,img.height).data;let x0=sw,x1=0,y0=img.height,y1=0;for(let y=0;y<img.height;y++)for(let x=0;x<sw;x++)if(d[(y*sw+x)*4+3]>160){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 const ww=x1-x0+1,hh=y1-y0+1,out=createCanvas(144,256),c=out.getContext("2d"),h=246,w=ww*h/hh,ox=(144-w)/2,oy=5;c.drawImage(src,x0,y0,ww,hh,ox,oy,w,h);return{canvas:out,c,ox,oy,w,h};
}
function tint(frame,look,dir){
 const out=createCanvas(144,256),ctx=out.getContext("2d");ctx.drawImage(frame.canvas,0,0);const raw=ctx.getImageData(0,0,144,256),p=raw.data,skin=rgb(colors.skin[look.skin]),hair=rgb(colors.hair[look.hair]),coat=rgb(colors.coat[look.coat]);
 const refSkin=122,refHair=46,refCoat=62;
 for(let y=0;y<256;y++)for(let x=0;x<144;x++){const i=(y*144+x)*4;if(!p[i+3])continue;const fy=(y-frame.oy)/frame.h,fx=(x-frame.ox)/frame.w,l=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2];
  const warm=smooth((p[i]-p[i+1]-3)/15)*smooth((p[i+1]-p[i+2]-1)/10)*smooth((l-38)/45);
  const faceX=dir===1?.69:dir===3?.31:.5,faceR=dir===0?.19:.23;
  const isFace=dir!==2&&fy>.085&&fy<.26&&Math.abs(fx-faceX)<faceR,isHand=fy>.48&&fy<.71;let sw=(isFace||isHand)?warm:0;
  const hc=dir===1?.54:dir===3?.46:.5,hr=dir===1||dir===3?.32:.245;
  const ellipse=(cx,cy,rx,ry)=>smooth((1-Math.hypot((fx-cx)/rx,(fy-cy)/ry))/.16);
  let hm=ellipse(hc,.073,hr,.103);
  if(look.hairstyle==="largo")hm=Math.max(hm,ellipse(hc,.159,hr*.95,.070));
  if(look.hairstyle==="recogido"&&(dir===2||dir===1||dir===3))hm=Math.max(hm,ellipse(dir===1?.34:dir===3?.66:.5,.147,.105,.038));
  const hw=hm*(1-sw),cw=(1-sw-hw)*smooth((fy-.125)/.065)*smooth((.84-fy)/.08);
  for(let k=0;k<3;k++){const vSkin=skin[k]+(l-refSkin)*.98,vHair=hair[k]+(l-refHair)*1.12,vCoat=coat[k]+(l-refCoat)*.83;
   p[i+k]=clamp(p[i+k]*(1-sw-hw-cw)+vSkin*sw+vHair*hw+vCoat*cw,0,255);}
 }
 ctx.putImageData(raw,0,0);
 const X=v=>frame.ox+frame.w*v,Y=v=>frame.oy+frame.h*v;
 if(look.detail==="broche"&&dir!==2){ctx.fillStyle="#dac29a";ctx.beginPath();ctx.arc(X(dir===3?.38:.63),Y(.31),1.9,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#6d4e38";ctx.lineWidth=.65;ctx.stroke();}
 if(look.detail==="lentes"&&dir!==2){ctx.strokeStyle="#20242b";ctx.lineWidth=1.05;ctx.beginPath();if(dir===0){ctx.ellipse(X(.43),Y(.15),frame.w*.055,2.0,0,0,Math.PI*2);ctx.ellipse(X(.57),Y(.15),frame.w*.065,2.4,0,0,Math.PI*2);ctx.moveTo(X(.495),Y(.15));ctx.lineTo(X(.505),Y(.15));}else{const xx=dir===1?.72:.28;ctx.ellipse(X(xx),Y(.152),frame.w*.06,2.0,0,0,Math.PI*2);}ctx.stroke();}
 if(look.detail==="bufanda"&&dir!==2){const cx=X(dir===1?.57:dir===3?.43:.5),cy=Y(.265),w=frame.w*.23;const gr=ctx.createLinearGradient(cx-w/2,cy-4,cx+w/2,cy+8);gr.addColorStop(0,"#a47e88");gr.addColorStop(1,"#4b2939");ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(cx-w,cy-4);ctx.quadraticCurveTo(cx,cy+4,cx+w,cy-4);ctx.lineTo(cx+w*.72,cy+8);ctx.quadraticCurveTo(cx,cy+12,cx-w*.64,cy+8);ctx.closePath();ctx.fill();ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(cx+w*.10,cy+5);ctx.quadraticCurveTo(cx+w*.52,cy+10,cx+w*.43,cy+21);ctx.lineTo(cx+w*.16,cy+26);ctx.quadraticCurveTo(cx+w*.27,cy+14,cx-w*.06,cy+8);ctx.closePath();ctx.fill();ctx.strokeStyle="#c39aa353";ctx.lineWidth=.55;for(let j=0;j<4;j++){ctx.beginPath();ctx.moveTo(cx-w*.7+j*w*.4,cy+3);ctx.lineTo(cx-w*.50+j*w*.35,cy+7);ctx.stroke();}}
 return out;
}
const fs=require("node:fs"),path=require("node:path");
(async()=>{const imgs={}; for(const [id,file] of Object.entries({corto:"short",largo:"long",recogido:"tied"}))imgs[id]=await loadImage(path.join(__dirname,"../art-prototype/characters/avatar-prototype/"+file+".png"));const looks=[{skin:"marfil",hair:"castano",coat:"azul",hairstyle:"corto",detail:"ninguno"},{skin:"claro",hair:"ebano",coat:"borgona",hairstyle:"largo",detail:"broche"},{skin:"oliva",hair:"plata",coat:"verde",hairstyle:"recogido",detail:"bufanda"},{skin:"cobrizo",hair:"ceniza",coat:"gris",hairstyle:"corto",detail:"lentes"},{skin:"oscuro",hair:"cobrizo",coat:"negro",hairstyle:"largo",detail:"broche"}];const out=createCanvas(900,1080),ctx=out.getContext("2d");ctx.fillStyle="#151b25";ctx.fillRect(0,0,900,1080);for(let dir=0;dir<4;dir++)for(let j=0;j<looks.length;j++){const look=looks[j],f=cut(imgs[look.hairstyle],dir),tile=tint(f,look,dir);const x=j*180+18,y=dir*270+2;ctx.drawImage(tile,x,y,144,256);ctx.font="12px Georgia";ctx.textAlign="center";ctx.fillStyle="#d8c7ad";ctx.fillText(look.coat+" / "+look.hairstyle,x+72,y+266);}fs.writeFileSync(process.argv[2]||"avatar-palette-prototype.jpg",out.toBuffer("image/jpeg",88));})().catch(e=>{console.error(e);process.exit(1)});