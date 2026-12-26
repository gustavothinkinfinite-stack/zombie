"use strict";
/* Crónicas de París — ambiente sonoro ORIGINAL, no musical, sin red ni muestras.
 * Prototipo aislado. El motor entrega contextos públicos; no lee ni modifica la partida.
 * Instancia única para el juego. create() permite pruebas aisladas. */
window.VTM_AMBIENT_AUDIO=(()=>{
 const PREF="cronicas-paris-audio-v1",defaults=Object.freeze({enabled:false,muted:false,ambient:0.28,effects:0.38});
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const finite=(v,fallback)=>typeof v==="number"&&Number.isFinite(v)?v:fallback;
 const profiles=Object.freeze({stone:{freq:680,type:"bandpass",q:0.8,dur:0.15,amp:0.16},asphalt:{freq:850,type:"bandpass",q:0.7,dur:0.12,amp:0.13},wood:{freq:340,type:"bandpass",q:0.9,dur:0.16,amp:0.18},carpet:{freq:240,type:"lowpass",q:0.4,dur:0.11,amp:0.08},metal:{freq:1250,type:"bandpass",q:1.1,dur:0.12,amp:0.12}});
 function readPrefs(storage){
  try{
   const v=JSON.parse(storage?.getItem(PREF)||"null");
   if(v&&typeof v==="object"&&!Array.isArray(v))return {enabled:v.enabled===true,muted:v.muted===true,ambient:clamp(finite(v.ambient,defaults.ambient),0,1),effects:clamp(finite(v.effects,defaults.effects),0,1)};
  }catch{}
  return {...defaults};
 }
 function create({AudioContextCtor=window.AudioContext||window.webkitAudioContext,storage,visibility=window.document,seed=0x7a51fd21}={}){
  if(storage===undefined){try{storage=window.localStorage}catch{}}
  let prefs=readPrefs(storage),context=null,graph=null,noise=null,disposed=false,unlocked=false,starting=null,randSeed=(seed|0)||1;
  let scene={kind:"silent",surface:"stone",rain:0},distance=0,hidden=visibility?.hidden===true;
  const pauses=new Set(),loops=[],voices=new Set();
  function random(){randSeed^=randSeed<<13;randSeed^=randSeed>>>17;randSeed^=randSeed<<5;return (randSeed>>>0)/4294967296}
  function persist(){try{storage?.setItem(PREF,JSON.stringify(prefs))}catch{}}
  const active=()=>!!(unlocked&&prefs.enabled&&!prefs.muted&&!hidden&&!disposed&&context?.state==="running");
  const ambientActive=()=>active()&&pauses.size===0&&prefs.ambient>0&&scene.kind!=="silent";
  function setGain(node,value,seconds=0.04){
   if(!node||!context)return;
   const p=node.gain,t=context.currentTime;
   p.cancelScheduledValues(t);p.setTargetAtTime(value,t,seconds); 
  }
  function safeStop(s){try{s.stop()}catch{}try{s.disconnect()}catch{}}
  function haltVoice(v){if(v.stopped)return;v.stopped=true;voices.delete(v);safeStop(v.source);try{v.filter.disconnect();v.gain.disconnect()}catch{}}
  function haltVoices(){for(const v of [...voices])haltVoice(v)}
  function haltLoops(){for(const b of loops.splice(0)){safeStop(b.source);try{b.filter.disconnect();b.gain.disconnect()}catch{}}}
  function buffer(){
   // Cyclic difference interpolation removes a hard loop seam. Samples are
   // pseudorandom, generated locally; no pitches, copyrighted recordings or URLs.
   const n=Math.ceil(context.sampleRate*4),b=context.createBuffer(1,n,context.sampleRate),d=b.getChannelData(0);
   let smooth=0;
   for(let i=0;i<n;i++){smooth=smooth*0.16+(random()*2-1)*0.47;d[i]=smooth}
   const seam=d[n-1]-d[0],len=Math.min(n,Math.ceil(context.sampleRate*0.018));
   for(let i=0;i<len;i++)d[i]+=seam*(1-i/len);
   return b;
  }
  function build(){
   graph={master:context.createGain(),ambient:context.createGain(),effects:context.createGain()};
   for(const g of Object.values(graph))g.gain.value=0;
   graph.ambient.connect(graph.master);graph.effects.connect(graph.master);graph.master.connect(context.destination);
   noise=buffer();
  }
  function loop(type,freq,q){
   const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
   source.buffer=noise;source.loop=true;filter.type=type;filter.frequency.value=freq;filter.Q.value=q;gain.gain.value=0;
   source.connect(filter);filter.connect(gain);gain.connect(graph.ambient);source.start(0,random()*Math.max(0,noise.duration-0.08));
   const b={source,filter,gain};loops.push(b);return b;
  }
  function reconcile(){
   if(!graph)return;
   const on=active(),amb=ambientActive();
   setGain(graph.master,on?0.65:0,0.015);
   setGain(graph.ambient,amb?prefs.ambient:0);
   setGain(graph.effects,on?prefs.effects:0);
   if(!on){haltLoops();haltVoices();distance=0;return}
   if(!amb){haltLoops();distance=0;return}
   if(!loops.length){loop("bandpass",1600,0.58);loop("lowpass",300,0.35)}
   // Rain/road noise is a filtered diffuse texture, never rhythmic music.
   const outdoor=scene.kind==="street",interior=scene.kind==="interior",refuge=scene.kind==="refuge";
   const wet=clamp(scene.rain,0,1);
   setGain(loops[0].gain,outdoor?0.018+wet*0.12:interior?0.009+wet*0.027:refuge?wet*0.014:0,0.22);
   setGain(loops[1].gain,outdoor?0.028:interior?0.043:refuge?0.018:0,0.25);
  }
  function state(){return {supported:typeof AudioContextCtor==="function",enabled:prefs.enabled,muted:prefs.muted,ambient:prefs.ambient,effects:prefs.effects,unlocked,contextState:context?.state||"none",playing:active(),ambientPlaying:ambientActive(),paused:pauses.size>0,hidden,scene:{...scene}}}
  async function activate(event){
   // Browser must confirm an actual trusted click/key/touch. Stored preference
   // does not create/resume AudioContext after reload. No global gesture listener.
   if(disposed||event?.isTrusted!==true||typeof AudioContextCtor!=="function")return false;
   if(starting)return starting;
   prefs.enabled=true;persist();
   let resume;
   try{
    if(!context){context=new AudioContextCtor();build();context.addEventListener?.("statechange",reconcile)}
    resume=context.resume(); // invoke directly within the trusted gesture
   }catch{unlocked=false;reconcile();return false}
   starting=Promise.resolve(resume).then(()=>{
    if(disposed||!prefs.enabled){unlocked=false;reconcile();return false}
    unlocked=context.state==="running";reconcile();return unlocked;
   },()=>{unlocked=false;reconcile();return false}).finally(()=>{starting=null});
   return starting;
  }
  function disable(){prefs.enabled=false;unlocked=false;distance=0;persist();reconcile()}
  function setMuted(value){prefs.muted=value===true;persist();reconcile()}
  function volume(channel,value){if(channel!=="ambient"&&channel!=="effects")return false;if(!Number.isFinite(value))return false;prefs[channel]=clamp(value,0,1);persist();reconcile();return true}
  function setPaused(reason,value){
   if(typeof reason!=="string"||!reason)return false;
   const was=pauses.size;
   if(value)pauses.add(reason);else pauses.delete(reason);
   if(!was&&pauses.size){haltVoices();distance=0}
   reconcile();return true;
  }
  function visibilityChanged(value){hidden=typeof value==="boolean"?value:visibility?.hidden===true;reconcile()}
  const onVisibility=()=>visibilityChanged();
  visibility?.addEventListener?.("visibilitychange",onVisibility);
  function sceneChange(value={}){
   const kind=["street","interior","refuge","silent"].includes(value.kind)?value.kind:"silent";
   const surface=Object.prototype.hasOwnProperty.call(profiles,value.surface)?value.surface:"stone";
   const rain=clamp(finite(value.rain,0),0,1);
   if(scene.kind!==kind||scene.surface!==surface)distance=0;
   scene={kind,surface,rain};reconcile();
  }
  function sound({duration,amp,type,freq,q=0.7,delay=0,attack=0.009}){
   if(!active()||prefs.effects<=0||!graph||!noise||voices.size>=8)return false;
   const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
   const t=context.currentTime+Math.max(0,delay),end=t+duration;
   source.buffer=noise;filter.type=type;filter.frequency.value=freq;filter.Q.value=q;
   source.connect(filter);filter.connect(gain);gain.connect(graph.effects);
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(amp,t+Math.min(duration/3,attack));
   gain.gain.exponentialRampToValueAtTime(0.0001,end);gain.gain.setValueAtTime(0,end+0.005);
   const v={source,filter,gain,stopped:false};voices.add(v);
   source.onended=()=>haltVoice(v);
   const offset=random()*Math.max(0,noise.duration-duration-0.03);
   source.start(t,offset,duration+0.01);return true;
  }
  function step(distanceMeters,speedMetersPerSecond,surface=scene.surface){
   if(!active()||pauses.size||scene.kind==="silent"||prefs.effects<=0||!Number.isFinite(distanceMeters)||!Number.isFinite(speedMetersPerSecond)||distanceMeters<0||distanceMeters>2.5||speedMetersPerSecond<=0){
    distance=0;return 0;
   }
   // Distances come from actual movement after collision in metres. Teleports
   // and a stationary body never accumulate footsteps.
   const p=Object.prototype.hasOwnProperty.call(profiles,surface)?profiles[surface]:profiles.stone,fast=speedMetersPerSecond>=3.15,stride=fast?0.93:0.66;
   distance+=distanceMeters;let count=0;
   while(distance>=stride&&count<2){
    distance-=stride;const variance=0.88+random()*0.22;
    if(sound({duration:p.dur*(fast?0.83:1),amp:p.amp*variance*(fast?1.13:1),type:p.type,freq:p.freq*variance,q:p.q,delay:count*0.09}))count++;
    else{distance=0;break}
   }
   if(count===2&&distance>=stride)distance=0;
   return count;
  }
  function resetMotion(){distance=0}
  function event(name,{intentional=false}={}){
   // Menus pause ambience and incidental sound. Only explicit action feedback
   // may be intentionally permitted by the caller. Hidden/mute overrides both.
   if(!active()||prefs.effects<=0||pauses.size&&!(intentional===true&&pauses.size===1&&pauses.has("menu")))return false;
   if(name==="door"){
    const a=sound({duration:0.21,amp:0.19,type:"lowpass",freq:180,attack:0.012});
    const b=sound({duration:0.095,amp:0.12,type:"bandpass",freq:1350,q:1.1,delay:0.105});return a||b;
   }
   if(name==="dice"){
    const a=sound({duration:0.075,amp:0.09,type:"bandpass",freq:1900,q:1.2});
    const b=sound({duration:0.09,amp:0.07,type:"bandpass",freq:1550,q:1,delay:0.062+random()*0.035});return a||b;
   }
   if(name==="evidence")return sound({duration:0.20,amp:0.09,type:"bandpass",freq:1100,q:0.6,attack:0.025});
   return false;
  }
  async function dispose(){
   disposed=true;unlocked=false;distance=0;haltVoices();haltLoops();
   visibility?.removeEventListener?.("visibilitychange",onVisibility);context?.removeEventListener?.("statechange",reconcile);
   if(graph)for(const n of Object.values(graph))try{n.disconnect()}catch{}
   try{await context?.close?.()}catch{}
   graph=null;context=null;noise=null;
  }
  return Object.freeze({activate,disable,setMuted,volume,setPaused,sceneChange,step,resetMotion,event,visibilityChanged,state,dispose});
 }
 return Object.freeze({create,prefsKey:PREF,defaultSettings:defaults,...create()});
})();
