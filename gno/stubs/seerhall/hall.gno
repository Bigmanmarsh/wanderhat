// Package hall is a TEST STUB of Seerhall's PlayerInfo. Never deployed.
// The real one returns rating|level|title|honor|forecasts|scored.
package hall

import "strconv"

var forecasts = map[string]int{}

func PlayerInfo(addr address) string {
	return "0|1|Apprentice|0|" + strconv.Itoa(forecasts[addr.String()]) + "|0"
}

func SetForecasts(cur realm, addr address, n int) { forecasts[addr.String()] = n }
