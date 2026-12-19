// Package day100 is a TEST STUB of Day 100's BadgeOf and IsFounding. Never deployed.
package day100

type badge struct {
	serial, day int
}

var badges = map[string]badge{}

func BadgeOf(addr address) (serial int, claimDay int, ok bool) {
	b, ok := badges[addr.String()]
	return b.serial, b.day, ok
}

func IsFounding(addr address) bool {
	b, ok := badges[addr.String()]
	return ok && b.day <= 100
}

func SetBadge(cur realm, addr address, serial, day int) { badges[addr.String()] = badge{serial, day} }
