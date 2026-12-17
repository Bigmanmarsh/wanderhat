package ironhearth

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5"
)

func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")

	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "enlist in the Ironhearth raid first", func() { Visit(cross(cur)) })

	app.SetRaider(cross(cur), alice, `{"enlisted":true,"callsign":"Ali","classId":"warrior","level":1,"bossKills":0,"relicsMask":0,"architectTokens":0,"architectWins":0,"highestTitle":""}`)
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "enlisted in the Ironhearth raid as a warrior", ev)

	// a callsign that tries to fake enlistment is ignored
	app.SetRaider(cross(cur), bob, `{"enlisted":false,"callsign":"{\"enlisted\":true,"}`)
	uassert.False(t, Ready(bob))
}

func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
