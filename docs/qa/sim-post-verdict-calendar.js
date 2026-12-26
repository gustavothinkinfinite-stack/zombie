const vm=require("vm"),fs=require("fs"),assert=require("assert");
const w={};vm.runInNewContext(fs.readFileSync("vtm-arcs.js","utf8"),{window:w});const A=w.VTM_ARCS;
const schedules=A.schedules;
function phase(min){return min<720?min+1440:min}
function show(min){return String(Math.floor(min/60)).padStart(2,"0")+":"+String(min%60).padStart(2,"0")}
function timeLeft(npc,min){const s=schedules[npc],p=phase(min),end=(s.end<=s.start?s.end+24:s.end)*60;return end-p}
function probability(pool,diff){let map={0:1};for(let i=0;i<pool;i++){let next={};for(const [v,p] of Object.entries(map)){const n=+v;for(const [d,ch] of [[-1,.1],[0,(diff-2)/10],[1,(11-diff)/10]])next[n+d]=(next[n+d]||0)+p*ch;}map=next;}return Object.entries(map).filter(([v])=>+v>0).reduce((a,[v,p])=>a+p,0)}
const routes={
 R1R2:[["lucien",20],["dupont",25],["lucien",20]],
 R1R3:[["lucien",20],["isabelle",20],["isabelle",20]],
 R2R3:[["dupont",25],["isabelle",20],["isabelle",20]],
 T1T2:[["ingrid",20],["archivista",25],["ingrid",20]],
 T1T3:[["ingrid",20],["dupont",25],["ingrid",20]],
 T2T3:[["archivista",20],["dupont",25],["archivista",20]]
};
function sim(route,start,extra=0,failFirst=false){
 let night=1,minute=start,elapsed=0,travel=0,wait=0,actions=0,events=[],previous=null;
 function advance(amount){elapsed+=amount;minute=(minute+amount)%1440;if(minute>=360&&minute<1080){night++;minute=1200;}}
 function move(npc){if(previous===npc)return;const n=(previous?25:17)+extra;advance(n);travel+=n;previous=npc}
 function ensure(npc,cost){if(A.presence(npc,{night,minutes:minute})&&timeLeft(npc,minute)>=cost)return;
  if(!A.presence(npc,{night,minutes:minute})){const p=A.waitPlan(npc,{night,minutes:minute});if(p.nextNight)night++;wait+=p.minutes;elapsed+=p.minutes;minute=p.target;return}
  const p=phase(minute),target=schedules[npc].start*60;const n=target+1440-p;night++;wait+=n;elapsed+=n;minute=target;
 }
 let first=true;
 for(const [npc,cost] of routes[route]){move(npc);ensure(npc,cost);
  assert(A.presence(npc,{night,minutes:minute}));assert(timeLeft(npc,minute)>=cost);
  const n=night,t=minute;advance(cost);actions+=cost;events.push({npc,night:n,at:show(t),cost});
  if(first&&failFirst){const p=phase(minute),target=schedules[npc].start*60,delta=target+1440-p;night++;minute=target;wait+=delta;elapsed+=delta;advance(cost);actions+=cost;events.push({npc,night,at:show(target),cost,retry:true})}first=false;
 }
 return {route,start:show(start),extra,failFirst,nights:night,end:show(minute),actions,travel,wait,calendar:elapsed,ghoulVitae:0,vampireVitae:night-1,events}
}
const results=[];for(const route of Object.keys(routes))for(const start of [1215,1425,165])for(const extra of [0,15])for(const failure of [false,true])results.push(sim(route,start,extra,failure));
assert.equal(results.length,72);assert(results.every(v=>v.ghoulVitae===0));
for(const start of ["20:15","23:45","02:45"]){const subset=results.filter(x=>x.start===start&&!x.failFirst);console.log(start,JSON.stringify({nights:[Math.min(...subset.map(x=>x.nights)),Math.max(...subset.map(x=>x.nights))],active:[Math.min(...subset.map(x=>x.actions+x.travel)),Math.max(...subset.map(x=>x.actions+x.travel))],wait:[Math.min(...subset.map(x=>x.wait)),Math.max(...subset.map(x=>x.wait))]}))}
const failed=results.filter(x=>x.failFirst);console.log("firstFail",Math.min(...failed.map(x=>x.nights)),Math.max(...failed.map(x=>x.nights)),Math.min(...failed.map(x=>x.actions+x.travel)),Math.max(...failed.map(x=>x.actions+x.travel)));
for(const pool of [3,4,5,6,8])console.log("pool",pool,"dif6",probability(pool,6).toFixed(3),"dif7",probability(pool,7).toFixed(3));
for(const route of Object.keys(routes))console.log(JSON.stringify(results.find(x=>x.route===route&&x.start==="20:15"&&!x.extra&&!x.failFirst)));
