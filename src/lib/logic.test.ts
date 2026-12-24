import { describe, expect, it } from 'vitest'
import { planFor, STAGES, WEEKS } from '../content/course'
import { SCRIPTS } from '../content/scripts'
import { addDays, currentDay, emptyData, merge, nextRecall, streak, type DayLog } from './logic'

const all = STAGES.map((s) => s.id)
const log = (date: string, day: number, stages = all, at = '2026-01-01T00:00:00Z'): DayLog => ({ date, day, stages, note: '', updated_at: at })

describe('programme', () => {
  it('has a scene and an exercise for all 90 days', () => {
    for (let d = 1; d <= 90; d++) { const p = planFor(d); expect(p.script).toBeDefined(); expect(p.craft).toBeDefined(); expect(p.script.lang).toBe(p.lang) }
    expect(WEEKS.every((w) => w.ex.length === 6)).toBe(true)
  })
  it('ends on the scene it began with', () => expect(planFor(90).script.id).toBe(planFor(1).script.id))
  it('gives every script line a meaning, a romanisation and a verb where needed', () => {
    for (const s of SCRIPTS) for (const l of s.lines) {
      if (s.lang !== 'en') { expect(l.r).toBeTruthy(); expect(l.e).toBeTruthy(); expect(l.r).not.toMatch(/[\u0B80-\u0C7F]/) }
      if (s.lang === 'ta') expect(l.n).not.toMatch(/[\u0C00-\u0C7F]/)
      if (s.lang === 'te') expect(l.n).not.toMatch(/[\u0B80-\u0BFF]/)
      if (l.you) expect(l.play).toBeTruthy()
    }
    expect(new Set(SCRIPTS.map((s) => s.id)).size).toBe(SCRIPTS.length)
  })
})
describe('tracking', () => {
  it('waits when a day is unfinished and advances when it is done', () => {
    const d = emptyData()
    expect(currentDay(d, '2026-01-01')).toBe(1)
    d.logs['2026-01-01'] = log('2026-01-01', 1, ['warm'])
    expect(currentDay(d, '2026-01-02')).toBe(1)
    d.logs['2026-01-02'] = log('2026-01-02', 1)
    expect(currentDay(d, '2026-01-02')).toBe(1)
    expect(currentDay(d, '2026-01-03')).toBe(2)
    expect(currentDay(d, '2026-03-01')).toBe(2)
  })
  it('counts a streak across months and forgives an unfinished today', () => {
    const d = emptyData()
    for (const x of ['2026-01-30', '2026-01-31', '2026-02-01']) d.logs[x] = log(x, 1, ['warm'])
    expect(streak(d, '2026-02-01')).toBe(3)
    expect(streak(d, '2026-02-02')).toBe(3)
    expect(streak(d, '2026-02-03')).toBe(0)
  })
  it('spaces recall out, and resets after a fumble', () => {
    let r = nextRecall(undefined, 's', [], '2026-01-01', 'n')
    expect(r.due).toBe('2026-01-02')
    expect(nextRecall(r, 's', [], '2026-01-01', 'n').due).toBe('2026-01-02')
    r = nextRecall(r, 's', [], '2026-01-02', 'n')
    expect(r.due).toBe('2026-01-05')
    expect(nextRecall(r, 's', [2], '2026-01-05', 'n')).toMatchObject({ step: 0, due: '2026-01-06', weak: [2] })
  })
  it('merges devices without losing stages', () => {
    const a = emptyData(), b = emptyData()
    a.logs.d = log('d', 3, ['warm', 'lines']); b.logs.d = log('d', 3, ['craft'], '2026-01-02T00:00:00+00:00')
    expect(merge(a, b).logs.d.stages).toEqual(['warm', 'craft', 'lines'])
    expect(merge(b, a).logs.d.stages).toEqual(['warm', 'craft', 'lines'])
  })
  it('handles date maths over a year end', () => expect(addDays('2026-12-31', 1)).toBe('2027-01-01'))
})
