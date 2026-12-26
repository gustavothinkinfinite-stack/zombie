const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
class Param {
 constructor(){this.value=0;this.events=[]}
 cancelScheduledValues(t){this.events.push(["cancel",t])}
 setTargetAtTime(v,t,s){assert(Number.isFinite(v));this.value=v;this.events.push(["target",v,t,s])}
 setValueAtTime(v,t){assert(Number.isFinite(v));this.value=v;this.events.push(["value",v,t])}
 linearRampToValueAtTime(v,t){assert(Number.isFinite(v));this.value=v;this.events.push(["linear",v,t])}
 exponentialRampToValueAtTime(v,t){assert(v>0);this.value=v;this.events.push(["exp",v,t])}
}
class Node {
 constructor(){this.gain=new Param;this.frequency=new Param;this.Q=new Param;this.connected=[];this.disconnected=false}
 connect(n){this.connected.push(n)}
 disconnect(){this.disconnected=true}
}
class Context {
 static all=[];static rejectNext=false;
 constructor(){this.state="suspended";this.sampleRate=8000;this.currentTime=1;this.destination={};this.sources=[];this.gains=[];this.buffers=[];Context.all.push(this)}
 createGain(){const n=new Node;this.gains.push(n);return n}
 createBiquadFilter(){return new Node}
 createBuffer(c,n,r){const data=new Float32Array(n),b={duration:n/r,getChannelData:()=>data};this.buffers.push(b);return b}
 createBufferSource(){const n=new Node;n.start=(...args)=>{n.started=args};n.stop=()=>{n.stopped=true};this.sources.push(n);return n}
 resume(){if(Context.rejectNext){Context.rejectNext=false;return Promise.reject(Error("blocked"))}this.state="running";return Promise.resolve()}
 close(){this.state="closed";return Promise.resolve()}
}
const storage={map:{},getItem(k){return this.map[k]??null},setItem(k,v){this.map[k]=v}},visibility={hidden:false,listener:null,addEventListener(k,f){this.listener=f},removeEventListener(){this.listener=null}};
const win={AudioContext:Context,localStorage:storage,document:visibility};
vm.runInNewContext(fs.readFileSync("vtm-ambient-audio.js","utf8"),{window:win});
const A=win.VTM_AMBIENT_AUDIO,gesture={isTrusted:true};
async function main(){
 assert.equal(Context.all.length,0);assert(!A.state().enabled);
 A.sceneChange({kind:"street",rain:0.8,surface:"stone"});assert.equal(A.step(1,2.2),0);assert(!A.event("door"));assert.equal(Context.all.length,0);
 assert(!await A.activate({isTrusted:false}));assert.equal(Context.all.length,0);
 assert(await A.activate(gesture));assert.equal(Context.all.length,1);const ctx=Context.all[0];assert(A.state().playing&&A.state().ambientPlaying);
 assert.equal(ctx.sources.filter(x=>x.loop&&!x.stopped).length,2);
 const wave=ctx.buffers[0].getChannelData(0);assert(wave.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));assert(Math.abs(wave[0]-wave[wave.length-1])<1e-6);
 let steps=0;for(let i=0;i<10;i++)steps+=A.step(0.1,2.2);assert.equal(steps,1);
 assert.equal(A.step(4,4),0);assert.equal(A.step(.3,2.2),0);assert.equal(A.step(.39,2.2),1);
 assert.equal(A.step(0,0),0);assert.equal(A.step(.66,2.2),1);
 A.resetMotion();assert.equal(A.step(.7,4),0);assert.equal(A.step(.25,4),1);
 A.setPaused("menu",true);assert(!A.state().ambientPlaying);assert.equal(ctx.sources.filter(x=>x.loop&&!x.stopped).length,0);assert.equal(A.step(1.5,4),0);assert(!A.event("door"));assert(A.event("dice",{intentional:true}));assert(A.event("evidence",{intentional:true}));
 A.setPaused("system",true);assert(!A.event("dice",{intentional:true}));A.setPaused("menu",false);assert(!A.state().ambientPlaying);A.setPaused("system",false);assert(A.state().ambientPlaying);
 visibility.hidden=true;visibility.listener();assert(!A.state().playing);assert(!A.event("evidence",{intentional:true}));assert.equal(ctx.sources.filter(x=>!x.stopped).length,0);visibility.hidden=false;visibility.listener();assert(A.state().playing);
 A.sceneChange({kind:"interior",surface:"wood",rain:0.8});assert(A.state().ambientPlaying);assert.equal(A.state().scene.surface,"wood");
 A.volume("ambient",0);assert(!A.state().ambientPlaying);assert(A.event("door"));A.volume("effects",0);assert(!A.event("dice"));A.volume("ambient",.4);A.volume("effects",.2);
 A.setMuted(true);assert(!A.state().playing);assert(!A.event("door",{intentional:true}));assert.equal(ctx.sources.filter(x=>!x.stopped).length,0);
 const B=A.create({AudioContextCtor:Context,storage,visibility:{hidden:false}});assert(B.state().enabled&&B.state().muted);assert(!B.state().unlocked);assert.equal(B.state().ambient,.4);assert.equal(B.state().effects,.2);assert.equal(Context.all.length,1);assert(!B.event("door"));
 B.setMuted(false);Context.rejectNext=true;assert(!await B.activate(gesture));assert(!B.state().unlocked);assert(await B.activate(gesture));B.disable();assert(!B.state().playing);assert(!B.event("evidence"));assert(await B.activate(gesture));
 B.sceneChange({kind:"street",surface:"__proto__",rain:8});assert.equal(B.state().scene.surface,"stone");assert.equal(B.state().scene.rain,1);for(let i=0;i<20;i++)B.event("door");assert(Context.all[1].sources.filter(x=>!x.stopped&&!x.loop).length<=8);
 await B.dispose();assert(!B.state().playing);assert.equal(Context.all[1].state,"closed");assert(!await B.activate(gesture));
 await A.dispose();assert.equal(visibility.listener,null);assert.equal(ctx.state,"closed");
 const unsupported=A.create({AudioContextCtor:null,storage});assert(!unsupported.state().supported);assert(!await unsupported.activate(gesture));
 console.log("PASS original noise finite/seam, gesture-only activation/reload, movement/teleport, scene/pause/intentional effect, hidden/mute, volume persistence, retry/voice cap/disposal");
}
main().catch(e=>{console.error(e);process.exitCode=1});
