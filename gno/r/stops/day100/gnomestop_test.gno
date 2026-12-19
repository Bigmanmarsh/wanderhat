package gnomestop

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	"gno.land/r/nym-finney001/day100"
)

// Stamping itself goes through hearth.Stamp, tested in the Hearth; here we
// test this stop's own check.
func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")

	// no badge: refused
	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "claim your Day 100 badge first: first100days.vercel.app", func() { Visit(cross(cur)) })

	// a Founding badge (claimed by day 100) passes and is named as one
	day100.SetBadge(cross(cur), alice, 3, 98)
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "holds Founding badge #3 on Day 100", ev)

	// a badge claimed after day 100 still passes
	day100.SetBadge(cross(cur), bob, 9, 101)
	_, ev = check(bob)
	uassert.True(t, Ready(bob))
	uassert.Equal(t, "holds badge #9 on Day 100", ev)
}

// A realm (or a script acting as one) cannot visit on a player's behalf.
func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
