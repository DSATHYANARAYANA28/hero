import { useEffect, useState } from 'react'

/** Videos and stills live in this browser's IndexedDB and are never uploaded. */
type Kind = 'video' | 'still'
let db: Promise<IDBDatabase> | undefined
function open() {
  return (db ??= new Promise((ok, no) => {
    const r = indexedDB.open('nadi-media', 1)
    r.onupgradeneeded = () => { r.result.createObjectStore('video'); r.result.createObjectStore('still') }
    r.onsuccess = () => ok(r.result)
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
  const tx = d.transaction(['video', 'still'], 'readwrite')
  tx.objectStore('video').delete(id)
  tx.objectStore('still').delete(id)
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
