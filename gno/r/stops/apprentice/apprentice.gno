// Package apprentice is the Wanderhat checker for the "apprentice" stop. It
// asks Apprentice (the Gno course where the chain grades your homework) how
// many lessons the signer has passed and, if at least one, asks the Hearth to
// stamp their gnome. It holds no state.
package apprentice

import (
	"strconv"

	app "gno.land/r/g1m7yapmpyz7qe6yvwpxjks4nfuhu7fx52s82787/apprentice/v0"
	hearth "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1"
)

const stopKey = "apprentice"

// Visit checks your Apprentice record and stamps your gnome.
func Visit(cur realm) {
	prev := cur.Previous()
	if !prev.IsUserCall() {
		panic("visit from your own wallet")
	}
	ok, evidence := check(prev.Address())
	if !ok {
		panic("pass one Apprentice lesson first (lesson 1: sign the guestbook)")
	}
	hearth.Stamp(cross(cur), stopKey, evidence)
}

// Ready reports whether addr would pass this check right now.
func Ready(addr address) bool {
	ok, _ := check(addr)
	return ok
}

func Render(path string) string {
	return "# Wanderhat stop: Apprentice\n\nPass one lesson of [Apprentice](/r/g1m7yapmpyz7qe6yvwpxjks4nfuhu7fx52s82787/apprentice/v0), the Gno course where the chain grades your homework. Lesson 1 is signing the guestbook (call Enroll).\n\n" +
		"Then call [Visit](/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/stops/apprentice/v1$help&func=Visit) from the same wallet. " +
		"Your gnome gets its item at [the Hearth](/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1).\n"
}

func check(who address) (bool, string) {
	n := app.PassedCount(who)
	if n < 1 {
		return false, ""
	}
	return true, "passed " + strconv.Itoa(n) + " Apprentice lesson(s)"
}
