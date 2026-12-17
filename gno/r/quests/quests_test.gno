package quests

import (
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	coblyn "gno.land/r/nym-coblyn000/coblyn/miner/v2"
	seerhall "gno.land/r/g10y4q0lhfkynwmnsg5vwme0558l38ez94t39epw/seerhall/hall"
	someday "gno.land/r/g15mhhh6zg05lnarruds46u690mpgjfxad0nlzah/someday"
	orgen "gno.land/r/g1xs8g4c2fv0k5ypkhukx6k5fqs82akgp7v7pacv/orgen"
	rumble "gno.land/r/g13lyxkm24zf875kuczhv4z45smvmp8me7v3cdg3/rumble"
	undercroft "gno.land/r/g1qxrget3ve4rcvg89m4cl39r5h6waxr5xy624ee/undercroft"
	taproom "gno.land/r/g1vxsg6ht4nklaud70yaszcgkhc9ttancr9nlzzq/taproom/v2"
	wugnot "gno.land/r/gnoland/wugnot"
)

func have(key string, who address) int64 { return progress(find(key), who) }

func TestLevels(t *testing.T) {
	uassert.Equal(t, 0, LevelFor(0))
	uassert.Equal(t, 0, LevelFor(2))
	uassert.Equal(t, 1, LevelFor(3))
	uassert.Equal(t, 2, LevelFor(7))
	uassert.Equal(t, 2, LevelFor(12))
	uassert.Equal(t, 3, LevelFor(13))
	uassert.Equal(t, 4, LevelFor(15))
	uassert.Equal(t, 9, LevelFor(25))
	uassert.Equal(t, 10, LevelFor(27))
	uassert.Equal(t, 10, LevelFor(99))
	uassert.Equal(t, "Veteran", LevelName(2))
	uassert.Equal(t, "Legend of the Tavern", LevelName(10))
	uassert.Equal(t, "", LevelName(11))
	uassert.Equal(t, 27, StampsFor(10))
	uassert.Equal(t, 0, StampsFor(11))
	// enough quests exist for level 10 with the 9 live stops
	uassert.True(t, len(quests)+9 >= StampsFor(10)+3)
}

func TestKeysUnique(t *testing.T) {
	seen := map[string]bool{}
	for _, x := range quests {
		uassert.False(t, seen[x.Key], x.Key)
		seen[x.Key] = true
		uassert.True(t, len(x.Key) <= 24)
		uassert.True(t, strings.HasPrefix(x.Key, x.Stop+"-"))
		uassert.True(t, len(x.Name) <= 40)
		uassert.True(t, len(x.Task) <= 90, x.Key)
		uassert.True(t, x.Need > 0)
	}
}

