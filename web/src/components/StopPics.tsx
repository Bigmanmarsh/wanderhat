import { shotOf } from '../chain/config'

/** Up to four stop screenshots side by side: a picture of a crawl's route. */
export function Mosaic({ keys, max = 4 }: { keys: string[]; max?: number }) {
  const pics = keys.map((k) => [k, shotOf(k)] as const).filter(([, p]) => p).slice(0, max)
  if (pics.length === 0) return null
  return (
    <div className={`mosaic n${pics.length}`} aria-hidden="true">
      {pics.map(([k, p]) => <img key={k} src={p!} alt="" loading="lazy" />)}
    </div>
  )
}

/** A small picture of one stop's app, for list rows. */
export function Thumb({ k }: { k: string }) {
  const p = shotOf(k)
  return p ? <img className="stop-thumb" src={p} alt="" loading="lazy" width={128} height={72} /> : null
}
