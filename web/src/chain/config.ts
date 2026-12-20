/**
 * Two networks, same realm paths (one deployer address on both).
 * MAINNET_LIVE: flip to true once the realms are deployed on gnoland-1.
 * Mainnet is then the default; testnet stays as a free practice mode.
 * A visitor's choice is kept in localStorage; ?net=mainnet|testnet sets it.
 */
export const MAINNET_LIVE = true

const NETS = {
  mainnet: { chainId: 'gnoland-1', rpc: 'https://rpc.gno.land:443', gnoweb: 'https://gno.land', name: 'Gno.land mainnet' },
  testnet: { chainId: 'onyx-1', rpc: 'https://rpc.onyx.testnets.gno.land:443', gnoweb: 'https://onyx.testnets.gno.land', name: 'Gno Onyx testnet' },
} as const
export type NetKey = keyof typeof NETS

function pickNet(): NetKey {
  if (!MAINNET_LIVE) return 'testnet'
  try {
    const q = new URLSearchParams(location.search).get('net')
    if (q === 'mainnet' || q === 'testnet') localStorage.setItem('wh-net', q)
    const s = localStorage.getItem('wh-net')
    if (s === 'mainnet' || s === 'testnet') return s
  } catch { /* private mode: fall through */ }
  return 'mainnet'
}
export const NET: NetKey = pickNet()
export const IS_MAINNET = NET === 'mainnet'
export const NET_NAME = NETS[NET].name
export const CHAIN_ID = NETS[NET].chainId
export const RPC = NETS[NET].rpc
export const GNOWEB = NETS[NET].gnoweb
export const FAUCET = 'https://faucet.gno.land'

/** Switch network and reload so every page reads the other chain. */
export function switchNet(to: NetKey) {
  try { localStorage.setItem('wh-net', to) } catch { /* ignore */ }
  const u = new URL(location.href); u.searchParams.delete('net'); location.href = u.toString()
}
export const NS = 'g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6'
export const HEARTH = `gno.land/r/${NS}/wanderhat/v1`
/** Soulbound GRC721: each hatched gnome can be minted once. */
export const NFT = `gno.land/r/${NS}/wanderhat/nft/v1`
/** Perks: rewards and access for gnomes at a minimum level (anyone can fund one). */
export const PERKS = `gno.land/r/${NS}/wanderhat/perks/v1`
/** Perks v2 knows levels 1 to 10 (v1 only 1 to 3). New perks go here. */
export const PERKS2 = `gno.land/r/${NS}/wanderhat/perks/v2`
/** Perks v2 (levels 1 to 10) isn't deployed yet: new perks go to v1 (levels 1 to 3) until it is. */
export const PERKS2_ON = false
export const PERKS_NEW = PERKS2_ON ? PERKS2 : PERKS
export const PERKS_MAX_LEVEL = PERKS2_ON ? 10 : 3
/** One checker for every harder "quest" task, and the home of levels 1 to 10. */
export const QUESTS = `gno.land/r/${NS}/wanderhat/quests/v1`

// Same as quests.LevelFor / LevelName on chain. Levels 0 to 2 match the Hearth.
export const LEVEL_NAMES = ['Wanderer', 'Regular', 'Veteran', 'Pathfinder', 'Lorekeeper',
  'Hearthguard', 'Tunnelwise', 'Old Hat', 'Elder', 'Grand Elder', 'Legend of the Tavern']
/** Stamps needed for each level; index = level. */
export const LEVEL_AT = [0, 3, 7, 13, 15, 17, 19, 21, 23, 25, 27]
export const MAX_LEVEL = 10
export const levelFor = (stamps: number) => LEVEL_AT.reduce((l, n, i) => (stamps >= n ? i : l), 0)

