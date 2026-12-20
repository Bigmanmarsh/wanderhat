# Wanderhat

**Your gnome goes on a crawl through Gno.land.**

Most new Gno.land apps have the same problem: nobody knows they exist, and nobody has a reason to try them. Wanderhat turns the whole ecosystem into a pub crawl. You get a one-of-a-kind gnome, then use real apps other teams built and put live on mainnet: forecast in Seerhall, seal a time capsule in Someday, vote in Orgen, explore the Undercroft, battle bots in Realm Rumble, play tic-tac-toe against an on-chain neural net. Every real use stamps your gnome, and every stamp is checked **on chain, against that app's own records**, by a small checker realm anyone can read. Nobody can fake a stamp, not even us.

None of these apps had to integrate with Wanderhat. A checker reads records the app already keeps, so any live Gno app can become a stop without its builder lifting a finger, and every Wanderhat player becomes a real user for the teams behind those apps. A gnome's level is then a public record of real activity on Gno.land that any app, Discord or airdrop can check with one line.

| | |
|---|---|
| **Demo video (1:27, all mainnet)** | https://youtu.be/6i_3-YlFby0 |
| **Website** | https://wanderhat.vercel.app |
| **The Hearth on mainnet (gnoweb)** | https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1 |
| **Mainnet realm path** | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1` |
| **Harder tasks and levels (gnoweb)** | https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/quests/v1 |
| **Funded crawl #1** | https://wanderhat.vercel.app/crawls/1 |
| **Networks** | Gno.land mainnet (`gnoland-1`, Gno 1.9), the default on the site; the Onyx testnet stays available as a free practice mode |

---

## Judges: check it in 2 minutes, no wallet needed

0. **Take the 30-second tour:** [wanderhat.vercel.app/tour](https://wanderhat.vercel.app/tour). A pretend crawl that hatches a gnome, stamps it and pays out, so you see the whole loop before touching a wallet.
1. **Open the Hearth on mainnet:** [`/r/…/wanderhat/v1`](https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1). The garden, the stops, the crawls and the stats are all drawn by the realm's own `Render()`, with gnome art generated on chain as SVG.
2. **Open the stop list:** [`…/wanderhat/v1:stops`](https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1:stops). Each stop names a real app and the checker that reads it.
3. **Read a checker:** [the Seerhall checker's source](https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/stops/seerhall/v1$source&file=seerhall.gno). About 45 lines: it imports Seerhall, asks whether you've made a forecast, and only then asks the Hearth to stamp you.
4. **See the harder tasks and the level ladder:** [`…/wanderhat/quests/v1`](https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/quests/v1). 24 tasks, each checked against the app's own records, and levels 1 to 10.
5. **See the crawl with real GNOT on it:** [crawl #1](https://wanderhat.vercel.app/crawls/1). It pays 1 GNOT to each person who walks the route.
6. **Try to cheat (optional, with a wallet):** call any checker's `Visit` without having used the app, and it refuses. Call `Hearth.Stamp` directly from your wallet: *"only a registered checker realm can stamp"*.

---

## Live on mainnet

Every package is deployed on `gnoland-1` through GPAS and switched on.

| Package | Path |
|---|---|
| The Hearth | [`…/wanderhat/v1`](https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1) |
| Harder tasks and levels 1–10 | [`…/wanderhat/quests/v1`](https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/quests/v1) |
| Gnome art (on-chain SVG) | `gno.land/p/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/gnomeart/v0` |
| Soulbound gnome NFT (GRC721) | [`…/wanderhat/nft/v1`](https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/nft/v1) |
| Gnome perks | [`…/wanderhat/perks/v1`](https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/perks/v1) |
| Stop checkers (10) | `…/stops/usernames/v1`, `…/stops/wugnot/v2`, `…/stops/seerhall/v1`, `…/stops/someday/v1`, `…/stops/orgen/v1`, `…/stops/undercroft/v1`, `…/stops/coblyn/v1`, `…/stops/taproom/v1`, `…/stops/rumble/v1`, `…/stops/tictactoe/v1` |

**36 open stops:** 12 apps, plus 24 harder tasks (3 of them tic-tac-toe tiers) on top of their base stops. Ten of the twelve apps belong to other teams; usernames and wrapped GNOT are Gno.land's own.

**First stop built by another team:** on 18 Dec the builder of [Bellcote](https://bellcote.vercel.app) (Telegram and Discord alerts for Gno.land apps) wrote and deployed their own checker, [`gnomestop/v1`](https://gno.land/r/g1vnnne2qlv0uxesvga7tqse7dhen4jt0sra2cp5/gnomestop/v1), and proposed it with `ProposeStop`. We read the deployed source and approved it on 19 Dec at block 2388630. Bellcote can also ping you about Wanderhat's own events, such as a stamp on your stop.

**Second stop opened by another team:** [Day 100](https://first100days.vercel.app) gives a numbered badge for gno.land's first 100 days. We wrote its checker ([`gno/r/stops/day100`](gno/r/stops/day100)); Day 100's builder deployed it under their own name, [`nym-finney001/gnomestop/v1`](https://gno.land/r/nym-finney001/gnomestop/v1), and proposed it. We checked the deployed code matched ours line for line and approved it on 20 Dec at block 2421175.

**Changed since the 18 Dec deadline:** no Wanderhat contract has changed. The only on-chain changes are the two approvals above, which use the `ProposeStop` and `ApproveStop` flow that was already live, plus README and site updates for those stops.

**Ready and waiting (4):** checkers for Hearthstitch, Lantern & Lode, Ironhearth Raid and Apprentice are written and tested on Gno v1.9.0. The deploy script opens each one only after its app is live on mainnet, so no stop ever points at an app that isn't there.

### What you can do

- **One-click stops.** On Seerhall, Orgen, Undercroft and Coblyn, one Adena popup uses the app and stamps your gnome together. Usernames and wrapped GNOT work the same way.
- **Harder tasks (II, III, IV).** Every stop has more to do after the first stamp, 24 tasks in all: earn 100 Taproom points, play Taproom two weeks in a row, explore 6 Undercroft rooms, collect 3 glyphs, win 5 Rumble matches, have a Seerhall forecast scored, open a Someday capsule, forge an Orgen encounter, finish a Coblyn season, beat the tic-tac-toe AI. The quests realm reads each app's records, and the site shows a progress bar for every task.
- **Ten levels.** Levels come at 3, 7, 13, 15, 17, 19, 21, 23, 25 and 27 stamps, from Regular up to Legend of the Tavern. `quests.LevelOf(addr)` is public.
- **Games you can replay.** Tic-tac-toe against XORealm's on-chain neural net: the site plays the game, then `stops/tictactoe/v1.Record` reads the finished board, checks the game is yours, and stamps the tiers you reached. Every AI move comes with a replay receipt. Realm Rumble's bot ladder can be replayed too, and its tiers count your matches and wins.
- **Crawls that pay GNOT.** Anyone can make a route of stops, fund it, and share an invite link. A finished crawl can be checked by any realm with `FinishedCrawl(addr, id)`, so it works as a pass for an allowlist, a Discord role or a beta.
- **Leaderboard, NFT and perks.** The Garden ranks every gnome live from the chain. A hatched gnome can be minted as a soulbound GRC-721 whose picture is drawn from its current state. Anyone can fund a perk for gnomes at a minimum level (GNOT to each, a members-only link, or both), and any app can gate on a level with one line:

```go
import quests "gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/quests/v1"

