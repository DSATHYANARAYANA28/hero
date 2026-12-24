import { useEffect, useRef, useState } from 'react'
import { planFor, STAGES, type StageId } from './content/course'
import { scriptById } from './content/scripts'
import { currentDay } from './lib/logic'
import { setRoman, useStore } from './lib/store'
import { Account } from './ui/Account'
import { useRoute } from './ui/bits'
import { Course, ScriptPage, Scripts } from './ui/Library'
import { Progress } from './ui/Progress'
import { Stage } from './ui/Stage'
import { Today } from './ui/Today'

const NAV = [['/', 'Today'], ['/scripts', 'Scripts'], ['/course', 'Course'], ['/progress', 'Progress']] as const
const INK = '#21102E'
const GROUND = { ta: '#F4B51E', te: '#F2719F', en: '#8DBBF2' }

export function App() {
  const route = useRoute()
  const { data, today, roman, session, sync } = useStore()
  const [acc, setAcc] = useState(false)
  const main = useRef<HTMLElement>(null)
  const plan = planFor(currentDay(data, today))
  const [, head, arg] = route.split('/')
  const stage = head === 'stage' ? STAGES.find((s) => s.id === arg) : undefined
  const script = head === 'script' ? scriptById(arg) : undefined
  const lang = script?.lang ?? plan.lang

  const firstRender = useRef(true)
  useEffect(() => {
    window.scrollTo(0, 0)
    if (firstRender.current) firstRender.current = false
    else main.current?.focus({ preventScroll: true })
  }, [route])
  useEffect(() => {
    document.documentElement.className = `g-${lang}${stage ? ' lights-down' : ''}`
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', stage ? INK : GROUND[lang])
  }, [lang, stage])

  const page = stage ? <Stage key={stage.id} id={stage.id as StageId} plan={plan} />
    : script ? <ScriptPage key={script.id} s={script} day={plan.day} />
    : head === 'scripts' ? <Scripts /> : head === 'course' ? <Course week={plan.week} /> : head === 'progress' ? <Progress day={plan.day} />
    : !head ? <Today plan={plan} />
    : <div className="page"><header className="page-head"><h1>Cut.</h1><p>That page isn’t in the film. <a href="#/">Back to today</a></p></header></div>

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
      <header className="top">
        <a className="brand" href="#/" aria-label="Nadi, home"><span lang="ta" aria-hidden>நடி</span></a>
        <nav aria-label="Main">{NAV.map(([p, n]) => <a key={p} href={`#${p}`} aria-current={route === p || (p === '/scripts' && head === 'script') ? 'page' : undefined}>{n}</a>)}</nav>
        <div className="top-side">
          <button className="script-switch" aria-pressed={roman} aria-label="Show Tamil and Telugu in English letters" onClick={() => setRoman(!roman)}><span data-on={!roman} lang="ta">அ అ</span><span data-on={roman}>Abc</span></button>
          <button className="acc-btn" onClick={() => setAcc(true)}>{!session ? 'Sign in' : sync === 'setup' || sync === 'error' ? 'Not synced' : 'Account'}</button>
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1}>{page}</main>
      <Account open={acc} onClose={() => setAcc(false)} />
    </>
  )
}
