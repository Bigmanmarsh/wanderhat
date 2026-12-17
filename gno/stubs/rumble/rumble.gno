// Package rumble is a TEST STUB of Realm Rumble's GetBot. Never deployed.
// It keeps only the fields the checker reads.
package rumble

type Entry struct {
	Name               string
	Owner              address
	Wins, Losses, Draw int
}

var bots = map[string]*Entry{}

func GetBot(name string) *Entry { return bots[name] }

func SetBot(cur realm, name string, owner address, wins, losses, draw int) {
	bots[name] = &Entry{Name: name, Owner: owner, Wins: wins, Losses: losses, Draw: draw}
}
