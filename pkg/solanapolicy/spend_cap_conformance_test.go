package solanapolicy_test

import (
	"fmt"
	"testing"

	"github.com/8bitlabs/clawdbot/pkg/solanapolicy"
)

// Finite differential evidence for formal/SpendCap.lean (slice 02): the
// expected ledger is simulated independently here, and every sequence
// over a small grid is checked for the model's headline properties —
// spent never exceeds cap, spent is monotone, and a rejected spend
// leaves the state unchanged. Synthetic amounts only; no wallet, RPC or
// real transaction is used, and SpendLedger is not wired into Evaluate.
func TestSpendCapConformance(t *testing.T) {
	for cap := uint64(0); cap <= 6; cap++ {
		// All sequences of length up to 3 over amounts 0..7.
		var seqs [][]uint64
		seqs = append(seqs, nil)
		for a := uint64(0); a <= 7; a++ {
			seqs = append(seqs, []uint64{a})
			for b := uint64(0); b <= 7; b++ {
				seqs = append(seqs, []uint64{a, b})
				for c := uint64(0); c <= 7; c++ {
					seqs = append(seqs, []uint64{a, b, c})
				}
			}
		}
		for _, seq := range seqs {
			name := fmt.Sprintf("cap-%d/%v", cap, seq)
			t.Run(name, func(t *testing.T) {
				ledger := solanapolicy.NewSpendLedger(cap)
				var wantSpent uint64
				for _, amount := range seq {
					before := ledger.Spent()
					wantAccepted := amount <= cap-wantSpent
					if got := ledger.Spend(amount); got != wantAccepted {
						t.Fatalf("Spend(%d) accepted = %v, abstract model = %v", amount, got, wantAccepted)
					}
					if wantAccepted {
						wantSpent += amount
					} else if ledger.Spent() != before {
						t.Fatalf("rejected Spend(%d) changed spent %d -> %d", amount, before, ledger.Spent())
					}
					if ledger.Spent() != wantSpent {
						t.Fatalf("spent = %d, abstract model = %d", ledger.Spent(), wantSpent)
					}
					if ledger.Spent() < before {
						t.Fatalf("spent decreased %d -> %d", before, ledger.Spent())
					}
					if ledger.Spent() > cap {
						t.Fatalf("spent %d exceeds cap %d", ledger.Spent(), cap)
					}
				}
				if ledger.Cap() != cap {
					t.Fatalf("cap changed to %d", ledger.Cap())
				}
				if ledger.Remaining() != cap-ledger.Spent() {
					t.Fatalf("remaining = %d, want %d", ledger.Remaining(), cap-ledger.Spent())
				}
			})
		}
	}
}

func TestSpendCapEdgeCases(t *testing.T) {
	// Zero spend is the identity, even at cap 0.
	ledger := solanapolicy.NewSpendLedger(0)
	if !ledger.Spend(0) || ledger.Spent() != 0 {
		t.Fatalf("zero spend at cap 0: spent = %d", ledger.Spent())
	}
	// A single spend larger than the whole cap is always rejected,
	// regardless of history.
	ledger = solanapolicy.NewSpendLedger(10)
	if got := ledger.Run([]uint64{4, 11, 6, 1}); fmt.Sprint(got) != "[true false true false]" {
		t.Fatalf("Run decisions = %v", got)
	}
	if ledger.Spent() != 10 {
		t.Fatalf("spent = %d, want 10", ledger.Spent())
	}
	// Near-uint64-cap arithmetic must not overflow: acceptance is
	// decided against cap-spent, never by adding first.
	const max = ^uint64(0)
	ledger = solanapolicy.NewSpendLedger(max)
	if !ledger.Spend(max-1) || ledger.Spend(2) || !ledger.Spend(1) || ledger.Spent() != max {
		t.Fatalf("uint64 boundary: spent = %d", ledger.Spent())
	}
}