export type Quest = { key: string; stop: string; tier: number; name: string; task: string; need: number; unit: string }
// Same list as the quests realm (QuestsJSON), so the site can show it before the chain answers.
export const QUESTS_LIST: Quest[] = [
  ['taproom-2', 'taproom', 2, 'Taproom regular', 'Earn 30 Taproom points: 10 for each round you play, 30 for a win', 30, 'points'],
  ['taproom-3', 'taproom', 3, 'Taproom veteran', 'Earn 100 Taproom points', 100, 'points'],
  ['taproom-4', 'taproom', 4, 'Taproom every week', 'Play Taproom two weeks in a row', 2, 'weeks in a row'],
  ['seerhall-2', 'seerhall', 2, 'Seerhall regular', 'Forecast 3 different Seerhall questions', 3, 'forecasts'],
  ['seerhall-3', 'seerhall', 3, 'Seerhall settled', 'Have one of your forecasts scored when its question is settled', 1, 'scored'],
  ['seerhall-4', 'seerhall', 4, 'Seerhall sharp eye', 'Climb above a Seerhall rating of 0 by forecasting well', 1, 'rating'],
  ['someday-2', 'someday', 2, 'Someday regular', 'Seal 3 time capsules in Someday', 3, 'capsules'],
  ['someday-3', 'someday', 3, 'Someday delivered', 'Have a capsule you sent opened by its reader', 1, 'opened'],
  ['someday-4', 'someday', 4, 'Someday reader', 'Open a time capsule someone sent you', 1, 'opened'],
  ['orgen-2', 'orgen', 2, 'Orgen regular', 'Vote in 3 Orgen rounds', 3, 'votes'],
  ['orgen-3', 'orgen', 3, 'Orgen veteran', 'Vote in 7 Orgen rounds', 7, 'votes'],
  ['orgen-4', 'orgen', 4, 'Orgen forger', 'Forge an encounter for the hero in Orgen', 1, 'forged'],
  ['rumble-2', 'rumble', 2, 'Rumble winner', 'Win a Realm Rumble match with one of your bots', 1, 'wins'],
  ['rumble-3', 'rumble', 3, 'Rumble regular', 'Play 10 Realm Rumble matches with your bots', 10, 'matches'],
  ['rumble-4', 'rumble', 4, 'Rumble champion', 'Win 5 Realm Rumble matches', 5, 'wins'],
  ['undercroft-2', 'undercroft', 2, 'Undercroft explorer', 'Explore 3 rooms of the Undercroft', 3, 'rooms'],
  ['undercroft-3', 'undercroft', 3, 'Undercroft delver', 'Explore 6 rooms of the Undercroft', 6, 'rooms'],
  ['undercroft-4', 'undercroft', 4, 'Undercroft packrat', 'Carry 3 different things out of the Undercroft', 3, 'items'],
  ['coblyn-2', 'coblyn', 2, 'Coblyn miner', 'Mine your first ore in Coblyn and collect it', 1, 'mined'],
  ['coblyn-3', 'coblyn', 3, 'Coblyn season', 'See your Coblyn mining season through to its end', 1, 'seasons ended'],
  ['wugnot-2', 'wugnot', 2, 'Wugnot holder', 'Hold 1 whole GNOT as wugnot', 1000000, 'ugnot'],
  // Checked by the tic-tac-toe stop's own checker (TTT), not the quests realm.
  ['tictactoe-2', 'tictactoe', 2, 'Tic-tac-toe regular', 'Finish 3 games against the AI', 3, 'games'],
  ['tictactoe-3', 'tictactoe', 3, 'Tic-tac-toe stalemate', 'Hold the AI to a draw (or beat it)', 1, 'draws or wins'],
  ['tictactoe-4', 'tictactoe', 4, 'Tic-tac-toe champion', 'Beat the on-chain AI', 1, 'wins'],
].map(([key, stop, tier, name, task, need, unit]) => ({ key, stop, tier, name, task, need, unit }) as Quest)
export const questsOf = (stop: string) => QUESTS_LIST.filter((q) => q.stop === stop)
const ROMAN = ['', 'I', 'II', 'III', 'IV']
export const tierMark = (t: number) => ROMAN[t] ?? String(t)

/** Where "Report a problem" sends people. Set repo once the public GitHub repo exists. */
export const FEEDBACK = { xHandle: 'Mxrshxll_on_X', repo: 'Bigmanmarsh/wanderhat' }

export const web = (pkg: string) => GNOWEB + pkg.replace(/^gno\.land/, '')

/** What a player does at each stop before asking the checker to stamp. */
export type StopGuide = {
  label: string // the button that does the app action, if we can do it here
  action?: 'stitch' | 'name' | 'taproom' | 'wrap' | 'enter' | 'join' | 'forecast' | 'vote' | 'ttt'
  url?: string // where to go when we cannot do it here
  askName?: string // the checker's Visit needs a name from the player (asked when they press Visit)
  hint: string
}

