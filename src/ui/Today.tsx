import { useEffect, useRef, useState } from 'react'
import { drillFor } from '../content/academy'
import { bigSceneFor, GENRES, LANGS, SESSIONS, sessionMinutes, STAGES, TOTAL_DAYS, planFor, type Plan, type Session, type StageId } from '../content/course'
import { scriptById } from '../content/scripts'
import { completedDays, isComplete, streak, type DayLog } from '../lib/logic'
import { setSession, useStore } from '../lib/store'
import { go, LangName, Say, Title } from './bits'
import { Eyes } from './Partner'
import { ContactSheet } from './Progress'

const Glyph = ({ id }: { id: StageId }) => (
  <svg className="glyph" viewBox="0 0 120 120" aria-hidden>{{
    warm: <g>{[14, 32, 50, 68, 86, 104].map((x, i) => <rect key={x} x={x - 5} y={60 - [16, 34, 52, 40, 24, 12][i]} width="10" height={[32, 68, 104, 80, 48, 24][i]} style={{ animationDelay: `${i * 70}ms` }} />)}</g>,
    academy: <g><path d="M12 22Q60 2 108 22V62Q104 108 60 116Q16 108 12 62Z" /><path className="cut" d="M30 48Q42 36 54 48Q42 56 30 48ZM66 48Q78 36 90 48Q78 56 66 48ZM34 74Q60 100 86 74Q60 84 34 74Z" /></g>,
    craft: <g><circle cx="60" cy="60" r="54" /><circle className="cut" cx="60" cy="60" r="36" /><circle cx="60" cy="60" r="18" /></g>,
    lines: <g>{[16, 42, 68, 94].map((y, i) => <rect key={y} x="6" y={y} width={[108, 74, 94, 46][i]} height="14" style={{ animationDelay: `${i * 80}ms` }} />)}</g>,
    take: <g><path d="M8 48H112V112H8Z" /><path className="clap" d="M8 40L108 12L112 28L12 56Z" /><path className="cut" d="M28 35L42 31L50 45L36 49ZM62 25L76 21L84 35L70 39Z" /></g>,
    review: <g><path d="M22 8L108 60L22 112Z" /></g>,
    big: <g><path d="M0 0H120V16H0Z" /><path d="M0 16Q34 60 8 120H0ZM120 16Q86 60 112 120H120Z" /><path className="cut" d="M0 0Z" /><ellipse cx="60" cy="108" rx="38" ry="9" /></g>,
  }[id]}</svg>
)

/** The first thing you meet is a scene, not a menu. */
function TryIt({ plan }: { plan: Plan }) {
  const s = plan.script
  const [at, setAt] = useState(0)
  const [said, setSaid] = useState(false)
  const [look, setLook] = useState<[number, number]>([0, 0])
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!matchMedia('(hover: hover)').matches) return
    const f = (e: PointerEvent) => { const r = box.current?.getBoundingClientRect(); if (!r) return; const c = (v: number) => Math.max(-1, Math.min(1, v)); setLook([c((e.clientX - r.left - r.width / 2) / 500), c((e.clientY - r.top - 120) / 400)]) }
    addEventListener('pointermove', f, { passive: true }); return () => removeEventListener('pointermove', f)
  }, [])
  // Pair up their line and your answer.
  const mine = s.lines.map((l, i) => (l.you ? i : -1)).filter((i) => i >= 0).slice(0, 3)
  const me = mine[at]
  const over = me == null
  const you = over ? undefined : s.lines[me]
  const them = me > 0 && !s.lines[me - 1].you ? s.lines[me - 1] : undefined
  return (
    <div className="tryit" ref={box}>
      <p className="tryit-top"><LangName lang={plan.lang} /><span>{GENRES[plan.genre]}</span></p>
      <Eyes genre={s.genre} look={look} talking={!said && !over} />
      <div className="tryit-talk" aria-live="polite">
        {over ? <p className="sp-line sp-you"><i>Not bad</i><span>Now play the whole scene.</span></p>
          : !said ? <p key={`t${at}`} className="sp-line sp-them"><i>{them ? 'They say' : 'You begin'}</i>{them ? <Say lang={s.lang} n={them.n} r={them.r} /> : <span>{s.want}</span>}{them?.e && <small>{them.e}</small>}</p>
          : <p key={`y${at}`} className="sp-line sp-you"><i>You, {you!.play}</i><Say lang={s.lang} n={you!.n} r={you!.r} />{you!.e && <small>{you!.e}</small>}</p>}
      </div>
      {over ? <button className="btn" onClick={() => go(`/script/${s.id}`)}>Open the scene</button>
        : <button className="btn" onClick={() => { if (said) { setAt(at + 1); setSaid(false) } else setSaid(true) }}>{said ? 'What do they say?' : 'Answer them'}</button>}
    </div>
  )
}

export const leftToday = (log: DayLog | undefined, session: Session) =>
  STAGES.filter((s) => SESSIONS[session].stages.includes(s.id) && !log?.stages.includes(s.id))

