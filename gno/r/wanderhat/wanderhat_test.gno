package wanderhat

import (
	"chain"
	"chain/banker"
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	"gno.land/p/nt/urequire/v0"
)

var (
	admin   = testutils.TestAddress("admin")
	alice   = testutils.TestAddress("alice")
	bob     = testutils.TestAddress("bob")
	carol   = testutils.TestAddress("carol")
	mallory = testutils.TestAddress("mallory")
)

const (
	taproomChecker = "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/stops/taproom/v1"
	stitchChecker  = "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/stops/hearthstitch/v1"
	fakeChecker    = "gno.land/r/mallory/fakechecker"
)

func TestWanderhat(cur realm, t *testing.T) {
	owner = admin.String()
	curators.Set(owner, true)

	// ---- stops & admin --------------------------------------------------
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsWithMessage(t, cur, "curator only", func() { ApproveStop(cross(cur), "taproom") })
	uassert.AbortsWithMessage(t, cur, "owner only", func() { AddCurator(cross(cur), mallory.String()) })
	uassert.AbortsWithMessage(t, cur, "stop key already used", func() {
		ProposeStop(cross(cur), "taproom", "x", "gno.land/r/x/y", fakeChecker, "tankard", "x", "x")
	})
	uassert.AbortsWithMessage(t, cur, "unknown item: sword", func() {
		ProposeStop(cross(cur), "evil", "x", "gno.land/r/x/y", fakeChecker, "sword", "x", "x")
	})
	// markdown injection in a proposal is stripped
	ProposeStop(cross(cur), "evil", "Evil [click](javascript:alert)", "gno.land/r/x/y", fakeChecker, "torch", "x", "x")
	if st := getStop("evil"); strings.ContainsAny(st.Name, "[]()") || st.Active {
		t.Fatalf("bad proposal state: %q active=%v", st.Name, st.Active)
	}

	// ---- join -------------------------------------------------------------
	testing.SetRealm(testing.NewUserRealm(alice))
	Join(cross(cur))
	uassert.AbortsWithMessage(t, cur, "you already have a gnome", func() { Join(cross(cur)) })
	uassert.True(t, HasGnome(alice.String()))
	uassert.False(t, IsHatched(alice.String()))

	// ---- forgery matrix ---------------------------------------------------
	// 1. a user cannot call Stamp directly
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "only a registered checker realm can stamp", func() { Stamp(cross(cur), "taproom", "") })
	// 2. a realm that is not the stop's checker
	testing.SetOriginCaller(alice)
	testing.SetRealm(testing.NewCodeRealm(fakeChecker))
	uassert.AbortsWithMessage(t, cur, "realm "+fakeChecker+" is not the checker for stop taproom", func() { Stamp(cross(cur), "taproom", "") })
	// 3. the right checker for a different stop
	testing.SetOriginCaller(alice)
	testing.SetRealm(testing.NewCodeRealm(stitchChecker))
	uassert.AbortsWithMessage(t, cur, "realm "+stitchChecker+" is not the checker for stop taproom", func() { Stamp(cross(cur), "taproom", "") })
	// 4. an unapproved stop, even from its own checker
	testing.SetOriginCaller(alice)
	testing.SetRealm(testing.NewCodeRealm(fakeChecker))
	uassert.AbortsWithMessage(t, cur, "unknown or inactive stop: evil", func() { Stamp(cross(cur), "evil", "") })
	// 5. a stop that does not exist
	testing.SetOriginCaller(alice)
	testing.SetRealm(testing.NewCodeRealm(taproomChecker))
	uassert.AbortsWithMessage(t, cur, "unknown or inactive stop: nope", func() { Stamp(cross(cur), "nope", "") })

	// ---- a real stamp -----------------------------------------------------
	testing.SetOriginCaller(alice)
	testing.SetRealm(testing.NewCodeRealm(taproomChecker))
	Stamp(cross(cur), "taproom", "3 rounds played")
	a := alice.String()
	uassert.True(t, IsHatched(a))
	uassert.True(t, IsFounder(a))
	uassert.True(t, HasStamp(a, "taproom"))
	uassert.True(t, HasItem(a, "tankard"))
	uassert.Equal(t, "tankard", ItemsOf(a))
	uassert.NotEqual(t, "", TierOf(a))
	// 6. the same stamp twice
	testing.SetOriginCaller(alice)
	testing.SetRealm(testing.NewCodeRealm(taproomChecker))
	uassert.AbortsWithMessage(t, cur, "this gnome already has the taproom stamp", func() { Stamp(cross(cur), "taproom", "") })
	// 7. stamping auto-creates a gnome for a newcomer; the signer, not an
	// argument, decides who gets the stamp
	testing.SetOriginCaller(carol)
	testing.SetRealm(testing.NewCodeRealm(stitchChecker))
	Stamp(cross(cur), "hearthstitch", "")
	uassert.True(t, HasStamp(carol.String(), "hearthstitch"))
	uassert.False(t, HasStamp(a, "hearthstitch"))
	// 8. a disabled stop stops stamping
	testing.SetRealm(testing.NewUserRealm(admin))
	SetStopActive(cross(cur), "hearthstitch", false)
	testing.SetOriginCaller(alice)
	testing.SetRealm(testing.NewCodeRealm(stitchChecker))
	uassert.AbortsWithMessage(t, cur, "unknown or inactive stop: hearthstitch", func() { Stamp(cross(cur), "hearthstitch", "") })
	testing.SetRealm(testing.NewUserRealm(admin))
	SetStopActive(cross(cur), "hearthstitch", true)
	// 9. pause blocks everything
	testing.SetRealm(testing.NewUserRealm(admin))
	SetPaused(cross(cur), true)
	testing.SetOriginCaller(alice)
	testing.SetRealm(testing.NewCodeRealm(stitchChecker))
	uassert.AbortsWithMessage(t, cur, "Wanderhat is paused for maintenance", func() { Stamp(cross(cur), "hearthstitch", "") })
	testing.SetRealm(testing.NewUserRealm(admin))
	SetPaused(cross(cur), false)
	// 10. evidence cannot inject markdown
	testing.SetOriginCaller(alice)
	testing.SetRealm(testing.NewCodeRealm(stitchChecker))
	Stamp(cross(cur), "hearthstitch", "![x](https://evil.example/a.png)")
	if strings.ContainsAny(claimAt(a, "hearthstitch").Evidence, "[]()") {
		t.Fatal("evidence not cleaned")
	}
	uassert.Equal(t, 2, StampCount(a))

	// ---- crawls -----------------------------------------------------------
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsWithMessage(t, cur, "unknown or inactive stop: evil", func() {
		CreateCrawl(cross(cur), "Bad", "taproom,evil", false, "")
	})
	uassert.AbortsWithMessage(t, cur, "stop listed twice: taproom", func() {
		CreateCrawl(cross(cur), "Twice", "taproom,taproom", false, "")
	})
	id := CreateCrawl(cross(cur), "Tavern night", "taproom, hearthstitch", false, "")
	uassert.Equal(t, "1", id)
	// funding: only the owner, only ugnot, reward covered
	testing.SetOriginSend(chain.Coins{chain.NewCoin("ugnot", 3000000)})
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsWithMessage(t, cur, "only the crawl owner can fund it", func() { FundCrawl(cross(cur), id, 1000000) })
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsWithMessage(t, cur, "reward per finisher must be positive and covered by the pool", func() {
		FundCrawl(cross(cur), id, 5000000)
	})
	FundCrawl(cross(cur), id, 1000000)
	testing.SetOriginSend(nil)
	uassert.Equal(t, int64(3000000), getCrawl(id).Pool)

	// alice already holds both stamps: joining finishes the crawl at once,
	// but the pool only pays gnomes that walked at least one stop after joining
	testing.SetRealm(testing.NewUserRealm(alice))
	JoinCrawl(cross(cur), id)
	uassert.True(t, FinishedCrawl(a, id))
	uassert.Equal(t, int64(0), ClaimableOf(a))
	uassert.Equal(t, int64(3000000), getCrawl(id).Pool)
	uassert.AbortsWithMessage(t, cur, "already on this crawl", func() { JoinCrawl(cross(cur), id) })

	// carol finishes by walking: join first, stamp later, and is paid
	testing.SetRealm(testing.NewUserRealm(carol))
	JoinCrawl(cross(cur), id)
	uassert.False(t, FinishedCrawl(carol.String(), id))
	testing.SetOriginCaller(carol)
	testing.SetRealm(testing.NewCodeRealm(taproomChecker))
	Stamp(cross(cur), "taproom", "")
	uassert.True(t, FinishedCrawl(carol.String(), id))
	uassert.Equal(t, int64(1000000), ClaimableOf(carol.String()))
	uassert.Equal(t, int64(2000000), getCrawl(id).Pool)

	// claim pays real coins
	realmAddr := chain.PackageAddress(selfPath)
	testing.IssueCoins(realmAddr, chain.Coins{chain.NewCoin("ugnot", 3000000)})
	testing.SetRealm(testing.NewUserRealm(carol))
	ClaimReward(cross(cur))
	uassert.Equal(t, int64(0), ClaimableOf(carol.String()))
	bk := banker.NewReadonlyBanker()
	uassert.Equal(t, int64(1000000), bk.GetCoins(carol).AmountOf("ugnot"))
	uassert.AbortsWithMessage(t, cur, "nothing to claim", func() { ClaimReward(cross(cur)) })

	// owner closes rewards and gets the rest back
	testing.SetRealm(testing.NewUserRealm(bob))
	CloseRewards(cross(cur), id)
	uassert.Equal(t, int64(2000000), ClaimableOf(bob.String()))

	// private crawls
	testing.SetRealm(testing.NewUserRealm(bob))
	pid := CreateCrawl(cross(cur), "Mentees only", "taproom", true, alice.String())
	testing.SetRealm(testing.NewUserRealm(mallory))
	uassert.AbortsWithMessage(t, cur, "this is a private crawl", func() { JoinCrawl(cross(cur), pid) })
	testing.SetRealm(testing.NewUserRealm(alice))
	JoinCrawl(cross(cur), pid)
	uassert.True(t, FinishedCrawl(a, pid))

	// invite links: a private crawl anyone with the code can join
	code := "k3x9-secret-code"
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsWithMessage(t, cur, "invite code hash must be 64 hex characters", func() {
		CreateCrawlWithLink(cross(cur), "Link night", "taproom", "nothex")
	})
	lid := CreateCrawlWithLink(cross(cur), "Link night", "taproom", hashCode(code))
	uassert.True(t, CrawlHasLink(lid), "has link")
	uassert.False(t, CrawlHasLink(pid))
	uassert.True(t, strings.Contains(Render("crawl/"+lid), "invite link"), "render link")
	dave := testutils.TestAddress("dave")
	testing.SetRealm(testing.NewUserRealm(dave))
	uassert.AbortsWithMessage(t, cur, "this is a private crawl", func() { JoinCrawl(cross(cur), lid) })
	uassert.AbortsWithMessage(t, cur, "this invite link is not valid (it may have been replaced)", func() {
		JoinCrawlWithCode(cross(cur), lid, "wrong")
	})
	JoinCrawlWithCode(cross(cur), lid, code)
	uassert.True(t, contains(getGnome(dave.String()).Crawls, lid), "dave joined")
	uassert.AbortsWithMessage(t, cur, "already on this crawl", func() { JoinCrawlWithCode(cross(cur), lid, code) })
	// only the owner can replace the link; the old code then stops working
	uassert.AbortsWithMessage(t, cur, "only the crawl owner can change its invite link", func() {
		SetInviteCode(cross(cur), lid, hashCode("mine now"))
	})
	testing.SetRealm(testing.NewUserRealm(bob))
	SetInviteCode(cross(cur), lid, hashCode("new-code"))
	erin := testutils.TestAddress("erin")
	testing.SetRealm(testing.NewUserRealm(erin))
	uassert.AbortsWithMessage(t, cur, "this invite link is not valid (it may have been replaced)", func() {
		JoinCrawlWithCode(cross(cur), lid, code)
	})
	JoinCrawlWithCode(cross(cur), lid, "new-code")
	// a crawl without a link refuses codes, and links can be switched off
	uassert.AbortsWithMessage(t, cur, "this invite link is not valid (it may have been replaced)", func() {
		JoinCrawlWithCode(cross(cur), pid, "")
	})
	testing.SetRealm(testing.NewUserRealm(bob))
	SetInviteCode(cross(cur), lid, "")
	uassert.False(t, CrawlHasLink(lid))
	// a realm cannot join on a player's behalf
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "join from your own wallet", func() { JoinCrawlWithCode(cross(cur), lid, "new-code") })

	// ---- render -----------------------------------------------------------
	home := Render("")
	urequire.True(t, strings.Contains(home, "# Wanderhat"), "home title")
	urequire.True(t, strings.Contains(home, "data:image/svg+xml"), "home garden image")
	g := Render("gnome/" + a)
	urequire.True(t, strings.Contains(g, "Founder"), "founder title")
	urequire.True(t, strings.Contains(g, "Tankard") || strings.Contains(g, "tankard"), "item listed")
	urequire.True(t, strings.Contains(Render("gnome/"+mallory.String()), "No gnome yet"), "no gnome")
	urequire.True(t, strings.Contains(Render("garden?page=1"), "Gnomes 1 to"), "garden")
	urequire.True(t, strings.Contains(Render("stops"), "Taproom"), "stops")
	urequire.True(t, strings.Contains(Render("stops"), "Waiting for a curator"), "pending stops")
	cr := Render("crawls")
	urequire.True(t, strings.Contains(cr, "Tavern night") && !strings.Contains(cr, "Mentees only"), "crawls hides private")
	urequire.True(t, strings.Contains(Render("crawl/"+id), "Route"), "crawl page")
	urequire.True(t, strings.Contains(Render("item/tankard"), "Taproom"), "item page")
	urequire.True(t, strings.Contains(Render("stats"), "Rarity so far"), "stats")
	urequire.True(t, strings.Contains(Render("nowhere"), "Not found"), "404")
	urequire.True(t, strings.Contains(GnomeJSON(a), `"hatched":true`), "json")
	urequire.True(t, strings.Contains(StopsJSON(), `{"key":"taproom"`), "stops json")

	// team wallets leave the real-user count
	before := realUsers()
	testing.SetRealm(testing.NewUserRealm(admin))
	MarkTeamWallet(cross(cur), alice.String(), true)
	uassert.Equal(t, before-1, realUsers())
}

func TestGnot(t *testing.T) {
	cases := map[int64]string{0: "0", 1000000: "1", 1500000: "1.5", 1234567: "1.234567", 10: "0.00001"}
	for in, want := range cases {
		if got := gnot(in); got != want {
			t.Errorf("gnot(%d) = %s, want %s", in, got, want)
		}
	}
}
