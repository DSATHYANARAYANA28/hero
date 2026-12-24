import { useEffect, useMemo, useState } from 'react'
import { LANGS } from '../content/course'
import type { Line, Script } from '../content/types'
import { saveRecall, useStore } from '../lib/store'
import { Say } from './bits'

const first = (text: string, lang: string) => {
  const seg = new Intl.Segmenter(lang, { granularity: 'grapheme' })
  return text.split(/\s+/).map((w) => {
    const g = [...seg.segment(w)].map((x) => x.segment)
    const i = g.findIndex((c) => /[\p{L}\p{N}]/u.test(c))
    return i < 0 ? w : g[i] + '\u2009·'.repeat(Math.min(4, Math.max(1, g.length - i - 1)))
  }).join('  ')
}

function useVoice(lang: string) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null)
  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const f = () => {
      const all = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').startsWith(lang.slice(0, 2)))
      setVoice(all.find((v) => v.lang.replace('_', '-') === lang) ?? all[0] ?? null)
    }
    f(); speechSynthesis.addEventListener('voiceschanged', f)
    return () => { speechSynthesis.removeEventListener('voiceschanged', f); speechSynthesis.cancel() }
  }, [lang])
  return voice
}

type Mode = 'read' | 'hint' | 'recall'
const MODES: { id: Mode; name: string; tip: string }[] = [
  { id: 'read', name: 'Understand', tip: 'Read it for meaning. Do the verb beside each line to the other person. Stand up and give each line a movement.' },
  { id: 'hint', name: 'First letters', tip: 'Say each of your lines aloud from the first letters. Tap a line to check it.' },
  { id: 'recall', name: 'From memory', tip: 'Only the cue and the verb are left. Say your line aloud before you reveal it.' },
]

export function ScriptText({ s, hint = false }: { s: Script; hint?: boolean }) {
  const { roman } = useStore()
  const [open, setOpen] = useState<Set<number>>(new Set())
  return (
    <ol className="script">
      {s.lines.map((l, i) => {
        const hidden = hint && l.you && !open.has(i)
        const body = (
          <>
            <span className="line-text">{hidden ? <span lang={s.lang}>{first(roman && l.r ? l.r : l.n, s.lang)}</span> : <Say lang={s.lang} n={l.n} r={l.r} />}</span>
            {l.e && !hidden && <span className="line-en">{l.e}</span>}
          </>
        )
        return (
          <li key={i} className={l.you ? 'you' : 'them'}>
            <span className="who">{l.you ? l.play : 'they say'}</span>
            {hidden ? <button className="line-hit" aria-label="Show this line" onClick={() => setOpen(new Set(open).add(i))}>{body}</button> : <div>{body}</div>}
          </li>
        )
      })}
    </ol>
  )
}

function Recall({ s, onDone }: { s: Script; onDone: () => void }) {
  const mine = useMemo(() => s.lines.map((l, i) => (l.you ? i : -1)).filter((i) => i >= 0), [s])
  const [queue, setQueue] = useState(mine)
  const [weak, setWeak] = useState<number[]>([])
  const [shown, setShown] = useState(false)
  const [aloud, setAloud] = useState(true)
  const voice = useVoice(LANGS[s.lang].bcp)
  const at = queue[0]
  const line: Line | undefined = s.lines[at]
  const cue = at > 0 ? s.lines[at - 1] : undefined

  const speak = () => {
    if (!voice || !cue || cue.you) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(cue.n)
    u.voice = voice; u.lang = voice.lang; u.rate = 0.95
    speechSynthesis.speak(u)
  }
  useEffect(() => { if (aloud) speak() }, [at, voice, aloud]) // eslint-disable-line

  const mark = (ok: boolean) => {
    const w = ok || weak.includes(at) ? weak : [...weak, at]
    const rest = ok ? queue.slice(1) : [...queue.slice(1), at]
    setWeak(w); setQueue(rest); setShown(false)
    if (!rest.length) { saveRecall(s.id, w); onDone() }
  }

  if (!line) return (
    <div className="recall done" role="status">
      <h3>{weak.length ? 'You have the whole scene.' : 'Clean run. Every line.'}</h3>
      <p>{weak.length ? `${weak.length} ${weak.length === 1 ? 'line' : 'lines'} needed another go. This scene comes back tomorrow, while it is still fresh.` : 'It comes back just before you would forget it.'}</p>
      <button className="btn ghost" onClick={() => { setQueue(mine); setWeak([]) }}>Run it again</button>
    </div>
  )
  return (
    <div className="recall">
      <p className="recall-count">{queue.length} {queue.length === 1 ? 'line' : 'lines'} left</p>
      <div className="cue">
        <span className="who">{!cue ? 'you start the scene' : cue.you ? 'you just said' : 'they say'}</span>
        {cue && <p><Say lang={s.lang} n={cue.n} r={cue.r} /></p>}
      </div>
      <div className="answer" aria-live="polite">
        <span className="who">your line, {line.play}</span>
        {shown ? <><p className="line-text"><Say lang={s.lang} n={line.n} r={line.r} /></p>{line.e && <p className="line-en">{line.e}</p>}</> : <p className="blank" aria-hidden />}
      </div>
      <div className="row">
        {shown
          ? <><button className="btn" onClick={() => mark(true)}>I had it</button><button className="btn ghost" onClick={() => mark(false)}>I fumbled</button></>
          : <button className="btn" onClick={() => setShown(true)}>Reveal my line</button>}
      </div>
      {voice
        ? <label className="check"><input type="checkbox" checked={aloud} onChange={(e) => { setAloud(e.target.checked); if (!e.target.checked) speechSynthesis.cancel() }} /> Read their lines aloud</label>
        : <p className="fine">This device has no {LANGS[s.lang].name} voice, so read their lines yourself or ask someone to.</p>}
    </div>
  )
}

export function Rehearse({ s, onDone, round = 1 }: { s: Script; onDone?: () => void; round?: 1 | 2 }) {
  const [mode, setMode] = useState<Mode>('read')
  return (
    <section className="rehearse">
      <dl className="given">
        <div><dt>What has happened</dt><dd>{s.setup}</dd></div>
        <div><dt>What you want</dt><dd>{s.want}</dd></div>
        {round === 2 && <div><dt>This time</dt><dd>{s.twist}</dd></div>}
      </dl>
      <div className="modes" role="group" aria-label="Rehearsal mode">
        {MODES.map((m) => <button key={m.id} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.name}</button>)}
      </div>
      <p className="tip">{MODES.find((m) => m.id === mode)!.tip}</p>
      {mode === 'recall' ? <Recall key={s.id} s={s} onDone={() => onDone?.()} /> : <ScriptText key={mode + s.id} s={s} hint={mode === 'hint'} />}
      {s.source && <p className="fine">{s.source}</p>}
    </section>
  )
}
