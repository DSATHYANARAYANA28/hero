import { useState } from 'react'
import { GENRES, LANGS } from '../content/course'
import { SCRIPTS } from '../content/scripts'
import type { Genre, Lang, Script } from '../content/types'
import { useStore } from '../lib/store'
import { LangName, Page, Title } from './bits'
import { Camera } from './Camera'
import { Rehearse } from './Rehearse'

export function Scripts() {
  const [lang, setLang] = useState<Lang | 'all' | 'hw'>('all')
  const [genre, setGenre] = useState<Genre | 'all'>('all')
  const { data, today } = useStore()
  const list = SCRIPTS.filter((s) => (lang === 'all' || (lang === 'hw' ? !!s.style : s.lang === lang)) && (genre === 'all' || s.genre === genre))
  return (
    <Page title="Scripts" lead={`${SCRIPTS.length} scenes in three languages. Pick one, and your partner will play it with you.`}>
      <div className="filters">
        <div role="group" aria-label="Language"><button aria-pressed={lang === 'all'} onClick={() => setLang('all')}>All</button><button aria-pressed={lang === 'hw'} onClick={() => setLang('hw')}>Hollywood range</button>{(Object.keys(LANGS) as Lang[]).map((l) => <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}><LangName lang={l} /></button>)}</div>
        <div role="group" aria-label="Genre"><button aria-pressed={genre === 'all'} onClick={() => setGenre('all')}>Every genre</button>{(Object.keys(GENRES) as Genre[]).map((g) => <button key={g} aria-pressed={genre === g} onClick={() => setGenre(g)}>{GENRES[g]}</button>)}</div>
      </div>
      <ul className="posters">{list.map((s) => {
        const r = data.recall[s.id]
        return <li key={s.id} className={`g-${s.style ? 'hw' : s.lang}`}><a href={`#/script/${s.id}`}>
          <span className="poster-top"><span>{s.style ?? GENRES[s.genre]}</span><span>{LANGS[s.lang].name}</span></span>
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
      <header className="page-head"><p><a href="#/scripts">All scripts</a></p><h1><Title s={s} /></h1><p>{s.english && `${s.english}. `}{s.style ?? GENRES[s.genre]} in {LANGS[s.lang].name}.</p></header>
      <Rehearse s={s} round={2} />
      <section className="extra-take"><h2>Record it</h2>
        {saved ? <p role="status">Take saved. <a href="#/progress">Watch it in Progress</a></p> : cam ? <Camera s={s} day={day} onSaved={() => setSaved(true)} /> : <button className="btn" onClick={() => setCam(true)}>Open the camera</button>}</section>
    </div>
  )
}
