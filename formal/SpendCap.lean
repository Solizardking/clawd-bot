/-
  ClawdBot Lean rewrite — Slice 02: cumulative spend cap.

  Abstract model of a cumulative-spend ledger, next to slice 01
  (`formal/Policy.lean`). Kernel-checked with Lean 4.36.0 (the
  lean-solana-client pin); see docs/FORMAL-VERIFICATION.md for the
  reproduce commands and docs/LEAN-REWRITE-MAP.md for coverage.

  Claim ceiling: properties of this abstract `Nat` model only. Nothing here
  proves correspondence to the Go evaluator, `uint64` arithmetic, transaction
  decoding, RPC integrity, or any deployed binary. The Go `SpendLedger` in
  `pkg/solanapolicy` is a pure, unwired mirror checked by finite conformance
  tests; it is not a refinement proof and is not connected to any
  wallet/signing path.
-/

namespace ClawdBot.SpendCap

/-- A cumulative-spend ledger: how much has been spent against a fixed cap. -/
structure Ledger where
  spent : Nat
  cap : Nat
deriving DecidableEq, Repr

/-- The ledger invariant: cumulative spend never exceeds the cap. -/
def Valid (s : Ledger) : Prop :=
  s.spent ≤ s.cap

/-- Attempt one spend. Accepted iff the amount fits in the remaining budget;
    a rejected spend returns the state exactly unchanged. -/
def spend (s : Ledger) (amount : Nat) : Ledger :=
  if amount ≤ s.cap - s.spent then
    { s with spent := s.spent + amount }
  else
    s

/-- Run a sequence of spend attempts, in order. -/
def run : Ledger → List Nat → Ledger
  | s, [] => s
  | s, amount :: rest => run (spend s amount) rest

theorem spend_cap (s : Ledger) (amount : Nat) :
    (spend s amount).cap = s.cap := by
  unfold spend
  split <;> rfl

/-- An accepted-or-rejected spend preserves the invariant. -/
theorem spend_valid {s : Ledger} (h : Valid s) (amount : Nat) :
    Valid (spend s amount) := by
  by_cases hfit : amount ≤ s.cap - s.spent
  · have : spend s amount = { s with spent := s.spent + amount } := by
      simp [spend, hfit]
    rw [this]
    show s.spent + amount ≤ s.cap
    unfold Valid at h
    omega
  · have : spend s amount = s := by simp [spend, hfit]
    rw [this]
    exact h

/-- Spend is monotone: cumulative spend never decreases. -/
theorem spend_monotone (s : Ledger) (amount : Nat) :
    s.spent ≤ (spend s amount).spent := by
  unfold spend
  split
  · simp only
    omega
  · exact Nat.le_refl _

/-- A rejected spend leaves the state exactly unchanged. -/
theorem spend_rejected {s : Ledger} {amount : Nat}
    (h : ¬ amount ≤ s.cap - s.spent) :
    spend s amount = s := by
  simp [spend, h]

/-- A zero-amount spend is the identity. -/
theorem spend_zero (s : Ledger) :
    spend s 0 = s := by
  cases s
  simp [spend]

/-- A single spend larger than the whole cap is always rejected,
    regardless of history. -/
theorem spend_over_cap_rejected {s : Ledger} {amount : Nat}
    (h : s.cap < amount) :
    spend s amount = s := by
  apply spend_rejected
  omega

/-- Any accepted sequence preserves the invariant. -/
theorem run_valid {s : Ledger} (h : Valid s) (amounts : List Nat) :
    Valid (run s amounts) := by
  induction amounts generalizing s with
  | nil => exact h
  | cons amount rest ih => exact ih (spend_valid h amount)

/-- Cumulative spend is monotone across any sequence. -/
theorem run_monotone (s : Ledger) (amounts : List Nat) :
    s.spent ≤ (run s amounts).spent := by
  induction amounts generalizing s with
  | nil => exact Nat.le_refl _
  | cons amount rest ih =>
      exact Nat.le_trans (spend_monotone s amount) (ih (s := spend s amount))

/-- The cap never changes across a sequence. -/
theorem run_cap (s : Ledger) (amounts : List Nat) :
    (run s amounts).cap = s.cap := by
  induction amounts generalizing s with
  | nil => rfl
  | cons amount rest ih =>
      show (run (spend s amount) rest).cap = s.cap
      rw [ih, spend_cap]

/-- Headline bound: starting from zero, the total accepted spend over any
    sequence of attempts is at most the cap. -/
theorem total_spend_le_cap (cap : Nat) (amounts : List Nat) :
    (run ⟨0, cap⟩ amounts).spent ≤ cap := by
  have h := run_valid (s := ⟨0, cap⟩) (Nat.zero_le cap) amounts
  have hcap := run_cap ⟨0, cap⟩ amounts
  unfold Valid at h
  simp only [] at hcap
  omega

#print axioms spend_cap
#print axioms spend_valid
#print axioms spend_monotone
#print axioms spend_rejected
#print axioms spend_zero
#print axioms spend_over_cap_rejected
#print axioms run_valid
#print axioms run_monotone
#print axioms run_cap
#print axioms total_spend_le_cap

end ClawdBot.SpendCap
