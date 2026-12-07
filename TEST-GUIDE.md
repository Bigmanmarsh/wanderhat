# Wanderhat: hands-on test guide

Use this to try Wanderhat yourself, like a real player would, and to catch anything broken before the judges do.

- **Website:** https://wanderhat.vercel.app
- **On-chain pages (no wallet needed):** https://onyx.testnets.gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1
- **Time needed:** about 30 minutes for Parts 1–4. Part 5 needs a second player.
- Everything runs on the free test network. No real money is involved.

How to use it: do each step and tick the box. If anything looks wrong, slow, confusing or ugly, write it in the **Problems I found** table at the bottom, even small things. "I didn't understand what to do" counts as a bug.

---

## Part 0 · Before you start

- [ ] Adena is installed in your browser and unlocked.
- [ ] Adena is on the **Onyx** network (onyx-1). If it isn't, the site will ask to switch.
- [ ] Your wallet has at least **3 GNOT**. Check in Adena. If it's low, get more at https://faucet.gno.land (pick Onyx).

---

## Part 1 · Look around without a wallet (2 min)

Open the site in a **private/incognito window**, so you see it the way a judge does the first time.

| # | Do this | You should see | ✓ |
|---|---|---|---|
| 1.1 | Open https://wanderhat.vercel.app | The title "Your gnome goes on a crawl through Gno.land", numbers (gnomes, hatched, stamps, 8 stops, Founder spots left) and the 3 steps | [ ] |
| 1.2 | Click **Stops** | 8 stops (Gno.land usernames, Taproom, Hearthstitch, Undercroft, Brinewar, Tengen, Liar's Dice, Wrap GNOT), each with "Open the app" and "Read the checker" | [ ] |
| 1.3 | Click **Read the checker** on any stop | The checker's Gno code opens on gno.land. Judges can read exactly how stamps are checked | [ ] |
| 1.4 | Click **Garden** | Every gnome so far. Right after the v1 launch it's empty until you hatch yours | [ ] |
| 1.5 | Click **How to start** | 4 plain steps: install Adena, connect, faucet, get a gnome | [ ] |
| 1.6 | Click **My gnome** with no Adena (in the private window) | A friendly message pointing to "How to start", not an error | [ ] |
| 1.7 | Try it on your **phone** too | Pages readable, buttons tappable, nothing cut off | [ ] |

---

## Part 2 · Get your gnome and hatch it (5 min)

Use your normal browser window, with Adena.

| # | Do this | You should see | ✓ |
|---|---|---|---|
| 2.1 | Go to **My gnome** → **Connect Adena**, approve in Adena | Your page loads with "You don't have a gnome yet" | [ ] |
| 2.2 | Click **Get my gnome**, approve in Adena | "Welcome! Your egg is here." and an egg picture | [ ] |
| 2.3 | Click **Get my gnome** again, if the button still shows anywhere | It must refuse: one gnome per wallet | [ ] |
| 2.4 | On **Gno.land usernames**, click **Visit** | "Done in the app ✓" should already show, because you registered a name before. Visit → "Stamped at Gno.land usernames!" | [ ] |
| 2.5 | Look at your gnome | **It hatched.** You now have a picture, a tier (Common, Uncommon, Rare, Epic or Legendary) and the word **Founder** | [ ] |
| 2.6 | **Visit** Taproom, then Hearthstitch | Each says "Stamped at …". Your gnome gains a tankard and a spool, and its level goes up | [ ] |
| 2.7 | Refresh the page (F5) | Everything is still there: 3 stamps, the same picture and tier | [ ] |

Write down your tier: ____________

---

## Part 3 · See your gnome everywhere (5 min)

| # | Do this | You should see | ✓ |
|---|---|---|---|
| 3.1 | On My gnome, click **Public page** | Your gnome on its own page, the one you'd share | [ ] |
| 3.2 | Copy that page's link and open it in the private window | The same gnome, without a wallet | [ ] |
| 3.3 | Click **Share on X** (you don't have to post) | X opens with a ready-made post and your gnome's link | [ ] |
| 3.4 | Open **Garden** | Your gnome is there, numbered, with its tier and stamps | [ ] |
| 3.5 | Open **Home** | The numbers went up (1 gnome, 1 hatched, 3 stamps, 9 Founder spots left), and "Lately at the Hearth" shows your stamps | [ ] |
| 3.6 | Open the on-chain page (link at the top of this guide) | The same Hearth, drawn by the chain itself: your gnome in "Newest gnomes" | [ ] |
| 3.7 | On that page, use the links in the line under the title (Home · Garden · Stops · Crawls · **Stats**), or open `:stats` directly: https://onyx.testnets.gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1:stats | All load. **Stats** shows the numbers and the rarity table. "Not team wallets" stays **0** for you, because your wallet is the team wallet. It only counts outside players | [ ] |
| 3.8 | Open your gnome on-chain: add `:gnome/` + your address to the on-chain link | Traits list, stamps with block numbers, and what each app said, e.g. "username @nym-…" | [ ] |

---

## Part 4 · Try to break it (10 min)

You're a judge looking for holes. Every one of these should fail **with a clear message**, not a crash or a blank screen.

| # | Do this | You should see | ✓ |
|---|---|---|---|
| 4.1 | Press **Visit** on a stop you already have (if it still shows) | Refused: "already has the … stamp" | [ ] |
| 4.2 | In Adena, open a **second account** (Add account), switch to it, and reload the site | The site follows the new account: "You don't have a gnome yet" | [ ] |
| 4.3 | With the new account, press **Visit** on Hearthstitch **before** placing a stitch | A friendly message: the chain doesn't show you there yet, plus what to do | [ ] |
| 4.4 | New account with **0 GNOT**: click **Get my gnome** | A clear message telling you to get test GNOT from the faucet, not a cryptic error | [ ] |
| 4.5 | Fund it at the faucet, then do **Place a stitch for me** → **Visit** | A new gnome hatches for the second account, with a **different** look. Founder #2 | [ ] |
| 4.6 | **Register a name for me** with bad input: `ab`, `hello world`, `gnome123`, `glory` | Each is refused with a plain reason (too short, spaces, numbers, a reserved start) | [ ] |
| 4.7 | In Adena, **reject** a transaction when it pops up | "You declined the transaction in Adena." The page doesn't get stuck on "Waiting…" | [ ] |
| 4.8 | Lock Adena, then click any button | A message to unlock Adena | [ ] |
| 4.9 | Switch Adena to a network that isn't Onyx, then reload | The site asks to switch back to Onyx | [ ] |
| 4.10 | Go to https://wanderhat.vercel.app/nothing-here | "Page not found" with a link home | [ ] |
| 4.11 | Click **Report a problem** (bottom right, on every page). Pick a type and write one line | A short form. "See exactly what we'll send" shows your page, wallet, browser and any recent errors, and nothing else | [ ] |
| 4.12 | Press **Copy the full report**, then paste it into Notepad | The whole report pastes in | [ ] |
| 4.13 | Press **Post it on X to @Mxrshxll_on_X** (you don't have to post) | X opens with a short ready-made post that tags you | [ ] |
| 4.14 | Press **Esc**, or click outside the form | The form closes | [ ] |

Switch Adena back to your main account when you're done.

---

## Part 5 · Play a Taproom round (15 min, needs 2 players)

A Taproom round only counts when **2 or more** players reveal. Do this with a friend, your second Adena account in another browser, or ask Claude to start the helper wallet ("start the Taproom partner").

| # | Do this | You should see | ✓ |
|---|---|---|---|
| 5.1 | With your second account, on Taproom, type a pick (0–100) → **Start a round and join (1 GNOT)** | "You are in! Your pick is sealed." and a countdown | [ ] |
| 5.2 | Second player joins the same round before the countdown ends | The player count goes to 2 | [ ] |
| 5.3 | When the countdown ends, wait for **Reveal my pick** | The button appears about 20 seconds after the timer, on purpose (the chain's clock runs behind) | [ ] |
| 5.4 | Both players reveal | "Revealed ✓" and a new countdown | [ ] |
| 5.5 | When it ends, **Settle the round** | "Round settled." | [ ] |
| 5.6 | If you won, or if only 1 player revealed | A button **Collect … GNOT from Taproom**. Click it, and the GNOT comes back to Adena | [ ] |
| 5.7 | **Visit** on Taproom | Stamped, and the tankard is added | [ ] |

---

## Part 6 · How did it feel?

Answer honestly. These answers decide what we fix before 16 Dec.

1. From opening the site to a hatched gnome, how many minutes? ______ (the target for judges is under 2)
2. Where did you get stuck or have to think? ______________________
3. Did your gnome feel like **yours**? Would you show it to someone? ______
4. What's the first thing you'd want to do next that you couldn't? ______
5. Would someone from your community finish this alone? What would stop them? ______

---

## Problems I found

| # | Page / step | What I did | What happened | What I expected | Screenshot? |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |

When you're done, send Claude this table (or just screenshots plus one line each), and we'll fix them in order. Other players use the **Report a problem** button instead.

---

### Not on the website yet (so don't test these)
- **Crawls** (routes of stops, private mentor crawls, GNOT rewards) work on chain and pass all tests, but there's no website screen for them yet. It's next on the build list.
- **Proposing a new stop**: on chain only for now.
- **Judge tour without a wallet**: not built yet.
