package hearthstitch

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g1ehtav8lrn8aw8fg2dcwr93ey4ulawvd5akf4mk/hearthstitch"
	hearth "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1"
)

func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "place a stitch on Hearthstitch first", func() { Visit(cross(cur)) })
	app.SetStitches(cross(cur), alice, 2)
	testing.SetRealm(testing.NewUserRealm(alice))
	Visit(cross(cur))
	uassert.True(t, hearth.HasItem(alice.String(), "spool"))
}

// A realm (or a script acting as one) cannot visit on a player's behalf:
// the stamp must come from the player's own wallet.
func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
