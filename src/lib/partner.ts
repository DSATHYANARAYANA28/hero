/** Timing rules for the scene partner. Pure, so they can be tested without a microphone. */
export const letters = (text: string, lang: string) =>
  [...new Intl.Segmenter(lang, { granularity: 'grapheme' }).segment(text)].filter((g) => /[\p{L}\p{N}]/u.test(g.segment)).length

/** How long the partner's line stays up when there is no voice to follow. */
export const readMs = (text: string, lang: string) => Math.round(1100 + letters(text, lang) * 62)
/** A comfortable time to act a line, including a thought before it. */
export const actMs = (text: string, lang: string) => Math.round(1800 + letters(text, lang) * 95)

export interface Ear { floor: number; spoke: number; quiet: number; total: number }
export const newEar = (floor = 0.008): Ear => ({ floor, spoke: 0, quiet: 0, total: 0 })

/**
 * Feed loudness samples in; `done` turns true when the actor has finished the line.
 * An early silence is treated as an acting pause and is given much longer.
 */
export function listen(e: Ear, loud: number, dt: number, expected: number): { ear: Ear; speaking: boolean; done: boolean } {
  const speaking = loud > Math.max(0.014, e.floor * 2.8)
  const floor = speaking ? e.floor : e.floor + (loud - e.floor) * 0.08
  const spoke = e.spoke + (speaking ? dt : 0)
  const quiet = speaking ? 0 : e.quiet + dt
  const ear = { floor, spoke, quiet, total: e.total + dt }
  const speechNeeded = Math.max(250, (expected - 1800) * 0.45)
  const patience = spoke >= speechNeeded ? 1200 : 3200
  const finished = spoke >= 250 && quiet >= patience
  const runaway = spoke >= 250 && ear.total > expected * 2.5 + 6000
  return { ear, speaking, done: finished || runaway }
}

export function firstLetters(text: string, lang: string) {
  const seg = new Intl.Segmenter(lang, { granularity: 'grapheme' })
  return text.split(/\s+/).map((w) => {
    const g = [...seg.segment(w)].map((x) => x.segment)
    const i = g.findIndex((c) => /[\p{L}\p{N}]/u.test(c))
    return i < 0 ? w : g[i] + '\u2009·'.repeat(Math.min(4, Math.max(1, g.length - i - 1)))
  }).join('  ')
}
