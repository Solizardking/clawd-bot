// MIT: pure install plan. No network, shell execution or filesystem mutation.
import { homedir } from "node:os";
import { resolve, join } from "node:path";
export const SOURCE_REPO = "https://github.com/Solizardking/clawd-bot.git";
export const SOURCE_COMMIT = "0348fbce22ca325bebaf6538b05b528a7874d834";
export function resolveOs(platform) { return platform === "win32" ? "windows" : platform; }
export function resolveArch(arch) { return arch === "x64" || arch === "x86_64" ? "amd64" : arch === "aarch64" ? "arm64" : arch; }
export function resolveInstallPlan(opts={}) {
  const home = opts.home ?? homedir();
  const platform = opts.platform ?? process.platform;
  const arch = opts.arch ?? process.arch;
  const ref = opts.ref ?? SOURCE_COMMIT;
  if (!/^[0-9a-f]{40}$/.test(ref)) throw new Error("--ref must be a full lowercase commit SHA");
  return {package:"clawdbot-install",platform,arch,os:resolveOs(platform),installArch:resolveArch(arch),repo:SOURCE_REPO,ref,binDir:resolve(opts.binDir ?? join(home,".local","bin")),replace:opts.replace===true,mode:"source-build",walletInitialization:false,fundingRequested:false,sidecars:false,agentStarted:false};
}
export function parseArgs(argv) {
  const opts={};
  for(let i=0;i<argv.length;i++){
    const arg=argv[i];
    if(["--help","-h"].includes(arg)) opts.help=true;
    else if(["--version","-V"].includes(arg)) opts.version=true;
    else if(["--dry-run","--json","-n"].includes(arg)) opts.dryRun=true;
    else if(arg==="--replace") opts.replace=true;
    else if(arg==="--bin-dir"||arg==="--ref"){
      if(!argv[i+1]||argv[i+1].startsWith("-")) throw new Error("Missing value for "+arg);
      opts[arg==="--ref"?"ref":"binDir"]=argv[++i];
    } else if(arg!=="install"&&arg!=="oneshot") throw new Error("Unsupported option "+arg+"; legacy full-stack/edge modes are not enabled");
  }
  if(process.env.CLAWDBOT_INSTALL_DRY_RUN==="1") opts.dryRun=true;
  return opts;
}
