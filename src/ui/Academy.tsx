import { useEffect, useRef, useState } from 'react'
import { DICE, DRILLS, drillById, drillSeconds, SCHOOLS, type Drill } from '../content/academy'
import { AXES, GENRES, METHOD, TRADITIONS, WEEKS } from '../content/course'
import { Leader, mmss } from './bits'

const mins = (d: Drill) => `${Math.max(1, Math.round(drillSeconds(d) / 60))} min`

/** Walks you through a drill hands-free: one instruction at a time, read aloud, moving on by itself. */
export function DrillPlayer({ d, onDone }: { d: Drill; onDone?: () => void }) {
  const [i, setI] = useState(-1)
  const [left, setLeft] = useState(0)
  const [paused, setPaused] = useState(false)
  const [aloud, setAloud] = useState(true)
  const end = useRef(0)
  const live = i >= 0 && i < d.steps.length
  const say = (t: string) => {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(t); u.lang = 'en-IN'; u.rate = 0.98
    speechSynthesis.speak(u)
  }
  const goTo = (n: number) => {
    setI(n); setPaused(false)
    if (n < d.steps.length) { setLeft(d.steps[n].sec); end.current = Date.now() + d.steps[n].sec * 1000; if (aloud) say(d.steps[n].do) }
    else { if (aloud) say('Good. That’s the drill.'); onDone?.() }
  }
  const goRef = useRef(goTo); goRef.current = goTo
  useEffect(() => {
    if (!live || paused) return
    const t = setInterval(() => { const l = Math.max(0, Math.ceil((end.current - Date.now()) / 1000)); setLeft(l); if (!l) goRef.current(i + 1) }, 200)
    return () => clearInterval(t)
  }, [live, paused, i])
  useEffect(() => () => { if ('speechSynthesis' in window) speechSynthesis.cancel() }, [])

  if (i < 0) return (
    <div className="drill-card"><ol className="drill-plan">{d.steps.map((s) => <li key={s.do}>{s.do}</li>)}</ol>
      <div className="row"><button className="btn big" onClick={() => goTo(0)}>Guide me through it</button>
        <label className="check"><input type="checkbox" checked={aloud} onChange={(e) => setAloud(e.target.checked)} /> Read the steps aloud</label></div></div>
  )
  if (!live) return <div className="drill-card" role="status"><h3>Drill done.</h3><p>Say one of your lines now, before the feeling goes.</p><button className="btn ghost" onClick={() => goTo(0)}>Do it again</button></div>
  const st = d.steps[i]
  return (
    <div className="drill-live">
      <Leader label={mmss(left)} running={!paused} progress={1 - left / st.sec} />
      <div><p className="drill-count">{i + 1} of {d.steps.length}</p><p className="drill-now" aria-live="polite" key={i}>{st.do}</p>
        <div className="row">
          <button className="btn" onClick={() => goTo(i + 1)}>{i + 1 === d.steps.length ? 'Finish' : 'Next step'}</button>
          <button className="btn ghost" onClick={() => { if (paused) { end.current = Date.now() + left * 1000; setPaused(false) } else { setPaused(true); speechSynthesis?.cancel() } }}>{paused ? 'Resume' : 'Pause'}</button>
          {i > 0 && <button className="btn ghost" onClick={() => goTo(i - 1)}>Back</button>}
        </div></div>
    </div>
  )
}

