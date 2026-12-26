const {createCanvas,Image}=require("@napi-rs/canvas");
const assert=require("node:assert/strict");
async function render(args){
 let blocked=false;
 class LoadedImage extends Image{
  get naturalWidth(){return this.width;}get naturalHeight(){return this.height;}
  set src(v){const key=String(v).replace(/^\.\//,""),b=args.assets[key];if(!b||(blocked&&key.endsWith("policia-urban.webp"))){setTimeout(()=>this.onerror?.(new Error("blocked fixture")),0);return;}const onload=this.onload;this.onload=null;super.src=Buffer.from(b,"base64");this.onload=onload;setTimeout(()=>onload?.(),0);}
 }
 const doc={createElement(tag){if(tag==="canvas")return createCanvas(1,1);throw Error("unsupported "+tag)}};
 function make(block=false){blocked=block;const W={};for(const name of ["urban","physics","appearance","avatar","glyphs","actors","civilians","atmosphere","back","cars","shops","districts","city","consequences","regional","hunters"]){new Function("window","document","Image",args.sources[name])(W,doc,LoadedImage);}return W;}
 async function warm(W,look){W.VTM_NOIR_BACKPLATE.status("policia");W.VTM_PAINTED_AVATAR.ready(look);W.VTM_URBAN_CARS.status("policia");for(let i=0;i<3;i++)W.VTM_NOIR_CIVILIANS.status(i);await new Promise(r=>setTimeout(r,150));}
 function game(W,minute,follow){const a=W.VTM_APPEARANCE.normalize({hairstyle:"corto",coat:"marino"}),g={scene:"district",district:"policia",x:344,y:119,clock:{night:4,minutes:minute},character:{clan:"Gangrel",appearance:a},embraced:true,exposure:48,districtNotes:{},districtVisited:["policia"],localPlaces:{},localClues:[],contactMemory:{},npcRelations:{},flags:{},factions:{},history:[],cityLife:{surveillanceEpisodes:follow?[{night:3,district:"policia",choice:"observe",outcome:"noticed"}]:[]},hunters:{follower:follow?{district:"policia",night:4,source:"3:policia",x:255,y:215,mode:"watch",alert:0,lost:0,elapsed:0}:null,resolved:{},history:[]}};return {g,a}}
 function draw(W,g,a,time,expectBack){const cvs=createCanvas(960,600),c=cvs.getContext("2d");c.scale(2,2);W.VTM_DISTRICTS.draw(c,g,time,true);assert.equal(W.VTM_NOIR_BACKPLATE.status("policia"),expectBack);const scene=W.VTM_PHYSICS.sceneFor(g);assert(W.VTM_PHYSICS.canStand(scene,g.x,g.y,8));W.VTM_CITY_LIFE.districtDraw(c,g,time,true);W.VTM_REACTIVE_DISTRICTS.draw(c,g,time);W.VTM_CITY_CONSEQUENCES.draw(c,g,time);W.VTM_HUNTERS.draw(c,g,time);
 assert(W.VTM_PAINTED_AVATAR.draw(c,g.x,g.y,{appearance:a,clan:g.character.clan,facing:"down",walking:false,groundAnchor:true,scale:.43,time}),"actual painted avatar");return cvs;}
 const W=make(),initial=game(W,20*60+15,true);await warm(W,initial.a);
 assert.equal(W.VTM_NOIR_BACKPLATE.status("policia"),"ready");assert.equal(W.VTM_URBAN_CARS.status("policia"),"ready");for(let i=0;i<3;i++)assert.equal(W.VTM_NOIR_CIVILIANS.status(i),"ready");assert.equal(W.VTM_PAINTED_AVATAR.status(initial.a),"ready");
 const watch=W.VTM_HUNTERS.position(initial.g);assert(watch&&watch.mode==="watch","public observer active");assert(W.VTM_PHYSICS.canStand("district:policia",watch.x,watch.y,8));
 const watchCanvas=draw(W,initial.g,initial.a,7.5,"ready");
 const incident=game(W,22*60+35,false);W.VTM_REACTIVE_DISTRICTS.tick(incident.g);const visible=W.VTM_REACTIVE_DISTRICTS.visible(incident.g);assert.deepEqual(visible.map(x=>x.id).sort(),["authority","clue","witness"]);for(const p of visible){assert.equal(p.x,args.layout.regional[p.id].x);assert.equal(p.y,args.layout.regional[p.id].y);assert(W.VTM_PHYSICS.canStand("district:policia",p.x,p.y,8));assert.equal(W.VTM_REACTIVE_DISTRICTS.near({...incident.g,x:p.x,y:p.y}).id,p.id);}
 const incidentCanvas=draw(W,incident.g,incident.a,10.6,"ready");
 // Each decorative car variant uses the actual atlas (not the vector fallback).
 const tmp=createCanvas(96,64),tc=tmp.getContext("2d");for(const v of ["sedan","van"])assert(W.VTM_URBAN_CARS.draw(tc,v,"policia"));
 const F=make(true),f=game(F,20*60+15,true);await warm(F,f.a);assert.equal(F.VTM_NOIR_BACKPLATE.status("policia"),"failed");const fallbackCanvas=draw(F,f.g,f.a,7.5,"failed");
 const mobile=createCanvas(522,326),m=mobile.getContext("2d");m.drawImage(incidentCanvas,0,0,522,326);
 return {WATCH:watchCanvas.toBuffer("image/jpeg",88),INCIDENT:incidentCanvas.toBuffer("image/jpeg",88),FALLBACK:fallbackCanvas.toBuffer("image/jpeg",87),MOBILE:mobile.toBuffer("image/jpeg",88),report:{watch,visible:visible.map(p=>({id:p.id,x:p.x,y:p.y})),paintedAvatar:true,civilians:3,carVariants:2,backplateReady:true,exactFallback:true}};
}
module.exports={render};if(require.main===module){let s="";process.stdin.on("data",x=>{s+=x;if(s.endsWith("\n"))render(JSON.parse(s)).then(o=>{for(const [k,v]of Object.entries(o))console.log(k+":"+(Buffer.isBuffer(v)?v.toString("base64"):JSON.stringify(v)));process.exit()}).catch(e=>{console.error(e);process.exit(1)})});}