export type Effort = 'easy' | 'medium' | 'harder'
/** How hard each stop is for a newcomer: easy = one click here, medium = use another site, harder = needs other players or setup. */
export const EFFORT: Record<string, Effort> = {
  usernames: 'easy', wugnot: 'easy', tictactoe: 'easy', hearthstitch: 'easy', undercroft: 'easy', seerhall: 'easy', coblyn: 'easy', orgen: 'easy',
  someday: 'medium', lode: 'medium', ironhearth: 'medium', apprentice: 'medium', bellcote: 'medium', day100: 'medium',
  taproom: 'harder', rumble: 'harder', tengen: 'harder', brinewar: 'harder', liarsdice: 'harder',
}
/** A real screenshot of each stop's app (web/public/stops/<key>.webp). */
export const SHOTS = new Set(['usernames', 'taproom', 'undercroft', 'wugnot', 'seerhall', 'orgen', 'hearthstitch', 'someday', 'coblyn', 'rumble', 'lode', 'ironhearth', 'apprentice', 'tictactoe', 'bellcote', 'day100'])
export const shotOf = (key: string) => (SHOTS.has(key) ? `/stops/${key}.webp` : null)
export const EFFORT_LABEL: Record<Effort, string> = { easy: 'Easy · one click here', medium: 'Medium · uses another site', harder: 'Harder · needs a friend or setup' }
/** Usernames, Wrapped GNOT, Someday and tic-tac-toe lead the list; the rest go easiest first. */
const PINNED = ['usernames', 'wugnot', 'someday', 'tictactoe']
export const effortRank = (key: string) => (PINNED.includes(key) ? PINNED.indexOf(key) : 10 + { easy: 0, medium: 1, harder: 2 }[EFFORT[key] ?? 'medium'])

/** Step by step for stops on other sites. The last step is always: come back and press Visit. */
export const STEPS: Record<string, string[]> = {
  someday: ['Open Someday and connect Adena there.', 'Write a short letter (to a friend or to future you) and pick when it unlocks.', 'Seal it and approve in Adena.'],
  rumble: ['Open Realm Rumble and connect Adena there.', 'Create a no-code bot and give it a name. Remember the name.', 'Play one match with it.'],
  lode: ['Open Lantern & Lode and connect Adena there.', 'Guide your gnome out of today\'s cave before the lantern runs out.'],
  ironhearth: ['Open Ironhearth Raid and connect Adena there.', 'Pick a class and enlist (free apart from the fee).'],
  bellcote: ['Open Bellcote and start its Telegram bot (or add it to Discord).', 'Tap Set up in the chat and approve in Adena with this same wallet.'],
  day100: ['Open Day 100, press Use my Adena wallet and see your first 100 days.', 'Claim your numbered badge with this same wallet (about 0.5 GNOT in network fees).'],
  apprentice: ['Open Apprentice and connect Adena there.', 'Pass lesson 1: sign the guestbook.'],
}


/** Apps whose action we can call from here, so the action and the stamp share one Adena popup. */
export const APP = {
  undercroft: 'gno.land/r/g1qxrget3ve4rcvg89m4cl39r5h6waxr5xy624ee/undercroft',
  seerhall: 'gno.land/r/g10y4q0lhfkynwmnsg5vwme0558l38ez94t39epw/seerhall/hall',
  coblyn: 'gno.land/r/nym-coblyn000/coblyn/miner/v2',
  orgen: 'gno.land/r/g1xs8g4c2fv0k5ypkhukx6k5fqs82akgp7v7pacv/orgen',
  tictactoe: 'gno.land/r/g1sxp3p0hkwr6kx8tl59qfx4chk0gs0vgqr79m4j/xorealm/v1/apps/tictactoe',
}
/** Our checker for tic-tac-toe: counts finished games and stamps all four tictactoe stamps. */
export const TTT = `gno.land/r/${NS}/wanderhat/stops/tictactoe/v1`

/** These one-click actions call the mainnet apps; on testnet the stop opens the app instead. */
const onMain = <T,>(a: T): T | undefined => (IS_MAINNET ? a : undefined)

