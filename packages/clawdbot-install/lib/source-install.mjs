// New original CLAWD module: noncommercial evaluation only. See ../LICENSE.CLAWD.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, mkdtempSync, copyFileSync, chmodSync, renameSync, rmSync, lstatSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function run(cmd, args, options = {}) {
  const result = spawnSync(cmd, args, { stdio: "inherit", ...options });
  if (result.error || result.status !== 0) throw new Error(cmd + " failed: " + (result.error?.message ?? result.status));
  return result.stdout;
}
async function digest(path) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("hex");
}
export async function installSource(plan) {
  if (!["linux", "darwin"].includes(plan.platform) || !["x64", "arm64"].includes(plan.arch)) throw new Error("Supported: Linux/macOS x64 or arm64");
  if (!/^[0-9a-f]{40}$/.test(plan.ref)) throw new Error("Full source commit SHA required");
  if (plan.repo !== "https://github.com/Solizardking/clawd-bot.git") throw new Error("Unexpected runtime repository");
  const work = mkdtempSync(join(tmpdir(), "clawdbot-source-"));
  let stage;
  try {
    run("git", ["init", "--quiet", work]);
    run("git", ["-C", work, "remote", "add", "origin", plan.repo]);
    run("git", ["-C", work, "fetch", "--depth=1", "origin", plan.ref]);
    run("git", ["-C", work, "checkout", "--quiet", "--detach", "FETCH_HEAD"]);
    const head = run("git", ["-C", work, "rev-parse", "HEAD"], {encoding:"utf8",stdio:["ignore","pipe","inherit"]}).trim();
    if (head !== plan.ref) throw new Error("Source commit mismatch");
    run("go", ["version"]);
    const binary = join(work, "clawdbot-built");
    run("go", ["build", "-mod=readonly", "-buildvcs=false", "-trimpath", "-o", binary, "./cmd/clawdbot"], {cwd:work,env:{...process.env,GOWORK:"off"}});
    const sha256 = await digest(binary);
    mkdirSync(plan.binDir, {recursive:true});
    const target = join(plan.binDir, "clawdbot");
    let present = false;
    try {
      const stat = lstatSync(target);
      if (!stat.isFile() || stat.isSymbolicLink()) throw new Error("Refusing to replace nonregular executable");
      present = true;
    } catch (e) { if (e.code !== "ENOENT") throw e; }
    if (present && await digest(target) === sha256) return {target,sha256,sourceCommit:head,unchanged:true};
    if (present && !plan.replace) throw new Error("Existing executable differs; rerun with --replace after review");
    stage = mkdtempSync(join(plan.binDir, ".clawdbot-install-"));
    const staged = join(stage,"clawdbot");
    copyFileSync(binary,staged);
    chmodSync(staged,0o755);
    if (!present && existsSync(target)) throw new Error("Target appeared during install; retry after review");
    renameSync(staged,target);
    return {target,sha256,sourceCommit:head,unchanged:false};
  } finally {
    if(stage) rmSync(stage,{recursive:true,force:true});
    rmSync(work,{recursive:true,force:true});
  }
}
