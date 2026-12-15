<div align="center">

<img src="docs/assets/clawdbot-hero.svg" alt="ClawdBot Solana agent runtime" width="100%">

# ClawdBot

**Sovereign Solana agent runtime · $CLAWD · Go · Lean 4**

Research, observe, reason, simulate, and verify before execution.

[Solana Clawd](https://github.com/x402agent/solana-clawd) · [Lean Solana Client](https://github.com/Solizardking/lean-solana-client) · [Verification](docs/FORMAL-VERIFICATION.md) · [Security](SECURITY.md) · [Migration](MIGRATE.md)

</div>

## What ClawdBot is

ClawdBot is a Solana-first Go agent runtime with model providers, an OODA loop, market and wallet-policy modules, agent identity, a web console, and local memory. Its six-law constitution describes intended behavior; it is not itself a machine-checked enforcement mechanism.

The verification foundation uses the Lean toolchain pinned by our research client to specify wallet-policy decision semantics. The long-term goal is independently checkable evidence for individual runtime properties, not a blanket claim that the agent is safe or that its trades are profitable.

## Architecture

| Layer | Repository surface | Evidence scope |
|---|---|---|
| Agent and reasoning | `pkg/agent`, `pkg/providers`, `pkg/ooda` | Runtime implementation; full correctness unproved |
| Market and strategies | `pkg/solana`, `pkg/strategy`, `pkg/trading` | Implementations and existing tests; not a profitability guarantee |
| Authorization | `pkg/solanapolicy`, `pkg/laws` | First abstract proof candidate and finite Go conformance tests |
| Identity and memory | `pkg/identity`, `pkg/dna`, `pkg/memory` | Further verification targets |
| Verification | `formal/`, `docs/FORMAL-VERIFICATION.md` | Pinned Lean client checkout, proof source, CI evidence |
| AXIOM / HADES | External review and evidence systems | Proposed integration; not certified |

## Start from source

Use this repository rather than an unverified remote installer. Review the configuration and migration steps before running anything that imports credentials or modifies your existing home directory.

```sh
git clone https://github.com/Solizardking/clawd-bot.git
cd clawd-bot
go test ./pkg/solanapolicy ./pkg/laws
go build -o /tmp/clawdbot ./cmd/clawdbot
/tmp/clawdbot version
```

The Go module retains its existing import path for compatibility. The binary is `clawdbot`; the documented home is `~/.clawdbot`. See [migration](MIGRATE.md) for existing installations. Paper simulation is distinct from signing or broadcasting; do not enable live execution for verification work.

## Formal verification

The first slice models the effect of already-matched ALLOW and DENY rules and the transaction-level conjunction of instruction decisions. It is designed to establish deny precedence, default denial, rejection of empty transactions, rejection when an applicable address guard fails, and the necessity of each instruction being permitted.

Run the candidate in the pinned Lean Solana Client environment following [the verification runbook](docs/FORMAL-VERIFICATION.md). The Go suite checks finite synthetic inputs against the same abstract decision logic. Neither a successful test suite nor a checked abstract model establishes correspondence to all Go executions, transaction decoding, RPC integrity, or on-chain execution.

**Status:** proof candidate and conformance suite; kernel and CI evidence must be checked at the exact commit before claiming a pass. No AXIOM or HADES certificate is claimed.

## Constitution and operational boundaries

- [Constitution](CONSTITUTION.md), [six laws](six-laws.md), [three laws](three-laws.md), and [identity](IDENTITY.md).
- [Security](SECURITY.md): report suspected issues responsibly. Never commit credentials or private keys.
- Verification uses synthetic requests and local checks; no wallet, signing, live trades, or mainnet deployment is required.
- A missing or failed verification receipt is not authorization to act.

## Documentation

[Previous detailed README](https://github.com/Solizardking/clawd-bot/blob/403e65721062f4a70cadc47e204258864fd7a3d9/README.md) preserves the prior CLI reference, integration notes, hardware guides, historical acknowledgments, and installer caveats. Those historical claims are not newly validated by this rewrite.

[Migration](MIGRATE.md) · [Release readiness](OPEN_SOURCE_READINESS.md) · [License](LICENSE)

Existing license and attribution are unchanged.

## Native Lean bridge (candidate)

[Phase 2a](docs/LEAN-NATIVE-BRIDGE.md) uses the reusable Lean client action for offline unsigned message parity. CI is pending; production execution remains unchanged.
