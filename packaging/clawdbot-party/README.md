# clawdbot.party install surface (draft — not deployed)

`install.sh` in this directory is the draft source for
`https://clawdbot.party/install.sh`. It checks for Node >= 20 and runs the
`clawdbot-install` npm installer (the canonical npm name — the bare
`clawdbot` package on npm belongs to a third party and must not be used).
It creates no wallet, requests no funds, and starts no agent;
`--dry-run` and other installer flags pass through.

## Serving plan (separate deploy step, not done here)

clawdbot.party is a Render-hosted SPA. As of 2026-12-18,
`GET /install.sh` returns a 401 Privy JSON response from the app
catch-all, not a script. To go live, the host needs a static-file route
for exactly `/install.sh` ahead of the SPA/Privy fallback:

- serve this file verbatim, `Content-Type: text/x-shellscript`,
  no auth, no redirect to a login page;
- keep the pinned installer version in the script in lockstep with
  `packages/clawdbot-install/package.json` on each release;
- verify after deploy with `curl -fsSL https://clawdbot.party/install.sh`
  (must return the script, byte-identical) and a `--dry-run` pass.

Publishing `clawdbot-install` to npm and deploying this route are both
maintainer steps; nothing in this directory changes the live site.
