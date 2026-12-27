const {createCanvas,loadImage}=require("@napi-rs/canvas");
async function build({source}){
 const im=await loadImage(Buffer.from(source,"base64")),W=96,H=32,c=createCanvas(W*3,H),g=c.getContext("2d");g.imageSmoothingEnabled=true;const frames=[];
 for(let i=0;i<3;i++){let sx=Math.floor(im.width*i/3),ex=Math.floor(im.width*(i+1)/3),cell=createCanvas(ex-sx,im.height),q=cell.getContext("2d");q.drawImage(im,sx,0,ex-sx,im.height,0,0,ex-sx,im.height);let data=q.getImageData(0,0,cell.width,cell.height).data,x0=cell.width,x1=0,y0=cell.height,y1=0;
 for(let y=0;y<cell.height;y++)for(let x=0;x<cell.width;x++)if(data[(y*cell.width+x)*4+3]>140){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}if(x1<=x0||y1<=y0)throw Error("blank frame "+i);
 x0=Math.max(0,x0-3);x1=Math.min(cell.width-1,x1+3);y0=Math.max(0,y0-3);y1=Math.min(cell.height-1,y1+3);let w=x1-x0+1,h=y1-y0+1,k=Math.min(92/w,28/h),dw=w*k,dh=h*k;
 g.save();g.filter="brightness(1.30) saturate(.83) contrast(1.05)";g.drawImage(cell,x0,y0,w,h,i*W+(W-dw)/2,(H-dh)/2,dw,dh);g.restore();
 frames.push({i,w,h,drawW:dw,drawH:dh});}
 const qa=createCanvas(864,160),p=qa.getContext("2d");p.fillStyle="#313b3e";p.fillRect(0,0,864,160);p.drawImage(c,0,16,864,96);p.fillStyle="#e2d4bc";p.font="bold 16px sans-serif";p.fillText("REPOSO",15,142);p.fillText("CARRERA 1",302,142);p.fillText("CARRERA 2",590,142);
 return {ATLAS:c.toBuffer("image/webp",92),SHEET:qa.toBuffer("image/jpeg",90),report:frames};
}
module.exports={build};if(require.main===module){let b="";process.stdin.on("data",s=>{b+=s;if(b.endsWith("\n"))build(JSON.parse(b)).then(o=>{for(const[k,v]of Object.entries(o))console.log(k+":"+(Buffer.isBuffer(v)?v.toString("base64"):JSON.stringify(v)));process.exit()}).catch(e=>{console.error(e);process.exit(1)})})}