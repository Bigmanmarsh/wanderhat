// Package undercroft is a TEST STUB of Undercroft's PlayerJSON. Never deployed.
package undercroft

var in = map[string]bool{}

func PlayerJSON(addr string) string {
	if in[addr] {
		return `{"at":0}`
	}
	return "null"
}

func SetIn(cur realm, addr string) { in[addr] = true }
