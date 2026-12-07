// Package wugnot is a TEST STUB of wugnot's BalanceOf. Never deployed.
package wugnot

var bal = map[string]int64{}

func BalanceOf(owner address) int64 { return bal[owner.String()] }

func SetBalance(cur realm, a address, n int64) { bal[a.String()] = n }
