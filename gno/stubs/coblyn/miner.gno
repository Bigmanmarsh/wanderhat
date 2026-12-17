// Package miner is a TEST STUB of Coblyn's PlayerSeason and State. Never deployed.
// The real PlayerSeason returns "" for an address that has not joined, else
// {"season":N,"projection":...,"final":bool,...}; State returns the farm JSON.
package miner

var seasons = map[string]string{}
var states = map[string]string{}

func PlayerSeason(addr address) string { return seasons[addr.String()] }

func State(addr address) string { return states[addr.String()] }

func SetSeason(cur realm, addr address, json string) { seasons[addr.String()] = json }

func SetState(cur realm, addr address, json string) { states[addr.String()] = json }
