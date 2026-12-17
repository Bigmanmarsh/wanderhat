// Package orgen is a TEST STUB of Orgen's GetHand. Never deployed.
package orgen

type HandView struct {
	Addr       address
	Votes      int
	Runs       int
	Deepest    int
	Streak     int
	BestStreak int
	Forged     int
	ForgeMet   int
	CalledIt   int
	Title      string
}

var hands = map[string]HandView{}

func GetHand(addr address) (HandView, bool) {
	h, ok := hands[addr.String()]
	return h, ok
}

func SetHand(cur realm, addr address, votes, forged int) {
	hands[addr.String()] = HandView{Addr: addr, Votes: votes, Forged: forged}
}

func SetHandVotes(cur realm, addr address, votes, forged int) {
	hands[addr.String()] = HandView{Addr: addr, Votes: votes, Forged: forged}
}
