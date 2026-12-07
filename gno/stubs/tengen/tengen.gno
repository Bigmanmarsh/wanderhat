// Package tengen is a TEST STUB of Tengen's GetPlayer. Never deployed.
package tengen

type PlayerView struct {
	Addr        address
	Rating      int
	Wins        int
	Losses      int
	Draws       int
	GamesPlayed int
	Name        string
}

var games = map[string]int{}

func GetPlayer(addr address) PlayerView {
	return PlayerView{Addr: addr, Rating: 1500, GamesPlayed: games[addr.String()]}
}

func SetGames(cur realm, a address, n int) { games[a.String()] = n }
