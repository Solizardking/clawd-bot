package solanapolicy_test

import (
	"fmt"
	"testing"

	"github.com/8bitlabs/clawdbot/pkg/solanapolicy"
)

// Abstract flags are synthetic; no RPC, wallet or real transaction is used.
type matchFlags struct {
	deny, allow, blocked bool
}

func flags(n int) matchFlags {
	return matchFlags{n&1 != 0, n&2 != 0, n&4 != 0}
}

func expected(fs []matchFlags) bool {
	if len(fs) == 0 {
		return false
	}
	for _, f := range fs {
		if f.deny || !f.allow || f.blocked {
			return false
		}
	}
	return true
}

func syntheticPolicy(fs []matchFlags) (solanapolicy.Document, solanapolicy.Request) {
	doc := solanapolicy.Document{Version: "1.0", ChainType: "solana"}
	req := solanapolicy.Request{Method: solanapolicy.MethodSignAndSend}
	// An address-sensitive rule makes the evaluator reject ALT-only inputs.
	// The synthetic program names are not System Program instructions.
	doc.Rules = append(doc.Rules, solanapolicy.Rule{
		Name: "address guard", Method: solanapolicy.MethodSignAndSend,
		Action: solanapolicy.ActionDeny,
		Conditions: []solanapolicy.Condition{{
			FieldSource: solanapolicy.SourceSystem, Field: "Transfer.to",
			Operator: "eq", Value: "synthetic-recipient",
		}},
	})
	for j, f := range fs {
		program := fmt.Sprintf("synthetic-program-%d", j)
		req.Instructions = append(req.Instructions, solanapolicy.Instruction{
			ProgramID: program, AddressFromALT: f.blocked,
		})
		condition := solanapolicy.Condition{
			FieldSource: solanapolicy.SourceProgram, Field: "programId",
			Operator: "eq", Value: program,
		}
		if f.allow {
			doc.Rules = append(doc.Rules, solanapolicy.Rule{
				Method: solanapolicy.MethodSignAndSend, Action: solanapolicy.ActionAllow,
				Conditions: []solanapolicy.Condition{condition},
			})
		}
		if f.deny {
			doc.Rules = append(doc.Rules, solanapolicy.Rule{
				Method: solanapolicy.MethodSignAndSend, Action: solanapolicy.ActionDeny,
				Conditions: []solanapolicy.Condition{condition},
			})
		}
	}
	return doc, req
}

func TestAbstractPolicyConformance(t *testing.T) {
	check := func(name string, fs []matchFlags) {
		t.Run(name, func(t *testing.T) {
			doc, req := syntheticPolicy(fs)
			if got, want := solanapolicy.Evaluate(doc, req).Allow, expected(fs); got != want {
				t.Fatalf("decision = %v, abstract model = %v", got, want)
			}
		})
	}
	check("empty", nil)
	for a := 0; a < 8; a++ {
		check(fmt.Sprintf("single-%d", a), []matchFlags{flags(a)})
		for b := 0; b < 8; b++ {
			check(fmt.Sprintf("pair-%d-%d", a, b), []matchFlags{flags(a), flags(b)})
		}
	}
}
