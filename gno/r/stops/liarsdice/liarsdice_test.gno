package liarsdice

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g1hjjn0nfavfc669syed24yh2wwqvdqz0drqdne4/liarsdice"
)

// Stamping itself goes through hearth.Stamp, tested in the Hearth and the
// first three checkers; here we test this stop's own check.
func TestVisit(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	uassert.False(t, Ready(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "finish a game of Liar's Dice first", func() { Visit(cross(cur)) })

	app.SetPlayed(cross(cur), alice.String(), 3)
	uassert.True(t, Ready(alice))
	_, ev := check(alice)
	uassert.Equal(t, "3 games of Liar's Dice", ev)
}
