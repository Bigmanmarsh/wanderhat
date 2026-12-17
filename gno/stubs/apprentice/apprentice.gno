// Package apprentice is a TEST STUB of Apprentice's PassedCount. Never deployed.
package apprentice

var passed = map[string]int{}

func PassedCount(addr address) int { return passed[addr.String()] }

func SetPassed(cur realm, addr address, n int) { passed[addr.String()] = n }
