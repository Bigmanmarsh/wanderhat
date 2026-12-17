package perks

import (
	"chain"
	"chain/banker"
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

const selfPath = "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/perks/v2"

func TestPerks(cur realm, t *testing.T) {
	host := testutils.TestAddress("host")
	alice := testutils.TestAddress("alice") // level 2
	bob := testutils.TestAddress("bob")     // level 0
	carol := testutils.TestAddress("carol") // level 1
	levels := map[string]int{alice.String(): 2, carol.String(): 1}
	levelOf = func(a string) int { return levels[a] }
	bk := banker.NewReadonlyBanker()

	// Bad inputs.
	testing.SetRealm(testing.NewUserRealm(host))
	uassert.AbortsWithMessage(t, cur, "minimum level must be 1 to 10", func() { CreatePerk(cross(cur), "x", "", 0, 0) })
	uassert.AbortsWithMessage(t, cur, "minimum level must be 1 to 10", func() { CreatePerk(cross(cur), "x", "", 11, 0) })
	uassert.AbortsWithMessage(t, cur, "give the perk a title", func() { CreatePerk(cross(cur), " ", "", 1, 0) })
	uassert.AbortsWithMessage(t, cur, "the link must start with https://", func() { CreatePerk(cross(cur), "x", "http://example.com", 1, 0) })
	uassert.AbortsWithMessage(t, cur, "title has characters that are not allowed", func() { CreatePerk(cross(cur), "a|b", "", 1, 0) })
	uassert.AbortsWithMessage(t, cur, "attach at least one reward's worth of GNOT", func() { CreatePerk(cross(cur), "x", "", 1, 500000) })
	uassert.AbortsWithMessage(t, cur, "reward per gnome must be 0 (access only) or at least 0.01 GNOT", func() { CreatePerk(cross(cur), "x", "", 1, 5) })
	testing.SetOriginSend(chain.Coins{chain.NewCoin("fakegnot", 1000000)})
	uassert.AbortsWithMessage(t, cur, "attach GNOT (ugnot) only", func() { CreatePerk(cross(cur), "x", "", 1, 500000) })

	// Host makes a level-2 perk: 0.5 GNOT each, 1 GNOT in the pool.
	testing.SetOriginSend(chain.Coins{chain.NewCoin("ugnot", 1000000)})
	testing.SetRealm(testing.NewUserRealm(host))
	id := CreatePerk(cross(cur), "Level 2 bonus", "https://wanderhat.vercel.app", 2, 500000)
	testing.SetOriginSend(nil)
	uassert.Equal(t, 1, id)
	testing.IssueCoins(chain.PackageAddress(selfPath), chain.Coins{chain.NewCoin("ugnot", 1000000)})

	uassert.True(t, CanClaim(alice.String(), id))
	uassert.False(t, CanClaim(carol.String(), id))
	uassert.False(t, CanClaim(host.String(), id))
	uassert.True(t, Eligible(carol.String(), 1))
	uassert.False(t, Eligible(bob.String(), 1))

	// Too low, owner, then a real claim paid in coins.
	testing.SetRealm(testing.NewUserRealm(carol))
	uassert.AbortsWithMessage(t, cur, "your gnome is level 1; this perk needs level 2", func() { ClaimPerk(cross(cur), id) })
	testing.SetRealm(testing.NewUserRealm(host))
	uassert.AbortsWithMessage(t, cur, "you made this perk, so you cannot claim it", func() { ClaimPerk(cross(cur), id) })
	testing.SetRealm(testing.NewUserRealm(alice))
	ClaimPerk(cross(cur), id)
	uassert.Equal(t, int64(500000), bk.GetCoins(alice).AmountOf("ugnot"))
	uassert.True(t, HasClaimed(alice.String(), id))
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "you already claimed this perk", func() { ClaimPerk(cross(cur), id) })
	uassert.AbortsWithMessage(t, cur, "no open perk with that number", func() { ClaimPerk(cross(cur), 99) })

	// Carol levels up and takes the second reward; then the pool is empty.
	levels[carol.String()] = 2
	testing.SetRealm(testing.NewUserRealm(carol))
	ClaimPerk(cross(cur), id)
	uassert.Equal(t, int64(0), get(id).Pool)
	levels[bob.String()] = 3
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsWithMessage(t, cur, "this perk's GNOT has run out", func() { ClaimPerk(cross(cur), id) })

	// Anyone can top it up; then bob claims.
	testing.SetOriginSend(chain.Coins{chain.NewCoin("ugnot", 600000)})
	testing.SetRealm(testing.NewUserRealm(bob))
	FundPerk(cross(cur), id)
	testing.SetOriginSend(nil)
	testing.IssueCoins(chain.PackageAddress(selfPath), chain.Coins{chain.NewCoin("ugnot", 600000)})
	testing.SetRealm(testing.NewUserRealm(bob))
	ClaimPerk(cross(cur), id)
	uassert.Equal(t, int64(100000), get(id).Pool)

	// Only the owner closes it, and gets the rest back.
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "only the perk's owner can close it", func() { ClosePerk(cross(cur), id) })
	testing.SetRealm(testing.NewUserRealm(host))
	ClosePerk(cross(cur), id)
	uassert.Equal(t, int64(100000), bk.GetCoins(host).AmountOf("ugnot"))
	testing.SetRealm(testing.NewUserRealm(host))
	uassert.AbortsWithMessage(t, cur, "only the perk's owner can close it", func() { ClosePerk(cross(cur), id) })

	// Access-only perk: no GNOT, claim just records it.
	testing.SetRealm(testing.NewUserRealm(host))
	id2 := CreatePerk(cross(cur), "Level 1 lounge", "https://discord.gg/example", 1, 0)
	testing.SetOriginSend(chain.Coins{chain.NewCoin("ugnot", 1)})
	testing.SetRealm(testing.NewUserRealm(host))
	uassert.AbortsWithMessage(t, cur, "this perk is access only", func() { FundPerk(cross(cur), id2) })
	testing.SetOriginSend(nil)
	testing.SetRealm(testing.NewUserRealm(carol))
	ClaimPerk(cross(cur), id2)
	uassert.True(t, HasClaimed(carol.String(), id2))

	// Owners are capped at 5 open perks.
	for i := 0; i < 4; i++ {
		testing.SetRealm(testing.NewUserRealm(host))
		CreatePerk(cross(cur), "more", "", 1, 0)
	}
	testing.SetRealm(testing.NewUserRealm(host))
	uassert.AbortsWithMessage(t, cur, "you already have 5 open perks: close one first", func() { CreatePerk(cross(cur), "more", "", 1, 0) })

	// Reads.
	uassert.True(t, strings.Contains(PerkJSON(id), `"closed":true`))
	uassert.Equal(t, "null", PerkJSON(42))
	uassert.True(t, strings.HasPrefix(PerksJSON(), `[{"id":6`))
	uassert.True(t, strings.Contains(Render(""), "1.5 GNOT** paid to gnomes"))
	uassert.Equal(t, "0.5 GNOT", gnot(500000))
	uassert.Equal(t, "2 GNOT", gnot(2000000))
}
