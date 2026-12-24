import { useState } from 'react'
import { AXES, STAGES, TWISTERS, WARMUP, type Axis, type Plan, type StageId } from '../content/course'
import { scriptById } from '../content/scripts'
import { liveTakes, weakestAxis, type Take } from '../lib/logic'
import { useMedia } from '../lib/media'
import { finishStage, updateTake, useStore } from '../lib/store'
import { go, Rating, Say, StageTimer, Title } from './bits'
import { Camera } from './Camera'
import { Rehearse } from './Rehearse'

const FIX: Record<Axis, string> = {
  lines: 'Next time, run the scene from memory once more before you record.',
  clarity: 'Next time, start with one take at half speed, finishing every word.',
  ease: 'Next time, shake out, breathe all the way out, and give yourself one deliberately bad take first.',
  truth: 'Next time, forget the feeling and just do the verb to the other person.',
}

function Review({ take, onDone }: { take?: Take; onDone: () => void }) {
  const src = useMedia('video', take?.id)
  const [saved, setSaved] = useState(false)
  if (!take) return <div className="empty"><p>There is no take from today yet. Record one first, even a bad one.</p><button className="btn" onClick={() => go('/stage/take')}>Go to the camera</button></div>
  const full = (Object.keys(AXES) as Axis[]).every((a) => take[a] != null)
  const weak = weakestAxis(take)
  return (
    <div className="review">
      <div>
        {src ? <video className="playback" src={src} controls playsInline /> : src === null && <p className="fine">{take.seconds ? 'This video is on another device.' : 'You filmed this one elsewhere. Watch it there, then score it here.'}</p>}
        <p className="tip">Watch once with the sound off for your body, then once without looking for your voice. Score the take, not yourself.</p>
      </div>
      <div>
        {(Object.keys(AXES) as Axis[]).map((a) => <Rating key={a} name={AXES[a].name} ask={AXES[a].ask} value={take[a]} onChange={(n) => updateTake(take.id, { [a]: n })} />)}
        <label className="field">One thing that worked
          <textarea rows={2} maxLength={500} defaultValue={take.note} onBlur={(e) => e.target.value !== take.note && updateTake(take.id, { note: e.target.value })} placeholder="The pause before the last line" />
        </label>
        {saved && weak ? <p className="tip" role="status">{FIX[weak]}</p> : <button className="btn" disabled={!full} onClick={() => { setSaved(true); onDone() }}>Save my scores</button>}
        {!full && <p className="fine">Give all four a score to finish.</p>}
      </div>
    </div>
  )
}

export function Stage({ id, plan }: { id: StageId; plan: Plan }) {
  const { data, today } = useStore()
  const done = data.logs[today]?.stages ?? []
  const i = STAGES.findIndex((s) => s.id === id)
  const stage = STAGES[i]
  const isDone = done.includes(id)
  const next = STAGES.find((s, j) => j > i && !done.includes(s.id)) ?? STAGES.find((s) => s.id !== id && !done.includes(s.id))
  const finish = () => finishStage(id)
  const start = data.logs[today] ? new Set(liveTakes(data).filter((t) => t.day === plan.day).map((t) => t.id)) : new Set<string>()
  const take = liveTakes(data).filter((t) => start.has(t.id)).at(-1)
  const tw = TWISTERS[plan.lang][plan.day % 3]

  return (
    <div className="stage iris">
      <header className="stage-head">
        <a href="#/">Leave the set</a>
        <ol aria-label="Today’s stages">{STAGES.map((s) => <li key={s.id}><a href={`#/stage/${s.id}`} aria-current={s.id === id ? 'step' : undefined} data-done={done.includes(s.id)}><span className="sr">{s.name}{done.includes(s.id) ? ', done' : ''}</span></a></li>)}</ol>
      </header>
      <div className="stage-title"><h1>{stage.name}</h1><p>{stage.min} minutes</p></div>

      {id === 'warm' && <div className="split"><StageTimer min={stage.min} />
        <ol className="steps">{WARMUP.map((w) => <li key={w.name}><h2>{w.name}</h2><p>{w.how}</p></li>)}
          <li className="twister"><p><Say lang={plan.lang} n={tw.n} r={tw.r} /></p></li></ol></div>}

      {id === 'craft' && <div className="split"><StageTimer min={stage.min} />
        <div className="craft"><h2>{plan.craft.name}</h2><p>{plan.craft.how}</p>
          <p className="fine">Works on {AXES[plan.craft.axis].name.toLowerCase()}. Use today’s scene, <a href={`#/script/${plan.script.id}`}><Title s={plan.script} /></a>.</p></div></div>}

      {id === 'lines' && <><h2 className="scene-name"><Title s={plan.script} />{plan.script.english && <small>{plan.script.english}</small>}</h2>
        <Rehearse s={plan.script} round={plan.round} onDone={finish} /></>}

      {id === 'take' && <><h2 className="scene-name"><Title s={plan.script} />{plan.script.english && <small>{plan.script.english}</small>}</h2>
        <p className="tip">You want to: {plan.script.want.charAt(0).toLowerCase() + plan.script.want.slice(1)}</p>
        <Camera s={plan.script} day={plan.day} onSaved={() => { finish(); go('/stage/review') }} />
        <details className="peek"><summary>Look at the scene again</summary><Rehearse s={scriptById(plan.script.id)!} round={plan.round} /></details></>}

      {id === 'review' && <Review key={take?.id} take={take} onDone={finish} />}

      <footer className="stage-foot">
        {isDone
          ? <><p role="status">{next ? `${stage.name} is done.` : `That’s a wrap on Day ${plan.day}.`}</p><button className="btn" onClick={() => go(next ? `/stage/${next.id}` : '/')}>{next ? `Next: ${next.name}` : 'See the day'}</button></>
          : id !== 'review' && id !== 'take' && <button className="btn" onClick={() => { finish(); if (next) go(`/stage/${next.id}`) }}>{id === 'lines' ? 'I’ve practised, move on' : 'Done, move on'}</button>}
      </footer>
    </div>
  )
}
