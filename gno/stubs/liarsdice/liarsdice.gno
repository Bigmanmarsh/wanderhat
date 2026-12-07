// Package liarsdice is a TEST STUB of Liar's Dice's PlayerJSON. Never deployed.
package liarsdice

import "strconv"

var played = map[string]int{}

func PlayerJSON(addr string) string {
	return `{"played":` + strconv.Itoa(played[addr]) + `,"wins":0,"active":[]}`
}

func SetPlayed(cur realm, addr string, n int) { played[addr] = n }
