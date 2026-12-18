# ClawdBot formal verification — slices 01–02

**Status: candidate; no verified receipt yet.**

Source baseline: `403e65721062f4a70cadc47e204258864fd7a3d9` of ClawdBot.
Lean environment: [lean-solana-client at f11302363071717f720c2be8205988d62705264b](https://github.com/Solizardking/lean-solana-client/tree/f11302363071717f720c2be8205988d62705264b), Lean 4.36.0 as pinned in its lean-toolchain file.

## Claims

The abstract specification in [formal/Policy.lean](../formal/Policy.lean) consumes already-normalized Boolean facts. Deny overrides allow; absent allow denies; a failed applicable address guard denies; an empty transaction denies; and every member of an accepted transaction must be permitted. These are properties of the model. They are not universal properties of arbitrary policy documents, raw Solana bytes, external signers, or deployed executables.

The Go conformance test exercises 73 synthetic transaction cases (empty, 8 single-instruction and 64 two-instruction combinations). The expected decision is computed independently in Go; this is finite differential evidence against the abstract specification, not extraction or a universal refinement proof. No changes to production wallet behavior are introduced by this slice.

## Reproduce

With elan, Git and the Go version declared by go.mod installed:

```sh
git clone https://github.com/Solizardking/lean-solana-client.git /tmp/clawd-lean-client
git -C /tmp/clawd-lean-client checkout --detach f11302363071717f720c2be8205988d62705264b
BOT="$PWD"
(cd /tmp/clawd-lean-client && lake env lean -DwarningAsError=true "$BOT/formal/Policy.lean")
go test -count=1 ./pkg/solanapolicy ./pkg/laws
```

The client supplies the pinned toolchain and Lake environment. No client compiler, replay engine, or on-chain verifier is imported or certified by this proof. The separate CI workflow uses the same environment. Review each printed axiom dependency; warnings are errors and the proof must not contain admitted declarations or unapproved axioms. CI results must be bound to the exact source commit and toolchain, not inferred from a branch name.

## Next gates

| Gate | Status on submission |
|---|---|
| Abstract source and conformance tests | Candidate |
| Lean kernel replay | Pending CI |
| Go test execution | Pending CI |
| Universal Go-to-Lean correspondence including parsing and conditions | Pending |
| Wallet/signing boundary and transaction-byte correspondence | Pending |
| AXIOM evidence review | Pending |
| Independent HADES certification | Pending |
| On-chain attestation | Not authorized |

The default policy, individual amount comparisons, full condition matching, address resolution, cumulative spend, external program behavior and all callers need their own coverage before a runtime-wide safety claim. A policy approval is not a transaction authorization or a proof of economic safety.

No keys, RPC calls, trading, signing, broadcasting, or deployments are needed for the checks.

## Slice 02 — cumulative spend cap

[formal/SpendCap.lean](../formal/SpendCap.lean) models a cumulative-spend
ledger over `Nat`: state `{spent, cap}`, invariant `spent <= cap`, a spend
accepted iff `amount <= cap - spent`, and a rejected spend returning the
state exactly unchanged. Its 10 theorems prove invariant preservation,
monotonicity of `spent` (single spend and any sequence), rejected-spend
and zero-spend identity, over-cap rejection regardless of history, cap
constancy, and the headline bound: total accepted spend over any sequence
of attempts starting from zero is at most the cap. Zero `sorry`; axiom
dependencies are only `propext` / `Quot.sound` (or none), printed per
theorem.

The Go mirror is `SpendLedger` in `pkg/solanapolicy/spend_ledger.go`,
checked by `spend_cap_conformance_test.go` over an exhaustive small grid
(caps 0–6, all sequences up to length 3 over amounts 0–7) plus
`uint64`-boundary cases. It is a pure, unwired mirror: it is not connected
to `Evaluate` or any wallet/signing path, and the conformance test is
finite differential evidence, not a refinement proof. The Lean model is
over `Nat`; no `uint64` correspondence is proved.

Reproduce slice 02 the same way as slice 01, adding the second file:

```sh
(cd /tmp/clawd-lean-client && lake env lean -DwarningAsError=true "$BOT/formal/SpendCap.lean")
go test -count=1 ./pkg/solanapolicy ./pkg/laws
```

Coverage map and future slices: [LEAN-REWRITE-MAP.md](LEAN-REWRITE-MAP.md).
