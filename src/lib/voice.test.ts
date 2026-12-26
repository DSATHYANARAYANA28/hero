import { describe, expect, it } from 'vitest'
import { mainTopic, measure, pitch, topicOf, type Sample } from './voice'

const tone = (hz: number, rate = 48000, n = 2048) => Float32Array.from({ length: n }, (_, i) => 0.3 * Math.sin((2 * Math.PI * hz * i) / rate) + 0.12 * Math.sin((4 * Math.PI * hz * i) / rate))
/** [ms, loudness, hz] */
const line = (parts: [number, number, number][]): Sample[] => { const out: Sample[] = []; for (const [ms, loud, hz] of parts) for (let i = 0; i < ms; i += 50) out.push({ t: out.length * 50, loud, on: loud > 0.02, hz }); return out }

describe('pitch', () => {
  it.each([95, 130, 210, 330])('finds %i Hz within half a semitone', (hz) => { for (const rate of [44100, 48000]) expect(Math.abs(12 * Math.log2(pitch(tone(hz, rate), rate) / hz))).toBeLessThan(0.5) })
  it('gives nothing for silence or noise', () => {
    expect(pitch(new Float32Array(2048), 48000)).toBe(0)
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 0.5
    expect(pitch(Float32Array.from({ length: 2048 }, rnd), 48000)).toBe(0)
  })
})
describe('line report', () => {
  const good = line([[600, 0, 0], [500, 0.1, 140], [500, 0.12, 190], [400, 0, 0], [600, 0.1, 160], [300, 0.08, 120], [1200, 0, 0]])
  it('measures pickup, pauses and range', () => {
    const r = measure(1, good, 22)!
    expect(r.pickup).toBe(600); expect(r.pause).toBeGreaterThan(350); expect(r.pause).toBeLessThan(500)
    expect(r.range!).toBeGreaterThan(5); expect(topicOf(r, 'en', false)).toBeNull()
  })
  it('hears a faded ending, a monotone and a rush', () => {
    expect(topicOf(measure(1, line([[500, 0, 0], [1500, 0.12, 150], [300, 0.025, 110], [500, 0, 0]]), 20)!, 'en', false)).toBe('fade')
    expect(topicOf(measure(1, line([[500, 0, 0], [2000, 0.1, 150], [500, 0, 0]]), 22)!, 'en', false)).toBe('flat')
    expect(topicOf(measure(1, line([[500, 0, 0], [1000, 0.1, 150], [500, 0, 0]]), 40)!, 'en', false)).toBe('fast')
  })
  it('ignores silence and clicks', () => { expect(measure(1, line([[3000, 0, 0]]), 20)).toBeNull(); expect(measure(1, line([[500, 0, 0], [50, 0.3, 0], [2000, 0, 0]]), 20)).toBeNull() })
  it('never scolds the opening line for a slow start', () => expect(topicOf(measure(0, line([[6000, 0, 0], ...[[500, 0.1, 140], [500, 0.12, 190], [500, 0.1, 150]] as [number, number, number][]]), 18)!, 'en', true)).toBeNull())
  it('picks the most common habit', () => {
    const flat = (n: number) => measure(n, line([[500, 0, 0], [2000, 0.1, 150], [500, 0, 0]]), 22)!
    expect(mainTopic([flat(1), flat(3), measure(5, good, 22)!], 'en', 1)).toEqual({ topic: 'flat', count: 2 })
  })
})
