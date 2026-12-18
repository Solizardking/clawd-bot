package solanapolicy

// SpendLedger is a pure cumulative-spend ledger mirroring the abstract
// Lean model in formal/SpendCap.lean (slice 02).
//
// It is intentionally NOT wired into Evaluate or any wallet/signing path:
// wiring a cumulative cap into production authorization is a separate,
// reviewed step. The finite conformance test in
// spend_cap_conformance_test.go checks this implementation against an
// independently computed expectation; that is differential evidence, not
// a refinement proof, and the Lean model is over Nat, not uint64.
//
// Invariant: spent <= cap. The fields are unexported and the only
// constructor starts at zero, so the invariant holds by construction and
// Spend preserves it: a spend is accepted iff amount <= cap-spent, in
// which case spent+amount <= cap and cannot overflow uint64. A rejected
// spend leaves the ledger exactly unchanged.
type SpendLedger struct {
	spent uint64
	cap   uint64
}

// NewSpendLedger returns an empty ledger with the given cumulative cap.
func NewSpendLedger(cap uint64) *SpendLedger {
	return &SpendLedger{cap: cap}
}

// Cap returns the ledger's fixed cumulative cap.
func (l *SpendLedger) Cap() uint64 { return l.cap }

// Spent returns the cumulative accepted spend so far.
func (l *SpendLedger) Spent() uint64 { return l.spent }

// Remaining returns cap-spent, the largest amount a single Spend would
// still accept.
func (l *SpendLedger) Remaining() uint64 { return l.cap - l.spent }

// Spend attempts one spend of amount. It reports whether the spend was
// accepted; a rejected spend leaves the ledger unchanged.
func (l *SpendLedger) Spend(amount uint64) bool {
	if amount > l.cap-l.spent {
		return false
	}
	l.spent += amount
	return true
}

// Run applies a sequence of spend attempts in order and returns the
// acceptance decision for each, mirroring `run` in the Lean model.
func (l *SpendLedger) Run(amounts []uint64) []bool {
	decisions := make([]bool, len(amounts))
	for i, amount := range amounts {
		decisions[i] = l.Spend(amount)
	}
	return decisions
}
