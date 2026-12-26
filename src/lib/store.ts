import { createClient, type Session } from '@supabase/supabase-js'
import { useSyncExternalStore } from 'react'
import type { Session as Length, StageId } from '../content/course'
import { currentDay, emptyData, localDate, merge, nextRecall, type Data, type DayLog, type Recall, type Take } from './logic'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined
export const supabase = url && key ? createClient(url, key) : null

export type SyncState = 'device' | 'syncing' | 'saved' | 'offline' | 'setup' | 'error'
export interface State {
  data: Data; today: string; roman: boolean; session: Session | null; sync: SyncState; recovering: boolean; storageFull: boolean; length: Length
}

const keyFor = (uid?: string) => `nadi:${uid ?? 'guest'}`
function load(uid?: string): Data {
  try {
    const raw = JSON.parse(localStorage.getItem(keyFor(uid)) ?? 'null')
    return raw ? { ...emptyData(), ...raw } : emptyData()
  } catch { return emptyData() }
}

let state: State = {
  data: load(), today: localDate(), roman: localStorage.getItem('nadi:roman') === '1',
  session: null, sync: 'device', recovering: false, storageFull: false,
  length: (['quick', 'core', 'full'] as const).find((x) => x === localStorage.getItem('nadi:length')) ?? 'full',
}
const subs = new Set<() => void>()
function set(p: Partial<State>) { state = { ...state, ...p }; subs.forEach((f) => f()) }
export const getState = () => state
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, getState)

function persist(data: Data) {
  let storageFull = false
  try { localStorage.setItem(keyFor(state.session?.user.id), JSON.stringify(data)) } catch { storageFull = true }
  set({ data, storageFull })
}

let timer: ReturnType<typeof setTimeout> | undefined
function commit(data: Data) {
  persist(data)
  if (state.session) { clearTimeout(timer); timer = setTimeout(syncNow, 700) }
}
const now = () => new Date().toISOString()

export function finishStage(id: StageId) {
  const today = localDate()
  const { data } = state
  const log: DayLog = data.logs[today] ?? { date: today, day: currentDay(data, today), stages: [], note: '', updated_at: now() }
  if (log.stages.includes(id)) return
  commit({ ...data, logs: { ...data.logs, [today]: { ...log, stages: [...log.stages, id], updated_at: now() } } })
}
export function addTake(t: Pick<Take, 'id' | 'script_id' | 'day' | 'seconds'>) {
  const take: Take = { ...t, taken_at: now(), lines: null, clarity: null, ease: null, truth: null, note: '', deleted: false, updated_at: now() }
  commit({ ...state.data, takes: { ...state.data.takes, [t.id]: take } })
}
export function updateTake(id: string, p: Partial<Take>) {
  const t = state.data.takes[id]
  if (t) commit({ ...state.data, takes: { ...state.data.takes, [id]: { ...t, ...p, updated_at: now() } } })
}
export function saveRecall(script_id: string, weak: number[]) {
  const r = nextRecall(state.data.recall[script_id], script_id, weak, localDate(), now())
  commit({ ...state.data, recall: { ...state.data.recall, [script_id]: r } })
}
export function setSession(length: Length) { localStorage.setItem('nadi:length', length); set({ length }) }
export function setRoman(roman: boolean) { localStorage.setItem('nadi:roman', roman ? '1' : '0'); set({ roman }) }

const byKey = <T,>(rows: T[], k: (r: T) => string) => Object.fromEntries(rows.map((r) => [k(r), r]))
let running = false
let again = false

export async function syncNow(): Promise<void> {
  if (!supabase || !state.session) return
  if (running) { again = true; return }
  running = true
  const uid = state.session.user.id
  set({ sync: 'syncing' })
  try {
    const [l, t, r] = await Promise.all([
      supabase.from('day_logs').select('date,day,stages,note,updated_at').order('updated_at', { ascending: false }).limit(1000),
      supabase.from('takes').select('id,script_id,day,taken_at,seconds,lines,clarity,ease,truth,note,deleted,updated_at').order('updated_at', { ascending: false }).limit(1000),
      supabase.from('recall').select('script_id,step,due,weak,updated_at').limit(1000),
    ])
    const err = l.error ?? t.error ?? r.error
    if (err) throw err
    if (state.session?.user.id !== uid) return
    const remote: Data = {
      logs: byKey((l.data ?? []) as DayLog[], (x) => x.date),
      takes: byKey((t.data ?? []) as Take[], (x) => x.id),
      recall: byKey((r.data ?? []) as Recall[], (x) => x.script_id),
    }
    const merged = merge(state.data, remote)
    persist(merged)
    const push = async (table: string, rows: object[], onConflict: string) => {
      if (!rows.length) return
      const { error } = await supabase!.from(table).upsert(rows.map((x) => ({ ...x, user_id: uid })), { onConflict })
      if (error) throw error
    }
    const stale = (a: { updated_at: string }, b?: { updated_at: string }) => !b || Date.parse(a.updated_at) !== Date.parse(b.updated_at)
    await push('day_logs', Object.values(merged.logs).filter((x) => stale(x, remote.logs[x.date]) || x.stages.length !== remote.logs[x.date].stages.length), 'user_id,date')
    await push('takes', Object.values(merged.takes).filter((x) => stale(x, remote.takes[x.id])), 'user_id,id')
    await push('recall', Object.values(merged.recall).filter((x) => stale(x, remote.recall[x.script_id])), 'user_id,script_id')
    set({ sync: 'saved' })
  } catch (e) {
    const code = (e as { code?: string }).code
    set({ sync: code === 'PGRST205' || code === '42P01' ? 'setup' : navigator.onLine ? 'error' : 'offline' })
  } finally {
    running = false
    if (again) { again = false; void syncNow() }
  }
}

function onSession(session: Session | null) {
  const uid = session?.user.id
  if (uid === state.session?.user.id) { set({ session }); return }
  if (uid) {
    // First sign-in on this device: carry over practice done before the account existed.
    const guest = load()
    const data = merge(load(uid), guest)
    set({ session, data })
    persist(data)
    if (!state.storageFull) localStorage.removeItem(keyFor())
    void syncNow()
  } else {
    clearTimeout(timer)
    set({ session: null, data: load(), sync: 'device' })
  }
}

export function start() {
  supabase?.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') set({ recovering: true })
    // Deferred: supabase-js holds a lock while this callback runs.
    setTimeout(() => onSession(session), 0)
  })
  const tick = () => { const today = localDate(); if (today !== state.today) set({ today }) }
  setInterval(tick, 30_000)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); void syncNow() } })
  window.addEventListener('online', () => void syncNow())
}
export const endRecovery = () => set({ recovering: false })
