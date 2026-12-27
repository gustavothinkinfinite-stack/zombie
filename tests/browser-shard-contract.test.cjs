"use strict";
const cp=require("node:child_process"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),assert=require("node:assert/strict");
const manifest=JSON.parse(fs.readFileSync("tools/browser-probe-shards.json","utf8")),dir=fs.mkdtempSync(path.join(os.tmpdir(),"shard-contract-")),runner=path.resolve("tools/run-browser-shard.cjs"),env={...process.env,DEMO_REVISION:"revision",GITHUB_RUN_ID:"run",GITHUB_RUN_ATTEMPT:"1"};
function run(args){return cp.spawnSync(process.execPath,[runner,...args],{cwd:dir,encoding:"utf8",env});}
try{
 assert.equal(run(["--check"]).status,0);
 const reports={};for(const [group,list] of Object.entries(manifest.groups)){const r={schema:1,group,referenceCount:Object.values(manifest.groups).flat().length,checkout:"checkout",head:"revision",runId:"run",attempt:"1",wallMilliseconds:10,ok:true,results:list.map(probe=>({probe,exit:0,milliseconds:1}))};reports[group]=r;fs.writeFileSync(path.join(dir,"shard-result-"+group+".json"),JSON.stringify(r));}
 assert.equal(run(["--aggregate",dir]).status,0);
 const bad={...reports.g2,checkout:"different"};fs.writeFileSync(path.join(dir,"shard-result-g2.json"),JSON.stringify(bad));assert.notEqual(run(["--aggregate",dir]).status,0);
 fs.writeFileSync(path.join(dir,"shard-result-g2.json"),JSON.stringify({...reports.g2,results:reports.g2.results.slice(1)}));assert.notEqual(run(["--aggregate",dir]).status,0);
 fs.writeFileSync(path.join(dir,"shard-result-g2.json"),JSON.stringify({...reports.g2,ok:false}));assert.notEqual(run(["--aggregate",dir]).status,0);
 fs.rmSync(path.join(dir,"shard-result-g2.json"));assert.notEqual(run(["--aggregate",dir]).status,0);
 console.log("SHARD CONTRACT PASS: exact full probe partition and fail-closed aggregation, missing/truncated/failed/mixed-checkout reports rejected.");
}finally{fs.rmSync(dir,{recursive:true,force:true});}
