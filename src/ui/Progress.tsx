import { useState } from 'react'
import { AXES, LANGS, planFor, TOTAL_DAYS, type Axis } from '../content/course'
import { scriptById } from '../content/scripts'
import { completedDays, liveTakes, minutes, streak, type Take } from '../lib/logic'
import { dropMedia, useMedia } from '../lib/media'
import { updateTake, useStore } from '../lib/store'
import { mmss, Page, Title } from './bits'
import { Heard } from './Heard'

function Frame({ day, take, done, now }: { day: number; take?: Take; done: boolean; now: boolean }) {
  const still = useMedia('still', take?.id)
  const p = planFor(day)
  return (
    <li className={`cell g-${p.lang}`} data-done={done} data-now={now} title={`Day ${day}: ${p.craft.name}, ${LANGS[p.lang].name}`}>
      {still && <img src={still} alt="" />}<span>{day}</span><span className="sr">{done ? 'done' : now ? 'today' : 'not yet'}</span>
    </li>
  )
}
export function ContactSheet({ current }: { current: number }) {
  const { data } = useStore()
  const done = completedDays(data)
  const byDay = new Map(liveTakes(data).map((t) => [t.day, t]))
  return <ol className="sheet">{Array.from({ length: TOTAL_DAYS }, (_, i) => <Frame key={i} day={i + 1} take={byDay.get(i + 1)} done={done.has(i + 1)} now={current === i + 1} />)}</ol>
}

const fmt = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

function Trend({ axis, takes }: { axis: Axis; takes: Take[] }) {
  const pts = takes.filter((t) => t[axis] != null).slice(-30)
  const [hot, setHot] = useState<number | null>(null)
  const W = 300, H = 110, pad = 10
  const X = (i: number) => pts.length === 1 ? W / 2 : pad + (i * (W - pad * 2)) / (pts.length - 1)
  const Y = (v: number) => H - pad - ((v - 1) * (H - pad * 2)) / 4
  const shown = hot != null ? pts[hot] : pts.at(-1)
  if (!shown) return null
  return (
    <figure className="trend">
      <figcaption><b>{AXES[axis].name}</b><span>{shown[axis]} of 5, {fmt(shown.taken_at)}</span></figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${AXES[axis].name} scores: ${pts.map((t) => t[axis]).join(', ')}`}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * W; setHot(pts.length === 1 ? 0 : Math.min(pts.length - 1, Math.max(0, Math.round((x - pad) / ((W - pad * 2) / (pts.length - 1)))))) }}
        onPointerLeave={() => setHot(null)}>
        {[1, 3, 5].map((v) => <path key={v} d={`M0 ${Y(v)}H${W}`} className="grid" />)}
        <path d={pts.map((t, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(t[axis]!)}`).join('')} className="trend-line" />
        <circle cx={X(hot ?? pts.length - 1)} cy={Y(shown[axis]!)} r="5.5" />
      </svg>
    </figure>
  )
}

function Player({ take }: { take: Take }) {
  const src = useMedia('video', take.id)
  const script = scriptById(take.script_id)
  if (src === undefined) return null
  if (!src) return <p className="fine">{take.seconds ? 'This video is on another device.' : 'Filmed outside the site.'}</p>
  return <><video className="playback" src={src} controls playsInline /><a className="btn ghost" href={src} download={`nadi-day-${take.day}`}>Download</a>{script && <Heard id={take.id} s={script} />}</>
}

function TakeRow({ take }: { take: Take }) {
  const [open, setOpen] = useState(false)
  const [sure, setSure] = useState(false)
  const s = scriptById(take.script_id)
  return (
    <li className="take">
      <button className="take-row" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>Day {take.day}</span><span className="take-title">{s && <Title s={s} />}</span>
        <span className="take-scores">{(Object.keys(AXES) as Axis[]).map((a) => <span key={a}><i>{AXES[a].name}</i> {take[a] ?? '–'}</span>)}</span>
        <span>{take.seconds ? mmss(take.seconds) : ''} {fmt(take.taken_at)}</span>
      </button>
      {open && <div className="take-open"><Player take={take} />{take.note && <p>{take.note}</p>}
        <div className="row">{sure
          ? <><span>Delete this take and its video for good?</span><button className="btn" onClick={() => { updateTake(take.id, { deleted: true }); void dropMedia(take.id) }}>Delete it</button><button className="btn ghost" onClick={() => setSure(false)}>Keep it</button></>
          : <button className="btn ghost" onClick={() => setSure(true)}>Delete take</button>}</div></div>}
    </li>
  )
}

export function Progress({ day }: { day: number }) {
  const { data, today } = useStore()
  const takes = liveTakes(data)
  const run = streak(data, today)
  const min = minutes(data)
  const scored = takes.some((t) => t.lines != null)
  return (
    <Page title="Your ninety frames" lead="Each finished day exposes one frame. Your face fills it in.">
      <ul className="stats">
        <li><b>{completedDays(data).size}</b> {completedDays(data).size === 1 ? 'day' : 'days'} finished</li><li><b>{run}</b> in a row</li><li><b>{min}</b> minutes practised</li><li><b>{takes.length}</b> {takes.length === 1 ? 'take' : 'takes'} kept</li>
      </ul>
      <ContactSheet current={day} />
      {takes.length > 1 && <section className="compare"><h2>Then and now</h2><div>
        {[takes[0], takes.at(-1)!].map((t) => <div key={t.id}><h3>Day {t.day}, {fmt(t.taken_at)}</h3><Player take={t} /></div>)}</div></section>}
      {scored && <section><h2>How your takes are scoring</h2><p className="tip">Your own scores, last 30 takes. Dips are normal, because your eye improves before your acting does.</p>
        <div className="trends">{(Object.keys(AXES) as Axis[]).map((a) => <Trend key={a} axis={a} takes={takes} />)}</div></section>}
      <section><h2>Every take</h2>
        {takes.length ? <ul className="takes">{takes.toReversed().map((t) => <TakeRow key={t.id} take={t} />)}</ul>
          : <p className="tip">Nothing recorded yet. Your first take will be the most valuable one here, because it is the one you will compare against.</p>}</section>
    </Page>
  )
}
