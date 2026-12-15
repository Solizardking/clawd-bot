# clawd-bot

npm launcher for the ClawdBot Go runtime. The launcher does not contain the native executable. Install it separately using the reviewed clawdbot-install package; npm registry commands below require the candidate versions to be published.

```sh
npx --yes clawdbot-install@1.0.4-rc.1 --dry-run
npx --yes clawdbot-install@1.0.4-rc.1
export PATH="$HOME/.local/bin:$PATH"
npx --yes clawd-bot@1.0.1-rc.1 version
```

Run `npx --yes clawd-bot@1.0.1-rc.1 --help` for launcher help, or `npx --yes clawd-bot@1.0.1-rc.1 desktop` explicitly for the desktop. Do not enable signing or trading merely to test installation. Source: https://github.com/Solizardking/clawd-bot. The launcher remains MIT; the separate installer has its own license boundaries.
