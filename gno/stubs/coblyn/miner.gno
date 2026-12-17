// Package miner is a TEST STUB of Coblyn's PlayerSeason. Never deployed.
// The real one returns "" for an address that has not joined, else
// {"season":N,"projection":...,...}.
package miner

var seasons = map[string]string{}

func PlayerSeason(addr address) string { return seasons[addr.String()] }

func SetSeason(cur realm, addr address, json string) { seasons[addr.String()] = json }
