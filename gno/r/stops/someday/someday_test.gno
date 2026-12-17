package someday

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g15mhhh6zg05lnarruds46u690mpgjfxad0nlzah/someday"
)

// Stamping itself goes through hearth.Stamp, tested in the Hearth; here we
// test this stop's own check.
func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	carol := testutils.TestAddress("carol")

	// never sealed: refused
	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "seal one time capsule in Someday first", func() { Visit(cross(cur)) })

	// one sealed capsule (same shape as the real CapsuleJSON): passes
	app.SetOutbox(cross(cur), alice, `[{"id":"7","sender":"x","status":"sealed","title":"hi"}]`)
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "sealed 1 Someday time capsule(s)", ev)

	// an opened capsule still counts
	app.SetOutbox(cross(cur), carol, `[{"id":"8","status":"opened"},{"id":"9","status":"canceled"}]`)
	uassert.True(t, Ready(carol))

	// only canceled capsules: refused
	app.SetOutbox(cross(cur), bob, `[{"id":"3","status":"canceled"}]`)
	uassert.False(t, Ready(bob))
}

// A realm (or a script acting as one) cannot visit on a player's behalf.
func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
