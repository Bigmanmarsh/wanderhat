package taproom

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g1vxsg6ht4nklaud70yaszcgkhc9ttancr9nlzzq/taproom/v2"
	hearth "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1"
)

func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")

	// never played: refused
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "play and settle one Taproom round first", func() { Visit(cross(cur)) })
	uassert.False(t, Ready(alice))

	app.SetLifetime(cross(cur), alice, 7)
	uassert.True(t, Ready(alice))

	// another realm cannot visit on alice's behalf
	testing.SetOriginCaller(alice)
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/phish"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })

	// bob cannot use alice's record
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsWithMessage(t, cur, "play and settle one Taproom round first", func() { Visit(cross(cur)) })

	// alice visits for real
	testing.SetRealm(testing.NewUserRealm(alice))
	Visit(cross(cur))
	uassert.True(t, hearth.HasStamp(alice.String(), "taproom"))
	uassert.True(t, hearth.IsHatched(alice.String()))
	uassert.Equal(t, "tankard", hearth.ItemsOf(alice.String()))
	uassert.False(t, hearth.HasStamp(bob.String(), "taproom"))

	// once only
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "this gnome already has the taproom stamp", func() { Visit(cross(cur)) })
}

// A realm (or a script acting as one) cannot visit on a player's behalf:
// the stamp must come from the player's own wallet.
func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
