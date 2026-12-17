# Wanderhat

**Your gnome goes on a crawl through Gno.land.**

Get a one-of-a-kind gnome. Use real apps on Gno.land (claim a username, play a round of Taproom, place a stitch on Hearthstitch, sail into a Brinewar battle) and your gnome collects each app's item. Every stamp is checked **on-chain, against that app's own records**, by a small checker realm anyone can read. Nobody can fake a stamp, not even us.

None of these apps had to integrate with Wanderhat. That's the point: a checker reads records the app already keeps, so any Gno app can become a stop without its builder lifting a finger.

| | |
|---|---|
| **Demo video (2:35)** | https://youtu.be/L2TGfCJIvf4 |
| **Website** | https://wanderhat.vercel.app |
| **The Hearth on mainnet (gnoweb)** | https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1 |
| **Mainnet realm path** | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1` |
| **The Hearth on testnet (gnoweb)** | https://onyx.testnets.gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1 |
| **Live crawl with a 100 GNOT pool** | https://wanderhat.vercel.app/crawls/1 |
| **Networks** | Gno.land mainnet (`gnoland-1`), the default on the site; Onyx testnet (`onyx-1`) as a free practice mode |

---

## Live on mainnet (16 Dec 2026)

Every Wanderhat package is deployed on `gnoland-1`, and all of them passed GPAS and are switched on:

| Package | Path |
|---|---|
| The Hearth | [`gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1`](https://gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1) |
| Gnome art (on-chain SVG) | `gno.land/p/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/gnomeart/v0` |
| Soulbound gnome NFT (GRC721) | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/nft/v1` |
| Stop checkers | `…/wanderhat/stops/usernames/v1`, `…/stops/taproom/v1`, `…/stops/undercroft/v1`, `…/stops/wugnot/v2`, `…/stops/seerhall/v1`, `…/stops/someday/v1`, `…/stops/coblyn/v1`, `…/stops/orgen/v1`, `…/stops/rumble/v1` |
| Gnome perks | `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/perks/v1` |

