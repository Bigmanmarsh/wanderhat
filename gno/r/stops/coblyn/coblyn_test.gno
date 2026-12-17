package coblyn

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/nym-coblyn000/coblyn/miner/v2"
)

func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")

	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "join a Coblyn mining season first", func() { Visit(cross(cur)) })

	app.SetSeason(cross(cur), alice, `{"season":1,"projection":0,"badge":"","final":false,"players":9,"ahead":0,"tied":9}`)
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "joined Coblyn mining season 1", ev)

	// bob cannot use alice's record; garbage is refused
	uassert.False(t, Ready(bob))
	app.SetSeason(cross(cur), bob, "oops")
	uassert.False(t, Ready(bob))
}

func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
