import { useEffect, useRef, useState, type RefObject } from 'react'
import { LANGS } from '../content/course'
import type { Genre, Script } from '../content/types'
import { getClips } from '../lib/media'
import { actMs, firstLetters, letters, listen, newEar, readMs } from '../lib/partner'
import { audio, unlockSound } from '../lib/sound'
import { measure, pitch, type LineReport, type Sample } from '../lib/voice'
import { useStore } from '../lib/store'
import { Say, Spoken } from './bits'
import { Booth } from './Booth'

function pickVoice(lang: string): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null
  const all = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').startsWith(lang.slice(0, 2)))
  return all.find((v) => v.lang.replace('_', '-') === lang) ?? all[0] ?? null
}
export function useVoice(lang: string) {
  const [voice, setVoice] = useState(() => pickVoice(lang))
  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const f = () => setVoice(pickVoice(lang))
    f(); speechSynthesis.addEventListener('voiceschanged', f)
    return () => { speechSynthesis.removeEventListener('voiceschanged', f); speechSynthesis.cancel() }
  }, [lang])
  return voice
}

/** Painted cinema eyes. They give you somewhere to look, and they look back. */
export function Eyes({ genre, talking = false, look = [0, 0] }: { genre: Genre; talking?: boolean; look?: [number, number] }) {
  const tilt = { power: 13, thriller: 9, drama: -3, grief: -13, romance: -5, comedy: -7, classic: 0 }[genre]
  const lift = genre === 'comedy' ? -7 : genre === 'power' ? 5 : 0
  const eye = (x: number, side: 1 | -1) => (
    <g transform={`translate(${x} 58)`}>
      <g className="brow"><path d="M-44 2Q0 -26 44 -4L40 7Q0 -11 -42 11Z" transform={`translate(0 ${-30 + lift}) rotate(${tilt * side}) scale(${side} 1)`} /></g>
      <g className="lid">
        <path className="white" d="M-46 4Q0 -38 46 0Q4 32 -46 4Z" />
        <g transform={`translate(${look[0] * 13} ${look[1] * 6})`}><circle r="15.5" /><circle className="glint" cx="5" cy="-6" r="4" /></g>
        <path className="liner" d="M-48 5Q0 -42 48 0" />
      </g>
    </g>
  )
  return <svg className="eyes" data-talking={talking} viewBox="0 0 260 104" aria-hidden>{eye(66, 1)}{eye(194, -1)}</svg>
}

