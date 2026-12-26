import { describe, expect, it } from 'vitest'
import { bigSceneFor, planFor, SESSIONS, STAGES } from '../content/course'
import { DRILLS, drillFor } from '../content/academy'
import { HOLLYWOOD } from '../content/hollywood'
import { DELIVERY, soundFor, splitStress } from '../content/delivery'
import { SCRIPTS } from '../content/scripts'
import { actMs, listen, newEar, readMs } from './partner'

/** pattern: [loudness, ms][]; returns ms at which the line was judged finished */
function run(pattern: [number, number][], expected = 4000) {
  let ear = newEar(), t = 0
  for (const [loud, ms] of pattern) for (let i = 0; i < ms; i += 50) { t += 50; const r = listen(ear, loud, 50, expected); ear = r.ear; if (r.done) return t }
  return null
}
describe('the partner listens', () => {
  it('replies about a second after a finished line', () => { const t = run([[0.004, 800], [0.1, 2500], [0.004, 5000]])!; expect(t).toBeGreaterThan(4300); expect(t).toBeLessThan(4800) })
  it('does not cut in on a dramatic pause', () => expect(run([[0.1, 500], [0.004, 2500], [0.1, 1500], [0.004, 900]])).toBeNull())
  it('waits when nothing has been said', () => expect(run([[0.004, 30000]])).toBeNull())
  it('ignores a cough-length noise', () => expect(run([[0.1, 150], [0.004, 9000]])).toBeNull())
  it('copes with a steady fan', () => { const t = run([[0.012, 3000], [0.12, 2500], [0.012, 4000]])!; expect(t).toBeGreaterThan(6500); expect(t).toBeLessThan(7100) })
  it('never hangs in a loud room', () => expect(run([[0.2, 60000]])).not.toBeNull())
  it('gives longer lines more time in every script', () => {
    expect(actMs('Hello', 'en')).toBeLessThan(actMs('Hello there, my old friend', 'en'))
    for (const s of SCRIPTS) for (const l of s.lines) { expect(readMs(l.n, s.lang)).toBeGreaterThan(1100); expect(actMs(l.n, s.lang)).toBeLessThan(20000) }
  })
})
describe('the longer programme', () => {
  it('keeps the 90-day plan on its original scenes', () => { for (let d = 1; d <= 90; d++) expect(planFor(d).script.id.startsWith('hw-')).toBe(false) })
  it('reaches every big scene and every drill', () => {
    const days = Array.from({ length: 90 }, (_, i) => i + 1)
    expect(new Set(days.map((d) => bigSceneFor(d).id)).size).toBe(HOLLYWOOD.length)
    expect(new Set(days.map((d) => drillFor(d).id)).size).toBe(DRILLS.length)
    expect(new Set(DRILLS.map((d) => d.id)).size).toBe(DRILLS.length)
  })
  it('lets the standard session finish a day', () => expect(STAGES.filter((s) => s.core).every((s) => SESSIONS.core.stages.includes(s.id))).toBe(true))
})

describe('sound notes', () => {
  it('cover every line you speak, and the stressed word is really in it', () => {
    const bad: string[] = []
    for (const s of SCRIPTS) {
      const mine = s.lines.filter((l) => l.you).length
      if (DELIVERY[s.id]?.length !== mine) bad.push(`${s.id}: ${DELIVERY[s.id]?.length} notes for ${mine} lines`)
      s.lines.forEach((l, n) => {
        if (!l.you) return
        const d = soundFor(s, n)
        if (!d?.note) { bad.push(`${s.id}[${n}] no note`); return }
        if (!splitStress(l.n, d.stress)[1]) bad.push(`${s.id}[${n}] “${d.stress}” not in “${l.n}”`)
        const [before, , after] = splitStress(l.n, d.stress)
        if (s.lang === 'en' && (/\p{L}$/u.test(before) || /^\p{L}/u.test(after))) bad.push(`${s.id}[${n}] part of a word: ${d.stress}`)
        if (l.r && !splitStress(l.r, d.stressRoman)[1]) bad.push(`${s.id}[${n}] “${d.stressRoman}” not in “${l.r}”`)
      })
    }
    expect(bad).toEqual([])
    expect(Object.keys(DELIVERY).length).toBe(SCRIPTS.length)
  })
  it('marks the whole word, not part of another', () => expect(splitStress('your car, you', 'you')).toEqual(['your car, ', 'you', '']))
})
