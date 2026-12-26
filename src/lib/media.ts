import { useEffect, useState } from 'react'
import type { LineReport } from './voice'

/** Videos and stills live in this browser's IndexedDB and are never uploaded. */
type Kind = 'video' | 'still'
type Store = Kind | 'voice' | 'report'
const STORES: Store[] = ['video', 'still', 'voice', 'report']
let db: Promise<IDBDatabase> | undefined
function open() {
  return (db ??= new Promise((ok, no) => {
    const r = indexedDB.open('nadi-media', 2)
    // Only adds what is missing, so videos saved by the first version are kept.
    r.onupgradeneeded = () => { for (const s of STORES) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s) }
    r.onblocked = () => { db = undefined; no(new Error('Close other Nadi tabs and try again.')) }
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); db = undefined }; ok(r.result) }
    r.onerror = () => { db = undefined; no(r.error) }
  }))
}
export async function putMedia(id: string, video: Blob, still: Blob | null) {
  const d = await open()
  await new Promise<void>((ok, no) => {
    const tx = d.transaction(['video', 'still'], 'readwrite')
    tx.objectStore('video').put(video, id)
    if (still) tx.objectStore('still').put(still, id)
    tx.oncomplete = () => ok()
    tx.onerror = tx.onabort = () => no(tx.error)
  })
  void navigator.storage?.persist?.()
}
export async function getMedia(kind: Kind, id: string): Promise<Blob | undefined> {
  const d = await open()
  return new Promise((ok, no) => {
    const r = d.transaction(kind).objectStore(kind).get(id)
    r.onsuccess = () => ok(r.result)
    r.onerror = () => no(r.error)
  })
}
export async function dropMedia(id: string) {
  const d = await open()
  const tx = d.transaction(['video', 'still', 'report'], 'readwrite')
  tx.objectStore('video').delete(id)
  tx.objectStore('still').delete(id)
  tx.objectStore('report').delete(id)
}
async function put(store: Store, key: string, value: unknown) {
  const d = await open()
  await new Promise<void>((ok, no) => { const tx = d.transaction(store, 'readwrite'); tx.objectStore(store).put(value, key); tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => no(tx.error) })
}
async function get<T>(store: Store, key: string): Promise<T | undefined> {
  const d = await open()
  return new Promise((ok, no) => { const r = d.transaction(store).objectStore(store).get(key); r.onsuccess = () => ok(r.result as T); r.onerror = () => no(r.error) })
}
export const putReport = (id: string, r: LineReport[]) => put('report', id, r)
export const getReport = (id: string) => get<LineReport[]>('report', id)

/** A partner line recorded by a real person. `from` and `to` trim the silence, in seconds. */
export interface Clip { blob: Blob; from: number; to: number }
export const putClip = (script: string, line: number, c: Clip) => put('voice', `${script}:${line}`, c)
export async function getClips(script: string, lines: number[]): Promise<Map<number, Clip>> {
  const all = await Promise.all(lines.map(async (n) => [n, await get<Clip>('voice', `${script}:${n}`)] as const))
  return new Map(all.filter((x): x is [number, Clip] => !!x[1]))
}
export async function dropClips(script: string, lines: number[]) {
  const d = await open()
  await new Promise<void>((ok, no) => { const tx = d.transaction('voice', 'readwrite'); for (const n of lines) tx.objectStore('voice').delete(`${script}:${n}`); tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error) })
}
/** undefined while loading, null when this device does not have the file */
export function useMedia(kind: Kind, id: string | undefined) {
  const [src, setSrc] = useState<string | null | undefined>()
  useEffect(() => {
    let live = true
    let u: string | undefined
    setSrc(undefined)
    if (!id) { setSrc(null); return }
    getMedia(kind, id).then((b) => {
      if (!live) return
      if (b) setSrc((u = URL.createObjectURL(b))); else setSrc(null)
    }).catch(() => live && setSrc(null))
    return () => { live = false; if (u) URL.revokeObjectURL(u) }
  }, [kind, id])
  return src
}