export type Show = 'full' | 'letters' | 'hide'
export type Cue = 'voice' | 'timer' | 'tap'
export interface SceneSettings { show: Show; cue: Cue; sound: boolean }
const KEY = 'nadi:scene'
export function useSceneSettings() {
  const [s, set] = useState<SceneSettings>(() => {
    const base: SceneSettings = { show: 'full', cue: 'voice', sound: true }
    try { return { ...base, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return base }
  })
  const put = (p: Partial<SceneSettings>) => { const n = { ...s, ...p }; set(n); try { localStorage.setItem(KEY, JSON.stringify(n)) } catch { /* private mode */ } }
  return [s, put] as const
}

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return <div className="choice" role="group" aria-label={label}><span>{label}</span><div>{options.map(([v, n]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{n}</button>)}</div></div>
}
export function SceneOptions({ s, value, onChange }: { s: Script; value: SceneSettings; onChange: (p: Partial<SceneSettings>) => void }) {
  const voice = useVoice(LANGS[s.lang].bcp)
  const talks = s.lines.some((l) => !l.you)
  const [real, setReal] = useState(0)
  return (
    <div className="scene-options">
      <Choice label="My lines" value={value.show} onChange={(show) => onChange({ show })} options={[['full', 'Show'], ['letters', 'First letters'], ['hide', 'Hide']]} />
      <Choice label="Move on" value={value.cue} onChange={(cue) => onChange({ cue })} options={[['voice', 'When I finish speaking'], ['timer', 'On a timer'], ['tap', 'When I tap']]} />
      {talks && (voice || real > 0
        ? <Choice label="Their voice" value={value.sound ? 'on' : 'off'} onChange={(v) => onChange({ sound: v === 'on' })} options={[['on', 'Speak'], ['off', 'Text only']]} />
        : <p className="fine">This device has no {LANGS[s.lang].name} voice, so their lines appear as text. Record them below and you’ll hear a real person instead.</p>)}
      <Booth key={s.id} s={s} onChange={setReal} />
    </div>
  )
}

type Phase = 'them' | 'gap' | 'you' | 'hold'
const HOLD = 3000

export function ScenePlayer({ s, stream, settings, onEnd, log }: { s: Script; stream: MediaStream | null; settings: SceneSettings; onEnd: () => void; log?: RefObject<LineReport[]> }) {
  const { roman } = useStore()
  const voice = useVoice(LANGS[s.lang].bcp)
  const [at, setAt] = useState(0)
  const [phase, setPhase] = useState<Phase>(s.lines[0].you ? 'you' : 'them')
  const [stuck, setStuck] = useState(false)
  const [deaf, setDeaf] = useState(false)
  // Real recordings are decoded before the scene starts, so that replies come instantly.
  const [ready, setReady] = useState(false)
  const clips = useRef(new Map<number, { buffer: AudioBuffer; from: number; to: number }>())
  useEffect(() => {
    let on = true
    const go = () => { if (on) setReady(true) }
    const patience = setTimeout(go, 2500)
    ;(async () => {
      if (settings.sound) for (const [n, c] of await getClips(s.id, s.lines.map((_, i) => i).filter((i) => !s.lines[i].you))) {
        try { clips.current.set(n, { buffer: await audio().decodeAudioData(await c.blob.arrayBuffer()), from: c.from, to: c.to }) } catch { /* fall back to the computer voice */ }
      }
    })().catch(() => {}).finally(go)
    return () => { on = false; clearTimeout(patience) }
  }, []) // eslint-disable-line
  const meter = useRef<HTMLSpanElement>(null)
  const line = s.lines[at]
  const budget = actMs(line.n, s.lang)
  const cue: Cue = settings.cue === 'voice' && (!stream || deaf) ? 'timer' : settings.cue

  const step = () => {
    if (phase === 'hold') { onEnd(); return }
    const next = s.lines[at + 1]
    if (!next) { setPhase('hold'); return }
    setStuck(false); setAt(at + 1); setPhase(next.you ? 'you' : 'them')
  }
  const stepRef = useRef(step); stepRef.current = step

  // Their line: speak it if we can, then make it disappear.
  useEffect(() => {
    if (phase !== 'them' || !ready) return
    let over = false
    const finish = () => { if (!over) { over = true; setPhase('gap') } }
    const ms = readMs(line.n, s.lang)
    let t: ReturnType<typeof setTimeout>
    let node: AudioBufferSourceNode | undefined
    const clip = clips.current.get(at)
    if (clip && settings.sound) {
      const ctx = audio(); void ctx.resume()
      const from = Math.min(clip.from, clip.buffer.duration), len = Math.max(0.2, Math.min(clip.to, clip.buffer.duration) - from)
      node = ctx.createBufferSource(); node.buffer = clip.buffer; node.connect(ctx.destination); node.start(0, from, len)
      t = setTimeout(finish, len * 1000 + 60)
    } else if (settings.sound && voice) {
      speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(line.n)
      u.voice = voice; u.lang = voice.lang; u.rate = 0.95
      const from = performance.now()
      // Some devices report the end at once without speaking. Then the text stays up for reading instead.
      const spoken = () => { const took = performance.now() - from; clearTimeout(t); t = setTimeout(finish, took < ms * 0.3 ? ms - took : 0) }
      u.onend = spoken; u.onerror = spoken
      speechSynthesis.speak(u)
      t = setTimeout(finish, ms * 2.2 + 2500) // some browsers never report the end
    } else t = setTimeout(finish, ms)
    return () => { over = true; clearTimeout(t); try { node?.stop() } catch { /* already ended */ } if ('speechSynthesis' in window) speechSynthesis.cancel() }
  }, [at, phase, ready]) // eslint-disable-line

  useEffect(() => {
    if (phase !== 'gap' && phase !== 'hold') return
    const t = setTimeout(() => stepRef.current(), phase === 'gap' ? 280 : HOLD)
    return () => clearTimeout(t)
  }, [phase, at])

  // Your line: listen to it, measure it, and move on by voice, clock or tap.
  useEffect(() => {
    if (phase !== 'you' || !ready) return
    const clock = cue === 'timer' ? setTimeout(() => stepRef.current(), budget) : undefined
    if (!stream?.getAudioTracks().length) return () => clearTimeout(clock)
    const ctx = audio()
    void ctx.resume()
    const an = ctx.createAnalyser(); an.fftSize = 2048
    const src = ctx.createMediaStreamSource(new MediaStream(stream.getAudioTracks())); src.connect(an)
    const buf = new Float32Array(an.fftSize)
    const samples: Sample[] = []
    let ear = newEar(), last = performance.now(), peak = 0, over = false
    const born = last
    const t = setInterval(() => {
      if (over) return
      const now = performance.now(), dt = Math.min(200, now - last); last = now
      an.getFloatTimeDomainData(buf)
      let sum = 0; for (const v of buf) sum += v * v
      const loud = Math.sqrt(sum / buf.length)
      peak = Math.max(peak, loud)
      if (now - born < 200) return // let the partner's last sound die away
      const r = listen(ear, loud, dt, budget); ear = r.ear
      samples.push({ t: now - born, loud, on: r.speaking, hz: r.speaking ? pitch(buf, ctx.sampleRate) : 0 })
      if (meter.current) meter.current.style.transform = `scaleX(${Math.min(1, loud * 7)})`
      if (cue !== 'voice') return
      if (r.done) { over = true; stepRef.current(); return }
      if (ear.spoke < 250 && now - born > budget + 3500) {
        // A silent microphone would trap the scene, so fall back to the clock.
        if (peak < 0.0005) { over = true; setDeaf(true) } else setStuck(true)
      }
    }, 50)
    return () => {
      over = true; clearInterval(t); clearTimeout(clock); src.disconnect()
      const m = measure(at, samples, letters(line.n, s.lang))
      if (m && log) log.current = [...log.current.filter((x) => x.line !== at), m]
    }
  }, [at, phase, cue, stream, ready]) // eslint-disable-line

  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.code === 'Space' && !(e.target as HTMLElement).closest('button, a, input, textarea, summary')) { e.preventDefault(); stepRef.current() } }
    addEventListener('keydown', f); return () => removeEventListener('keydown', f)
  }, [])

  const show = stuck ? 'full' : settings.show
  const partner = s.partner ?? 'Your partner'
  return (
    <button className="sp" data-phase={phase} onClick={step} aria-label={phase === 'you' ? 'I’ve said my line' : 'Skip ahead'}>
      <Eyes genre={s.genre} talking={phase === 'them'} look={phase === 'you' ? [0, 0.2] : phase === 'hold' ? [0.7, 0.2] : [0, 0]} />
      <span className="sp-slot">
        {phase === 'them' && <span key={at} className="sp-line sp-them"><i>{partner}</i><Say lang={s.lang} n={line.n} r={line.r} /></span>}
        {phase === 'you' && <span key={at} className="sp-line sp-you"><i>You, {line.play}</i>
          {show === 'full' && <Spoken s={s} at={at} />}
          {show === 'letters' && <span lang={s.lang}>{firstLetters(roman && line.r ? line.r : line.n, s.lang)}</span>}
          {show === 'hide' && <span className="sp-hidden">Your line</span>}
          {cue === 'timer' && <b className="sp-time" style={{ animationDuration: `${budget}ms` }} />}
          {cue === 'voice' && <b className="sp-meter"><span ref={meter} /></b>}
        </span>}
        {phase === 'hold' && <span className="sp-line sp-you"><i>Hold it</i><span>Stay in the scene.</span></span>}
      </span>
      <span className="sp-foot">
        <span className="sp-dots">{s.lines.map((l, i) => <i key={i} data-on={i <= at} data-you={l.you} />)}</span>
        <span>{phase === 'you' ? (stuck ? 'Here’s your line. Take your time.' : cue === 'voice' ? 'I’m listening. Tap to skip.' : cue === 'tap' ? 'Tap when you’ve said it' : 'Your turn') : phase === 'hold' ? '' : 'Listen'}</span>
      </span>
    </button>
  )
}

