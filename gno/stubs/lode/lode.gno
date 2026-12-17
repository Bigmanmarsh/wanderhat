// Package lode is a TEST STUB of Lantern & Lode's PlayerJSON. Never deployed.
package lode

var players = map[string]string{}

func PlayerJSON(addr address) string {
	if s, ok := players[addr.String()]; ok {
		return s
	}
	return "null"
}

func SetPlayer(cur realm, addr address, json string) { players[addr.String()] = json }
