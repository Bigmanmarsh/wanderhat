// Package hall is a TEST STUB of Seerhall's PlayerInfo. Never deployed.
// The real one returns rating|level|title|honor|forecasts|scored.
package hall

import "strconv"

var forecasts = map[string]int{}
var scored = map[string]int{}
var rating = map[string]int{}

func PlayerInfo(addr address) string {
	a := addr.String()
	return strconv.Itoa(rating[a]) + "|1|Apprentice|0|" + strconv.Itoa(forecasts[a]) + "|" + strconv.Itoa(scored[a])
}

func SetForecasts(cur realm, addr address, n int) { forecasts[addr.String()] = n }

func SetScore(cur realm, addr address, r, s int) {
	rating[addr.String()] = r
	scored[addr.String()] = s
}