/** The scene partner without a camera, for rehearsal. */
export function PlayIt({ s, onDone }: { s: Script; onDone?: () => void }) {
  const [settings, set] = useSceneSettings()
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [state, setState] = useState<'idle' | 'asking' | 'on' | 'done'>('idle')
  const [note, setNote] = useState('')
  const alive = useRef(true)
  const held = useRef<MediaStream | null>(null)
  const drop = () => { held.current?.getTracks().forEach((t) => t.stop()); held.current = null; setStream(null) }
  useEffect(() => { alive.current = true; return () => { alive.current = false; held.current?.getTracks().forEach((t) => t.stop()) } }, [])
  const box = useRef<HTMLDivElement>(null)
  const begin = async () => {
    unlockSound(); setNote('')
    box.current?.scrollIntoView({ block: 'center' })
    if (settings.cue === 'voice') {
      setState('asking')
      try {
        const m = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (!alive.current) { m.getTracks().forEach((t) => t.stop()); return }
        held.current = m; setStream(m)
      } catch { setNote('I can’t hear you without the microphone, so your turns are on a timer.') }
    }
    setState('on')
  }
  return (
    <div className="playit">
      <div className="sp-box" ref={box}>
        {state === 'on' ? <ScenePlayer s={s} stream={stream} settings={settings} onEnd={() => { drop(); setState('done'); onDone?.() }} />
          : <div className="sp-idle"><Eyes genre={s.genre} />
              <p>{state === 'done' ? 'Good. Again, and change one thing: a new verb, a longer pause, or no lines on screen.' : 'They speak, their line disappears, then it’s your turn. When you finish, they answer.'}</p>
              <button className="btn" disabled={state === 'asking'} onClick={begin}>{state === 'done' ? 'Play it again' : state === 'asking' ? 'Waiting for the microphone…' : 'Start the scene'}</button></div>}
      </div>
      {state === 'on' ? <button className="btn ghost" onClick={() => { drop(); setState('idle') }}>Stop the scene</button> : <SceneOptions s={s} value={settings} onChange={set} />}
      {note && <p className="fine" role="status">{note}</p>}
    </div>
  )
}
