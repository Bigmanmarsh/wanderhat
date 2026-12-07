// Package brinewar is a TEST STUB of Brinewar's PlayerJSON. Never deployed.
package brinewar

var capt = map[string]bool{}

func PlayerJSON(addr address) string {
	if capt[addr.String()] {
		return `{"battles":1}`
	}
	return "null"
}

func Enlist(cur realm, a address) { capt[a.String()] = true }
