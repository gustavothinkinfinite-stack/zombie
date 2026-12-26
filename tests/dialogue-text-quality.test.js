"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
for(const name of ["vtm-game.js","vtm-story.js","vtm-elizabeth.js","vtm-conspiracy.js","vtm-tactics-ui.js","vtm-story-ui.js","vtm-politics-ui.js","vtm-city-consequences.js"]){const code=fs.readFileSync(path.join(__dirname,"..",name),"utf8");assert.ok(!code.includes("\\\\n"),name+" contains a literal newline escape in user-facing dialogue");}
console.log("OK: ocho módulos de diálogo sin escapes de salto literal.");
