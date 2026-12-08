// Creates the house gnome's wallet. Run once, from the web folder:
//   node scripts/make-house-wallet.mjs
// The secret phrase is written to your secrets folder and sent straight to
// Vercel (HOUSE_MNEMONIC, production). It is never printed. Only the public
// address is shown, so you can send it some testnet GNOT.
import { GnoWallet } from '@gnolang/gno-js-client'
import { generateEntropy } from '@gnolang/tm2-js-client'
import { Bip39, EnglishMnemonic } from '@cosmjs/crypto'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'

const dir = join(homedir(), '.wanderhat-secrets')
const file = join(dir, 'HOUSE-WALLET-DO-NOT-SHARE.txt')
if (existsSync(file)) {
  console.error('A house wallet already exists in ' + file + '. Not making another one.')
  process.exit(1)
}
const mnemonic = Bip39.encode(generateEntropy()).toString()
new EnglishMnemonic(mnemonic) // sanity check: throws if the phrase is not valid
const address = await (await GnoWallet.fromMnemonic(mnemonic)).getAddress()

mkdirSync(dir, { recursive: true })
writeFileSync(file, `Wanderhat house gnome wallet (testnet only)\naddress: ${address}\nsecret phrase: ${mnemonic}\n`, { flag: 'wx' })

const r = spawnSync('npx', ['vercel', 'env', 'add', 'HOUSE_MNEMONIC', 'production', '--sensitive', '--yes'], {
  input: mnemonic, stdio: ['pipe', 'ignore', 'inherit'], shell: true,
})
if (r.status !== 0) {
  console.error('Saved the wallet, but could not add it to Vercel. Add HOUSE_MNEMONIC by hand from ' + file)
  process.exit(1)
}
console.log('House wallet ready. Public address: ' + address)
console.log('Secret phrase saved to ' + file + ' and added to Vercel. Never share it.')
