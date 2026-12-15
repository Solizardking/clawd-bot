import Std

/-! Abstract authorization semantics for normalized rule matches.
No network, wallet, cryptographic or transaction-decoding assumptions
are discharged here. This model is not a proof of Go implementation
equivalence. -/

namespace ClawdBot.Policy

def permit (matchedDeny matchedAllow : Bool) : Bool :=
  !matchedDeny && matchedAllow

structure InstructionDecision where
  matchedDeny : Bool
  matchedAllow : Bool
  addressBlocked : Bool
  deriving DecidableEq, Repr

def instructionOK (i : InstructionDecision) : Bool :=
  !i.addressBlocked && permit i.matchedDeny i.matchedAllow

def allOK : List InstructionDecision → Bool
  | [] => true
  | i :: rest => instructionOK i && allOK rest

def transactionOK : List InstructionDecision → Bool
  | [] => false
  | i :: rest => allOK (i :: rest)

theorem deny_precedence (allow : Bool) : permit true allow = false := by
  cases allow <;> rfl

theorem default_deny (deny : Bool) : permit deny false = false := by
  cases deny <;> rfl

theorem explicit_allow : permit false true = true := by rfl

theorem address_blocked (deny allow : Bool) :
    instructionOK ⟨deny, allow, true⟩ = false := by
  cases deny <;> cases allow <;> rfl

theorem empty_transaction_denied : transactionOK [] = false := by rfl

theorem allOK_member (xs : List InstructionDecision) (i : InstructionDecision)
    (hm : i ∈ xs) (h : allOK xs = true) : instructionOK i = true := by
  induction xs with
  | nil => simp at hm
  | cons x rest ih =>
    have hh : instructionOK x = true ∧ allOK rest = true := by
      simpa only [allOK, Bool.and_eq_true] using h
    rcases List.mem_cons.mp hm with he | ht
    · subst i
      exact hh.1
    · exact ih ht hh.2

theorem accepted_transaction_every_instruction
    (xs : List InstructionDecision) (i : InstructionDecision)
    (hm : i ∈ xs) (h : transactionOK xs = true) :
    instructionOK i = true := by
  cases xs with
  | nil => simp at hm
  | cons x rest =>
    exact allOK_member (x :: rest) i hm h

theorem denied_member_blocks_transaction
    (xs : List InstructionDecision) (i : InstructionDecision)
    (hm : i ∈ xs) (h : instructionOK i = false) :
    transactionOK xs = false := by
  cases ht : transactionOK xs with
  | false => rfl
  | true =>
    have hi := accepted_transaction_every_instruction xs i hm ht
    rw [h] at hi
    contradiction

#print axioms deny_precedence
#print axioms default_deny
#print axioms explicit_allow
#print axioms address_blocked
#print axioms empty_transaction_denied
#print axioms allOK_member
#print axioms accepted_transaction_every_instruction
#print axioms denied_member_blocks_transaction

end ClawdBot.Policy
