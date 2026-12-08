# Wanderhat

**Your gnome goes on a crawl through Gno.land.**

Get a one-of-a-kind gnome. Use real apps on Gno.land (claim a username, play a round of Taproom, place a stitch on Hearthstitch, sail into a Brinewar battle) and your gnome collects each app's item. Every stamp is checked **on-chain, against that app's own records**, by a small checker realm anyone can read. Nobody can fake a stamp, not even us.

None of these apps had to integrate with Wanderhat. That's the point: a checker reads records the app already keeps, so any Gno app can become a stop without its builder lifting a finger.

| | |
|---|---|
| **Demo video (2:35)** | https://youtu.be/L2TGfCJlvf4 |
| **Website** | https://wanderhat.vercel.app |
| **The Hearth (main realm), rendered on gnoweb** | https://onyx.testnets.gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1 |
| **Live crawl with a 100 GNOT pool** | https://wanderhat.vercel.app/crawls/1 |
| **Network** | Gno.land Onyx testnet (`onyx-1`) |

---

## Judges: check it in 2 minutes, no wallet needed

0. **Take the 30-second tour:** [wanderhat.vercel.app/tour](https://wanderhat.vercel.app/tour). A pretend crawl that hatches a gnome, stamps it and pays out, so you see the whole loop before touching a wallet.
1. **Open the Hearth on gnoweb:** [`/r/…/wanderhat/v1`](https://onyx.testnets.gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1). The garden, the live feed and the stats are all drawn by the realm's own `Render()`, with gnome art generated on chain as SVG.
2. **Open the stop list:** [`…/wanderhat/v1:stops`](https://onyx.testnets.gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1:stops). Each stop names a real app and the checker that reads it.
3. **Read a checker:** for example [the Brinewar checker's source](https://onyx.testnets.gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/stops/brinewar/v1$source). It's about 45 lines: it imports Brinewar, asks whether you're a captain, and only then asks the Hearth to stamp you.
4. **See the crawl with real GNOT on it:** [crawl #1](https://wanderhat.vercel.app/crawls/1). Its 100 GNOT pool pays 2 GNOT to each person who walks the route.
5. **Try to cheat (optional, with a wallet):** call any checker's `Visit` without having used the app. It refuses. Call `Hearth.Stamp` directly from your wallet: *"only a registered checker realm can stamp"*.

---

## How it works

```
  you ──use──▶  Brinewar (someone else's app, unchanged)
   │                    ▲
   │ Visit()            │ reads PlayerJSON(you)
   ▼                    │
  stops/brinewar/v1  ───┘   (checker realm, ~50 lines, no state)
   │
   │ Stamp(cross, "brinewar", evidence)
   ▼
  wanderhat/v1  (the Hearth)
     • only the registered checker for that stop may stamp
     • one stamp per wallet per stop
     • first stamp hatches your egg: traits rolled from on-chain data
     • stamp → item on your gnome → level → crawl progress → GNOT reward
```

- **Join:** `Join()` gives your wallet a free egg (one per wallet). The first 10 real users become **Founders** and get a crown.
- **Stamp:** each stop has a checker realm. Its `Visit()` must be called from your own wallet (`IsUserCall`), reads the app's own records, and calls `Hearth.Stamp`. The Hearth checks that the caller is *exactly* the registered checker for that stop (`prev.PkgPath()`), and that scripts (MsgRun) can't stamp.
- **Hatch:** your first stamp hatches the egg. Traits (hat, beard, coat, pet…) are rolled from block data, and rarity runs from Common (56.5%) to Legendary (1.25%).
- **Level up:** items show on your gnome. Levels come at 3, 7 and 13 stamps.
- **Crawls:** anyone can make a route of stops, share the link, and optionally put GNOT on it. People who join and then walk the route earn the reward automatically.
- **Free start:** a brand-new Adena wallet gets 5 test GNOT from the site (once per wallet) so the first gnome and stamps cost the player nothing.
- **One popup per stop:** for stops done on the site (stitch, name, wrap), the app action and the `Visit` stamp go in one transaction, so one Adena approval does both.
- **House gnome in the Taproom:** Taproom needs 2 players, so a house gnome joins your round if nobody else does. It always picks 0, so the best you can do against it is tie and get your GNOT back, but the finished round still earns your Taproom stamp. It plays each wallet once a day. Rounds against it take 3 minutes, and it reveals and settles for you.
- **Soulbound NFT:** a hatched gnome can be minted as a GRC-721 token whose image is drawn live from its current state. It can never be transferred.

### Why this is a Gno app, not a port

- **Cross-realm reads with no oracle.** A checker imports another developer's realm and calls its public functions directly. On most chains this needs an indexer or an oracle. On Gno it's an import.
- **Stamping is guarded by realm identity.** The Hearth trusts a call only because `cur.Previous().PkgPath()` is the registered checker. There are no signatures or API keys.
- **Render() is a whole second front end.** The garden, the stops, the crawls and the stats are readable on gnoweb with no website at all.
- **Readable source on chain.** Every checker's logic is one click away (`$source`), so "verify it yourself" is literal.

---

## The stops (all live on onyx)

| Stop | App (not ours) | What counts | Item |
|---|---|---|---|
| Gno.land usernames | `r/sys/users` | you registered a name | Name tag |
| Taproom | `r/g1vxsg…/taproom/v2` | you scored in a settled round | Tankard |
| Hearthstitch | `r/g1ehta…/hearthstitch` | you placed a stitch | Spool |
| Undercroft | `r/g1qxrg…/undercroft` | you entered the dungeon | Cellar key |
| Brinewar | `r/g1h4uz…/brinewar/v8` | you enlisted as a captain | Anchor pin |
| Tengen Go | `r/g16v9v…/tengen/v3` | you played a game of Go | Tile charm |
| Liar's Dice | `r/g1hjjn…/liarsdice` | you finished a game | Dice pouch |
| Wrapped GNOT | `r/gnoland/wugnot` | you hold wugnot | Silver coin |

Taproom, Hearthstitch and Undercroft are other Gnome Tavern entries, so Wanderhat sends real players to fellow builders.

**Adding a stop** is open to anyone. Write a checker (copy any folder in `gno/r/stops/`), deploy it, and call `ProposeStop`. A curator approves it with `ApproveStop`. At most 20 proposals can wait at once, spam is deleted with `RejectStop`, and the cap is 200 approved stops.

---

## Code

```
gno/
  p/gnomeart/          pure package: traits, rarity table, items, levels, SVG gnome + garden art
  r/wanderhat/         the Hearth: gnomes, stamps, stops registry, crawls, rewards, Render
  r/stops/<key>/       one checker realm per stop (8 live)
  r/nft/               soulbound GRC-721 wrapper over the Hearth
  deps/, stubs/        test-only copies of std packages and tiny stand-ins for the real apps
web/                   React + Vite site, talks to the chain through Adena and public RPC
scripts/               deploy, add stops, set a stop on/off, create a crawl (PowerShell + gnokey)
```

| Realm / package | Path on onyx |
|---|---|
| Hearth | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1` |
| Checkers | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/stops/<key>/v1` |
| Soulbound NFT | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/nft/v1` |
| Art package | `gno.land/p/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/gnomeart/v0` |

### Exported functions

**Hearth: players.** `Join`, `Stamp` (checkers only), `CreateCrawl`, `JoinCrawl`, `FundCrawl`, `CloseRewards`, `ClaimReward`.

**Hearth: curators and owner.** `ProposeStop`, `ApproveStop`, `RejectStop`, `SetStopActive`, `SetChecker`, `HideCrawl`, `AddCurator`, `RemoveCurator`, `SetPaused`, `MarkTeamWallet`.

**Hearth: reads.** `GnomeJSON`, `StopsJSON`, `Stats`, `HasGnome`, `IsHatched`, `ItemsOf`, `StampsOf`, `StampCount`, `HasStamp`, `HasItem`, `LevelOf`, `TierOf`, `IsFounder`, `ClaimableOf`, `FinishedCrawl`, `StopChecker`, `StopActive`, `Owner`, `Render` (`""`, `garden`, `stops`, `crawls`, `stats`).

**Each checker.** `Visit` (stamp me), `Ready(addr)` (would I pass right now?), `Render`.

**NFT.** `Mint`, `Transfer` (always refuses: soulbound), `Name`, `Symbol`, `TotalSupply`, `BalanceOf`, `OwnerOf`, `TokenOf`, `TokenURI` (live SVG), `Teller`, `IsSoulbound`, `Render` (`""`, `token/<id>`).

**gnomeart.** `Roll`, `Gnome`, `Mini`, `Garden`, `Mystery`, `Describe`, `LevelFor`, `LevelName`, `ItemName`, `ItemIcon`, trait and rarity tables. Any realm can import it to draw gnomes.

---

## Tests

```powershell
$env:GNOROOT = 'C:\gno'
gno test ./gno/p/gnomeart ./gno/r/wanderhat ./gno/r/nft ./gno/r/stops/...
```

All 11 packages pass. Beyond the unit tests:

- **Attack tests** (`gno/r/wanderhat/wanderhat_zattack_test.gno`): 8 attacks we tried against our own v0, including rarity grinding, crawl-pool draining, stop-list spam and fake coins. Six of them worked against v0 and are fixed in v1; see [STRESS-TEST.md](STRESS-TEST.md).
- **Full run on a local chain** (gnodev, 4 wallets): 23 of 23 flows pass, with real transactions end to end. They cover proposing and approving stops; Visit refusing before you've used the app and refusing a double visit; hatching and levelling; crawl create, fund, join, walk, get paid and double-claim refused; owner-only close and refund; private crawl invites; and NFT mint, one per wallet, plus transfer refused.

### Measured gas (local chain, same code as onyx)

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
- **Free stops can be farmed.** Rewards are per finisher, so a crawl made only of free stops can be farmed with throwaway wallets. Crawl #1 includes Taproom (a real round with other players) for this reason. Owners can close a pool at any time.
- **Levels.** With 8 stops live, level 3 (13 stamps) isn't reachable yet. It opens as more stops are approved.
- **Crawl cap.** A wallet can be on 24 crawls in total, and finished crawls count.
- **Not unit-testable:** MsgRun callers, because the test library can't fake a `gno.land/e/` realm. The code covers it instead: `Stamp` refuses ephemeral callers, and every checker requires a direct wallet call.
- **Checkers depend on the app's public API.** If an app changes its read functions in a new version, its checker needs `SetChecker` to point at an updated one. The stop's stamps are kept.
- **Starter GNOT caps are best effort.** Only brand-new accounts get it, capped at 25 a day and 2 per IP. The caps live in server memory, so a server restart resets them.
- **The house gnome is a server wallet.** Its picks are honest (always 0) and its moves are normal on-chain calls anyone can read, but it is run by us, not by a realm.
- **Testnet.** Everything runs on onyx. The plan is to move to mainnet once deploying there is open to us, with the same code under a new path.

## Bug hunt

We walked ten player stories on the live site (judge with no wallet, brand-new player, wallet switcher, phone, cheater…) and fixed every bug we found. See [BUG-HUNT.md](BUG-HUNT.md).

## Found while building (for the Gno team)

See [UPSTREAM-ISSUES.md](UPSTREAM-ISSUES.md):
1. Deploying a package that imports a `private = true` realm returns success and charges gas, but the package is never stored.
2. A public RPC outage on 7 Dec where newly added packages couldn't be queried for about two hours, although calls succeeded.

We dropped a planned Gnoël stop because of issue 1. Its checker had no way to import the advent calendar.

---

## Run it yourself

```powershell
# site
cd web; npm install; npm run dev        # http://localhost:5173, uses onyx RPC

# local chain (needs gnodev from the gno repo)
gnodev local -no-web
```

Deploying uses `scripts/deploy.ps1` and `scripts/add-stops.ps1` with a gnokey key named `wanderhat-deployer`. Both prompt for the password, which is never stored.

Built for the **Gno.land Gnome Tavern Hackathon** (DoraHacks, December 2026).
