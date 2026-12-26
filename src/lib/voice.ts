import type { Lang } from '../content/types'

/** What a microphone can honestly tell you about one line. Nothing here judges acting. */
export interface Sample { t: number; loud: number; on: boolean; hz: number }
export interface LineReport {
  line: number
  /** ms from the cue to your first sound */ pickup: number
  /** seconds from first to last sound */ secs: number
  /** letters per second while actually speaking */ pace: number
  /** longest silence inside the line, ms */ pause: number
  /** loudness of the ending against the middle, 1 = equal */ fade: number
  /** how far the voice travels, in semitones */ range: number | null
  /** 0..1 loudness shape for drawing */ shape: number[]
}

/** Pitch by autocorrelation; 0 when the sound has no clear note. */
export function pitch(input: Float32Array, rate: number): number {
  const n = input.length >> 1, r = rate / 2
  const x = new Float32Array(n)
  let power = 0
  for (let i = 0; i < n; i++) { x[i] = (input[2 * i] + input[2 * i + 1]) / 2; power += x[i] * x[i] }
  if (power / n < 1e-5) return 0
  const lo = Math.floor(r / 420), hi = Math.min(Math.floor(r / 75), n - 200)
  const score = new Float32Array(hi + 1)
  let best = 0
  for (let lag = lo; lag <= hi; lag++) {
    let c = 0, a = 0, b = 0
    for (let i = 0; i + lag < n; i++) { c += x[i] * x[i + lag]; a += x[i] * x[i]; b += x[i + lag] * x[i + lag] }
    score[lag] = c / Math.sqrt(a * b || 1); best = Math.max(best, score[lag])
  }
  if (best < 0.6) return 0
  // The first strong peak is the note itself. Later ones are its octaves below.
  for (let lag = lo + 1; lag < hi; lag++) if (score[lag] > best * 0.92 && score[lag] >= score[lag - 1] && score[lag] >= score[lag + 1]) return r / lag
  return 0
}

export function measure(line: number, all: Sample[], letters: number): LineReport | null {
  const runs: [number, number][] = []
  all.forEach((s, i) => { if (!s.on) return; const r = runs.at(-1); if (r && r[1] === i - 1) r[1] = i; else runs.push([i, i]) })
  const solid = runs.filter(([a, b]) => b - a >= 2) // drop clicks and lip noise
  if (!solid.length) return null
  const from = solid[0][0], to = solid.at(-1)![1]
  const said = all.slice(from, to + 1), on = said.filter((s) => s.on)
  const dt = all.length > 1 ? (all.at(-1)!.t - all[0].t) / (all.length - 1) : 50
  let pause = 0
  for (let i = 1; i < solid.length; i++) pause = Math.max(pause, all[solid[i][0]].t - all[solid[i - 1][1]].t)
  const louds = on.map((s) => s.loud).sort((a, b) => a - b)
  const mid = louds[louds.length >> 1]
  const tail = on.slice(-6)
  const hz = on.map((s) => s.hz).filter((h) => h > 0).sort((a, b) => a - b)
  const at = (q: number) => hz[Math.min(hz.length - 1, Math.floor(q * hz.length))]
  const top = louds.at(-1)!
  const bins = Math.min(48, said.length)
  return {
    line, pickup: Math.round(all[from].t), secs: (said.length * dt) / 1000, pace: letters / Math.max(0.2, (on.length * dt) / 1000), pause: Math.round(pause),
    fade: tail.reduce((t, s) => t + s.loud, 0) / tail.length / mid,
    range: hz.length >= 10 ? 12 * Math.log2(at(0.9) / at(0.1)) : null,
    shape: Array.from({ length: bins }, (_, b) => {
      const part = said.slice(Math.floor((b * said.length) / bins), Math.max(Math.floor((b * said.length) / bins) + 1, Math.floor(((b + 1) * said.length) / bins)))
      return Math.max(...part.map((s) => (s.on ? s.loud : 0))) / top
    }),
  }
}

export type Topic = 'fade' | 'fast' | 'flat' | 'late' | 'slow' | 'early'
/** Written letters per second. Tamil and Telugu letters are whole syllables, so they pass more slowly. */
const PACE: Record<Lang, [number, number]> = { en: [6, 18], ta: [2.8, 9.5], te: [2.8, 9.5] }
export function topicOf(r: LineReport, lang: Lang, first: boolean): Topic | null {
  if (r.pace > PACE[lang][1]) return 'fast'
  if (r.fade < 0.38 && r.secs > 0.9) return 'fade'
  if (!first && r.pickup > 3000) return 'late'
  if (r.range != null && r.range < 2.5 && r.secs > 1.2) return 'flat'
  if (r.pace < PACE[lang][0] && r.secs > 1.5) return 'slow'
  if (!first && r.pickup < 120) return 'early'
  return null
}
export const HEARD: Record<Topic, { line: string; title: string; fix: string }> = {
  fade: { line: 'The ending drops away.', title: 'Your endings fade', fix: 'Toss each last word to your partner, as if they have to catch it.' },
  fast: { line: 'Quick for conversation. Was that a choice?', title: 'You’re rushing', fix: 'Say the line once at half speed, finishing every word. Then play it normally.' },
  flat: { line: 'Your voice stays close to one note.', title: 'Your voice stays on one note', fix: 'Say the meaning in your own words to a friend, then say the line in that same tune.' },
  late: { line: 'A long gap before you spoke. A thought, or a hunt for the line?', title: 'There are long gaps before you speak', fix: 'If you were hunting for the words, run the scene from memory once more.' },
  slow: { line: 'Slow and careful. It may sound read aloud.', title: 'You’re being careful', fix: 'Pick the one underlined word and let the rest go by more easily.' },
  early: { line: 'You came in instantly. Did their line land?', title: 'You jump in early', fix: 'Let their last word reach you before you answer.' },
}
/** The one habit worth working on: the topic heard on the most lines. */
export function mainTopic(rs: LineReport[], lang: Lang, firstLine: number): { topic: Topic; count: number } | null {
  const n = new Map<Topic, number>()
  for (const r of rs) { const t = topicOf(r, lang, r.line === firstLine); if (t) n.set(t, (n.get(t) ?? 0) + 1) }
  const top = [...n].sort((a, b) => b[1] - a[1])[0]
  return top ? { topic: top[0], count: top[1] } : null
}