export const GUIDES: Record<string, StopGuide> = {
  hearthstitch: { label: 'Place a stitch & get stamped', action: 'stitch', hint: 'One free stitch on the shared canvas. We pick a random cell and colour.' },
  taproom: { label: 'Play a round', action: 'taproom', hint: IS_MAINNET ? 'A guessing game: closest to 2/3 of the average wins the pot. 1 GNOT to enter, real players only. Start a private room and send the invite link to a friend.' : 'A guessing game: closest to 2/3 of the average wins the pot. 1 GNOT to enter. Play real players, or the house gnome (a bot) if nobody is around.' },
  usernames: { label: 'Claim a name & get stamped', action: 'name', hint: 'Claim a free gno.land username (it looks like nym-yourname123). One click: the name and the stamp come together.' },
  wugnot: { label: 'Wrap 0.1 GNOT & get stamped', action: 'wrap', hint: 'Turn 0.1 GNOT into wugnot, the token other Gno apps trade. You keep it; unwrap any time.' },
  undercroft: { label: 'Climb down the hatch & get stamped', action: onMain('enter'), url: web(APP.undercroft), hint: 'A dungeon under the tavern, where every room was written by another player. One click here climbs you down the hatch and stamps your gnome.' },
  brinewar: { label: 'Open Brinewar', url: web('gno.land/r/g1h4uze80ughjth8g3pv9dqmempg9j29zzktvql4/brinewar/v8'), hint: 'A naval battle where nobody can lie. Open or join a battle to enlist as a captain.' },
  tengen: { label: 'Open Tengen', url: web('gno.land/r/g16v9vvxxrazds3h2sv54j4fpc6z5jjxzvd8ysdl/tengen/v3'), hint: 'Go, the board game, refereed by the chain. Play one game (a 9×9 board is quick).' },
  seerhall: { label: 'Forecast & get stamped', action: onMain('forecast'), url: web(APP.seerhall), hint: 'A forecasting hall. Pick an open question, say how likely it is (1 to 99%), and you are stamped in the same click.' },
  someday: { label: 'Open Someday', url: 'https://conradotobe.github.io/someday-/', hint: 'Seal a time capsule: a letter (and an optional gift) that unlocks later, for a friend or for future you. Then come back and press Visit.' },
  coblyn: { label: 'Join the season & get stamped', action: onMain('join'), url: 'https://coblyn.xyz/', hint: 'A GPU mining game. One click joins the current mining season (free apart from the fee) and stamps your gnome. Then mine on coblyn.xyz if you like.' },
  tictactoe: { label: 'Play', action: 'ttt', url: web(APP.tictactoe), hint: 'Tic-tac-toe against an AI that runs on chain: a small neural net picks every move, with a receipt anyone can replay. Play right here, one popup per move. Finish a game to get stamped.' },
  orgen: { label: 'Vote & get stamped', action: onMain('vote'), url: web(APP.orgen), hint: 'One hero, played by everyone. Pick what the hero does next in this round, and you are stamped in the same click.' },
  lode: { label: 'Open Lantern & Lode', url: 'https://lantern-lode.vercel.app', hint: 'A daily cave puzzle. Guide your gnome out of today\'s cave before the lantern runs out of oil, then come back and press Visit.' },
  ironhearth: { label: 'Open Ironhearth Raid', url: 'https://game.woundcare.fun', hint: 'A tavern raid. Pick a class and enlist (free), then come back and press Visit.' },
  apprentice: { label: 'Open Apprentice', url: 'https://apprentice-gno.vercel.app', hint: 'A Gno course where the chain grades your homework. Pass lesson 1 (sign the guestbook, free), then come back and press Visit.' },
  bellcote: { label: 'Open Bellcote', url: 'https://bellcote.vercel.app', hint: 'Telegram and Discord alerts for Gno.land apps. Link a chat to your wallet (one approval), then come back and press Visit.' },
  day100: { label: 'Open Day 100', url: 'https://first100days.vercel.app', hint: 'Your first 100 days on gno.land as a short story. Claim your numbered badge (Founding until 21 Dec), then come back and press Visit.' },
  rumble: { label: 'Open Realm Rumble', url: 'https://temipaul977-lab.github.io/realm-rumble/', hint: 'A ladder where the players are bots. Build a no-code bot, play one match with it, then come back, press Visit and type your bot\'s name.', askName: 'Type the name of your Realm Rumble bot:' },
  liarsdice: { label: "Open Liar's Dice", url: web('gno.land/r/g1hjjn0nfavfc669syed24yh2wwqvdqz0drqdne4/liarsdice'), hint: 'Bluff with hidden dice at the Gnome Tavern. Finish one game (bring a friend).' },
}
