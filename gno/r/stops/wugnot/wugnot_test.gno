package wugnot

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/gnoland/wugnot"
)

// Stamping itself goes through hearth.Stamp, tested in the Hearth and the
// first three checkers; here we test this stop's own check.
func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "wrap some GNOT into wugnot first", func() { Visit(cross(cur)) })

	app.SetBalance(cross(cur), alice, 100000)
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "holds 100000 ugnot of wugnot", ev)
}
