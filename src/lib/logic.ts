import { STAGES, TOTAL_DAYS, type Axis, type StageId } from '../content/course'

export interface DayLog { date: string; day: number; stages: StageId[]; note: string; updated_at: string }
export interface Take {
  id: string; script_id: string; day: number; taken_at: string; seconds: number
  lines: number | null; clarity: number | null; ease: number | null; truth: number | null
  note: string; deleted: boolean; updated_at: string
}
export interface Recall { script_id: string; step: number; due: string; weak: number[]; updated_at: string }
export interface Data { logs: Record<string, DayLog>; takes: Record<string, Take>; recall: Record<string, Recall> }

export const emptyData = (): Data => ({ logs: {}, takes: {}, recall: {} })

export function localDate(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return localDate(new Date(y, m - 1, d + n))
}

export const isComplete = (l: DayLog) => STAGES.every((s) => !s.core || l.stages.includes(s.id))
export const completedDays = (data: Data) => new Set(Object.values(data.logs).filter(isComplete).map((l) => l.day))

/** The course waits for you: it only moves on once a day's core stages are done. */
export function currentDay(data: Data, today: string): number {
  if (data.logs[today]) return data.logs[today].day
  return Math.min(Math.max(0, ...completedDays(data)) + 1, TOTAL_DAYS)
}

/** Any practice at all keeps the streak. Today not being done yet does not break it. */
export function streak(data: Data, today: string): number {
  const on = (d: string) => (data.logs[d]?.stages.length ?? 0) > 0
  let d = on(today) ? today : addDays(today, -1)
  let n = 0
  while (on(d)) { n++; d = addDays(d, -1) }
  return n
}

export const minutes = (data: Data) =>
  Object.values(data.logs).reduce((t, l) => t + STAGES.filter((s) => l.stages.includes(s.id)).reduce((a, s) => a + s.min, 0), 0)

const GAPS = [1, 3, 7, 14, 30]
export function nextRecall(prev: Recall | undefined, script_id: string, weak: number[], today: string, now: string): Recall {
  // Practising again before it is due should not push the next check further out.
  const early = prev && weak.length === 0 && today < prev.due
  if (early) return { ...prev, weak, updated_at: now }
  const step = weak.length ? 0 : Math.min((prev?.step ?? 0) + 1, GAPS.length)
  return { script_id, step, due: addDays(today, step ? GAPS[step - 1] : 1), weak, updated_at: now }
}

const newer = <T extends { updated_at: string }>(a: T | undefined, b: T): T =>
  !a || Date.parse(b.updated_at) > Date.parse(a.updated_at) ? b : a

export function merge(a: Data, b: Data): Data {
  const out: Data = { logs: { ...a.logs }, takes: { ...a.takes }, recall: { ...a.recall } }
  for (const [k, l] of Object.entries(b.logs)) {
    const mine = out.logs[k]
    if (!mine) { out.logs[k] = l; continue }
    // Two devices on one date: keep every stage either of them finished.
    const base = newer(mine, l)
    const day = Math.max(mine.day, l.day)
    const src = mine.day === l.day ? [...mine.stages, ...l.stages] : mine.day > l.day ? mine.stages : l.stages
    out.logs[k] = { ...base, day, stages: STAGES.map((s) => s.id).filter((s) => src.includes(s)) }
  }
  for (const [k, t] of Object.entries(b.takes)) out.takes[k] = newer(out.takes[k], t)
  for (const [k, r] of Object.entries(b.recall)) out.recall[k] = newer(out.recall[k], r)
  return out
}

export const liveTakes = (data: Data) =>
  Object.values(data.takes).filter((t) => !t.deleted).sort((a, b) => a.taken_at.localeCompare(b.taken_at))

export function weakestAxis(t: Take): Axis | null {
  const scored = (['lines', 'clarity', 'ease', 'truth'] as Axis[]).filter((a) => t[a] != null)
  return scored.length ? scored.reduce((m, a) => (t[a]! < t[m]! ? a : m)) : null
}
