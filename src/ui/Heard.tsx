import { useEffect, useState } from 'react'
import type { Script } from '../content/types'
import { getReport } from '../lib/media'
import { HEARD, mainTopic, topicOf, type LineReport } from '../lib/voice'
import { Spoken } from './bits'

/** Line-by-line voice feedback for one take. Measurements only; truth stays with the actor. */
export function Heard({ id, s }: { id: string; s: Script }) {
  const [rs, setRs] = useState<LineReport[] | null>(null)
  useEffect(() => { let on = true; getReport(id).then((r) => on && setRs(r ?? [])).catch(() => on && setRs([])); return () => { on = false } }, [id])
  if (!rs?.length) return null
  const firstLine = s.lines.findIndex((l) => l.you)
  const main = mainTopic(rs, s.lang, firstLine)
  const spoken = rs.filter((r) => r.range != null)
  const alive = spoken.length ? spoken.reduce((m, r) => (r.range! > m.range! ? r : m)) : null
  const longest = Math.max(...rs.map((r) => r.secs))
  return (
    <section className="heard" aria-labelledby="heard">
      <h2 id="heard">What the microphone heard</h2>
      <div className="heard-top">
        {main ? <p><b>{HEARD[main.topic].title}{main.count > 1 ? ` on ${main.count} lines` : ' once'}.</b> {HEARD[main.topic].fix}</p>
          : <p><b>Clear and steady all the way through.</b> Now take a risk: change one verb and record it again.</p>}
        {alive && alive.range! >= 4 && <p><b>Your liveliest line:</b> <Spoken s={s} at={alive.line} /></p>}
      </div>
      <ol>{rs.map((r) => {
        const t = topicOf(r, s.lang, r.line === firstLine)
        const facts = [`${r.secs.toFixed(1)} seconds`, ...(r.pause >= 500 ? [`a ${(r.pause / 1000).toFixed(1)} second pause inside`] : []), ...(r.line !== firstLine && r.pickup >= 1000 ? [`${(r.pickup / 1000).toFixed(1)} seconds before you spoke`] : [])]
        return <li key={r.line}>
          <p className="heard-line"><Spoken s={s} at={r.line} /></p>
          <svg viewBox={`0 0 ${r.shape.length * 6} 40`} preserveAspectRatio="none" style={{ width: `${Math.max(18, (r.secs / longest) * 100)}%` }} role="img" aria-label={`Loudness across the line, ${facts.join(', ')}`}>
            {r.shape.map((v, i) => <rect key={i} x={i * 6} width="4" y={20 - Math.max(0.5, v * 19)} height={Math.max(1, v * 38)} />)}</svg>
          <p>{t ? HEARD[t].line : 'Clear, with a finished ending.'} <span>{facts.join(', ')}.</span></p></li>
      })}</ol>
      <p className="fine">These are rough guides, and your room and microphone affect them. A slow or quiet line can be a great choice. Only you, or someone watching, can say whether it was true.</p>
    </section>
  )
}
