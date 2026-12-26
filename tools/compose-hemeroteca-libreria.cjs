const {createCanvas,loadImage}=require('@napi-rs/canvas');
async function make(a){
 const imgs=await Promise.all(a.map(b=>loadImage(b)));
 const [empty,sides,counter,displays,juliette]=imgs;
 const c=createCanvas(960,600),g=c.getContext('2d');g.scale(2,2);g.fillStyle='#171a20';g.fillRect(0,0,480,300);
 const knotsX=[0,.121,.435,.56,.876,1],outX=[20,70,223,257,410,460],knotsY=[0,.176,.956,1],outY=[0,42,285,300];
 for(let i=0;i<knotsX.length-1;i++)for(let j=0;j<knotsY.length-1;j++)g.drawImage(empty,knotsX[i]*empty.width,knotsY[j]*empty.height,(knotsX[i+1]-knotsX[i])*empty.width,(knotsY[j+1]-knotsY[j])*empty.height,outX[i],outY[j],outX[i+1]-outX[i]+.08,outY[j+1]-outY[j]+.08);
 function bounds(im,a=0,b=1){const q=createCanvas(im.width,im.height),p=q.getContext('2d');p.drawImage(im,0,0);let d=p.getImageData(0,0,im.width,im.height).data,l=im.width,t=im.height,r=0,bt=0;for(let y=0;y<im.height;y++)for(let x=Math.floor(a*im.width);x<Math.floor(b*im.width);x++)if(d[(y*im.width+x)*4+3]>32){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);bt=Math.max(bt,y);}return [l,t,r-l+1,bt-t+1]}
 function obj(im,a,b,x,y,w,h){const z=bounds(im,a,b);g.drawImage(im,...z,x,y,w,h);}
 function shadow(x,y,w,h){g.save();g.fillStyle='rgba(5,3,7,.38)';g.filter='blur(3px)';g.fillRect(x+2,y+2,w,h);g.restore();}
 for(const [x,y,w,h] of [[78,60,22,146],[380,60,22,146],[198,76,84,28],[117,144,76,32],[287,144,76,32]])shadow(x,y,w,h);
 obj(sides,0,.5,78,52,22,154);obj(sides,.5,1,380,52,22,154);
 obj(counter,0,1,198,68,84,36);
 obj(displays,0,.51,117,136,76,40);obj(displays,.51,1,287,136,76,40);
 const actorBox=bounds(juliette),ac=createCanvas(480,840),ag=ac.getContext('2d');const r=Math.min(464/actorBox[2],824/actorBox[3]);ag.drawImage(juliette,...actorBox,(480-actorBox[2]*r)/2,840-actorBox[3]*r-6,actorBox[2]*r,actorBox[3]*r);
 const pc=createCanvas(432,528),pg=pc.getContext('2d');pg.filter='blur(8px)';pg.drawImage(c,150,40,250,250,0,0,432,528);pg.filter='none';pg.fillStyle='rgba(9,12,15,.48)';pg.fillRect(0,0,432,528);
 // Portrait from the same painted actor; the crop retains face and collar.
 const [bx,by,bw,bh]=actorBox;let ph=bh*.39,pw=ph*432/528,px=bx+bw*.52-pw*.5;pg.drawImage(juliette,px,by-18,pw,ph,0,16,432,512);
 const q=createCanvas(960,600),qg=q.getContext('2d');qg.drawImage(c,0,0);qg.scale(2,2);qg.drawImage(ac,240-18,60-63,36,63);qg.strokeStyle='#c7aa7b';qg.lineWidth=1;for(const p of [[240,116],[155,188],[325,188],[240,250]]){qg.beginPath();qg.arc(...p,3,0,Math.PI*2);qg.stroke()}
 return {PLATE:c.toBuffer('image/webp',85),ACTOR:ac.toBuffer('image/webp',90),PORTRAIT:pc.toBuffer('image/webp',88),QA:q.toBuffer('image/jpeg',82)};
}
module.exports={make};if(require.main===module){let s='';process.stdin.on('data',x=>{s+=x;if(s.endsWith('\n'))make(JSON.parse(s).map(b=>Buffer.from(b,'base64'))).then(o=>{for(const [k,b]of Object.entries(o))console.log(k+':'+b.toString('base64'));process.exit()})});}