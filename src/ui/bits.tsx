import { useEffect, useState, type ReactNode } from 'react'
import { LANGS } from '../content/course'
import type { Lang, Script } from '../content/types'
import { soundFor, splitStress } from '../content/delivery'
import { useStore } from '../lib/store'

export const go = (path: string) => { location.hash = path }
export function useRoute() {
  const read = () => location.hash.replace(/^#/, '') || '/'
  const [r, setR] = useState(read)
  useEffect(() => { const f = () => setR(read()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return r
}

/** Text in a script language that follows the reader's native/roman choice. */
export function Say({ lang, n, r }: { lang: Lang; n: string; r?: string }) {
  const { roman } = useStore()
  const useRoman = roman && !!r
  return <span lang={useRoman ? `${lang}-Latn` : lang}>{useRoman ? r : n}</span>
}
/** One of your lines, with the word to lean on marked. */
export function Spoken({ s, at }: { s: Script; at: number }) {
  const { roman } = useStore()
  const l = s.lines[at], snd = soundFor(s, at)
  const useRoman = roman && !!l.r
  const [a, w, b] = splitStress(useRoman ? l.r! : l.n, useRoman ? snd?.stressRoman : snd?.stress)
  return <span lang={useRoman ? `${s.lang}-Latn` : s.lang}>{a}{w && <em className="stress">{w}</em>}{b}</span>
}
export function SoundNote({ s, at }: { s: Script; at: number }) {
  const snd = soundFor(s, at)
  return snd ? <span className="sound"><b>How it sounds</b> {snd.note}</span> : null
}
export const Title = ({ s }: { s: Script }) => <Say lang={s.lang} n={s.title} r={s.roman} />
export const LangName = ({ lang }: { lang: Lang }) => <Say lang={lang} n={LANGS[lang].native} r={LANGS[lang].name} />

export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** The film-leader countdown. The sweep turns once a second while running, like the real thing. */
export function Leader({ label, sub, running, progress }: { label: string; sub?: string; running: boolean; progress: number }) {
  return (
    <div className="leader" data-running={running} style={{ '--p': progress } as React.CSSProperties}>
      <div className="leader-sweep" aria-hidden />
      <svg viewBox="0 0 200 200" aria-hidden>
        <path d="M0 100H200M100 0V200" className="leader-cross" />
        <circle cx="100" cy="100" r="78" /><circle cx="100" cy="100" r="88" />
        <circle cx="100" cy="100" r="88" className="leader-progress" pathLength={1} />
      </svg>
      <div className="leader-num" role="timer">{label}{sub && <small>{sub}</small>}</div>
    </div>
  )
}

export function StageTimer({ min }: { min: number }) {
  const total = min * 60
  const [left, setLeft] = useState(total)
  const [end, setEnd] = useState<number | null>(null)
  useEffect(() => {
    if (end == null) return
    const f = () => { const l = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(l); if (!l) setEnd(null) }
    const t = setInterval(f, 250)
    return () => clearInterval(t)
  }, [end])
  const running = end != null
  return (
    <div className="timer">
      <Leader label={mmss(left)} running={running} progress={1 - left / total} />
      <div className="row">
        <button className="btn ghost" onClick={() => running ? setEnd(null) : setEnd(Date.now() + (left || total) * 1000)}>
          {running ? 'Pause' : left === 0 ? 'Go again' : left === total ? 'Start timer' : 'Resume'}
        </button>
      </div>
      {left === 0 && <p role="status">Time. Finish the thought you’re on, then move on.</p>}
    </div>
  )
}

export function Rating({ name, ask, value, onChange }: { name: string; ask: string; value: number | null; onChange: (n: number) => void }) {
  return (
    <fieldset className="rating">
      <legend>{name}<span>{ask}</span></legend>
      <div>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n}><input type="radio" name={`rate-${name}`} checked={value === n} onChange={() => onChange(n)} /><span>{n}</span></label>
        ))}
      </div>
    </fieldset>
  )
}
export const Page = ({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) => (
  <div className="page"><header className="page-head"><h1>{title}</h1>{lead && <p>{lead}</p>}</header>{children}</div>
)
