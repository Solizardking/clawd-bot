// MIT: CLI wrapper for the separately licensed source-build module.
import { readFileSync } from "node:fs";
import { parseArgs, resolveInstallPlan } from "./plan.mjs";
import { installSource } from "./source-install.mjs";
export function readPackageVersion(){return JSON.parse(readFileSync(new URL("../package.json",import.meta.url),"utf8")).version;}
export function buildPlan(opts={}){return {...resolveInstallPlan(opts),version:readPackageVersion(),dryRun:opts.dryRun===true};}
export async function main(argv=process.argv.slice(2)){
  try {
    const opts=parseArgs(argv);
    if(opts.help){console.log("clawdbot-install v"+readPackageVersion()+"\nUsage: clawdbot-install [--dry-run] [--bin-dir PATH] [--ref FULL_SHA] [--replace]\nRequires Git and Go. Installs CLI only; no wallets, funding, sidecars or agent startup.");return;}
    if(opts.version){console.log(readPackageVersion());return;}
    const plan=buildPlan(opts);
    if(opts.dryRun){console.log(JSON.stringify(plan,null,2));return;}
    const receipt=await installSource(plan);
    console.log(JSON.stringify({schema:"clawd/source-install/v1",...receipt,walletInitialized:false,fundingRequested:false,formallyVerified:false},null,2));
  } catch(e){console.error("[clawdbot-install] "+e.message);process.exitCode=1;}
}
export {parseArgs,resolveInstallPlan} from "./plan.mjs";
