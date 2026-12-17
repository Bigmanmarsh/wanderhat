package apprentice

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g1m7yapmpyz7qe6yvwpxjks4nfuhu7fx52s82787/apprentice/v0"
)

func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")

	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "pass one Apprentice lesson first (lesson 1: sign the guestbook)", func() { Visit(cross(cur)) })

	app.SetPassed(cross(cur), alice, 1)
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "passed 1 Apprentice lesson(s)", ev)
	uassert.False(t, Ready(bob))
}

func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur)) })
}
