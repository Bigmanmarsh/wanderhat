# Stress test, 7 Dec 2026

Every attack below was written as a test (`gno/r/wanderhat/wanderhat_zattack_test.gno`), run against v0, then fixed in v1.

| # | Attack | v0 | v1 fix |
|---|---|---|---|
| A1 | Anyone could put any words on the home page feed by naming a crawl | broken | Feed shows "New crawl #id" only; curators can hide crawls (`HideCrawl`) |
| A2 | 197 throwaway wallets could fill the stop list forever (cap 200, no delete) | broken | At most 20 proposals wait at once; curators delete spam (`RejectStop`); only approved stops count toward 200 |
| A3 | Rarity grinding: work out which future block rolls a Legendary and send then (found one ~330 blocks ahead, about 20 minutes) | broken | Roll also mixes in block time and the global stamp count, so knowing the height is not enough |
| A4 | Gnomes that already held the stamps drained a new crawl's reward pool just by joining | broken | Rewards only pay if you earn at least one route stamp after joining |
| A5 | Fund a pool with a fake coin, or a fake coin mixed with GNOT | held | (now tested) |
| A6 | A bad checker path silently blanked a stop, so nobody could earn it | broken | Refused with "bad checker path" |
| A7 | Strangers hiding crawls; joining a hidden crawl | n/a | Curators only; hidden crawls cannot be joined |
| A8 | Our own deployer counted as a "real user" and took a Founder spot | broken (live: Stats said 2 real users) | Deployer is a team wallet from deploy; team wallets never become Founders |

Website: Reveal and Settle buttons now wait 20 s past each deadline (the chain clock runs behind; v0 site sent them too early). Added "Collect N GNOT from Taproom" for winnings and void-round refunds, which were stuck before.

Checked and fine: Taproom only gives points after a settled round with 2+ reveals; Hearthstitch counts real stitches; checkers require a direct wallet call; Stamp refuses scripts (MsgRun) and wrong checkers.

## Limits (for the README)
- Rarity uses on-chain data only. A player who could land a transaction in one exact block and second could still steer their roll, and anyone can try again with a new wallet. Gno has no on-chain randomness beacon; block time is only exposed in whole seconds.
- Reward pools pay per finisher. A crawl whose stops are free to do (like usernames) can be farmed with throwaway wallets. Crawl owners should pick stops that take real effort, and can close a pool at any time.
- Not unit-testable: MsgRun callers (the test library cannot fake a gno.land/e/ realm). Covered by code: Stamp refuses ephemeral callers and every checker requires a direct wallet call.
