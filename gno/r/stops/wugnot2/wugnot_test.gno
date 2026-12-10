package wugnot

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/gnoland/wugnot"
)

// Stamping itself goes through hearth.Stamp, tested in the Hearth; here we
// test this stop's own proof: only fresh wrapping in the same block passes.
func TestWrapProof(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	testing.SetRealm(testing.NewUserRealm(alice))

	// 1. no Begin: refused, even with a big balance
	app.Mint(cross(cur), alice, 5000000)
	uassert.False(t, Ready(alice))
	uassert.AbortsWithMessage(t, cur, "wrap at least 0.1 GNOT in one transaction: Begin, then wugnot Deposit, then Visit", func() { Visit(cross(cur)) })

	// 2. a gift (transfer) after Begin: balance grows, supply does not
	Begin(cross(cur))
	app.SetBalance(cross(cur), alice, app.BalanceOf(alice)+1000000)
	uassert.False(t, Ready(alice))

	// 3. wrapping too little
	Begin(cross(cur))
	app.Mint(cross(cur), alice, 99999)
	uassert.False(t, Ready(alice))

	// 4. wrapping 0.1 GNOT in the same block passes
	Begin(cross(cur))
	app.Mint(cross(cur), alice, 100000)
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "wrapped 100000 ugnot of GNOT", ev)

	// 5. the same wrap, but Visit in a later block: refused
	testing.SkipHeights(1)
	uassert.False(t, Ready(alice))

	// 6. someone else's Begin does not count for you
	bob := testutils.TestAddress("bob")
	testing.SetRealm(testing.NewUserRealm(bob))
	Begin(cross(cur))
	app.Mint(cross(cur), alice, 100000)
	uassert.False(t, Ready(alice))
}

// A realm (or a script acting as one) cannot begin or visit on a player's behalf.
func TestNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "begin from your own wallet", func() { Begin(cross(cur)) })
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
