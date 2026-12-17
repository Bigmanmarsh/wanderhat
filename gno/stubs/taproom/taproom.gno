// Package taproom is a TEST STUB of Taproom v2's PlayerStats. Never deployed.
package taproom

var lifetime = map[string]int64{}
var streak = map[string]int64{}

func PlayerStats(a address) (int64, int64, int64, int) {
	return lifetime[a.String()], 0, streak[a.String()], 0
}

func SetLifetime(cur realm, a address, n int64) { lifetime[a.String()] = n }

func SetStreak(cur realm, a address, n int64) { streak[a.String()] = n }
