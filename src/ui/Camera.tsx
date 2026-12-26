import { useEffect, useRef, useState } from 'react'
import type { Script } from '../content/types'
import { putMedia, putReport } from '../lib/media'
import { addTake } from '../lib/store'
import { Leader, mmss } from './bits'
import { SceneOptions, ScenePlayer, useSceneSettings } from './Partner'
import { unlockSound } from '../lib/sound'
import type { LineReport } from '../lib/voice'

const TYPES = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']

function grab(v: HTMLVideoElement): Promise<Blob | null> {
  if (!v.videoWidth) return Promise.resolve(null)
  const c = document.createElement('canvas')
  c.width = 240; c.height = 180
  const k = Math.max(c.width / v.videoWidth, c.height / v.videoHeight)
  c.getContext('2d')!.drawImage(v, (c.width - v.videoWidth * k) / 2, (c.height - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k)
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.75))
}

type Phase = 'off' | 'ready' | 'count' | 'rec' | 'check' | 'saving'
export function Camera({ s, day, onSaved }: { s: Script; day: number; onSaved: (id: string) => void }) {
  const [phase, setPhase] = useState<Phase>('off')
  const [error, setError] = useState('')
  const [count, setCount] = useState(3)
  const [secs, setSecs] = useState(0)
  const [partner, setPartner] = useState(true)
  const [settings, setSettings] = useSceneSettings()
  const [clip, setClip] = useState<{ url: string; blob: Blob; still: Blob | null; seconds: number } | null>(null)
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const log = useRef<LineReport[]>([])
  const rec = useRef<MediaRecorder | null>(null)
  const alive = useRef(true)

  const kill = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null }
  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; if (rec.current?.state === 'recording') rec.current.stop(); kill() }
  }, [])
  useEffect(() => () => { if (clip) URL.revokeObjectURL(clip.url) }, [clip])
  useEffect(() => { if (video.current && stream.current && phase !== 'check') video.current.srcObject = stream.current }, [phase])

  const on = async () => {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia || !('MediaRecorder' in window)) { setError('This browser can’t record video. Film it on your phone and log it below.'); return }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: true })
      if (!alive.current) { st.getTracks().forEach((t) => t.stop()); return }
      stream.current = st
      setPhase('ready')
    } catch (e) {
      const n = (e as DOMException).name
      setError(n === 'NotAllowedError' ? 'The camera is blocked. Allow camera and microphone for this site in your browser’s address bar, then try again.'
        : n === 'NotFoundError' ? 'No camera or microphone found. Film it on your phone and log it below.'
        : 'The camera didn’t start. Close any other app that is using it, then try again.')
    }
  }

  useEffect(() => {
    if (phase !== 'count') return
    if (count === 0) { record(); return }
    const t = setTimeout(() => setCount(count - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, count]) // eslint-disable-line

  const live = phase === 'count' || phase === 'rec'
  useEffect(() => {
    if (!live) return
    const was = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = was }
  }, [live])

  const began = useRef(0)
  useEffect(() => {
    if (phase !== 'rec') return
    const t = setInterval(() => {
      const n = (Date.now() - began.current) / 1000
      setSecs(n)
      if (n >= 300 && rec.current?.state === 'recording') rec.current.stop()
    }, 250)
    return () => clearInterval(t)
  }, [phase])

  function record() {
    const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported(t))
    const r = new MediaRecorder(stream.current!, { mimeType, videoBitsPerSecond: 1_800_000 })
    const parts: Blob[] = []
    let still: Promise<Blob | null> = Promise.resolve(null)
    r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
    r.onstop = async () => {
      const seconds = Math.max(1, Math.round((Date.now() - began.current) / 1000))
      const blob = new Blob(parts, { type: r.mimeType })
      const st = await still
      if (!alive.current) return
      setClip({ blob, still: st, seconds, url: URL.createObjectURL(blob) }); setPhase('check')
    }
    rec.current = r
    log.current = []
    began.current = Date.now()
    r.start(1000)
    setTimeout(() => { if (video.current && r.state === 'recording') still = grab(video.current) }, 700)
    setSecs(0); setPhase('rec')
  }

  const keep = async () => {
    if (!clip) return
    setPhase('saving')
    const id = crypto.randomUUID()
    try {
      await putMedia(id, clip.blob, clip.still)
      if (log.current.length) await putReport(id, log.current.toSorted((a, b) => a.line - b.line)).catch(() => {})
      addTake({ id, script_id: s.id, day, seconds: clip.seconds })
      kill(); onSaved(id)
    } catch {
      setError('The video didn’t save, probably because this device is low on space. Download it, or free up space and try again.')
      setPhase('check')
    }
  }
  const elsewhere = () => { const id = crypto.randomUUID(); addTake({ id, script_id: s.id, day, seconds: 0 }); kill(); onSaved(id) }

  return (
    <div className="camera" data-live={phase === 'count' || phase === 'rec'}>
      <div className="frame" data-phase={phase} data-partner={partner && phase === 'rec'}>
        {phase === 'off' && (
          <div className="frame-off">
            <p>Landscape, eye level, chest to just above the head. Your partner’s eyes are a mark beside the lens.</p>
            <button className="btn" onClick={on}>Turn on camera</button>
          </div>
        )}
        {(phase === 'ready' || phase === 'count' || phase === 'rec') && <video ref={video} className="mirror" autoPlay muted playsInline />}
        {(phase === 'check' || phase === 'saving') && clip && <video src={clip.url} controls playsInline />}
        {phase === 'count' && <Leader label={String(count || 1)} running progress={0} />}
        {phase === 'rec' && <span className="rec-dot">Rec {mmss(secs)}</span>}
        {partner && phase === 'rec' && <ScenePlayer s={s} stream={stream.current} settings={settings} log={log} onEnd={() => { if (rec.current?.state === 'recording') rec.current.stop() }} />}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        {phase === 'ready' && <button className="btn" onClick={() => { unlockSound(); setCount(3); setPhase('count') }}>{partner ? 'Record the scene' : 'Record a take'}</button>}
        {phase === 'rec' && <button className="btn" onClick={() => { if (rec.current?.state === 'recording') rec.current.stop() }}>Stop</button>}
        {(phase === 'check' || phase === 'saving') && <>
          <button className="btn" disabled={phase === 'saving'} onClick={keep}>{phase === 'saving' ? 'Saving…' : 'Keep this take'}</button>
          <button className="btn ghost" disabled={phase === 'saving'} onClick={() => { setClip(null); setPhase('ready') }}>Go again</button>
          {error && clip && <a className="btn ghost" href={clip.url} download={`nadi-day-${day}.${clip.blob.type.includes('mp4') ? 'mp4' : 'webm'}`}>Download it</a>}
        </>}
        {phase === 'ready' && <label className="check"><input type="checkbox" checked={partner} onChange={(e) => setPartner(e.target.checked)} /> Scene partner</label>}
        {phase === 'off' && <button className="btn ghost" onClick={elsewhere}>I filmed it elsewhere</button>}
      </div>
      {phase === 'ready' && partner && <><SceneOptions s={s} value={settings} onChange={setSettings} />
        <p className="tip">Their line appears and vanishes, then it’s your turn. The recording stops by itself after the last line. Use earphones if their voice is too loud in your video.</p></>}
      <p className="fine">Videos stay in this browser on this device. Clearing browser data deletes them, so download the ones you love.</p>
    </div>
  )
}
