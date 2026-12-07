package gnoel

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g1f4k94fjje9tpeekkrnyv2qc7stwxdqp9vcfjg8/advent/v1"
)

// Stamping itself goes through hearth.Stamp, tested in the Hearth and the
// first three checkers; here we test this stop's own check.
func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "send a guess on the Gnoel advent calendar first", func() { Visit(cross(cur)) })

	app.SetProgress(cross(cur), alice.String(), "03100")
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "2 doors tried, 1 solved", ev)
}
