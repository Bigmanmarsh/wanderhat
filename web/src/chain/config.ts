export const CHAIN_ID = 'onyx-1'
export const RPC = 'https://rpc.onyx.testnets.gno.land:443'
export const GNOWEB = 'https://onyx.testnets.gno.land'
export const FAUCET = 'https://faucet.gno.land'
export const NS = 'g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6'
export const HEARTH = `gno.land/r/${NS}/wanderhat/v1`

/** Where "Report a problem" sends people. Set repo once the public GitHub repo exists. */
export const FEEDBACK = { xHandle: 'Mxrshxll_on_X', repo: '' }

export const web = (pkg: string) => GNOWEB + pkg.replace(/^gno\.land/, '')

/** What a player does at each stop before asking the checker to stamp. */
export type StopGuide = {
  label: string // the button that does the app action, if we can do it here
  action?: 'stitch' | 'name' | 'taproom'
  url?: string // where to go when we cannot do it here
  hint: string
}

export const GUIDES: Record<string, StopGuide> = {
  hearthstitch: { label: 'Place a stitch for me', action: 'stitch', hint: 'One free stitch on the shared canvas. We pick a random cell and colour.' },
  taproom: { label: 'Play a round', action: 'taproom', hint: 'A guessing game for 2+ players: closest to 2/3 of the average wins the pot. 1 GNOT to enter, refunded if fewer than 2 players reveal.' },
  usernames: { label: 'Register a name for me', action: 'name', hint: 'Claim a free gno.land username (it looks like nym-yourname123). Then press Visit.' },
}
