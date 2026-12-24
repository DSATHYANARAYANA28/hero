import { useEffect, useRef, useState } from 'react'
import { endRecovery, supabase, syncNow, useStore, type SyncState } from '../lib/store'

const SYNC: Record<SyncState, string> = {
  device: 'Saved on this device only.', syncing: 'Saving to your account…', saved: 'Saved to your account.',
  offline: 'You’re offline. Everything is safe here and will sync later.',
  setup: 'The database tables are missing. Run supabase/schema.sql in the Supabase SQL Editor, then try again.',
  error: 'Couldn’t reach your account. Everything is still safe on this device.',
}

export function Account({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { session, sync, recovering, storageFull } = useStore()
  const ref = useRef<HTMLDialogElement>(null)
  const [mode, setMode] = useState<'in' | 'up' | 'reset'>('in')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const show = open || recovering
  useEffect(() => { const d = ref.current!; if (show && !d.open) d.showModal(); if (!show && d.open) d.close() }, [show])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!supabase) return
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email') ?? ''), password = String(f.get('password') ?? '')
    setBusy(true); setMsg('')
    const here = location.origin
    const { data, error } = recovering ? await supabase.auth.updateUser({ password })
      : mode === 'in' ? await supabase.auth.signInWithPassword({ email, password })
      : mode === 'up' ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: here } })
      : await supabase.auth.resetPasswordForEmail(email, { redirectTo: here })
    setBusy(false)
    if (error) { setMsg(error.message); return }
    if (recovering) { endRecovery(); onClose(); return }
    if (mode === 'reset') setMsg('If that address has an account, a reset link is on its way.')
    else if (mode === 'up' && data && 'session' in data && !data.session) setMsg('Check your email and open the link to finish. If you already have an account, sign in instead.')
  }

  return (
    <dialog ref={ref} className="account" onClose={onClose} aria-labelledby="acc">
      <button className="close" onClick={() => { endRecovery(); onClose() }}>Close</button>
      {session && !recovering ? <>
        <h2 id="acc">Your account</h2><p>{session.user.email}</p><p role="status">{SYNC[sync]}</p>
        <div className="row"><button className="btn" disabled={sync === 'syncing'} onClick={() => void syncNow()}>Sync now</button><button className="btn ghost" onClick={() => void supabase?.auth.signOut()}>Sign out</button></div>
      </> : <form onSubmit={submit}>
        <h2 id="acc">{recovering ? 'Choose a new password' : mode === 'in' ? 'Sign in' : mode === 'up' ? 'Create your account' : 'Reset your password'}</h2>
        {!recovering && <p>Your streak, scores and notes follow you to any device. Videos stay on this one.</p>}
        {!recovering && <label className="field">Email<input name="email" type="email" required autoComplete="email" /></label>}
        {(mode !== 'reset' || recovering) && <label className="field">Password<input name="password" type="password" required minLength={8} autoComplete={mode === 'in' && !recovering ? 'current-password' : 'new-password'} /></label>}
        <button className="btn" disabled={busy || !supabase}>{busy ? 'One moment…' : recovering ? 'Save password' : mode === 'in' ? 'Sign in' : mode === 'up' ? 'Create account' : 'Send reset link'}</button>
        {msg && <p role="alert">{msg}</p>}
        {!recovering && <p className="switch">{mode !== 'up' && <button type="button" onClick={() => { setMode('up'); setMsg('') }}>Create an account</button>}{mode !== 'in' && <button type="button" onClick={() => { setMode('in'); setMsg('') }}>Sign in</button>}{mode !== 'reset' && <button type="button" onClick={() => { setMode('reset'); setMsg('') }}>Forgot password</button>}</p>}
      </form>}
      {storageFull && <p role="alert">This browser’s storage is full, so new progress may not be kept here.</p>}
    </dialog>
  )
}
