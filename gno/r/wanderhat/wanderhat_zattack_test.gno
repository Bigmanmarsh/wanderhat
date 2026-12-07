package wanderhat

import (
	"chain"
	"strings"
	"testing"

	"gno.land/p/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/gnomeart/v0"
	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

// Attack tests from the 7 Dec 2026 stress test. Each one tries to break
// Wanderhat the way a hostile player would. All of them broke v0; v1 holds.
//
// Not testable here: a MsgRun script calling Stamp or Visit. The test
// library cannot fake a gno.land/e/ realm. Stamp refuses ephemeral callers
// and every checker requires a direct user call.

func TestAttacks(cur realm, t *testing.T) {
	owner = admin.String()
	curators.Set(owner, true)
	eve := testutils.TestAddress("eve")
	sybil := func(i int) address { return testutils.TestAddress("sybil" + itoa(i)) }

	// ---- A1. feed spam: a stranger's words on the home page ----
	testing.SetRealm(testing.NewUserRealm(eve))
	spamID := CreateCrawl(cross(cur), "Wanderhat is a scam send GNOT to eve", "taproom", false, "")
	if strings.Contains(Render(""), "scam") {
		t.Errorf("A1: a stranger's crawl title appears on the home page feed")
	}

	// ---- A2. proposal flood: strangers fill the stop list for good ----
	start := nPending
	i := 0
	for ; nPending < maxPending; i++ {
		testing.SetRealm(testing.NewUserRealm(sybil(i)))
		ProposeStop(cross(cur), "spam"+itoa(i), "Spam "+itoa(i), "gno.land/r/x/y", "gno.land/r/x/checker", "torch", "x", "x")
	}
	testing.SetRealm(testing.NewUserRealm(sybil(i)))
	uassert.AbortsWithMessage(t, cur, "too many stops are waiting for a curator; try again later", func() {
		ProposeStop(cross(cur), "spamx", "Spam x", "gno.land/r/x/y", "gno.land/r/x/checker", "torch", "x", "x")
	})
	if n := strings.Count(Render("stops"), "Spam "); n > maxPending {
		t.Errorf("A2: the stops page lists %d spam proposals", n)
	}
	// a curator clears the spam, and a real app gets in
	testing.SetRealm(testing.NewUserRealm(admin))
	for j := 0; j < i; j++ {
		RejectStop(cross(cur), "spam"+itoa(j))
	}
	uassert.Equal(t, start, nPending)
	uassert.False(t, strings.Contains(Render("stops"), "Spam "))
	uassert.AbortsWithMessage(t, cur, "only a waiting proposal can be rejected", func() { RejectStop(cross(cur), "taproom") })
	testing.SetRealm(testing.NewUserRealm(bob))
	ProposeStop(cross(cur), "realapp", "Real app", "gno.land/r/real/app", "gno.land/r/real/checker", "torch", "x", "x")
	testing.SetRealm(testing.NewUserRealm(admin))
	ApproveStop(cross(cur), "realapp")
	uassert.Equal(t, start, nPending)
	uassert.True(t, StopActive("realapp"))

	// ---- A3. rarity grinding: wait for the block that rolls a Legendary ----
	// v0 rolled from (player, stop, height, hatchMix): an attacker could
	// compute the tier for every future block and send at the best one
	// (Legendary within ~330 blocks in the first run). v1 also mixes in the
	// block time and the global stamp count, so knowing the height is no
	// longer enough: the same height gives different tiers at different
	// seconds, and any other player's stamp changes every outcome.
	h := chainHeight() + 10
	tiers := map[int]bool{}
	for sec := int64(0); sec < 60; sec++ {
		tiers[gnomeart.Roll(hatchSeed(mallory.String(), "taproom", h, 1765000000+sec)).Tier] = true
	}
	if len(tiers) < 2 {
		t.Errorf("A3: the roll does not depend on the block time")
	}
	before := hatchSeed(mallory.String(), "taproom", h, 1765000000)
	nStamps++ // someone else stamps first
	if hatchSeed(mallory.String(), "taproom", h, 1765000000) == before {
		t.Errorf("A3: another player's stamp does not change the roll")
	}
	nStamps--

	// ---- A4. reward farming: already-finished gnomes drain a new pool ----
	testing.SetOriginCaller(mallory)
	testing.SetRealm(testing.NewCodeRealm(taproomChecker))
	Stamp(cross(cur), "taproom", "")
	testing.SetRealm(testing.NewUserRealm(bob))
	id := CreateCrawl(cross(cur), "Fresh route", "taproom", false, "")
	testing.SetOriginSend(chain.Coins{chain.NewCoin("ugnot", 2000000)})
	FundCrawl(cross(cur), id, 1000000)
	testing.SetOriginSend(nil)
	testing.SetRealm(testing.NewUserRealm(mallory)) // stamped at taproom before joining
	JoinCrawl(cross(cur), id)
	uassert.True(t, FinishedCrawl(mallory.String(), id))
	if ClaimableOf(mallory.String()) > 0 {
		t.Errorf("A4: a gnome that walked the route before joining was paid from the pool")
	}

	// ---- A5. non-GNOT coins cannot fund a pool ----
	testing.SetRealm(testing.NewUserRealm(bob))
	testing.SetOriginSend(chain.Coins{chain.NewCoin("fakegnot", 5000000)})
	uassert.AbortsWithMessage(t, cur, "attach GNOT (ugnot) only", func() { FundCrawl(cross(cur), id, 1000000) })
	testing.SetOriginSend(chain.Coins{chain.NewCoin("ugnot", 1000000), chain.NewCoin("fakegnot", 1)})
	uassert.AbortsWithMessage(t, cur, "attach GNOT (ugnot) only", func() { FundCrawl(cross(cur), id, 1000000) })
	testing.SetOriginSend(nil)

	// ---- A6. a bad checker path is refused, not silently blanked ----
	testing.SetRealm(testing.NewUserRealm(admin))
	uassert.AbortsWithMessage(t, cur, "bad checker path", func() { SetChecker(cross(cur), "hearthstitch", "not a path") })
	uassert.True(t, strings.HasPrefix(StopChecker("hearthstitch"), "gno.land/r/"))

	// ---- A7. curators hide a spam crawl; strangers cannot ----
	testing.SetRealm(testing.NewUserRealm(eve))
	uassert.AbortsWithMessage(t, cur, "curator only", func() { HideCrawl(cross(cur), spamID, true) })
	testing.SetRealm(testing.NewUserRealm(admin))
	HideCrawl(cross(cur), spamID, true)
	if strings.Contains(Render("crawls"), "scam") || strings.Contains(Render("crawl/"+spamID), "scam") {
		t.Errorf("A7: a hidden crawl still shows")
	}
	testing.SetRealm(testing.NewUserRealm(carol))
	uassert.AbortsWithMessage(t, cur, "this crawl was hidden by a curator", func() { JoinCrawl(cross(cur), spamID) })

	// ---- A8. our own wallets never take a Founder spot ----
	testing.SetRealm(testing.NewUserRealm(admin))
	MarkTeamWallet(cross(cur), eve.String(), true)
	testing.SetOriginCaller(eve)
	testing.SetRealm(testing.NewCodeRealm(taproomChecker))
	Stamp(cross(cur), "taproom", "")
	uassert.True(t, IsHatched(eve.String()))
	uassert.False(t, IsFounder(eve.String()))
}
