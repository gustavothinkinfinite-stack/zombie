"use strict";
const path=require("node:path"),assert=require("node:assert/strict");
const {verify}=require("../tools/verify-rework.cjs");
const report=verify(path.resolve(__dirname,".."));
assert.equal(report.canonDistricts,8);
assert.ok(report.verifiedRoutes>=32);
console.log("OK: contrato integrado — "+JSON.stringify(report));
