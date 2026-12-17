// Package tictactoe is a TEST STUB of XORealm's tic-tac-toe vs an on-chain AI.
// Never deployed. It keeps Board and the "Player <addr> (X)" line of Render.
package tictactoe

import "strconv"

type g struct {
	player string
	board  string
	state  string
	moves  int
}

var games = map[int]*g{}

func Board(gameID int) (string, string, int) {
	x := games[gameID]
	if x == nil {
		panic("tictactoe: unknown game")
	}
	return x.board, x.state, x.moves
}

func Render(path string) string {
	id, err := strconv.Atoi(path[len("game/"):])
	if err != nil || games[id] == nil {
		return "# Game not found\n"
	}
	x := games[id]
	return "# Game " + strconv.Itoa(id) + ": " + x.state + "\n\nPlayer " + x.player + " (X) vs hub model 1 (O), SHA-256 `x`.\n"
}

func SetGame(cur realm, id int, player address, board, state string, moves int) {
	games[id] = &g{player: player.String(), board: board, state: state, moves: moves}
}
