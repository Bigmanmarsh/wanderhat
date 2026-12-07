package undercroft

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g1qxrget3ve4rcvg89m4cl39r5h6waxr5xy624ee/undercroft"
)

// Stamping itself goes through hearth.Stamp, tested in the Hearth and the
// first three checkers; here we test this stop's own check.
func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "climb down into the Undercroft first", func() { Visit(cross(cur)) })

	app.SetIn(cross(cur), alice.String())
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "explored the Undercroft", ev)
}
