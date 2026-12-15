package leanbridge

import (
	"bytes"
	"os"
	"testing"

	"github.com/gagliardetto/solana-go"
	"github.com/gagliardetto/solana-go/programs/system"
)

func TestNativeUnsignedMessageParity(t *testing.T) {
	path := os.Getenv("CLAWD_LEAN_FIXTURE")
	if path == "" {
		if os.Getenv("CLAWD_REQUIRE_LEAN_FIXTURE") == "1" {
			t.Fatal("required native fixture is missing")
		}
		t.Skip("native fixture not supplied")
	}
	raw, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	amounts := []uint64{0, 1, 1234567, ^uint64(0)}
	if len(raw) != 150*len(amounts) {
		t.Fatalf("unexpected fixture length %d", len(raw))
	}
	var payer, recipient solana.PublicKey
	var blockhash solana.Hash
	for i := range payer {
		payer[i], recipient[i], blockhash[i] = 17, 34, 51
	}
	for i, amount := range amounts {
		ix := system.NewTransferInstruction(amount, payer, recipient).Build()
		tx, err := solana.NewTransaction([]solana.Instruction{ix}, blockhash, solana.TransactionPayer(payer))
		if err != nil {
			t.Fatal(err)
		}
		// Only serialize the message. No key generation, signatures, or RPC.
		want, err := tx.Message.MarshalBinary()
		if err != nil {
			t.Fatal(err)
		}
		if !bytes.Equal(raw[i*150:(i+1)*150], want) {
			t.Fatalf("native message %d differs from Go SDK", i)
		}
	}
}
