# Bug hunt: player stories

Started 8 Dec 2026. Each story is a whole journey on the **live site**
(wanderhat.vercel.app), walked end to end, with things deliberately going wrong.
Bugs hide where steps join up, not inside single pages.

How each story is checked:

- **Live**: clicked through on the live site in a browser.
- **Chain**: run against Onyx with a throwaway script wallet. These never get a gnome, so stats and Founder spots stay clean.
- **Code**: the wallet-only paths (Adena popups, switching accounts) traced through the code where a script can't drive Adena.
- **Wallet**: needs Marshall's own Adena wallet.

## The stories

| # | Story | What could go wrong |
|---|---|---|
| 1 | **Judge with no wallet**: lands on the homepage, has 2 minutes | doesn't get it, dead ends, broken links, nothing to try |
| 2 | **Brand-new player**: installs Adena, new empty wallet, gets a gnome | faucet wall, first-tx errors, unclear next step |
| 3 | **Returning player**: comes back days later | stale saved data, old Taproom seat, wrong "next step" |
| 4 | **Wallet switcher**: swaps accounts in Adena on each page | old wallet's data shown, actions sent from the wrong wallet |
| 5 | **Impatient player**: refreshes or closes the tab while a tx is pending | lost Taproom salt, double actions, stuck "Waiting…" |
| 6 | **Says no**: rejects every Adena popup | page stuck, scary errors, lost state |
| 7 | **Slow laptop / network**: Adena loads late, RPC slow | "no Adena" false alarm, spinners forever, timeouts |
| 8 | **Phone**: every page on a small screen | overflow, unreadable tables, buttons off screen |
| 9 | **Taproom vs the house**: plays the house gnome start to finish | house doesn't join/reveal/settle, unclear waiting, stamp missing |
| 10 | **Cheater**: fakes stamps, double collects, farms the house or starter GNOT | any way to get stamps or GNOT without doing the thing |

## Findings

Each finding: story, steps, what happened, what should happen, severity, status.


| # | Story | Found | Should be | Severity | Status |
|---|---|---|---|---|---|
| F1 | 7 Slow network | During the Onyx outage, /tour showed no stops and every page spun forever; /crawls/1 was blank | Tour still works; a plain note says the test network is down | High (judge sees a dead site) | **Fixed**: tour has built-in stops; `ChainBanner` pings the chain every 30 s, explains the outage, reloads once it's back |
| F2 | 4 Wallet switcher | Switching Adena accounts on /me kept the old wallet's stamps on screen and flashed a false "Level up!" | Page resets to the new wallet | Medium | **Fixed**: /me remounts per address (`MeFor key={addr}`) |
| F3 | 9 vs the house | House could refuse (no gnome, already played) *after* the player had paid 1 GNOT to open a round | Refuse before any popup | High (lost GNOT, until refund) | **Fixed**: `can` pre-check runs first |
| F4 | 9 vs the house | Testnet block time lags real time by minutes; the house refused joins and Reveal showed too early | Use the chain's clock | High (round voids) | **Fixed**: server and page both use the latest block time; re-tested on a local chain whose clock only moves with txs |
| F5 | 9 vs the house | A 2-player round with 5-minute windows felt dead; players didn't know what to pick | Fast and explained | Medium | **Fixed**: house rounds are 1 min + 2 min; explainer with a worked example; house settles for you |
| F6 | 9 vs the house | "1 players" | "1 player" | Low | **Fixed** |
| F7 | 10 Cheater | House picked randomly, so the lower pick always won and players could farm it daily | No profit from the house | High (drains house) | **Fixed**: house always picks 0; best a player can do is tie (refund); one house game per wallet per day; house stops below 4 GNOT |
| F8 | 10 Cheater | Starter GNOT could be farmed with many new wallets | Capped | Medium | **Fixed (best effort)**: only brand-new accounts, 25 drips/day, 2 per IP; caps reset if the server restarts (noted in README Limits) |
| F9 | 2 Brand-new player | 2 GNOT drip left 0.4 GNOT after the first stamp (storage deposits) | Enough to finish a crawl | High | **Fixed**: drip is 5 GNOT |

Stories with no new bugs:

- **1 Judge, no wallet**: home → tour → stops → crawls → garden, all links live, 200s.
- **3 Returning player**: saved Taproom seat reloads by round id; a finished round clears it; /me reads only from chain.
- **5 Impatient**: Taproom salt is saved *before* the popup; if the join never landed, the seat is cleared. Adena "rejected" on a tx that actually landed is caught by re-checking the chain.
- **6 Says no**: a rejected popup shows one plain error; the button comes back; nothing saved.
- **8 Phone (375 px)**: no page scrolls sideways on /, /tour, /taproom, /crawls/1, /me; the menu scrolls inside itself.
- **10 Cheater (stamps)**: fake-stamp and double-collect attacks already fail in the realm tests (see README Tests).
