export const CHAIN_ID = 'onyx-1'
export const RPC = 'https://rpc.onyx.testnets.gno.land:443'
export const GNOWEB = 'https://onyx.testnets.gno.land'
export const FAUCET = 'https://faucet.gno.land'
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
  liarsdice: { label: "Open Liar's Dice", url: web('gno.land/r/g1hjjn0nfavfc669syed24yh2wwqvdqz0drqdne4/liarsdice'), hint: 'Bluff with hidden dice at the Gnome Tavern. Finish one game (bring a friend).' },
}
