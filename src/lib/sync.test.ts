import { beforeEach, expect, it, vi } from 'vitest'

const db: Record<string, Record<string, any>> = { day_logs: {}, takes: {}, recall: {} }
let fail: { code: string } | null = null
let onAuth: (e: string, s: unknown) => void
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: { onAuthStateChange: (f: typeof onAuth) => { onAuth = f } },
    from: (t: string) => {
      const res = () => Promise.resolve(fail ? { data: null, error: fail } : { data: Object.values(db[t]).map(({ user_id, ...r }) => r), error: null })
      const q = { select: () => q, order: () => q, limit: res, upsert: (rows: any[], o: { onConflict: string }) => { for (const r of rows) db[t][o.onConflict.split(',').map((k) => r[k]).join()] = r; return Promise.resolve({ error: null }) } }
      return q
    },
  }),
}))
const mem = new Map<string, string>()
vi.stubEnv('VITE_SUPABASE_URL', 'http://x'); vi.stubEnv('VITE_SUPABASE_KEY', 'k')
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) })
vi.stubGlobal('document', { addEventListener() {}, hidden: false })
vi.stubGlobal('window', { addEventListener() {} })
vi.stubGlobal('navigator', { onLine: true })
const settle = () => new Promise((r) => setTimeout(r, 30))
beforeEach(() => { fail = null })

it('carries guest practice into the account, keeps accounts apart, and restores on return', async () => {
  const s = await import('./store')
  s.start()
  s.finishStage('warm')
  onAuth('SIGNED_IN', { user: { id: 'u1' } }); await settle()
  expect(s.getState().sync).toBe('saved')
  expect(Object.values(db.day_logs)[0]).toMatchObject({ user_id: 'u1', day: 1, stages: ['warm'] })
  s.addTake({ id: 't1', script_id: 'ta-drama', day: 1, seconds: 9 }); s.updateTake('t1', { lines: 4 }); await s.syncNow()
  expect(db.takes['u1,t1']).toMatchObject({ lines: 4, seconds: 9 })
  onAuth('SIGNED_OUT', null); await settle()
  expect(s.getState().data.logs).toEqual({})
  mem.clear()
  onAuth('SIGNED_IN', { user: { id: 'u1' } }); await settle()
  expect(s.getState().data.takes.t1.lines).toBe(4)
})
it('keeps local progress and says so when the tables are missing', async () => {
  const s = await import('./store')
  fail = { code: 'PGRST205' }
  s.finishStage('craft'); await s.syncNow()
  expect(s.getState().sync).toBe('setup')
  expect(Object.values(s.getState().data.logs)[0].stages).toContain('craft')
})
