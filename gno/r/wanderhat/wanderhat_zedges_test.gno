package wanderhat

import (
	"chain"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

// Edge cases added in the 9 Dec 2026 bug hunt. Each test uses its own fresh
// wallets so it does not depend on the other tests' state.

func stampAs(cur realm, who address, stop, checker string) {
	testing.SetOriginCaller(who)
	testing.SetRealm(testing.NewCodeRealm(checker))
	Stamp(cross(cur), stop, "")
}

// Only the first 10 real players are Founders; the 11th is not.
func TestFounderCap(cur realm, t *testing.T) {
	owner = admin.String()
	curators.Set(owner, true)
	for i := 0; nFounders < maxFounders; i++ {
		stampAs(cur, testutils.TestAddress("founder"+itoa(i)), "taproom", taproomChecker)
	}
	late := testutils.TestAddress("latecomer")
	stampAs(cur, late, "taproom", taproomChecker)
	uassert.True(t, IsHatched(late.String()))
	uassert.False(t, IsFounder(late.String()))
	uassert.Equal(t, maxFounders, nFounders)
}

// A player can run at most 5 crawls; a curator is not limited.
func TestCrawlCreateCap(cur realm, t *testing.T) {
	owner = admin.String()
	curators.Set(owner, true)
	maker := testutils.TestAddress("maker")
	testing.SetRealm(testing.NewUserRealm(maker))
	for i := 0; i < maxCrawlsPerUser; i++ {
		CreateCrawl(cross(cur), "Route "+itoa(i), "taproom", false, "")
	}
	uassert.AbortsWithMessage(t, cur, "you can run at most 5 crawls", func() {
		CreateCrawl(cross(cur), "One too many", "taproom", false, "")
	})
	testing.SetRealm(testing.NewUserRealm(admin))
	CreateCrawl(cross(cur), "Curator route", "taproom", false, "")
}

// A gnome can be on at most 24 crawls.
func TestCrawlJoinCap(cur realm, t *testing.T) {
	owner = admin.String()
	curators.Set(owner, true)
	walker := testutils.TestAddress("walker")
	ids := []string{}
	for len(ids) <= maxCrawlsJoin {
		testing.SetRealm(testing.NewUserRealm(admin))
		ids = append(ids, CreateCrawl(cross(cur), "Join cap "+itoa(len(ids)), "taproom", false, ""))
	}
	testing.SetRealm(testing.NewUserRealm(walker))
	for _, id := range ids[:maxCrawlsJoin] {
		JoinCrawl(cross(cur), id)
	}
	uassert.AbortsWithMessage(t, cur, "too many crawls at once", func() { JoinCrawl(cross(cur), ids[maxCrawlsJoin]) })
	uassert.AbortsWithMessage(t, cur, "no such crawl", func() { JoinCrawl(cross(cur), "99999") })
}

// Closing a pool: only its owner, the rest goes back to the owner, nobody is
// paid after it closes, and closing twice pays nothing more.
func TestCloseRewards(cur realm, t *testing.T) {
	owner = admin.String()
	curators.Set(owner, true)
	host := testutils.TestAddress("host")
	thief := testutils.TestAddress("thief")
	late := testutils.TestAddress("lateplayer")

	testing.SetRealm(testing.NewUserRealm(host))
	id := CreateCrawl(cross(cur), "Closing time", "hearthstitch", false, "")
	testing.SetOriginSend(chain.Coins{chain.NewCoin("ugnot", 3000000)})
	FundCrawl(cross(cur), id, 1000000)
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(thief))
	uassert.AbortsWithMessage(t, cur, "only the crawl owner can close rewards", func() { CloseRewards(cross(cur), id) })
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "from your own wallet", func() { CloseRewards(cross(cur), id) })

	testing.SetRealm(testing.NewUserRealm(late))
	JoinCrawl(cross(cur), id)

	before := ClaimableOf(host.String())
	testing.SetRealm(testing.NewUserRealm(host))
	CloseRewards(cross(cur), id)
	uassert.Equal(t, before+3000000, ClaimableOf(host.String()))
	uassert.Equal(t, int64(0), getCrawl(id).Pool)
	CloseRewards(cross(cur), id)
	uassert.Equal(t, before+3000000, ClaimableOf(host.String()))

	// finishing after the close earns the stamp but no GNOT
	stampAs(cur, late, "hearthstitch", stitchChecker)
	uassert.True(t, FinishedCrawl(late.String(), id))
	uassert.Equal(t, int64(0), ClaimableOf(late.String()))
}

// Owner-only switches refuse everyone else, including curators.
func TestOwnerOnly(cur realm, t *testing.T) {
	owner = admin.String()
	curators.Set(owner, true)
	cur2 := testutils.TestAddress("curator2")
	curators.Set(cur2.String(), true)
	testing.SetRealm(testing.NewUserRealm(cur2))
	uassert.AbortsWithMessage(t, cur, "owner only", func() { SetPaused(cross(cur), true) })
	uassert.AbortsWithMessage(t, cur, "owner only", func() { MarkTeamWallet(cross(cur), cur2.String(), true) })
	uassert.AbortsWithMessage(t, cur, "owner only", func() { AddCurator(cross(cur), cur2.String()) })
	uassert.AbortsWithMessage(t, cur, "owner only", func() { RemoveCurator(cross(cur), admin.String()) })
	testing.SetRealm(testing.NewUserRealm(admin))
	uassert.AbortsWithMessage(t, cur, "bad address", func() { AddCurator(cross(cur), "not-an-address") })
	uassert.False(t, paused)
}

// A fresh gnome is level 0, and 2 stamps are still below level 1 (3 stamps).
func TestLevelFromStamps(cur realm, t *testing.T) {
	owner = admin.String()
	curators.Set(owner, true)
	p := testutils.TestAddress("leveller")
	uassert.Equal(t, 0, LevelOf(p.String()))
	stampAs(cur, p, "taproom", taproomChecker)
	stampAs(cur, p, "hearthstitch", stitchChecker)
	uassert.Equal(t, 2, StampCount(p.String()))
	uassert.Equal(t, 0, LevelOf(p.String()))
}
