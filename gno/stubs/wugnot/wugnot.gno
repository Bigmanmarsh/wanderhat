// Package wugnot is a TEST STUB of wugnot's BalanceOf and TotalSupply. Never deployed.
package wugnot

var (
	bal    = map[string]int64{}
	supply int64
)

func BalanceOf(owner address) int64 { return bal[owner.String()] }

func TotalSupply() int64 { return supply }

// SetBalance moves existing wugnot to a (like a transfer): supply is unchanged.
func SetBalance(cur realm, a address, n int64) { bal[a.String()] = n }

// Mint wraps new GNOT for a (like Deposit): balance and supply both grow.
func Mint(cur realm, a address, n int64) { bal[a.String()] += n; supply += n }
