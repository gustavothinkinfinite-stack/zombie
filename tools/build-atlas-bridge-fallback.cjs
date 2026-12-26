"use strict";
// Deterministic original SVG atlas. Reads the frozen C22 graph, not game runtime.
const fs=require("node:fs"),path=require("node:path");
function buildAtlas(g){
const d=g.nodes, edges=g.edges;
const p=[];const fmt=n=>Number(n.toFixed(3));const esc=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
let seed=0x22ae;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rect=(x,y,w,h,fill,stroke="none",sw=.4,rx=0,extra="")=>p.push('<rect x="'+fmt(x)+'" y="'+fmt(y)+'" width="'+fmt(w)+'" height="'+fmt(h)+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+extra+'/>');
const line=(x1,y1,x2,y2,color,width=.5,extra="")=>p.push('<path d="M'+fmt(x1)+' '+fmt(y1)+'L'+fmt(x2)+' '+fmt(y2)+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" '+extra+'/>');
const path=(v,fill,stroke="none",sw=.5,extra="")=>p.push('<path d="'+v+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+extra+'/>');
const ellipse=(x,y,rx,ry,fill,stroke="none",sw=.4,extra="")=>p.push('<ellipse cx="'+fmt(x)+'" cy="'+fmt(y)+'" rx="'+fmt(rx)+'" ry="'+fmt(ry)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+extra+'/>');
const text=(x,y,s,size,fill="#c9bfa9",extra="")=>p.push('<text x="'+fmt(x)+'" y="'+fmt(y)+'" font-family="Georgia,serif" font-size="'+size+'" fill="'+fill+'" '+extra+'>'+esc(s)+'</text>');
const dest=Object.entries(d).filter(([k])=>k.startsWith("destination:"));
const nwater=g.water[0],swater=g.water[1];
const dryEdges=edges.filter(([a,b])=>!(Math.min(d[a].y,d[b].y)<nwater&&Math.max(d[a].y,d[b].y)>swater));
function distance(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,u=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));return Math.hypot(x-(a.x+u*dx),y-(a.y+u*dy));}
function safeBuilding(x,y,w,h){if(y<nwater&&y+h+4>nwater||y>swater&&y-4<swater)return false;const m={x:x+w/2,y:y+h/2},r=Math.hypot(w/2,h/2);if(dest.some(([,a])=>Math.abs(m.x-a.x)<w/2+22&&Math.abs(m.y-a.y)<h/2+22))return false;return dryEdges.every(([a,b])=>distance(m.x,m.y,d[a],d[b])>r+5)}
p.push('<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1200" viewBox="0 0 480 300" role="img" aria-labelledby="title desc"><title id="title">París nocturno, atlas esquemático de respaldo</title><desc id="desc">Ocho barrios y residencia, con el Sena de y173 a208 y tres puentes transitables exactos. Cartografía simbólica, sin escala geográfica. Los marcadores y las interacciones los dibuja el motor del juego.</desc><defs><linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#2e3b44"/><stop offset=".53" stop-color="#232e39"/><stop offset="1" stop-color="#192631"/></linearGradient><linearGradient id="water" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#244758"/><stop offset=".48" stop-color="#163d51"/><stop offset="1" stop-color="#102c3f"/></linearGradient><linearGradient id="road" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#60615d"/><stop offset="1" stop-color="#444d51"/></linearGradient><linearGradient id="deck" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#877e69"/><stop offset=".27" stop-color="#c4b58e"/><stop offset=".72" stop-color="#aca084"/><stop offset="1" stop-color="#827969"/></linearGradient><radialGradient id="night"><stop offset=".28" stop-color="#101723" stop-opacity="0"/><stop offset="1" stop-color="#0c1320" stop-opacity=".28"/></radialGradient><radialGradient id="lamp"><stop stop-color="#ffe0a0" stop-opacity=".75"/><stop offset="1" stop-color="#cc9f61" stop-opacity="0"/></radialGradient><pattern id="grain" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M1 2h.4M5 7h.5M8 3h.4" stroke="#c6c0ac" stroke-width=".35" opacity=".22"/></pattern><clipPath id="dry"><rect width="480" height="173"/><rect y="208" width="480" height="92"/></clipPath><clipPath id="seineClip"><rect y="173" width="480" height="35"/></clipPath></defs>');
rect(0,0,480,300,"url(#land)");
p.push('<g id="dry-land" clip-path="url(#dry)">');
for(let n=0;n<46;n++){const y=n<30?12+rand()*150:216+rand()*77;ellipse(rand()*480,y,6+rand()*17,3+rand()*8,rand()<.55?"#31433f":"#2b3c43","none",0,'opacity=".5"');}
const roofs=["#4b5055","#4e5157","#54565b","#3c484f","#5a5555","#4a4a51"];
for(let band=0;band<2;band++){const min=band?218:30,max=band?287:162;for(let y=min;y<max;y+=16){for(let x=3;x<475;x+=21){const bx=x+rand()*3,by=y+rand()*2,w=10+rand()*7,h=7+rand()*5;if(!safeBuilding(bx,by,w,h))continue;
const fill=roofs[Math.floor(rand()*roofs.length)],side="#202b35",ridge=rand()>.48;const angle=(rand()-.5)*11;p.push('<g transform="rotate('+fmt(angle)+' '+fmt(bx+w/2)+' '+fmt(by+h/2)+')">');
rect(bx+.9,by+1.5,w,h,side,"none",0,.2,'opacity=".66"');rect(bx,by,w,h,fill,"#778080",.28,.2);
if(ridge){path('M'+fmt(bx)+' '+fmt(by)+'L'+fmt(bx+w*.5)+' '+fmt(by+h*.17)+'L'+fmt(bx+w)+' '+fmt(by)+'V'+fmt(by+h)+'L'+fmt(bx+w*.5)+' '+fmt(by+h*.83)+'L'+fmt(bx)+' '+fmt(by+h)+'Z',"#323e48","#8f8c82",.25);line(bx+w*.5,by+h*.17,bx+w*.5,by+h*.83,"#a8a196",.3);}
else{rect(bx+1.3,by+1.1,w-2.6,h-2.2,"none","#9a9790",.28,.1);line(bx+1.1,by+h*.58,bx+w-1.1,by+h*.58,"#232f3a",.5);}
for(let q=0;q<Math.floor(w/5);q++){if(rand()>.76)rect(bx+1.1+q*2.7,by+h-.5,1.1,.6,"#d1a96d","none",0,0,'opacity=".58"');}p.push('</g>');
}}}
p.push('<g id="roads" data-graph="30-nodes-35-edges">');
for(const [a,b] of dryEdges){const A=d[a],B=d[b];line(A.x,A.y,B.x,B.y,"#17242d",8.9);line(A.x,A.y,B.x,B.y,"#96886d",6.9,'opacity=".7"');line(A.x,A.y,B.x,B.y,"#656661",5.7);line(A.x,A.y,B.x,B.y,"#cfc0a0",.35,'opacity=".44" stroke-dasharray="1 3"');}
for(const [a,b] of g.bridgeBands){const x=(a+b)/2;rect(x-4.35,nwater-4,8.7,4,"#847c6a","#bca986",.35);rect(x-4.35,swater,8.7,4, "#847c6a","#bca986",.35);}
p.push('</g>');
// Banks are continuous; streets remain within the dry-land clip.
line(0,171,480,171,"#b6a27f",1.5,'opacity=".9"');line(0,210,480,210,"#b6a27f",1.5,'opacity=".9"');
for(let x=6;x<480;x+=11){if(rand()>.18){ellipse(x,170,2.2,2.2,"url(#lamp)");ellipse(x,170,.55,.55,"#e7c996");}if(rand()>.18){ellipse(x,211,2.2,2.2,"url(#lamp)");ellipse(x,211,.55,.55,"#e7c996");}}
p.push('</g>');
rect(0,nwater,480,swater-nwater,"url(#water)","none",0,0,'id="seine-water" data-mask-y-min="173" data-mask-y-max="208"');
p.push('<g clip-path="url(#seineClip)">');
for(let k=0;k<125;k++){const x=rand()*480,y=174+rand()*32,w=1+rand()*13;line(x,y,Math.min(480,x+w),y,rand()<.72?"#81a2ad":"#d4b88f",.2+rand()*.35,'opacity="'+(.06+rand()*.17).toFixed(2)+'"');}
for(const [a,b] of g.bridgeBands){const x=(a+b)/2;for(let k=0;k<13;k++){let y=175+k*2.6;line(x-13+rand()*6,y,x-8+rand()*3,y,"#d0b586",.55,'opacity=".32"');line(x+8+rand()*2,y,x+13+rand()*5,y,"#d0b586",.55,'opacity=".32"');}}
p.push('</g>');
for(const [i,[a,b]] of g.bridgeBands.entries()){
const x=(a+b)/2, id=["west","center","east"][i];
p.push('<g id="bridge-'+id+'" data-deck-x-min="'+a+'" data-deck-x-max="'+b+'" data-deck-y-min="'+nwater+'" data-deck-y-max="'+swater+'">');
rect(a,nwater,b-a,swater-nwater,"url(#deck)","none",0,0,'id="bridge-deck-'+id+'"');line(a+.55,nwater+.4,a+.55,swater-.4,"#d5c9a7",.8);line(b-.55,nwater+.4,b-.55,swater-.4,"#d5c9a7",.8);
line(x,nwater+.7,x,swater-.7,"#635e54",.42,'stroke-dasharray="1.8 1.5" opacity=".75"');
for(let yy=nwater+3;yy<swater;yy+=7){line(a+1.3,yy,b-1.3,yy,"#7d7667",.28,'opacity=".5"');}
for(const y of [nwater+.9,swater-.9]){for(const xx of [a+1.1,b-1.1]){ellipse(xx,y,2.3,2.3,"url(#lamp)");ellipse(xx,y,.68,.68,"#f4dd9a","#775f43",.25);}}
p.push('</g>');
}
function landmark(id,A){
const x=A.x,y=A.y; const color={hemeroteca:"#9b9180",stjuly:"#97595b",elysee:"#b0a088",passy:"#a69982",bastilla:"#8a857c",policia:"#778a97",tuneles:"#718888",saintdenis:"#8b7875",residencia:"#a1917d"}[id];
p.push('<g id="landmark-'+id+'" data-destination-x="'+A.x+'" data-destination-y="'+A.y+'" transform="translate('+A.x+' '+A.y+')">');
ellipse(0,0,17,6.7,"#18242c","#8b8675",.45);ellipse(0,-.3,13.1,4.1,"#5b5860","#b2a188",.38);
if(id==="hemeroteca"){
 rect(-15,-14,30,12,color,"#d7c6a4",.48);path("M-17 -14L0 -21L17 -14Z","#4e5860","#d7c6a4",.55);rect(-3,-10,6,8,"#2b3640","#cab99a",.4);for(let u=-12;u<=12;u+=6)rect(u,-12,2.1,10,"#b8ae96","#716d68",.25);line(-17,-1,17,-1,"#cdbc9c",.8);
}else if(id==="stjuly"){
 rect(-16,-14,32,12,"#845359","#bd9b86",.48);path("M-18 -13L-12 -19L12 -19L18 -13Z","#42414c","#b99a86",.5);rect(-6,-11,12,10,"#4d2931","#d9af89",.55);for(let u of [-12,-9,9,12])rect(u,-10,2.4,6.7,"#dfb170","#6a3f42",.35);
}else if(id==="elysee"){
 rect(-19,-14,38,12,color,"#c6b99d",.55);rect(-8,-18,16,16,"#b5a58c","#ebd4a9",.5);path("M-10 -18L0 -24L10 -18Z","#696668","#e2caa6",.6);for(let u of [-15,-11,-5,5,11,15])rect(u,-12,2.6,8,"#e6c794","#797264",.32);rect(-2.6,-9,5.2,7,"#303e49","#dac5a6",.4);line(-20,-1,20,-1,"#e2cba4",.9);
}else if(id==="passy"){
 rect(-16,-13,32,11,color,"#cbbc9f",.45);path("M-18 -12L-10 -19L10 -19L18 -12Z","#4c5960","#bbaa8d",.5);for(let u of [-11,-6,6,11])rect(u,-9,3,6,"#d6b681","#706d64",.3);rect(-2.4,-8,4.8,6,"#2c3740","#baac90",.45);ellipse(-19,-4,3.3,4.7,"#3f6253","#728572",.38);ellipse(19,-4,3.3,4.7,"#3f6253","#728572",.38);
}else if(id==="bastilla"){
 rect(-12,-14,24,12,color,"#c4b8a2",.44);rect(-3,-20,6,18,"#85847d","#cabda0",.55);path("M-4 -20L0 -25L4 -20Z","#47515a","#c0b398",.45);ellipse(0,-15,1.8,1.8,"#d0b895","#645e58",.3);for(let u of [-9,7])rect(u,-10,3,7,"#c3a46e","#65635d",.35);line(-15,-1,15,-1,"#bba98c",.65);
}else if(id==="policia"){
 rect(-15,-14,30,12,color,"#a4b2b6",.55);rect(-17,-16,34,3.2,"#a4afb0","#c3c4b8",.4);for(let u of [-11,-6,6,11])rect(u,-10,3,6,"#425361","#bdc0b3",.38);rect(-2.8,-7.5,5.6,5.5,"#293740","#d4c6a5",.4);
}else if(id==="tuneles"){
 path("M-16 -2V-7A16 14 0 0 1 16 -7V-2Z","#52676a","#a9bab3",.7);path("M-10 -2V-7A10 9 0 0 1 10 -7V-2Z","#142630","#8caba7",.5);for(let i=-7;i<=7;i+=3.5)line(i,-4,i,-11,"#687f80",.5);
}else if(id==="saintdenis"){
 path("M-18 -2V-10L-12 -15L-5 -10L2 -15L9 -10L16 -15L18 -10V-2Z","#7b6665","#bba199",.55);rect(-14,-20,4,13,"#8a7876","#b9a6a0",.4);rect(11,-22,4,11,"#8a7876","#b9a6a0",.4);for(let u of [-14,-7,0,7,14])rect(u,-7,2.7,3.6,"#ddad72","#6a5859",.3);
}else{
 rect(-14,-13,28,11,color,"#cdbb9d",.45);path("M-17 -12L-10 -20H10L17 -12Z","#505b62","#baa98d",.5);for(let u of [-10,-5,5,10])rect(u,-10,3,7,"#d2b481","#716c63",.3);rect(-2.8,-7.5,5.6,5.5,"#293740","#d4c6a5",.4);
}
p.push('</g>');
}
p.push('<g id="landmarks" clip-path="url(#dry)">');for(const [key,A] of dest)landmark(key.slice(12),A);p.push('</g>');
rect(0,0,480,300,"url(#grain)","none",0,0,'pointer-events="none"');rect(0,0,480,300,"url(#night)","none",0,0,'pointer-events="none"');
// Map renderer retains interaction labels and glyphs. Only cartographic furniture is baked.
rect(8,7,121,20,"#1a242e","#b2a385",.45,1,'opacity=".95"');text(12,15,"PARÍS · ATLAS NOCTURNO",7.6,"#f0d8ac",'letter-spacing=".65" font-weight="bold"');text(12,22,"CARTA SIMBÓLICA  •  NO A ESCALA",5.1,"#c1b7a5",'letter-spacing=".28"');
text(39,194,"LA SEINE",8,"#dfdcc9",'text-anchor="middle" font-style="italic"');line(464,8,464,26,"#d1b993",.55);line(455,17,473,17,"#d1b993",.55);text(464,6,"N",6,"#e7d4b6",'text-anchor="middle"');
rect(.6,.6,478.8,298.8,"none","#9d8d74",.5,0,'opacity=".65"');
p.push('</svg>');return p.join("\n");
}
module.exports={buildAtlas};
if(require.main===module){const base=path.resolve(__dirname,".."),g=JSON.parse(fs.readFileSync(path.join(base,"docs/atlas-bridge-graph-precontract.json"),"utf8"));const file=path.join(base,"assets/paris-nocturno-bridge-fallback.svg");fs.writeFileSync(file,buildAtlas(g)+"\n");console.log("SVG "+file);}
