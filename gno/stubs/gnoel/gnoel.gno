// Package advent is a TEST STUB of Gnoël's Progress. Never deployed.
package advent

var prog = map[string]string{}

// Progress returns one digit per door: 0 none, 1 pending, 2 missed, 3 solved.
func Progress(player string) string {
	if s, ok := prog[player]; ok {
		return s
	}
	return "00000"
}

func SetProgress(cur realm, player, s string) { prog[player] = s }
