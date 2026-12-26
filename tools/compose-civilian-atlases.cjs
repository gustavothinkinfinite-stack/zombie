const {createCanvas,loadImage}=require('@napi-rs/canvas');
async function build(input){
 const images=await Promise.all(input.map(x=>loadImage(x))),W=112,H=184,output={},qa=createCanvas(1344,552),q=qa.getContext('2d');q.fillStyle='#343843';q.fillRect(0,0,qa.width,qa.height);const metrics=[];
 for(let i=0;i<images.length;i++){const im=images[i],src=createCanvas(im.width,im.height),p=src.getContext('2d');p.drawImage(im,0,0);const d=p.getImageData(0,0,im.width,im.height).data,out=createCanvas(W*4,H*3),g=out.getContext('2d');g.filter='brightness(1.12)';
  for(let r=0;r<3;r++)for(let k=0;k<4;k++){const x0=Math.floor(k*im.width/4),x1=Math.floor((k+1)*im.width/4),y0=Math.floor(r*im.height/3),y1=Math.floor((r+1)*im.height/3);
   let x=x1,y=y1,xr=x0,yr=y0,n=0;for(let py=y0;py<y1;py++)for(let px=x0;px<x1;px++)if(d[(py*im.width+px)*4+3]>32){x=Math.min(x,px);y=Math.min(y,py);xr=Math.max(xr,px);yr=Math.max(yr,py);n++;}
   const sw=xr-x+1,sh=yr-y+1;if(n<1000||sw<30||sh<100)throw Error('Invalid pose '+[i,r,k]);
   const scale=Math.min(176/sh,108/sw),dw=sw*scale,dh=sh*scale;g.drawImage(im,x,y,sw,sh,k*W+(W-dw)/2,r*H+180-dh,dw,dh);metrics.push({family:i,row:r,col:k,source:[x,y,sw,sh],draw:[dw,dh],alpha:n});
  }
  output[['MAN','WOMAN','OLDER'][i]]=out.toBuffer('image/webp',90);q.drawImage(out,i*448,0);
 }
 output.QA=qa.toBuffer('image/jpeg',86);return {output,metrics};
}
module.exports={build};if(require.main===module){let s='';process.stdin.on('data',x=>{s+=x;if(s.endsWith('\n'))build(JSON.parse(s).map(b=>Buffer.from(b,'base64'))).then(({output,metrics})=>{console.log('METRICS:'+JSON.stringify(metrics));for(const [k,b]of Object.entries(output))console.log(k+':'+b.toString('base64'));process.exit()})})}