package orgen

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g1xs8g4c2fv0k5ypkhukx6k5fqs82akgp7v7pacv/orgen"
)

func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	carol := testutils.TestAddress("carol")

	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "cast one vote for the hero in Orgen first", func() { Visit(cross(cur)) })

	app.SetHand(cross(cur), alice, 2, 0)
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "cast 2 vote(s) and forged 0 encounter(s) in Orgen", ev)

	// a hand that has done nothing yet is refused; forging alone counts
	app.SetHand(cross(cur), bob, 0, 0)
	uassert.False(t, Ready(bob))
	app.SetHand(cross(cur), carol, 0, 1)
	uassert.True(t, Ready(carol))
}

func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
