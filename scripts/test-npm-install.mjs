import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,existsSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
const root=process.cwd(),tmp=mkdtempSync(join(tmpdir(),"clawd-pack-"));
const env={...process.env,HOME:join(tmp,"home"),npm_config_cache:join(tmp,"cache"),npm_config_audit:"false",npm_config_fund:"false"};
mkdirSync(env.HOME);
function run(cmd,args,cwd=tmp){const r=spawnSync(cmd,args,{cwd,env,encoding:"utf8",timeout:120000});assert.equal(r.status,0,r.stderr+"\n"+r.stdout+"\n"+r.error);return r.stdout;}
try{
  const pack=(name)=>{const [p]=JSON.parse(run("npm",["pack","--json","--ignore-scripts","--pack-destination",tmp],resolve(root,"packages",name)));return {tar:join(tmp,p.filename),files:p.files.map(f=>f.path)};};
  const installer=pack("clawdbot-install"),launcher=pack("clawd-bot");
  for(const f of ["LICENSE","LICENSE.CLAWD","LICENSE-BOUNDARY.md","lib/source-install.mjs"])assert(installer.files.includes(f),f);
  assert(launcher.files.includes("LICENSE"));
  for(const p of [installer,launcher])assert(p.files.every(f=>!f.includes(".env")&&!f.endsWith(".tgz")));
  const runBin=(p,bin,...args)=>run("npm",["exec","--offline","--yes","--package="+p.tar,"--",bin,...args]);
  for(const bin of ["clawdbot-install","install-clawdbot"]){const p=JSON.parse(runBin(installer,bin,"--dry-run"));assert.equal(p.repo,"https://github.com/Solizardking/clawd-bot.git");assert.equal(p.fundingRequested,false);}
  for(const bin of ["clawd-bot","clawdbot-desktop"])assert.match(runBin(launcher,bin,"--help"),/clawd-bot v/);
  assert(!existsSync(join(env.HOME,".clawdbot")));
  const project=join(tmp,"project");mkdirSync(project);writeFileSync(join(project,"package.json"),'{"name":"clawd-pack-test","version":"1.0.0","private":true}');
  run("npm",["install","--offline","--ignore-scripts",installer.tar,launcher.tar],project);
  assert.match(run("npm",["exec","--offline","--","clawd-bot","--version"],project),/1\.0\.1-rc\.1/);
  assert.equal(JSON.parse(run("npm",["exec","--offline","--","clawdbot-install","--dry-run"],project)).fundingRequested,false);
  console.log("PASS: tarballs, four aliases, clean-home one-shot dry-run, package license files");
}finally{rmSync(tmp,{recursive:true,force:true});}
