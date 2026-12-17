package lode

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g1uepjxe025jhquq7laee2qvnrp2kv2mp7uwc6ml/lode"
)

func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")

	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "escape one Lantern & Lode cave first", func() { Visit(cross(cur)) })

	// played but the lantern went out every time: not yet
	app.SetPlayer(cross(cur), alice, `{"runs":3,"escapes":0,"lanternOut":3,"best":0,"days":1,"streak":1,"bestStreak":1}`)
	uassert.False(t, Ready(alice))

	app.SetPlayer(cross(cur), alice, `{"runs":4,"escapes":2,"lanternOut":2,"best":140,"days":1,"streak":1,"bestStreak":1}`)
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "escaped 2 Lantern & Lode cave(s)", ev)

	uassert.False(t, Ready(bob))
}

func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