const roll = (list: string[], not?: string) => { const l = list.filter((x) => x !== not); return l[Math.floor(Math.random() * l.length)] }
export function Dice() {
  const [v, setV] = useState({ verb: 'to warn', effort: 'float', secret: 'you are hiding a laugh', n: 0 })
  const spin = (k: 'verb' | 'effort' | 'secret') => setV((o) => ({ ...o, [k]: roll(DICE[k], o[k]), n: o.n + 1 }))
  return (
    <section className="dice" aria-labelledby="dice"><h2 id="dice">Director’s dice</h2>
      <p>Take any line you know. Roll, then say it exactly like this.</p>
      <p className="dice-line" aria-live="polite">
        Say it <button key={`v${v.verb}`} onClick={() => spin('verb')}>{v.verb}</button>, moving like a <button key={`e${v.effort}`} onClick={() => spin('effort')}>{v.effort}</button>, while <button key={`s${v.secret}`} onClick={() => spin('secret')}>{v.secret}</button>.
      </p>
      <div className="row"><button className="btn big" onClick={() => setV((o) => ({ verb: roll(DICE.verb, o.verb), effort: roll(DICE.effort, o.effort), secret: roll(DICE.secret, o.secret), n: o.n + 1 }))}>Roll all three</button><span className="fine">Or tap one part to change only that.</span></div>
    </section>
  )
}

export function DrillPage({ id }: { id: string }) {
  const d = drillById(id)
  if (!d) return <div className="page"><p>That drill isn’t here. <a href="#/academy">See all drills</a></p></div>
  const i = DRILLS.findIndex((x) => x.id === id)
  const next = DRILLS[(i + 1) % DRILLS.length]
  return (
    <div className="page"><header className="page-head"><p><a href="#/academy">Academy</a></p><h1>{d.name}</h1><p>{d.school.teacher}. {d.why}</p></header>
      <DrillPlayer key={id} d={d} />{d.school.note && <p className="fine">{d.school.note}</p>}
      <p>Next: <a href={`#/drill/${next.id}`}>{next.name}</a></p></div>
  )
}

export function Academy({ week }: { week: number }) {
  return (
    <div className="page">
      <header className="page-head"><h1>Academy</h1><p>Twelve traditions that drama schools draw on, as {DRILLS.length} drills you can do alone. Press start and follow the voice.</p></header>
      <Dice />
      <ul className="schools">{SCHOOLS.map((s) => (
        <li key={s.id}><div className="school-head"><h2>{s.teacher}</h2><p>{s.place}</p></div><p className="school-idea">{s.idea}</p>
          <ul>{s.drills.map((d) => <li key={d.id}><a href={`#/drill/${d.id}`}><span>{d.name}</span><span>{mins(d)}</span></a></li>)}</ul>
          <p className="fine">Best for {AXES[s.best].name.toLowerCase()}</p></li>))}</ul>
      <section><h2>Your 90-day course</h2><p className="tip">Weeks one to six teach you each genre. Weeks seven to twelve bring the same scenes back from memory, with a new secret.</p>
        <div className="weeks">{WEEKS.map((w, i) => (
          <details key={w.title} open={i + 1 === week}>
            <summary><span className="wk">{i + 1}</span><span className="wk-title">{w.title}</span><span>{GENRES[w.genre]}</span></summary>
            <div className="wk-body"><p>{w.aim}</p><ol>{w.ex.map((e) => <li key={e.name}><h3>{e.name}</h3><p>{e.how}</p></li>)}</ol></div>
          </details>))}
          <details open={week === 13}><summary><span className="wk">13</span><span className="wk-title">Your showreel</span><span>All</span></summary><div className="wk-body"><p>Six final days: an audition in each language, the genre that scares you, one real viewer, and Day 1 again.</p></div></details>
        </div></section>
      <section className="method"><h2>Why it works this way</h2><ul>{METHOD.map((m) => <li key={m.claim}><h3>{m.claim}</h3><p>{m.body}</p><a href={m.href} target="_blank" rel="noreferrer">{m.label}</a></li>)}</ul>
        <p className="fine">The drills are our own short solo versions of widely taught exercises. Nadi isn’t connected with any school or teacher named here. A live class adds a real partner and a teacher’s eye. Background: {TRADITIONS.map((t, i) => <span key={t.href}>{i > 0 && ', '}<a href={t.href} target="_blank" rel="noreferrer">{t.label}</a></span>)}.</p></section>
    </div>
  )
}
