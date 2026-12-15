import {test} from "node:test";
import assert from "node:assert/strict";
import {parseArgs,resolveInstallPlan,SOURCE_COMMIT,SOURCE_REPO} from "../lib/plan.mjs";
import {buildPlan} from "../lib/install.mjs";
test("safe pinned source",()=>{const p=buildPlan({home:"/tmp/fake-home",dryRun:true});assert.equal(p.repo,SOURCE_REPO);assert.equal(p.ref,SOURCE_COMMIT);assert.equal(p.binDir,"/tmp/fake-home/.local/bin");assert.equal(p.dryRun,true);for(const f of ["walletInitialization","fundingRequested","sidecars","agentStarted"])assert.equal(p[f],false);});
test("explicit replace and path",()=>{const p=resolveInstallPlan(parseArgs(["--replace","--bin-dir","/tmp/clawd"]));assert.equal(p.replace,true);assert.equal(p.binDir,"/tmp/clawd");});
test("reject unsafe and ambiguous legacy options",()=>{for(const args of [["--complete"],["--url","https://example.com"],["--ref"],["--ref","main"]])assert.throws(()=>resolveInstallPlan(parseArgs(args)));});