**Open stops on mainnet (9):** Gno.land usernames, Taproom, Undercroft, Wrapped GNOT, Seerhall, Someday (time capsules), Coblyn (a GPU mining game), Orgen (one hero voted on by everyone) and Realm Rumble (bots on a ladder; Visit takes your bot's name and the checker confirms you own it and it has played). Every one of these is another team's live mainnet app; Wanderhat only reads their records.

**Ready and waiting (4):** checkers for Hearthstitch, Lantern & Lode, Ironhearth Raid and Apprentice are written, tested on Gno v1.9.0 and checked against each app's real testnet records. The deploy script opens each one only after its app is live on mainnet, so no stop ever points at an app that isn't there. On mainnet the site says plainly what costs real GNOT (Taproom entry is 1 GNOT, refunded if a round is void), and the free starter GNOT and the house bot stay testnet-only.

**Funded crawl #1:** "First crawl on Gno.land mainnet" (usernames, Wrapped GNOT, Undercroft, Seerhall) holds 6 real GNOT and pays 1 GNOT to each of the first six finishers: [wanderhat.vercel.app/crawls/1](https://wanderhat.vercel.app/crawls/1).

**First mainnet gnome:** `Join` at [block 2339097](https://rpc.gno.land/tx?hash=0xA62A0955E7FD21D19A8C60924BE06124B95113CFA235184464167283E43008FD), then a username registered and stamped in one transaction at [block 2339104](https://rpc.gno.land/tx?hash=0x64904A60E388A3DA4ACA75AEC83554D56AA50C55AA9456A5855DF1711954DC96). That wallet is the builder's own; it proves the full path works on mainnet.

### New since the demo video

- **Leaderboard and gnome perks:** the Garden ranks every gnome by stamps, live from the chain. The new `wanderhat/perks/v1` realm lets anyone fund a perk for gnomes at a minimum level (GNOT to each, a members-only link, or both). It reads the Hearth's `LevelOf`, so a level can't be faked, and the owner can close a perk and take back what's left. Any app can also gate on `hearth.LevelOf(addr)` directly. Tests: `gno/r/perks/perks_test.gno`.
- **Taproom private rooms:** start a room and the site gives you a room code, an invite link and a WhatsApp share button. Friends get 30 minutes to join, and rooms stay out of the public quick-join. No chain change: Taproom already lets anyone join a round by its number.
- **Soulbound gnome NFT on mainnet:** the first one (token #1) was minted by the builder's level-1 gnome, and the public gnome page now shows each gnome's stamps and its NFT.
- **Invite links for private crawls** (mainnet Hearth): `CreateCrawlWithLink`, `JoinCrawlWithCode`, `SetInviteCode`. The chain stores only a SHA-256 of the code, so the link is the key; the owner can replace it and the old link stops working.
- **Crawl progress, live from the chain:** each crawl page shows how many joined gnomes hold each route stamp, so a host sees where people get stuck.
- **"Finished this crawl" as a pass:** any realm can call `FinishedCrawl(addr, id)` to gate an allowlist, a role or a beta on walking a crawl. The crawl page shows the code and checks any wallet.
- **Crawl templates** and a smoother Taproom (5-minute reveal window, automatic reveal prompt, a cancel for a round you never joined, and a way to bring in the house gnome on testnet).
- **New players join the paying crawl in the same popup** as their gnome, because rewards only pay for stamps earned after joining.

---

## Judges: check it in 2 minutes, no wallet needed

0. **Take the 30-second tour:** [wanderhat.vercel.app/tour](https://wanderhat.vercel.app/tour). A pretend crawl that hatches a gnome, stamps it and pays out, so you see the whole loop before touching a wallet.
1. **Open the Hearth on gnoweb:** [`/r/…/wanderhat/v1`](https://onyx.testnets.gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1). The garden, the live feed and the stats are all drawn by the realm's own `Render()`, with gnome art generated on chain as SVG.
2. **Open the stop list:** [`…/wanderhat/v1:stops`](https://onyx.testnets.gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1:stops). Each stop names a real app and the checker that reads it.
3. **Read a checker:** for example [the Brinewar checker's source](https://onyx.testnets.gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/stops/brinewar/v1$source). It's about 45 lines: it imports Brinewar, asks whether you're a captain, and only then asks the Hearth to stamp you.
4. **See the crawl with real GNOT on it:** [crawl #1](https://wanderhat.vercel.app/crawls/1). Its 100 GNOT pool pays 2 GNOT to each person who walks the route.
5. **Try to cheat (optional, with a wallet):** call any checker's `Visit` without having used the app. It refuses. Call `Hearth.Stamp` directly from your wallet: *"only a registered checker realm can stamp"*.

---

## Proof on chain

Every claim below is a real transaction on onyx. Each link opens the transaction straight from the Onyx RPC; no explorer or account needed.

| What happened | Transaction |
|---|---|
| A player's first gnome (`Join`) | [block 1686672](https://rpc.onyx.testnets.gno.land/tx?hash=0xAF211150EB455FE4521C01FBFE5D32262FC05E7C2693CBC4449A72D6E7A4A555) |
| A checker read Hearthstitch's own records and stamped the gnome (`Visit`, cross-realm) | [block 1686731](https://rpc.onyx.testnets.gno.land/tx?hash=0x47C3B3CE55547AB693D00C50CB11D07652C06469E90B7F6209A62DF1C35F6948) |
| Crawl #1 created, then funded with 100 GNOT | [block 1689694](https://rpc.onyx.testnets.gno.land/tx?hash=0x94A4C2EED3A5EEEBA93CC67B22CDB8C6B396F69F1540EB23234C66E9CB6BBC19), [block 1689696](https://rpc.onyx.testnets.gno.land/tx?hash=0x7EA9516FCFDCBC61799EA40A09F18256BA1F3FFAA788791D403DA44FCAE77658) |
| A fresh wallet (the builder's second, made to test the new-player path) joined crawl #1 | [block 1703494](https://rpc.onyx.testnets.gno.land/tx?hash=0xF4303B2554FE82601E1696C8B3B422A3C95D45972F6C7833D4A36F5299F053DC) |
| Its Taproom stamp, from a real finished round | [block 1710086](https://rpc.onyx.testnets.gno.land/tx?hash=0xF917D01A8197350C8589E31739E0062D57F3802B80D837E852A18D254E5D6010) |
| It walked the whole route and was paid 2 GNOT from the pool (`ClaimReward`) | [block 1710093](https://rpc.onyx.testnets.gno.land/tx?hash=0x81A849256D3F67046CFFA421DDF220B7AEB46A3A523A51BD8C91F67C12BCB911) |

As of 9 Dec 2026 the Hearth has 161 successful transactions, and 6 wallets hold stamps (2 of them are the builder's own). Getting real outside players is our main work until the deadline.

## How judges' criteria map to evidence

| Criterion | Evidence |
|---|---|
| **Technical quality (40%)** | A Hearth realm, a reusable art package, 8 checker realms that import other teams' live apps, and a soulbound GRC-721 realm. 36 test functions in 11 packages, including 8 attacks that broke our own v0 ([STRESS-TEST.md](STRESS-TEST.md)). Stamping is guarded by realm identity, not keys. Real transactions in [Proof on chain](#proof-on-chain). |
| **User appeal (20%)** | [A no-wallet tour](https://wanderhat.vercel.app/tour), free starter GNOT for new wallets, one Adena approval per stop, a house gnome so Taproom never waits for players, and a crawl that pays real GNOT. Ten player stories walked on the live site ([BUG-HUNT.md](BUG-HUNT.md)). |
| **Creativity (20%)** | A passport across *other teams'* apps, checked from their own records with no integration on their side. Gnome art is drawn on chain as SVG and changes as you level. |
| **Docs and demo (20%)** | This README (2-minute judge path, every exported function, gas, honest limits), the [demo video](https://youtu.be/L2TGfCJIvf4), and every Gno bug we hit reported upstream ([gnolang/gno#6594](https://github.com/gnolang/gno/issues/6594), [#6595](https://github.com/gnolang/gno/issues/6595)). |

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

- **Join:** `Join()` gives your wallet a free egg (one per wallet). The first 10 wallets to hatch (not counting wallets we mark as ours) become **Founders** and get a crown. That counts wallets, not people.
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
| Wrapped GNOT | `r/gnoland/wugnot` | you wrapped at least 0.1 GNOT in the same transaction as your visit (checker v2: your balance and the total wugnot supply must both grow, so a gift doesn't count) | Silver coin |

Taproom, Hearthstitch and Undercroft are other Gnome Tavern entries, so Wanderhat sends real players to fellow builders.

**Nobody has to build for Wanderhat.** Other composable designs (Undercroft's rooms, attestation systems like Barkeep) need each app to be written for them. A Wanderhat checker reads records the app already keeps, so an app becomes a stop without its builder changing a line, even an app that shipped before Wanderhat existed.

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
- **Edge tests** (`wanderhat_zedges_test.gno` and `TestVisitNeedsWallet` in every checker): Founder cap, crawl create and join caps, owner-only pool close with refund, owner-only switches, and no checker accepting a visit from a realm instead of your wallet.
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
- **One wallet is not one person.** Nothing on chain stops one person from using many wallets, so Founder spots, starter GNOT and crawl rewards can all be farmed by someone willing to make wallets and do each stop in each one. Crawl #1 includes Taproom (a real finished round, one house game per wallet per day) so every farmed wallet costs real effort, and the crawl owner can close a pool at any time with `CloseRewards`.
- **Some stops check light activity.** A checker can only read what the app records. Usernames checks you own a name, Undercroft and Brinewar check you have a player record, Wrapped GNOT checks you minted new wugnot in the same transaction, Taproom checks you finished a real round. The stop table above says exactly what each one reads.
- **Stats count every registered stop.** The gnoweb stats page counts all 9 registered stops, including Gnoel, which is switched off. 8 are live; the website shows only live ones.
- **Levels.** With 8 stops live, level 3 (13 stamps) isn't reachable yet. It opens as more stops are approved.
- **Crawl cap.** A wallet can be on 24 crawls in total, and finished crawls count.
- **Not unit-testable:** MsgRun callers, because the test library can't fake a `gno.land/e/` realm. The code covers it instead: `Stamp` refuses ephemeral callers, and every checker requires a direct wallet call.
- **Checkers depend on the app's public API.** If an app changes its read functions in a new version, its checker needs `SetChecker` to point at an updated one. The stop's stamps are kept.
- **Starter GNOT caps are best effort.** Only brand-new accounts get it, capped at 25 a day and 2 per IP. The caps live in server memory, so a server restart resets them.
- **The owner has admin powers.** The owner wallet can pause writes, point a stop at a new checker (`SetChecker`), switch stops on or off, add or remove curators, and mark wallets as ours so they don't count. Curators can also hide spam crawls. The owner cannot stamp from its own wallet, move anyone's GNOT, or take a crawl pool (only the pool's owner can close it). But because `SetChecker` decides which code may stamp, trusting the stamps means trusting the owner's `SetChecker` calls. Those are public transactions anyone can audit, and the next step is moving these powers to a multisig.
- **The house gnome is a server wallet.** Its picks are honest (always 0) and its moves are normal on-chain calls anyone can read, but it is run by us, not by a realm.
- **Testnet.** Everything runs on onyx. The plan is to move to mainnet once deploying there is open to us, with the same code under a new path.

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
cd web; npm install; npm run dev        # http://localhost:5173, uses onyx RPC

# local chain (needs gnodev from the gno repo)
gnodev local -no-web
```

Deploying uses `scripts/deploy.ps1` and `scripts/add-stops.ps1` with a gnokey key named `wanderhat-deployer`. Both prompt for the password, which is never stored.

Built for the **Gno.land Gnome Tavern Hackathon** (DoraHacks, December 2026).