func Enter(cur realm) {
	if quests.LevelOf(cur.Previous().Address().String()) < 5 {
		panic("level 5 Wanderhat gnomes only")
	}
}
```

### Host your own

- **Add your app as a stop.** Copy any folder in `gno/r/stops/`, make it read your app's records, deploy it, and call `ProposeStop`. A curator approves it with `ApproveStop`. Harder tasks can be added the same way.
- **Run a crawl for your community,** with a GNOT reward, an invite link and a live funnel of who joined and who finished.
- **Fund a perk** for gnomes at the level you choose, and close it any time to take back what's left.

### What's coming next

- More stops as apps go live on mainnet (the four checkers above are ready).
- Perks for levels 4 to 10: `perks/v2` is built and tested (`gno/r/perks2`) and deploys next. Until then new perks go to `perks/v1`, which covers levels 1 to 3.
- Monthly seasons: a new funded crawl each month with a seasonal leaderboard.
- A stop builder, so app owners can make their checker from a form instead of writing Gno.
- A Discord bot that gives roles by gnome level through the public `LevelOf`.

---

## Proof on chain (mainnet)

Every link opens the transaction straight from the mainnet RPC; no explorer or account needed. These are the builder's own wallet walking the full path, which proves each piece works on mainnet.

| What happened | Transaction |
|---|---|
| A stop proposed, then approved | [block 2334095](https://rpc.gno.land/tx?hash=0x1545A6315D16B9B938BCE779E90FE52BEC1A52F43F3FF7BB416BBEC783D27C83), [block 2334099](https://rpc.gno.land/tx?hash=0xFF16D204DBA072A34D2FE0AB05398C8639AB0486412EF3FB68D2B4AEE9D2379D) |
| First gnome (`Join`) | [block 2339097](https://rpc.gno.land/tx?hash=0xA62A0955E7FD21D19A8C60924BE06124B95113CFA235184464167283E43008FD) |
| A username registered and stamped in one transaction (one-click stop) | [block 2339104](https://rpc.gno.land/tx?hash=0x64904A60E388A3DA4ACA75AEC83554D56AA50C55AA9456A5855DF1711954DC96) |
| GNOT wrapped and stamped in one transaction (the checker sees the wugnot balance and supply both grow) | [block 2339734](https://rpc.gno.land/tx?hash=0x25C1E743D8E8BACB1FE9A14F936E9BC53EAD364F3FF8E80420E31220FBF5B71F) |
| Crawl #1 created, then funded with 6 GNOT | [block 2339357](https://rpc.gno.land/tx?hash=0x60999D53943BCBAC7005B9178A8230BF44BFCB25C51539DAE3C398A36AED2B2D), [block 2339361](https://rpc.gno.land/tx?hash=0x9F18A4B47728322077811FD4F9C4033985BCBCD70BE0BBBF2686EE5B19F3CE24) |
| Soulbound gnome NFT #1 minted | [block 2339730](https://rpc.gno.land/tx?hash=0xC708BFB5DC240B38C02C2FA37663D4F1E587D4B433CFD8ED1EDAD54C8BDE1A42) |
| Another team's app used and stamped in one transaction: Undercroft `Enter`, Orgen `Vote`, Coblyn `Join` | [block 2350558](https://rpc.gno.land/tx?hash=0x3371FF15581275203E26DDDECA29E5A0136EEFCAC3C50F7092C60CCB9FB6D0C4), [block 2350561](https://rpc.gno.land/tx?hash=0x688513DDB5A87B3C1E4BD13C9D9318DDA387B87FD0AC9B717611496A9A7DE34D), [block 2350548](https://rpc.gno.land/tx?hash=0xC72D904DD9917A9C52154FFEC93501128F95718C2E5EB20C5F7644959E119907) |
| The whole crawl walked and 1 GNOT paid from the pool (`ClaimReward`) | [block 2350566](https://rpc.gno.land/tx?hash=0x6558630D61AE9A1CBEBA03112A4252997D68EC7796EDB6F4D5738DD3978690BE) |
| A perk funded for level-2 gnomes | [block 2348814](https://rpc.gno.land/tx?hash=0xA21284365B6D4DAD1C0DF885303B16B8E1E08C6C7FFCC423DE1C608DF4F97E22) |
| A harder task stamped by the quests realm (Taproom regular: 34 of 30 points) | [block 2352643](https://rpc.gno.land/tx?hash=0x750C3EFEA425A664283001C2613744ACFF56FE47D715DE1A6082C026C257C00E) |

As of 19 Dec 2026 there are 5 gnomes on mainnet. One is the builder's own, one was started with GNOT we sent, one was funded by the builder of Someday, and two belong to Bellcote's builder, who joined without our GNOT and earned the first Bellcote stamp. Getting more is our main work after the deadline.

## How judges' criteria map to evidence

| Criterion | Evidence |
|---|---|
| **Technical quality (40%)** | A Hearth realm, a reusable art package, 10 checker realms of our own that import live apps, two more opened by other teams (Bellcote wrote its own; Day 100 deployed ours), a quests realm that reads 8 apps for 21 harder tasks (plus 3 tic-tac-toe tiers from its own checker), a soulbound GRC-721 realm and a perks realm, all on mainnet. 65 test functions in 24 packages, including 8 attacks that broke our own v0 ([STRESS-TEST.md](STRESS-TEST.md)). Stamping is guarded by realm identity, not keys. Real mainnet transactions in [Proof on chain](#proof-on-chain-mainnet). |
| **User appeal (20%)** | [A no-wallet tour](https://wanderhat.vercel.app/tour), one-click stops, 24 harder tasks with progress bars, 10 levels, tic-tac-toe and Rumble to replay, a crawl that pays real GNOT, a live leaderboard and perks. Ten player stories walked on the live site ([BUG-HUNT.md](BUG-HUNT.md)). |
| **Creativity (20%)** | A passport across *other teams'* apps, checked from their own records with no integration on their side, and a level any app can trust. Gnome art is drawn on chain as SVG and changes as you level. |
| **Docs and demo (20%)** | This README (2-minute judge path on mainnet, every exported function, gas, honest limits), the [demo video](https://youtu.be/6i_3-YlFby0), and the Gno bugs we hit reported upstream ([gnolang/gno#6594](https://github.com/gnolang/gno/issues/6594), [#6595](https://github.com/gnolang/gno/issues/6595)). |

## How it works

```
  you ──use──▶  Seerhall (someone else's app, unchanged)
   │                    ▲
   │ Visit()            │ reads PlayerInfo(you)
   ▼                    │
  stops/seerhall/v1  ───┘   (checker realm, ~45 lines, no state)
   │
   │ Stamp(cross, "seerhall", evidence)
   ▼
  wanderhat/v1  (the Hearth)
     • only the registered checker for that stop may stamp
     • one stamp per wallet per stop
     • first stamp hatches your egg: traits rolled from on-chain data
     • stamp → item on your gnome → level → crawl progress → GNOT reward
```

- **Join:** `Join()` gives your wallet a free egg (one per wallet). The first 10 wallets to hatch (not counting wallets we mark as ours) become **Founders** and get a golden feather and a rainbow frame. That counts wallets, not people.
- **Stamp:** each stop has a checker realm. Its `Visit()` must be called from your own wallet (`IsUserCall`), reads the app's own records, and calls `Hearth.Stamp`. The Hearth checks that the caller is *exactly* the registered checker for that stop (`prev.PkgPath()`), and that scripts (MsgRun) can't stamp.
- **Hatch:** your first stamp hatches the egg. Traits (hat, beard, coat, pet…) are rolled from block data, and rarity runs from Common (56.5%) to Legendary (1.25%).
- **Level up:** items show on your gnome. The Hearth's own levels come at 3, 7 and 13 stamps; the quests realm extends them to level 10 at 27 stamps, and its harder tasks are stamps too.
- **Crawls:** anyone can make a route of stops, share the link, and optionally put GNOT on it. People who join and then walk the route earn the reward automatically.
- **Free start (testnet practice mode):** a brand-new Adena wallet gets 5 test GNOT from the site (once per wallet). On mainnet the site says plainly what costs real GNOT.
- **One popup per stop:** for stops done on the site (name, wrap, forecast, vote, enter, join a season), the app action and the `Visit` stamp go in one transaction, so one Adena approval does both.
- **House gnome in the Taproom (testnet):** Taproom needs 2 players, so on testnet a house gnome joins your round if nobody else does. On mainnet you start a private room and send the invite link to a friend. It always picks 0, so the best you can do against it is tie and get your GNOT back, but the finished round still earns your Taproom stamp. It plays each wallet once a day. Rounds against it take 3 minutes, and it reveals and settles for you.
- **Soulbound NFT:** a hatched gnome can be minted as a GRC-721 token whose image is drawn live from its current state. It can never be transferred.

### Why this is a Gno app, not a port

- **Cross-realm reads with no oracle.** A checker imports another developer's realm and calls its public functions directly. On most chains this needs an indexer or an oracle. On Gno it's an import.
- **Stamping is guarded by realm identity.** The Hearth trusts a call only because `cur.Previous().PkgPath()` is the registered checker. There are no signatures or API keys.
- **Render() is a whole second front end.** The garden, the stops, the crawls and the stats are readable on gnoweb with no website at all.
- **Readable source on chain.** Every checker's logic is one click away (`$source`), so "verify it yourself" is literal.

---

## The stops (live on mainnet)

| Stop | App (not ours unless noted) | What counts | Harder tasks |
|---|---|---|---|
| Gno.land usernames | `r/sys/users` (Gno.land) | you registered a name | none |
| Wrapped GNOT | `r/gnoland/wugnot` (Gno.land) | you wrapped at least 0.1 GNOT in the same transaction as your visit (your balance and the total supply must both grow, so a gift doesn't count) | hold 1 GNOT of wugnot |
| Seerhall | `r/g10y4q…/seerhall/hall` | you made a forecast | 3 forecasts, one scored, a rating above 0 |
| Someday | `r/g15mhh…/someday` | you sealed a time capsule | 3 capsules, one of yours opened, one sent to you opened |
| Orgen | `r/g1xs8g…/orgen` | you voted on the hero's move | 3 and 7 votes, forge an encounter |
| Undercroft | `r/g1qxrg…/undercroft` | you entered the dungeon | 3 and 6 rooms, 3 glyphs |
| Coblyn | `r/nym-coblyn000/coblyn/miner/v2` | you joined a mining season | mine an ore, finish a season |
| Taproom | `r/g1vxsg…/taproom/v2` | you scored in a settled round | 30 and 100 points, two weeks in a row |
| Realm Rumble | `r/g13lyx…/rumble` | a bot you own has played (Visit takes its name) | win 1, play 10, win 5 |
| Tic-tac-toe vs AI | `r/g1sxp3…/xorealm/v1/apps/tictactoe` | you finished a game | 3 games, a draw or a win, a win |
| Bellcote | `r/g1vnnn…/bell/v4` | you made a chat link request on chain (the checker can't see whether the chat was connected) | none |
| Day 100 | `r/nym-finney001/day100` | you hold a Day 100 badge (marked Founding if claimed by 21 Dec) | none |

Seerhall, Someday, Orgen, Undercroft, Coblyn, Taproom, Realm Rumble, Bellcote and Day 100 are other Gnome Tavern entries, so Wanderhat sends real players to fellow builders.

**Nobody has to build for Wanderhat.** Other composable designs (Undercroft's rooms, attestation systems like Barkeep) need each app to be written for them. A Wanderhat checker reads records the app already keeps, so an app becomes a stop without its builder changing a line, even an app that shipped before Wanderhat existed.

**Adding a stop** is open to anyone. Write a checker (copy any folder in `gno/r/stops/`), deploy it, and call `ProposeStop`. A curator approves it with `ApproveStop`. A proposal needs an existing gnome item, at most 20 proposals can wait at once, spam is deleted with `RejectStop`, and the cap is 200 approved stops.

---

## Code

```
gno/
  p/gnomeart/          pure package: traits, rarity table, items, levels, SVG gnome + garden art
  r/wanderhat/         the Hearth: gnomes, stamps, stops registry, crawls, rewards, Render
  r/stops/<key>/       one checker realm per stop (10 live on mainnet, 4 ready)
  r/quests/            harder tasks and levels 1-10, read from each app's records
  r/perks/, r/perks2/  perks by gnome level (v1 live, v2 built for levels up to 10)
  r/nft/               soulbound GRC-721 wrapper over the Hearth
  deps/, stubs/        test-only copies of std packages and tiny stand-ins for the real apps
web/                   React + Vite site, talks to the chain through Adena and public RPC
scripts/               mainnet.ps1 (deploy everything, open stops), testnet deploy, add stops, create a crawl (PowerShell + gnokey)
```

| Realm / package | Path (same on mainnet and onyx) |
|---|---|
| Hearth | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1` |
| Checkers | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/stops/<key>/v1` |
| Soulbound NFT | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/nft/v1` |
| Quests and levels | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/quests/v1` |
| Perks | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/perks/v1` |
| Art package | `gno.land/p/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/gnomeart/v0` |

### Exported functions

**Hearth: players.** `Join`, `Stamp` (checkers only), `CreateCrawl`, `JoinCrawl`, `FundCrawl`, `CloseRewards`, `ClaimReward`.

**Hearth: curators and owner.** `ProposeStop`, `ApproveStop`, `RejectStop`, `SetStopActive`, `SetChecker`, `HideCrawl`, `AddCurator`, `RemoveCurator`, `SetPaused`, `MarkTeamWallet`.

**Hearth: reads.** `GnomeJSON`, `StopsJSON`, `Stats`, `HasGnome`, `IsHatched`, `ItemsOf`, `StampsOf`, `StampCount`, `HasStamp`, `HasItem`, `LevelOf`, `TierOf`, `IsFounder`, `ClaimableOf`, `FinishedCrawl`, `StopChecker`, `StopActive`, `Owner`, `Render` (`""`, `garden`, `stops`, `crawls`, `stats`).

**Each checker.** `Visit` (stamp me), `Ready(addr)` (would I pass right now?), `Render`. The tic-tac-toe checker has `Record(gameID)` instead of `Visit`, plus `StatsJSON(addr)`.

**Quests.** `Visit(key)` (stamp a harder task), `Ready(addr, key)`, `QuestsJSON`, `ProgressJSON(addr)`, `LevelOf(addr)`, `LevelFor(stamps)`, `LevelName`, `StampsFor(level)`, `LevelJSON(addr)`, `Render`.

**Perks.** `CreatePerk`, `FundPerk`, `ClaimPerk`, `ClosePerk`, `Eligible`, `CanClaim`, `HasClaimed`, `PerkJSON`, `PerksJSON`, `Render`.

**NFT.** `Mint`, `Transfer` (always refuses: soulbound), `Name`, `Symbol`, `TotalSupply`, `BalanceOf`, `OwnerOf`, `TokenOf`, `TokenURI` (live SVG), `Teller`, `IsSoulbound`, `Render` (`""`, `token/<id>`).

**gnomeart.** `Roll`, `Gnome`, `Mini`, `Garden`, `Mystery`, `Describe`, `LevelFor`, `LevelName`, `ItemName`, `ItemIcon`, trait and rarity tables. Any realm can import it to draw gnomes.

---

## Tests

```powershell
$env:GNOROOT = 'C:\gno19'   # a gno v1.9.0 checkout, the mainnet version
gno test ./gno/...
```

All 24 packages pass (65 test functions). Beyond the unit tests:

- **Attack tests** (`gno/r/wanderhat/wanderhat_zattack_test.gno`): 8 attacks we tried against our own v0, including rarity grinding, crawl-pool draining, stop-list spam and fake coins. Six of them worked against v0 and are fixed in v1; see [STRESS-TEST.md](STRESS-TEST.md).
- **Harder tasks** (`gno/r/quests/quests_test.gno`, `gno/r/stops/tictactoe`): progress for the harder tasks is read from stand-ins of each app, `Visit` refuses a task that isn't done and refuses a call from a realm, and the tic-tac-toe checker refuses a game that isn't yours or isn't over.
- **Edge tests** (`wanderhat_zedges_test.gno` and `TestVisitNeedsWallet` in every checker): Founder cap, crawl create and join caps, owner-only pool close with refund, owner-only switches, and no checker accepting a visit from a realm instead of your wallet.
- **Full run on a local chain** (gnodev, 4 wallets): 23 of 23 flows pass, with real transactions end to end. They cover proposing and approving stops; Visit refusing before you've used the app and refusing a double visit; hatching and levelling; crawl create, fund, join, walk, get paid and double-claim refused; owner-only close and refund; private crawl invites; and NFT mint, one per wallet, plus transfer refused.

### Measured gas (local chain; mainnet fee is gas ÷ 1000 ugnot)

| Call | Gas used |
|---|---|
| `Join` | ~6.5M |
| a checker's `Visit` (stamp + hatch) | 11–17M |
| `CreateCrawl` | ~9–10.5M (10.4M on onyx) |
| `JoinCrawl` | 9–10.6M |
| `FundCrawl` | ~6.6M (6.6M on onyx) |
| `ClaimReward` | ~6M |
| NFT `Mint` | 10–11M |

---

## Limits, honestly

- **Rarity isn't true randomness.** It mixes block height, block time and the global stamp count, because Gno has no on-chain randomness beacon. Someone who could land a transaction in one exact block and second could steer their roll, and anyone can retry with a new wallet.
- **One wallet is not one person.** Nothing on chain stops one person from using many wallets, so Founder spots, starter GNOT and crawl rewards can all be farmed by someone willing to make wallets and do each stop in each one. Crawl #1 includes Taproom (a real finished round, one house game per wallet per day) so every farmed wallet costs real effort, and the crawl owner can close a pool at any time with `CloseRewards`.
- **Some stops check light activity.** A checker can only read what the app records. Usernames checks you own a name, Undercroft and Coblyn check you have a player record, Wrapped GNOT checks you minted new wugnot in the same transaction, Taproom checks you finished a real round. The stop table above says exactly what each one reads.
- **Levels.** Level 10 needs 27 stamps and 35 are open, so every level is reachable today. The Hearth's own `LevelOf` stops at 3; use `quests.LevelOf` for levels up to 10.
- **Crawl cap.** A wallet can be on 24 crawls in total, and finished crawls count.
- **Not unit-testable:** MsgRun callers, because the test library can't fake a `gno.land/e/` realm. The code covers it instead: `Stamp` refuses ephemeral callers, and every checker requires a direct wallet call.
- **Checkers depend on the app's public API.** If an app changes its read functions in a new version, its checker needs `SetChecker` to point at an updated one. The stop's stamps are kept.
- **Starter GNOT caps are best effort.** Only brand-new accounts get it, capped at 25 a day and 2 per IP. The caps live in server memory, so a server restart resets them.
- **The owner has admin powers.** The owner wallet can pause writes, point a stop at a new checker (`SetChecker`), switch stops on or off, add or remove curators, and mark wallets as ours so they don't count. Curators can also hide spam crawls. The owner cannot stamp from its own wallet, move anyone's GNOT, or take a crawl pool (only the pool's owner can close it). But because `SetChecker` decides which code may stamp, trusting the stamps means trusting the owner's `SetChecker` calls. Those are public transactions anyone can audit, and the next step is moving these powers to a multisig.
- **The house gnome is a server wallet** (testnet only). Its picks are honest (always 0) and its moves are normal on-chain calls anyone can read, but it is run by us, not by a realm.
- **Few players yet.** Mainnet has 5 gnomes so far, and two of them belong to the same person, Bellcote's builder. Wanderhat's whole point is players, so this is the number to watch.
- **Storage costs are real on mainnet.** Each new stop costs about 0.4 GNOT in storage, and switching on a large realm costs its storage deposit (about 3.9 GNOT for the quests realm), so opening stops is paid for by the deployer.
- **Testnet.** Onyx keeps an older copy as a free practice mode; mainnet is the real deployment.

## Bug hunt

We walked ten player stories on the live site (judge with no wallet, brand-new player, wallet switcher, phone, cheater…) and fixed every bug we found. See [BUG-HUNT.md](BUG-HUNT.md).

## Found while building (for the Gno team)

- **v1.9.0 reserves `cur` everywhere, and the type check runs at enable time.** Our mainnet Hearth passed `addpkg` and GPAS, then was refused when it was switched on ("invalid gno package; type check failed"): a plain local variable named `cur` in a helper. gno v1.8.1 accepts it, so every local test passed. `gno lint` from v1.9.0 points at the exact line. Builders deploying from a v1.8 toolchain will hit this, and the refusal costs the storage deposit for that submission (about 11.8 GNOT for us). A resubmission by the same wallet at the same path then works.

See [UPSTREAM-ISSUES.md](UPSTREAM-ISSUES.md):
1. Deploying a package that imports a `private = true` realm returns success and charges gas, but the package is never stored.
2. A public RPC outage on 7 Dec where newly added packages couldn't be queried for about two hours, although calls succeeded.

We dropped a planned Gnoël stop because of issue 1. Its checker had no way to import the advent calendar.

---

## Run it yourself

```powershell
# site
cd web; npm install; npm run dev        # http://localhost:5173, mainnet by default; switch to testnet at the bottom of the page

# local chain (needs gnodev from the gno repo)
gnodev local -no-web
```

Mainnet deploys use `scripts/mainnet.ps1` (testnet: `scripts/deploy.ps1` and `scripts/add-stops.ps1`) with a gnokey key named `wanderhat-deployer`. They prompt for the password, which is never stored, and each package waits for GPAS before anything that depends on it.

Built for the **Gno.land Gnome Tavern Hackathon** (DoraHacks, December 2026).
