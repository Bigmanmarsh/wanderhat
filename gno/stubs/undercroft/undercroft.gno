// Package undercroft is a TEST STUB of Undercroft's PlayerJSON. Never deployed.
package undercroft

var in = map[string]bool{}
var js = map[string]string{}

func PlayerJSON(addr string) string {
	if s, ok := js[addr]; ok {
		return s
	}
	if in[addr] {
		return `{"at":0}`
	}
	return "null"
}

func SetIn(cur realm, addr string) { in[addr] = true }

func SetJSON(cur realm, addr, s string) { js[addr] = s }
