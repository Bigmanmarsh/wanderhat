package nft

import (
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

func TestSoulboundNFT(cur realm, t *testing.T) {
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	hatched := map[string]bool{alice.String(): true}
	isHatched = func(a string) bool { return hatched[a] }
	gnomeJSON = func(a string) string {
		return `{"addr":"` + a + `","hatched":true,"seed":"` + strings.Repeat("ab", 32) + `","tier":"Rare","founder":false,"level":1,"items":["spool","tankard"],"stamps":["a","b","c"],"crawls":[],"claimable":0}`
	}

	// Bob has no hatched gnome.
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsWithMessage(t, cur, "hatch your gnome first: get your first stamp at the Hearth", func() { Mint(cross(cur)) })

	// Alice mints once.
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.Equal(t, "1", Mint(cross(cur)))
	uassert.Equal(t, int64(1), TotalSupply())
	uassert.Equal(t, int64(1), BalanceOf(alice))
	uassert.Equal(t, int64(0), BalanceOf(bob))
	uassert.Equal(t, alice, OwnerOf("1"))
	uassert.Equal(t, "1", TokenOf(alice))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "your gnome is already an NFT", func() { Mint(cross(cur)) })

	// The standard ledger agrees, and transfers are vetoed.
	o, _ := token.OwnerOf("1")
	uassert.Equal(t, alice, o)
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "gnomes are soulbound: they stay with the wallet that earned them", func() { Transfer(cross(cur), bob, "1") })
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsWithMessage(t, cur, "not your gnome", func() { Transfer(cross(cur), bob, "1") })
	// (On chain the vetoed transaction is reverted whole; the test runner keeps
	// partial writes after an abort, so we check ownership before, not after.)

	// The picture is a live SVG, and the page renders.
	uassert.True(t, strings.HasPrefix(TokenURI("1"), "data:image/svg+xml"))
	uassert.Equal(t, "", TokenURI("2"))
	uassert.True(t, strings.Contains(Render(""), "**1** minted"))
	uassert.True(t, strings.Contains(Render("token/1"), "soulbound"))
	uassert.True(t, IsSoulbound())
}

func TestFieldParsing(t *testing.T) {
	j := `{"seed":"abc","level":2,"founder":true,"items":["x","y"],"stamps":[]}`
	uassert.Equal(t, "abc", field(j, "seed"))
	uassert.Equal(t, "2", field(j, "level"))
	uassert.Equal(t, "true", field(j, "founder"))
	uassert.Equal(t, 2, len(list(j, "items")))
	uassert.Equal(t, 0, len(list(j, "stamps")))
}
