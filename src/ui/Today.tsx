import { GENRES, LANGS, STAGES, TOTAL_DAYS, type Plan } from '../content/course'
import { scriptById } from '../content/scripts'
import { completedDays, streak } from '../lib/logic'
import { useStore } from '../lib/store'
import { go, LangName, Title } from './bits'
import { ContactSheet } from './Progress'

export function Today({ plan }: { plan: Plan }) {
  const { data, today } = useStore()
  const done = data.logs[today]?.stages ?? []
  const next = STAGES.find((s) => !done.includes(s.id))
  const run = streak(data, today)
  const finished = completedDays(data).size
  const due = Object.values(data.recall).filter((r) => r.due <= today && r.script_id !== plan.script.id).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3)
  const what: Record<string, React.ReactNode> = {
    warm: 'Body, breath, voice, tongue', craft: plan.craft.name, lines: <Title s={plan.script} />,
    take: <>{GENRES[plan.genre]} in {LANGS[plan.lang].name}</>, review: 'Lines, clarity, ease, truth',
  }
  return (
    <div className="today">
      <section className="hero" style={{ '--open': done.length / STAGES.length } as React.CSSProperties}>
        <h1 className="daynum" aria-label={`Day ${plan.day}`}><span className="day-word">Day</span><span className="digits">{String(plan.day).padStart(2, '0')}</span></h1>
        <div className="hero-side">
          <p className="hero-lang"><LangName lang={plan.lang} /></p>
          <h2><Title s={plan.script} /></h2>
          <p>{next ? (done.length ? `${STAGES.length - done.length} to go. The number opens up as you do.` : finished === 0 ? 'You need no experience, only thirty minutes and a door that closes.' : plan.aim)
            : plan.day === TOTAL_DAYS ? 'Ninety days. Go and watch Day 1.' : `That’s a wrap. Day ${plan.day + 1} opens tomorrow.`}</p>
          {next ? <button className="btn big" onClick={() => go(`/stage/${next.id}`)}>{done.length ? 'Continue' : 'Start'}: {next.name}</button>
            : <button className="btn big" onClick={() => go('/progress')}>See your frames</button>}
        </div>
      </section>

      <section className="callsheet" aria-labelledby="cs">
        <div className="cs-head"><h2 id="cs">Today’s call sheet</h2><p>Week {plan.week}, {plan.weekTitle}</p></div>
        <ul>{STAGES.map((s) => (
          <li key={s.id}><a href={`#/stage/${s.id}`} data-done={done.includes(s.id)}>
            <span className="cs-name">{s.name}</span><span className="cs-what">{what[s.id]}</span><span className="cs-min">{done.includes(s.id) ? 'Done' : `${s.min} min`}</span>
          </a></li>))}</ul>
        <p className="cs-note">{run > 0 ? `${run} ${run === 1 ? 'day' : 'days'} in a row. ` : ''}Bad day? Do the warm-up only. It keeps your streak, and Day {plan.day} will wait for you.</p>
      </section>

      {due.length > 0 && <section className="due"><h2>Before you forget</h2>
        <ul>{due.map((r) => { const s = scriptById(r.script_id); return s && <li key={r.script_id}><a href={`#/script/${s.id}`}><Title s={s} /><span>{LANGS[s.lang].name}, {GENRES[s.genre].toLowerCase()}</span></a></li> })}</ul></section>}

      <section className="sheet-wrap"><h2>{finished} of {TOTAL_DAYS} frames exposed</h2><ContactSheet current={plan.day} /></section>
    </div>
  )
}
