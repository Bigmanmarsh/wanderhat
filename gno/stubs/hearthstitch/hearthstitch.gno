// Package hearthstitch is a TEST STUB of Hearthstitch's StitchesOf. Never deployed.
package hearthstitch

var count = map[string]int{}

func StitchesOf(addr address) int { return count[addr.String()] }

func SetStitches(cur realm, a address, n int) { count[a.String()] = n }
