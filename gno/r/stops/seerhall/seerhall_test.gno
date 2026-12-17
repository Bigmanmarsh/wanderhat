package seerhall

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g10y4q0lhfkynwmnsg5vwme0558l38ez94t39epw/seerhall/hall"
)

// Stamping itself goes through hearth.Stamp, tested in the Hearth; here we
// test this stop's own check.
func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")

	// never forecast: refused
	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "make one forecast in Seerhall first", func() { Visit(cross(cur)) })

	app.SetForecasts(cross(cur), alice, 2)
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "forecast 2 Seerhall question(s)", ev)

	// bob cannot use alice's record
	uassert.False(t, Ready(bob))
}

// A realm (or a script acting as one) cannot visit on a player's behalf.
func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
