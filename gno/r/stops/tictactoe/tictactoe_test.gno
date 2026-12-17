package tictactoe

import (
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	app "gno.land/r/g1sxp3p0hkwr6kx8tl59qfx4chk0gs0vgqr79m4j/xorealm/v1/apps/tictactoe"
)

// Stamping itself goes through hearth.Stamp, tested in the Hearth; the stops
// are not registered in this test, so Record only counts here.
func TestRecord(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	app.SetGame(cross(cur), 1, alice, "XOX......", "your move", 3)
	app.SetGame(cross(cur), 2, alice, "XXXOO....", "you won", 5)
	app.SetGame(cross(cur), 3, alice, "XOXXOOOXX", "draw", 9)
	app.SetGame(cross(cur), 4, bob, "OOO.XX.X.", "the AI won", 6)

	uassert.Equal(t, alice.String(), ownerOf(2))
	uassert.Equal(t, "", ownerOf(99))

	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.Equal(t, "game still running", Record(cross(cur), 1))
	uassert.False(t, Ready(alice))
	uassert.Equal(t, "you won; 0 new stamp(s)", Record(cross(cur), 2))
	uassert.Equal(t, "you won; 0 new stamp(s)", Record(cross(cur), 2)) // counted once
	Record(cross(cur), 3)
	uassert.Equal(t, `{"played":2,"draws":1,"wins":1}`, StatsJSON(alice))
	uassert.True(t, Ready(alice))

	// someone else's game is refused
	uassert.AbortsWithMessage(t, cur, "game 4 is not yours", func() { Record(cross(cur), 4) })
	uassert.AbortsWithMessage(t, cur, "tictactoe: unknown game", func() { Record(cross(cur), 77) })
	uassert.Equal(t, `{"played":0,"draws":0,"wins":0}`, StatsJSON(bob))
}

func TestRecordNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "record from your own wallet", func() { Record(cross(cur), 2) })
}
