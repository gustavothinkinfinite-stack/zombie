const fs=require("fs"),vm=require("vm"),assert=require("assert");
const window={},c=vm.createContext({window});vm.runInContext(fs.readFileSync("vtm-save.js","utf8"),c);
const S=window.VTM_SAVE,clans={Brujah:{}},store={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=v}},key="save";
const valid={version:1,character:{clan:"Brujah",attr:{Destreza:3},skills:{},virtues:{}}};
assert(S.parse(JSON.stringify({version:1,character:{clan:"Brujah"}}),clans));
assert(S.parse(JSON.stringify({...valid,character:{...valid.character,disciplines:null}}),clans));
store.setItem(key+"-backup",JSON.stringify(valid));
for(const k of ["attr","attributes","skills","virtues"])for(const invalid of [null,[],1,"bad"]){
 const broken={...valid,character:{...valid.character,[k]:invalid}};
 const raw=JSON.stringify(broken),backup=store.getItem(key+"-backup");store.setItem(key,raw);
 assert.equal(S.parse(raw,clans),null);assert(S.load(store,key,clans).fromBackup);assert(!S.save(store,key,broken,clans));assert.equal(store.getItem(key),raw);assert.equal(store.getItem(key+"-backup"),backup);
}
console.log("16 invalid attribute/skill/virtue map shapes rejected; legacy absent accepted, backup preserved");
