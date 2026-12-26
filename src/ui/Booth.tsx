import { useCallback, useEffect, useRef, useState } from 'react'
import type { Script } from '../content/types'
import { dropClips, getClips, putClip, type Clip } from '../lib/media'
import { actMs, listen, newEar } from '../lib/partner'
import { audio } from '../lib/sound'
import { Say } from './bits'

const TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm']

/** Records the other person's lines, so the scene partner has a human voice. */
export function Booth({ s, onChange }: { s: Script; onChange?: (count: number) => void }) {
  const theirs = s.lines.map((l, i) => (l.you ? -1 : i)).filter((i) => i >= 0)
  const [clips, setClips] = useState<Map<number, Clip>>(new Map())
  const [queue, setQueue] = useState<number[]>([])
  const [error, setError] = useState('')
  const [hearing, setHearing] = useState(false)
  const stream = useRef<MediaStream | null>(null)
  const end = useRef<(() => void) | null>(null)
  const alive = useRef(true)
  const playing = useRef<AudioBufferSourceNode | null>(null)
  const refresh = useCallback(async () => {
    const m = await getClips(s.id, theirs).catch(() => new Map<number, Clip>())
    if (alive.current) { setClips(m); onChange?.(m.size) }
  }, [s.id]) // eslint-disable-line
  const release = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null }
  useEffect(() => { alive.current = true; void refresh(); return () => { alive.current = false; release(); try { playing.current?.stop() } catch { /* already ended */ } } }, [refresh])

  const at = queue[0]
  useEffect(() => {
    if (at == null || !stream.current) return
    const line = s.lines[at]
    const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t))
    const rec = new MediaRecorder(stream.current, type ? { mimeType: type } : undefined)
    const parts: Blob[] = []
    const ctx = audio(), an = ctx.createAnalyser(); an.fftSize = 1024
    const src = ctx.createMediaStreamSource(stream.current); src.connect(an)
    const buf = new Float32Array(an.fftSize)
    let ear = newEar(), t0 = 0, last = 0, from = -1, to = 0, dead = false, timer: ReturnType<typeof setInterval> | undefined
    const finish = () => { clearInterval(timer); if (rec.state === 'recording') rec.stop() }
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
    rec.onstart = () => {
      t0 = last = performance.now()
      timer = setInterval(() => {
        const now = performance.now(), dt = now - last; last = now
        an.getFloatTimeDomainData(buf)
        let p = 0; for (const v of buf) p += v * v
        const r = listen(ear, Math.sqrt(p / buf.length), dt, actMs(line.n, s.lang)); ear = r.ear
        setHearing(r.speaking)
        if (r.speaking) { const x = (now - t0) / 1000; if (from < 0) from = x; to = x }
        if (r.done || now - t0 > 45_000) finish()
      }, 50)
    }
    rec.onstop = async () => {
      if (dead) return
      setHearing(false)
      if (from < 0 || to - from < 0.15) { setError('I didn’t hear that one. Try again, a little closer to the microphone.'); setQueue((q) => [...q]); return }
      try {
        await putClip(s.id, at, { blob: new Blob(parts, { type: rec.mimeType }), from: Math.max(0, from - 0.18), to: to + 0.22 })
        setError('')
      } catch { setError('That line didn’t save. This device may be low on space.') }
      await refresh()
      setQueue((q) => { const n = q.slice(1); if (!n.length) release(); return n })
    }
    end.current = finish
    rec.start()
    return () => { dead = true; clearInterval(timer); src.disconnect(); if (rec.state === 'recording') rec.stop() }
  }, [queue]) // eslint-disable-line

  const begin = async (lines: number[]) => {
    setError(''); void audio().resume()
    try {
      if (!navigator.mediaDevices?.getUserMedia || !('MediaRecorder' in window)) throw new Error()
      const m = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!alive.current) { m.getTracks().forEach((t) => t.stop()); return }
      release(); stream.current = m; setQueue(lines)
    } catch { setError('I need the microphone for this. Allow it for this site in your browser’s address bar, then try again.') }
  }
  const play = async (n: number) => {
    const c = clips.get(n); if (!c) return
    const ctx = audio(); await ctx.resume()
    try {
      const b = await ctx.decodeAudioData(await c.blob.arrayBuffer())
      try { playing.current?.stop() } catch { /* already ended */ }
      const node = ctx.createBufferSource(); node.buffer = b; node.connect(ctx.destination)
      node.start(0, Math.min(c.from, b.duration), c.to - c.from); playing.current = node
    } catch { setError('That recording can’t be played. Record it again.') }
  }
  const missing = theirs.filter((n) => !clips.has(n))
  if (!theirs.length) return null

  if (at != null) return (
    <div className="booth live" data-hearing={hearing}>
      <p className="booth-count">Line {theirs.indexOf(at) + 1} of {theirs.length}. Read it as {s.partner ? s.partner.charAt(0).toLowerCase() + s.partner.slice(1) : 'the other person'}.</p>
      <p className="booth-line"><Say lang={s.lang} n={s.lines[at].n} r={s.lines[at].r} /></p>{s.lines[at].e && <p>{s.lines[at].e}</p>}
      <p role="status" className="booth-ear">{error || (hearing ? 'Hearing you' : 'Recording. It moves on when you stop.')}</p>
      <div className="row"><button className="btn" type="button" onClick={() => end.current?.()}>Done with this line</button><button className="btn ghost" type="button" onClick={() => { release(); setQueue([]); setError('') }}>Stop</button></div>
    </div>
  )
  return (
    <details className="booth">
      <summary>{!clips.size ? 'Give your partner a real voice' : missing.length ? `Real voice on ${clips.size} of ${theirs.length} lines` : 'Your partner has a real voice'}</summary>
      <div className="booth-in">
        <p>Ask a friend or a family member to read the other person’s lines, or do it yourself in a different voice. It takes about a minute, and it stays on this device.</p>
        <div className="row"><button className="btn" type="button" onClick={() => begin(missing.length ? missing : theirs)}>{!clips.size ? 'Record their lines' : missing.length ? 'Record the rest' : 'Record them all again'}</button>
          {clips.size > 0 && <button className="btn ghost" type="button" onClick={async () => { await dropClips(s.id, theirs); await refresh() }}>Go back to the computer voice</button>}</div>
        {error && <p role="alert" className="error">{error}</p>}
        {clips.size > 0 && <ul>{theirs.map((n) => <li key={n}><span><Say lang={s.lang} n={s.lines[n].n} r={s.lines[n].r} /></span>
          <span>{clips.has(n) && <button type="button" onClick={() => play(n)}>Play</button>}<button type="button" onClick={() => begin([n])}>{clips.has(n) ? 'Redo' : 'Record'}</button></span></li>)}</ul>}
      </div>
    </details>
  )
}