export function Today({ plan }: { plan: Plan }) {
  const { data, today, length } = useStore()
  const log = data.logs[today]
  const done = log?.stages ?? []
  const list = STAGES.filter((s) => SESSIONS[length].stages.includes(s.id) || done.includes(s.id))
  const next = leftToday(log, length)[0]
  const run = streak(data, today)
  const finished = completedDays(data).size
  const closed = !!log && isComplete(log)
  const big = bigSceneFor(plan.day)
  const due = Object.values(data.recall).filter((r) => r.due <= today && r.script_id !== plan.script.id).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3)
  const cta = useRef<HTMLDivElement>(null)
  const [stick, setStick] = useState(false)
  useEffect(() => { const o = new IntersectionObserver(([e]) => setStick(!e.isIntersecting && e.boundingClientRect.top < 0)); if (cta.current) o.observe(cta.current); return () => o.disconnect() }, [])
  const what: Record<StageId, React.ReactNode> = {
    warm: 'Body, breath, voice, tongue', academy: <>{drillFor(plan.day).name}, {drillFor(plan.day).school.teacher}</>, craft: plan.craft.name, lines: <Title s={plan.script} />,
    take: <>Record it with a scene partner</>, review: 'Score it and find one win', big: <>{big.title}. {big.style}, in English</>,
  }
  const label = !next ? 'See your frames' : done.length ? `Continue: ${next.name}` : `Start Day ${plan.day}`
  const act = () => go(next ? `/stage/${next.id}` : '/progress')
  return (
    <div className="today">
      <section className="hero" style={{ '--open': done.length / Math.max(1, list.length) } as React.CSSProperties}>
        <div className="hero-main">
          <h1 className="daynum" aria-label={`Day ${plan.day}`}><span className="day-word">Day</span><span className="digits">{String(plan.day).padStart(2, '0')}</span></h1>
          <div className="hero-act" ref={cta}>
            <p className="hero-line">{closed ? (plan.day === TOTAL_DAYS ? 'Ninety days. Go and watch Day 1.' : next ? `Day ${plan.day} is finished. Anything more is extra credit.` : `That’s a wrap. Day ${plan.day + 1} opens tomorrow.`)
              : done.length ? `${done.length} down. Keep going while you’re warm.` : finished === 0 ? 'Learn to act by acting. No experience needed.' : plan.aim}</p>
            <button className="btn big go" onClick={act}>{label}</button>
            <div className="session" role="group" aria-label="How long do you have today?">
              {(Object.keys(SESSIONS) as Session[]).map((k) => <button key={k} aria-pressed={length === k} onClick={() => setSession(k)}><b>{sessionMinutes(k)} min</b><span>{SESSIONS[k].name}</span></button>)}
            </div>
            <p className="fine">{length === 'quick' ? `Keeps your streak. Day ${plan.day} stays open until you do the standard session.` : run > 1 ? `${run} days in a row.` : 'Free, and your videos never leave this device.'}</p>
          </div>
        </div>
        <TryIt key={plan.script.id} plan={plan} />
      </section>

      <section className="route-wrap" aria-labelledby="cs">
        <div className="cs-head"><h2 id="cs">Today, step by step</h2><p>Week {plan.week}: {plan.weekTitle}</p></div>
        <ol className="route" data-n={list.length}>{list.map((s, i) => (
          <li key={s.id} className={`t-${s.id}`}><a href={`#/stage/${s.id}`} data-done={done.includes(s.id)} data-next={next?.id === s.id}>
            <Glyph id={s.id} /><span className="t-top"><span>{i + 1}</span><span>{done.includes(s.id) ? 'Done' : `${s.min} min`}</span></span>
            <strong>{s.name}</strong><span className="t-what">{what[s.id]}</span></a></li>))}</ol>
      </section>

      {due.length > 0 && <section className="due"><h2>Before you forget</h2>
        <ul>{due.map((r) => { const s = scriptById(r.script_id); return s && <li key={r.script_id}><a href={`#/script/${s.id}`}><Title s={s} /><span>{LANGS[s.lang].name}, {s.style ?? GENRES[s.genre]}</span></a></li> })}</ul></section>}
      <section className="sheet-wrap"><h2>{finished} of {TOTAL_DAYS} frames exposed</h2><ContactSheet current={plan.day} /></section>
      {next && <div className="sticky" data-on={stick} inert={!stick}><button className="btn big go" onClick={act}>{label}</button></div>}
    </div>
  )
}

export function Wrap({ plan }: { plan: Plan }) {
  const { data, today } = useStore()
  const log = data.logs[today]
  if (!log?.stages.length) return <div className="page"><header className="page-head"><h1>Not yet</h1><p>Finish a step today and this screen is yours. <a href="#/">Go to today</a></p></header></div>
  const full = isComplete(log)
  const tomorrow = planFor(Math.min(TOTAL_DAYS, plan.day + (full ? 1 : 0)))
  const min = STAGES.filter((s) => log.stages.includes(s.id)).reduce((t, s) => t + s.min, 0)
  const run = streak(data, today)
  return (
    <div className="wrap iris">
      <svg className="slate" viewBox="0 0 400 250" aria-hidden><path d="M10 90H390V240H10Z" /><g className="slate-arm"><path d="M10 84V46H390V84Z" /><path className="cut" d="M40 46H80L58 84H18ZM130 46H170L148 84H108ZM220 46H260L238 84H198ZM310 46H350L328 84H288Z" /></g></svg>
      <h1>{full ? 'That’s a wrap' : 'You showed up'}</h1>
      <ul className="stats"><li><b>{plan.day}</b> {full ? 'day finished' : 'day still open'}</li><li><b>{min}</b> minutes today</li><li><b>{run}</b> {run === 1 ? 'day' : 'days'} in a row</li></ul>
      <p className="wrap-next">{plan.day === TOTAL_DAYS && full ? 'Ninety days. Put Day 1 and today side by side.' : <>Tomorrow: <b><Title s={tomorrow.script} /></b>, {GENRES[tomorrow.genre].toLowerCase()} in {LANGS[tomorrow.lang].name}. {tomorrow.script.setup}</>}</p>
      <div className="row"><button className="btn big" onClick={() => go('/progress')}>See your frames</button><button className="btn big ghost" onClick={() => go('/')}>Back to today</button></div>
    </div>
  )
}