func TestProgress(cur realm, t *testing.T) {
	a := testutils.TestAddress("alice")
	b := testutils.TestAddress("bob")

	taproom.SetLifetime(cross(cur), a, 40)
	taproom.SetStreak(cross(cur), a, 2)
	uassert.Equal(t, int64(40), have("taproom-2", a))
	uassert.Equal(t, int64(40), have("taproom-3", a))
	uassert.Equal(t, int64(2), have("taproom-4", a))
	uassert.True(t, Ready(a, "taproom-2"))
	uassert.False(t, Ready(a, "taproom-3"))
	uassert.True(t, Ready(a, "taproom-4"))

	seerhall.SetForecasts(cross(cur), a, 3)
	seerhall.SetScore(cross(cur), a, -5, 1)
	uassert.Equal(t, int64(3), have("seerhall-2", a))
	uassert.Equal(t, int64(1), have("seerhall-3", a))
	uassert.Equal(t, int64(0), have("seerhall-4", a)) // negative rating counts as 0
	seerhall.SetScore(cross(cur), a, 12, 2)
	uassert.True(t, Ready(a, "seerhall-4"))

	someday.SetOutbox(cross(cur), a, `[{"status":"sealed"},{"status":"canceled"},{"status":"opened"},{"status":"sealed"}]`)
	someday.SetInbox(cross(cur), a, `[{"status":"sealed"}]`)
	uassert.Equal(t, int64(3), have("someday-2", a))
	uassert.Equal(t, int64(1), have("someday-3", a))
	uassert.Equal(t, int64(0), have("someday-4", a))
	someday.SetInbox(cross(cur), a, `[{"status":"opened"}]`)
	uassert.True(t, Ready(a, "someday-4"))

	orgen.SetHandVotes(cross(cur), a, 7, 0)
	uassert.True(t, Ready(a, "orgen-3"))
	uassert.False(t, Ready(a, "orgen-4"))

	rumble.SetBot(cross(cur), "zip", a, 3, 4, 1)
	rumble.SetBot(cross(cur), "zap", a, 2, 0, 0)
	rumble.SetBot(cross(cur), "bobbot", b, 9, 9, 9)
	uassert.Equal(t, int64(5), have("rumble-2", a))
	uassert.Equal(t, int64(10), have("rumble-3", a))
	uassert.True(t, Ready(a, "rumble-4"))

	undercroft.SetJSON(cross(cur), a.String(), `{"at":2,"inventory":[{"id":"x","glyph":"L"},{"id":"y","glyph":"K"}],"seen":[[0,1],[2,3],[5,1]],"journal":["[x]"]}`)
	uassert.Equal(t, int64(3), have("undercroft-2", a))
	uassert.Equal(t, int64(2), have("undercroft-4", a))
	undercroft.SetJSON(cross(cur), b.String(), `{"at":0,"inventory":[],"seen":[]}`)
	uassert.Equal(t, int64(0), have("undercroft-2", b))
	uassert.Equal(t, int64(0), have("undercroft-4", b))

	coblyn.SetState(cross(cur), a, `{"v":3,"wallet":30,"mined":12,"value":0}`)
	coblyn.SetSeason(cross(cur), a, `{"season":1,"final":false}`)
	uassert.Equal(t, int64(12), have("coblyn-2", a))
	uassert.Equal(t, int64(0), have("coblyn-3", a))
	coblyn.SetSeason(cross(cur), a, `{"season":1,"final":true}`)
	uassert.True(t, Ready(a, "coblyn-3"))

	wugnot.SetBalance(cross(cur), a, 999999)
	uassert.False(t, Ready(a, "wugnot-2"))
	wugnot.SetBalance(cross(cur), a, 1000000)
	uassert.True(t, Ready(a, "wugnot-2"))

	// bob's records are his own
	uassert.Equal(t, int64(0), have("taproom-2", b))
	uassert.Equal(t, int64(27), have("rumble-3", b))
	uassert.False(t, Ready(b, "nope"))
}

func TestVisitRefused(cur realm, t *testing.T) {
	c := testutils.TestAddress("carol")
	testing.SetRealm(testing.NewUserRealm(c))
	uassert.AbortsWithMessage(t, cur, "unknown quest: taproom-9", func() { Visit(cross(cur), "taproom-9") })
	uassert.AbortsWithMessage(t, cur, "Forecast 3 different Seerhall questions first (you have 0 of 3 forecasts)",
		func() { Visit(cross(cur), "seerhall-2") })
}

func TestVisitNeedsWallet(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/mallory/proxy"))
	uassert.AbortsWithMessage(t, cur, "visit from your own wallet", func() { Visit(cross(cur), "taproom-2") })
}

func TestJSON(t *testing.T) {
	js := QuestsJSON()
	uassert.True(t, strings.HasPrefix(js, `[{"key":"taproom-2","stop":"taproom","tier":2,`))
	uassert.Equal(t, len(quests), strings.Count(js, `"key":`))
	r := Render("")
	uassert.True(t, strings.Contains(r, "| 10 | Legend of the Tavern | 27 |"))
}

func TestProgressJSON(t *testing.T) {
	d := testutils.TestAddress("dave")
	js := ProgressJSON(d)
	uassert.True(t, strings.HasPrefix(js, `[{"key":"taproom-2","have":0,"need":30,"stamped":false}`))
	uassert.Equal(t, `{"level":0,"name":"Wanderer","stamps":0,"next":3,"max":10}`, LevelJSON(d.String()))
}
