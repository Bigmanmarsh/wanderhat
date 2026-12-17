// Package ironhearth is the Wanderhat checker for the "ironhearth" stop. It
// reads the signer's raider summary in Ironhearth Raid and, if they have
// enlisted, asks the Hearth to stamp their gnome. It holds no state.
package ironhearth

import (
	"strings"

	app "gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5"
	hearth "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1"
)

const stopKey = "ironhearth"

// Visit checks your Ironhearth raider record and stamps your gnome.
func Visit(cur realm) {
	prev := cur.Previous()
	if !prev.IsUserCall() {
		panic("visit from your own wallet")
	}
	ok, evidence := check(prev.Address())
	if !ok {
		panic("enlist in the Ironhearth raid first")
	}
	hearth.Stamp(cross(cur), stopKey, evidence)
}

// Ready reports whether addr would pass this check right now.
func Ready(addr address) bool {
	ok, _ := check(addr)
	return ok
}

func Render(path string) string {
	return "# Wanderhat stop: Ironhearth Raid\n\nPick a class and enlist (call Enlist) on [Ironhearth Raid](/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5).\n\n" +
		"Then call [Visit](/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/stops/ironhearth/v1$help&func=Visit) from the same wallet. " +
		"Your gnome gets its item at [the Hearth](/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1).\n"
}

// check reads GetRaiderSummary. Ironhearth always writes "enlisted" as the
// first key, so a callsign cannot fake it.
func check(who address) (bool, string) {
	s := app.GetRaiderSummary(who.String())
	if !strings.HasPrefix(s, "{\"enlisted\":true,") {
		return false, ""
	}
	class := "a raider"
	key := "\"classId\":\""
	if i := strings.Index(s, key); i >= 0 {
		rest := s[i+len(key):]
		if j := strings.Index(rest, "\""); j > 0 && j <= 24 {
			class = "a " + rest[:j]
		}
	}
	return true, "enlisted in the Ironhearth raid as " + class
}
