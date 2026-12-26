"use strict";const cp=require("node:child_process");for(const path of ["tools/qa-c25d-telepathy-tactics.cjs","tools/qa-c25d-telepathy.cjs"])cp.execFileSync(process.execPath,[path],{stdio:"inherit"});
