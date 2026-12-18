# clawdbot-install

One-shot CLI installer for the Solana-native ClawdBot runtime. Linux/macOS x64 or arm64; Node 20+ (22 recommended), Git and Go 1.26.4 or a compatible toolchain required. Downloads the pinned source from Solizardking/clawd-bot, builds the Go executable and installs only the binary. No wallet creation, funding requests, automatic agent start, edge installer or sidecar setup.

## One-line install (clawdbot.party)

```sh
curl -fsSL https://clawdbot.party/install.sh | sh -s -- --dry-run
curl -fsSL https://clawdbot.party/install.sh | sh
```

The script (draft source: `packaging/clawdbot-party/install.sh` in the
repository) only checks for Node 20+ and runs this npm installer; it
creates no wallet, requests no funds and starts no agent. Serving it at
clawdbot.party/install.sh is a separate deploy step — see
`packaging/clawdbot-party/README.md`.

## Registry commands (after this candidate is published)

```sh
npx --yes clawdbot-install@1.0.4-rc.2 --dry-run
npx --yes clawdbot-install@1.0.4-rc.2
export PATH="$HOME/.local/bin:$PATH"
clawdbot version
```

Existing executable replacement requires --replace; inspect the source and dry-run first. Options: --bin-dir PATH, --ref FULL_SHA, --replace, --dry-run, --version, --help. Legacy --complete and edge URL flags are intentionally unsupported; the old installer can request funding and is not equivalent to this CLI-only installer.

## From source without a registry release

```sh
git clone https://github.com/Solizardking/clawd-bot.git
cd clawd-bot/packages/clawdbot-install
npm test
npm pack
npm exec --yes --package=./clawdbot-install-1.0.4-rc.2.tgz -- clawdbot-install --dry-run
npm exec --yes --package=./clawdbot-install-1.0.4-rc.2.tgz -- clawdbot-install
```

The source commit and local executable digest in the receipt are not an independent reproducible-build or formal verification certificate. This package uses mixed license terms: MIT for existing code and CLAWD noncommercial evaluation terms for the newly marked source installer. See LICENSE-BOUNDARY.md, LICENSE and LICENSE.CLAWD. Registry publication and full install evidence remain pending.
