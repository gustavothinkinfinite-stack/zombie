const vm=require("vm"),fs=require("fs"),assert=require("assert");
function env(prefix){const c=vm.createContext({window:{}});for(const x of ["vtm-save.js","vtm-vitae.js","vtm-mechanics.js","vtm-economy.js"])vm.runInContext(fs.readFileSync(prefix+x,"utf8"),c);return c.window;}
const old=env("old_"),now=env("new_"),storage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=v}},clans={Brujah:{}},key="test";
let g={version:1,character:{clan:"Brujah",willpower:5,humanity:6,backgrounds:{Recursos:2}},clock:{night:2},embraced:true,scene:"venue",venue:"stjuly",mechanics:{blood:4,will:3,health:7}};
old.VTM_VITAE.init(g);old.VTM_ECONOMY.init(g);assert(old.VTM_MECHANICS.huntResult(g,{success:true,net:2}));assert.equal(g.mechanics.blood,6);
old.VTM_SAVE.save(storage,key,g,clans);g=now.VTM_SAVE.load(storage,key,clans).game;
assert.equal(now.VTM_MECHANICS.huntResult(g,{success:true,net:2},"normal"),null);assert.equal(g.mechanics.blood,6);
const cash=g.economy.cash;g.clock.night++;now.VTM_MECHANICS.nextNight(g);now.VTM_ECONOMY.nextNight(g);assert.equal(g.mechanics.blood,5);assert.equal(g.mechanics.will,4);assert.equal(g.economy.cash,cash+16);
now.VTM_SAVE.save(storage,key,g,clans);g=now.VTM_SAVE.load(storage,key,clans).game;now.VTM_MECHANICS.nextNight(g);now.VTM_ECONOMY.nextNight(g);assert.equal(g.mechanics.blood,5);assert.equal(g.mechanics.will,4);assert.equal(g.economy.cash,cash+16);console.log("XXVI→C11 hunt limit and nightly blood/will/income persisted exactly once");