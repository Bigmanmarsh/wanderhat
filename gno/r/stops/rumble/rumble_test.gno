package rumble

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g13lyxkm24zf875kuczhv4z45smvmp8me7v3cdg3/rumble"
)

func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")

	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "type the name of your Realm Rumble bot", func() { Visit(cross(cur), "  ") })
	uassert.AbortsWithMessage(t, cur, "there is no Realm Rumble bot called zap", func() { Visit(cross(cur), "zap") })

	app.SetBot(cross(cur), "zap", alice, 0, 0, 0)
	uassert.AbortsWithMessage(t, cur, "your bot zap has not played a match yet: press Play in Realm Rumble first", func() { Visit(cross(cur), "zap") })

	app.SetBot(cross(cur), "zap", alice, 1, 2, 0)
	uassert.True(t, Ready(alice, " zap "))
	_, ev, _ := check(alice, "zap")
	uassert.Equal(t, "built the Realm Rumble bot zap (3 match(es) played)", ev)

	// bob cannot claim alice's bot
	uassert.False(t, Ready(bob, "zap"))
}

func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur), "zap") })
}
