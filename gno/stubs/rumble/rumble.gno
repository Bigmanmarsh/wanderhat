// Package rumble is a TEST STUB of Realm Rumble's GetBot and BotsOf. Never deployed.
// It keeps only the fields the checkers read.
package rumble

type Entry struct {
	Name               string
	Owner              address
	Wins, Losses, Draw int
}

var bots = map[string]*Entry{}
var names []string

func GetBot(name string) *Entry { return bots[name] }

func BotsOf(addr address) []string {
	var out []string
	for _, n := range names {
		if bots[n].Owner == addr {
			out = append(out, n)
		}
	}
	return out
}

func SetBot(cur realm, name string, owner address, wins, losses, draw int) {
	if bots[name] == nil {
		names = append(names, name)
	}
	bots[name] = &Entry{Name: name, Owner: owner, Wins: wins, Losses: losses, Draw: draw}
}
