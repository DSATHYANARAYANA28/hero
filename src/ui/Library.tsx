import { useState } from 'react'
import { GENRES, LANGS, METHOD, WEEKS } from '../content/course'
import { SCRIPTS } from '../content/scripts'
import type { Genre, Lang, Script } from '../content/types'
import { useStore } from '../lib/store'
import { LangName, Page, Title } from './bits'
import { Camera } from './Camera'
import { Rehearse } from './Rehearse'

export function Scripts() {
  const [lang, setLang] = useState<Lang | 'all'>('all')
  const [genre, setGenre] = useState<Genre | 'all'>('all')
  const { data, today } = useStore()
  const list = SCRIPTS.filter((s) => (lang === 'all' || s.lang === lang) && (genre === 'all' || s.genre === genre))
  return (
    <Page title="Scripts" lead="Eighteen original scenes and three classics. Every one has a want, a secret and a verb for each line.">
      <div className="filters">
        <div role="group" aria-label="Language"><button aria-pressed={lang === 'all'} onClick={() => setLang('all')}>All</button>{(Object.keys(LANGS) as Lang[]).map((l) => <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}><LangName lang={l} /></button>)}</div>
        <div role="group" aria-label="Genre"><button aria-pressed={genre === 'all'} onClick={() => setGenre('all')}>Every genre</button>{(Object.keys(GENRES) as Genre[]).map((g) => <button key={g} aria-pressed={genre === g} onClick={() => setGenre(g)}>{GENRES[g]}</button>)}</div>
      </div>
      <ul className="posters">{list.map((s) => {
        const r = data.recall[s.id]
        return <li key={s.id} className={`g-${s.lang}`}><a href={`#/script/${s.id}`}>
          <span className="poster-top"><span>{GENRES[s.genre]}</span><span>{LANGS[s.lang].name}</span></span>
          <strong><Title s={s} /></strong><span>{s.english ?? s.want}</span>
          {r && <span className="poster-due">{r.due <= today ? 'Due for a run' : r.weak.length ? 'Shaky' : 'Known'}</span>}
        </a></li>
      })}</ul>
    </Page>
  )
}

export function ScriptPage({ s, day }: { s: Script; day: number }) {
  const [cam, setCam] = useState(false)
  const [saved, setSaved] = useState(false)
  return (
    <div className="page">
      <header className="page-head"><p><a href="#/scripts">All scripts</a></p><h1><Title s={s} /></h1><p>{s.english && `${s.english}. `}{GENRES[s.genre]} in {LANGS[s.lang].name}.</p></header>
      <Rehearse s={s} round={2} />
      <section className="extra-take"><h2>Record it</h2>
        {saved ? <p role="status">Take saved. <a href="#/progress">Watch it in Progress</a></p> : cam ? <Camera s={s} day={day} onSaved={() => setSaved(true)} /> : <button className="btn" onClick={() => setCam(true)}>Open the camera</button>}</section>
    </div>
  )
}

export function Course({ week }: { week: number }) {
  return (
    <Page title="The course" lead="Twelve weeks and a showreel. Weeks one to six teach you each genre. Weeks seven to twelve bring the same scenes back from memory, with a new secret.">
      <div className="weeks">{WEEKS.map((w, i) => (
        <details key={w.title} open={i + 1 === week}>
          <summary><span className="wk">{i + 1}</span><span className="wk-title">{w.title}</span><span>{GENRES[w.genre]}</span></summary>
          <div className="wk-body"><p>{w.aim}</p><ol>{w.ex.map((e) => <li key={e.name}><h3>{e.name}</h3><p>{e.how}</p></li>)}</ol></div>
        </details>))}
        <details open={week === 13}><summary><span className="wk">13</span><span className="wk-title">Your showreel</span><span>All</span></summary><div className="wk-body"><p>Six final days: an audition in each language, the genre that scares you, one real viewer, and Day 1 again.</p></div></details>
      </div>
      <section className="method"><h2>Why it works this way</h2><ul>{METHOD.map((m) => <li key={m.claim}><h3>{m.claim}</h3><p>{m.body}</p><a href={m.href} target="_blank" rel="noreferrer">{m.label}</a></li>)}</ul></section>
    </Page>
  )
}
