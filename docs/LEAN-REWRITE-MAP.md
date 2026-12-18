# ClawdBot Lean rewrite map

How the Go runtime maps onto the Lean 4 formal model, slice by slice, in
the pattern of solanaOS-lean / lean-solana-client: abstract models with
proved theorems, finite Go conformance tests, and explicit claim ceilings.
A proved theorem here is a property of the abstract model — never, by
itself, a proof about the Go evaluator, transaction decoding, RPC
integrity, or a deployed binary.

Baseline: `30ce83ef47a4574a7eb24eb9c6c09f3f5c08c57c` of
Solizardking/clawd-bot. Lean 4.36.0 (the lean-solana-client pin).
Reproduce commands live in [FORMAL-VERIFICATION.md](FORMAL-VERIFICATION.md).

## Modeled

| Slice | Lean | Go mirror | Properties proved |
|---|---|---|---|
| 01 — authorization decisions | `formal/Policy.lean` (8 theorems) | `pkg/solanapolicy/formal_conformance_test.go` (73 cases) | Deny precedence, default deny, address-block denial, empty-transaction denial, every member of an accepted transaction is permitted |
| 02 — cumulative spend cap | `formal/SpendCap.lean` (10 theorems) | `pkg/solanapolicy/spend_ledger.go` + `spend_cap_conformance_test.go` (exhaustive small grid) | Invariant `spent <= cap` preserved, monotonicity, rejected spend = identity, zero spend = identity, over-cap spend always rejected, total accepted spend over any sequence `<= cap` |

Both files are zero-`sorry`; every theorem carries a `#print axioms`
audit (dependencies are only `propext` / `Quot.sound`, or none).

Slice 02's Go `SpendLedger` is a pure mirror and is deliberately **not**
wired into `Evaluate` or any wallet/signing path. Wiring a cumulative cap
into production authorization is a separate reviewed step.

## Partially modeled (Go exists, Lean covers only the skeleton)

- `pkg/solanapolicy` (`policy.go`, `evaluate.go`, `defaults.go`): full
  condition matching (field sources, operators, `Transfer.lamports`,
  `TransferChecked.amount`), ALT fail-closed handling and `OverrideRisk`
  are unmodeled. Per-instruction amount caps exist as rules
  (`DefaultMaxSOLLamports`, `DefaultMaxUSDCAmount`); slice 02 models the
  cumulative ledger such caps would feed, not the rule matching itself.

## Unmodeled surfaces (candidate future slices, in rough priority order)

1. `pkg/dna` — Agent DNA / lineage: law-hash or lineage mismatch implies
   no inherited authority (spawn-invariance).
2. `pkg/laws` — six-law set integrity (exactly 6 laws, 3 on-chain /
   3 off-chain, unique non-empty IDs) and trust-level transition gating
   (Observer -> Dry-Run -> Delegated -> Autonomous -> Sovereign, no
   skipping, no self-promotion).
3. `pkg/identity` — canonical-document manifest completeness.
4. `pkg/memory` (`memory.go`, `vault.go`) — memory/vault state
   transitions.
5. Everything else in `pkg/` (agent, ooda, providers, solana, strategy,
   trading, wallet, privy, keyvault, mcp, ...) is runtime implementation
   with no formal model. `pkg/leanbridge` is the existing Lean-bridge seam
   (see [LEAN-NATIVE-BRIDGE.md](LEAN-NATIVE-BRIDGE.md)).

## Claim ceiling

Abstract-model properties plus finite differential tests. No
Go-to-Lean refinement proof, no `uint64` correspondence proof (the Lean
model is over `Nat`; the Go ledger decides acceptance against
`cap - spent` so it cannot overflow, and the conformance test checks the
`uint64` boundary), no deployed-binary or on-chain claim, and no AXIOM /
HADES certification.
