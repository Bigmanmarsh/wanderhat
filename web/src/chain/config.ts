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

/** Where "Report a problem" sends people. Set repo once the public GitHub repo exists. */
export const FEEDBACK = { xHandle: 'Mxrshxll_on_X', repo: 'Bigmanmarsh/wanderhat' }

export const web = (pkg: string) => GNOWEB + pkg.replace(/^gno\.land/, '')

/** What a player does at each stop before asking the checker to stamp. */
export type StopGuide = {
  label: string // the button that does the app action, if we can do it here
  action?: 'stitch' | 'name' | 'taproom' | 'wrap'
  url?: string // where to go when we cannot do it here
  hint: string
}

export const GUIDES: Record<string, StopGuide> = {
  hearthstitch: { label: 'Place a stitch & get stamped', action: 'stitch', hint: 'One free stitch on the shared canvas. We pick a random cell and colour.' },
  taproom: { label: 'Play a round', action: 'taproom', hint: 'A guessing game: closest to 2/3 of the average wins the pot. 1 GNOT to enter. Play real players, or the house gnome (a bot) if nobody is around.' },
  usernames: { label: 'Claim a name & get stamped', action: 'name', hint: 'Claim a free gno.land username (it looks like nym-yourname123). One click: the name and the stamp come together.' },
  wugnot: { label: 'Wrap 0.1 GNOT & get stamped', action: 'wrap', hint: 'Turn 0.1 GNOT into wugnot, the token other Gno apps trade. You keep it; unwrap any time.' },
  undercroft: { label: 'Open Undercroft', url: web('gno.land/r/g1qxrget3ve4rcvg89m4cl39r5h6waxr5xy624ee/undercroft'), hint: 'A dungeon under the tavern. Press "Climb down the hatch" on its page.' },
  brinewar: { label: 'Open Brinewar', url: web('gno.land/r/g1h4uze80ughjth8g3pv9dqmempg9j29zzktvql4/brinewar/v8'), hint: 'A naval battle where nobody can lie. Open or join a battle to enlist as a captain.' },
  tengen: { label: 'Open Tengen', url: web('gno.land/r/g16v9vvxxrazds3h2sv54j4fpc6z5jjxzvd8ysdl/tengen/v3'), hint: 'Go, the board game, refereed by the chain. Play one game (a 9×9 board is quick).' },
  seerhall: { label: 'Open Seerhall', url: web('gno.land/r/g10y4q0lhfkynwmnsg5vwme0558l38ez94t39epw/seerhall/hall'), hint: 'A forecasting hall. Pick an open question and forecast it (a probability from 1 to 99).' },
  liarsdice: { label: "Open Liar's Dice", url: web('gno.land/r/g1hjjn0nfavfc669syed24yh2wwqvdqz0drqdne4/liarsdice'), hint: 'Bluff with hidden dice at the Gnome Tavern. Finish one game (bring a friend).' },
}
