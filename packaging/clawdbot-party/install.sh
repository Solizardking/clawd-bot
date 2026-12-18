#!/bin/sh
# ClawdBot one-line installer — intended home: https://clawdbot.party/install.sh
#
# What this does, and nothing else:
#   1. checks that Node.js >= 20 is available;
#   2. runs the published `clawdbot-install` npm installer, which builds
#      the pinned ClawdBot CLI from Solizardking/clawd-bot and installs
#      only the binary.
# It creates no wallet, requests no funds, and starts no agent.
#
# Usage:
#   curl -fsSL https://clawdbot.party/install.sh | sh -s -- --dry-run
#   curl -fsSL https://clawdbot.party/install.sh | sh
# Any extra arguments are passed through to clawdbot-install
# (e.g. --bin-dir PATH, --replace). Inspect before piping to a shell:
#   curl -fsSL https://clawdbot.party/install.sh -o install.sh && less install.sh
set -eu

INSTALLER_PACKAGE="clawdbot-install@1.0.4-rc.2"

if ! command -v node >/dev/null 2>&1; then
  echo "clawdbot: Node.js >= 20 is required but was not found in PATH." >&2
  echo "Install Node 22 (recommended) from https://nodejs.org and re-run." >&2
  exit 1
fi

NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
case "$NODE_MAJOR" in
  ''|*[!0-9]*)
    echo "clawdbot: could not determine Node.js version." >&2
    exit 1
    ;;
esac
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "clawdbot: Node.js >= 20 is required (found $(node --version))." >&2
  exit 1
fi

if ! command -v npx >/dev/null 2>&1; then
  echo "clawdbot: npx is required but was not found in PATH." >&2
  exit 1
fi

echo "clawdbot: running $INSTALLER_PACKAGE (builds the pinned CLI from Solizardking/clawd-bot)"
echo "clawdbot: no wallet will be created, no funds requested, no agent started."
exec npx --yes "$INSTALLER_PACKAGE" "$@"
