"use strict";const cp=require("node:child_process");for(const p of ["tools/qa-c25e-memory-opposition.cjs","tools/qa-c25e-memory.cjs"])cp.execFileSync(process.execPath,[p],{stdio:"inherit"});
