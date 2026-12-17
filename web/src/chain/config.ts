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

/** Where "Report a problem" sends people. Set repo once the public GitHub repo exists. */
export const FEEDBACK = { xHandle: 'Mxrshxll_on_X', repo: 'Bigmanmarsh/wanderhat' }

export const web = (pkg: string) => GNOWEB + pkg.replace(/^gno\.land/, '')

/** What a player does at each stop before asking the checker to stamp. */
export type StopGuide = {
  label: string // the button that does the app action, if we can do it here
  action?: 'stitch' | 'name' | 'taproom' | 'wrap'
  url?: string // where to go when we cannot do it here
  askName?: string // the checker's Visit needs a name from the player (asked when they press Visit)
  hint: string
}

export type Effort = 'easy' | 'medium' | 'harder'
/** How hard each stop is for a newcomer: easy = one click here, medium = use another site, harder = needs other players or setup. */
export const EFFORT: Record<string, Effort> = {
  usernames: 'easy', wugnot: 'easy', hearthstitch: 'easy',
  someday: 'medium', coblyn: 'medium', orgen: 'medium', undercroft: 'medium', seerhall: 'medium', lode: 'medium', ironhearth: 'medium', apprentice: 'medium',
  taproom: 'harder', rumble: 'harder', tengen: 'harder', brinewar: 'harder', liarsdice: 'harder',
}
/** A real screenshot of each stop's app (web/public/stops/<key>.webp). */
export const SHOTS = new Set(['usernames', 'taproom', 'undercroft', 'wugnot', 'seerhall', 'orgen', 'hearthstitch', 'someday', 'coblyn', 'rumble', 'lode', 'ironhearth', 'apprentice'])
export const shotOf = (key: string) => (SHOTS.has(key) ? `/stops/${key}.webp` : null)
export const EFFORT_LABEL: Record<Effort, string> = { easy: 'Easy · one click here', medium: 'Medium · uses another site', harder: 'Harder · needs a friend or setup' }
/** Stops shown first within their difficulty (Someday comes right after the one-click stops). */
const FEATURED = ['someday']
export const effortRank = (key: string) => ({ easy: 0, medium: 1, harder: 2 }[EFFORT[key] ?? 'medium']) - (FEATURED.includes(key) ? 0.5 : 0)

/** Step by step for stops on other sites. The last step is always: come back and press Visit. */
export const STEPS: Record<string, string[]> = {
  undercroft: ['Press the button to open Undercroft (a page on gno.land).', 'Find the link "Climb down the hatch" and click it.', 'Adena pops up: press Approve.'],
  seerhall: ['Open Seerhall (a page on gno.land) and pick a question that is still open. Note its number.', 'Click "Forecast". Adena pops up with empty boxes.', 'Press the pencil next to id and type the question number, then the pencil next to prob and type a chance from 1 to 99.', 'Press Approve.'],
  someday: ['Open Someday and connect Adena there.', 'Write a short letter (to a friend or to future you) and pick when it unlocks.', 'Seal it and approve in Adena.'],
  coblyn: ['Open Coblyn and connect Adena there.', 'Join the current mining season and approve in Adena.'],
  orgen: ['Open Orgen (a page on gno.land).', 'Vote for the hero\'s next move in the current round, and approve in Adena.'],
  rumble: ['Open Realm Rumble and connect Adena there.', 'Create a no-code bot and give it a name. Remember the name.', 'Play one match with it.'],
  lode: ['Open Lantern & Lode and connect Adena there.', 'Guide your gnome out of today\'s cave before the lantern runs out.'],
  ironhearth: ['Open Ironhearth Raid and connect Adena there.', 'Pick a class and enlist (free apart from the fee).'],
  apprentice: ['Open Apprentice and connect Adena there.', 'Pass lesson 1: sign the guestbook.'],
}


