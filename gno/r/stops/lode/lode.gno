// Package lode is the Wanderhat checker for the "lode" stop. It reads the
// signer's record in Lantern & Lode (the daily cave puzzle) and, if they have
// escaped a cave at least once, asks the Hearth to stamp their gnome. It holds
// no state.
package lode

import (
	"strconv"
	"strings"

	app "gno.land/r/g1uepjxe025jhquq7laee2qvnrp2kv2mp7uwc6ml/lode"
	hearth "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1"
)

const stopKey = "lode"

// Visit checks your Lantern & Lode record and stamps your gnome.
func Visit(cur realm) {
	prev := cur.Previous()
	if !prev.IsUserCall() {
		panic("visit from your own wallet")
	}
	ok, evidence := check(prev.Address())
	if !ok {
		panic("escape one Lantern & Lode cave first")
	}
	hearth.Stamp(cross(cur), stopKey, evidence)
}

// Ready reports whether addr would pass this check right now.
func Ready(addr address) bool {
	ok, _ := check(addr)
	return ok
}

func Render(path string) string {
	return "# Wanderhat stop: Lantern & Lode\n\nGuide your gnome out of today's cave (call Submit with a route) on [Lantern & Lode](/r/g1uepjxe025jhquq7laee2qvnrp2kv2mp7uwc6ml/lode).\n\n" +
		"Then call [Visit](/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/stops/lode/v1$help&func=Visit) from the same wallet. " +
		"Your gnome gets its item at [the Hearth](/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1).\n"
}

// check reads PlayerJSON, which Lode returns as "null" for a newcomer and as
// {"runs":N,"escapes":M,...} otherwise; the fields are numbers it writes itself.
func check(who address) (bool, string) {
	s := app.PlayerJSON(who)
	n := field(s, "escapes")
	if n < 1 {
		return false, ""
	}
	return true, "escaped " + strconv.Itoa(n) + " Lantern & Lode cave(s)"
}

func field(s, name string) int {
	key := "\"" + name + "\":"
	i := strings.Index(s, key)
	if i < 0 {
		return 0
	}
	rest := s[i+len(key):]
	j := 0
	for j < len(rest) && rest[j] >= '0' && rest[j] <= '9' {
		j++
	}
	n, err := strconv.Atoi(rest[:j])
	if err != nil {
		return 0
	}
	return n
}
