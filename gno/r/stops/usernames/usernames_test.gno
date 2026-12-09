package usernames

import (
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/sys/users"
	hearth "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1"
)

func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "register a gno.land username first (gno.land/r/sys/users)", func() { Visit(cross(cur)) })
	app.SetName(cross(cur), alice, "alice123")
	testing.SetRealm(testing.NewUserRealm(alice))
	Visit(cross(cur))
	uassert.True(t, hearth.HasItem(alice.String(), "nametag"))
	uassert.True(t, strings.Contains(hearth.Render("gnome/"+alice.String()), "@alice123"))
}

// A realm (or a script acting as one) cannot visit on a player's behalf:
// the stamp must come from the player's own wallet.
func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