export const GUIDES: Record<string, StopGuide> = {
  hearthstitch: { label: 'Place a stitch & get stamped', action: 'stitch', hint: 'One free stitch on the shared canvas. We pick a random cell and colour.' },
  taproom: { label: 'Play a round', action: 'taproom', hint: IS_MAINNET ? 'A guessing game: closest to 2/3 of the average wins the pot. 1 GNOT to enter, real players only. Start a private room and send the invite link to a friend.' : 'A guessing game: closest to 2/3 of the average wins the pot. 1 GNOT to enter. Play real players, or the house gnome (a bot) if nobody is around.' },
  usernames: { label: 'Claim a name & get stamped', action: 'name', hint: 'Claim a free gno.land username (it looks like nym-yourname123). One click: the name and the stamp come together.' },
  wugnot: { label: 'Wrap 0.1 GNOT & get stamped', action: 'wrap', hint: 'Turn 0.1 GNOT into wugnot, the token other Gno apps trade. You keep it; unwrap any time.' },
  undercroft: { label: 'Open Undercroft', url: web('gno.land/r/g1qxrget3ve4rcvg89m4cl39r5h6waxr5xy624ee/undercroft'), hint: 'A dungeon under the tavern. Press "Climb down the hatch" on its page.' },
  brinewar: { label: 'Open Brinewar', url: web('gno.land/r/g1h4uze80ughjth8g3pv9dqmempg9j29zzktvql4/brinewar/v8'), hint: 'A naval battle where nobody can lie. Open or join a battle to enlist as a captain.' },
  tengen: { label: 'Open Tengen', url: web('gno.land/r/g16v9vvxxrazds3h2sv54j4fpc6z5jjxzvd8ysdl/tengen/v3'), hint: 'Go, the board game, refereed by the chain. Play one game (a 9×9 board is quick).' },
  seerhall: { label: 'Open Seerhall', url: web('gno.land/r/g10y4q0lhfkynwmnsg5vwme0558l38ez94t39epw/seerhall/hall'), hint: 'A forecasting hall. Pick an open question and forecast it (a probability from 1 to 99).' },
  someday: { label: 'Open Someday', url: 'https://conradotobe.github.io/someday-/', hint: 'Seal a time capsule: a letter (and an optional gift) that unlocks later, for a friend or for future you. Then come back and press Visit.' },
  coblyn: { label: 'Open Coblyn', url: 'https://coblyn.xyz/', hint: 'A GPU mining game. Join the current season (free apart from the network fee), then come back and press Visit.' },
  orgen: { label: 'Open Orgen', url: web('gno.land/r/g1xs8g4c2fv0k5ypkhukx6k5fqs82akgp7v7pacv/orgen'), hint: 'One hero played by everyone. Vote on the hero\'s next move in the current round, then come back and press Visit.' },
  lode: { label: 'Open Lantern & Lode', url: 'https://lantern-lode.vercel.app', hint: 'A daily cave puzzle. Guide your gnome out of today\'s cave before the lantern runs out of oil, then come back and press Visit.' },
  ironhearth: { label: 'Open Ironhearth Raid', url: 'https://game.woundcare.fun', hint: 'A tavern raid. Pick a class and enlist (free), then come back and press Visit.' },
  apprentice: { label: 'Open Apprentice', url: 'https://apprentice-gno.vercel.app', hint: 'A Gno course where the chain grades your homework. Pass lesson 1 (sign the guestbook, free), then come back and press Visit.' },
  rumble: { label: 'Open Realm Rumble', url: 'https://temipaul977-lab.github.io/realm-rumble/', hint: 'A ladder where the players are bots. Build a no-code bot, play one match with it, then come back, press Visit and type your bot\'s name.', askName: 'Type the name of your Realm Rumble bot:' },
  liarsdice: { label: "Open Liar's Dice", url: web('gno.land/r/g1hjjn0nfavfc669syed24yh2wwqvdqz0drqdne4/liarsdice'), hint: 'Bluff with hidden dice at the Gnome Tavern. Finish one game (bring a friend).' },
}
