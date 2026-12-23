import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

export const isServer = typeof window === 'undefined'
export function useMedia(q: string) {
  const sub = useCallback((f: () => void) => { const l = matchMedia(q); l.addEventListener('change', f); return () => l.removeEventListener('change', f) }, [q])
  return useSyncExternalStore(sub, () => matchMedia(q).matches, () => false)
}
export const useReduced = () => useMedia('(prefers-reduced-motion: reduce)')
/** Devine true o singură dată, când elementul se apropie de ecran. */
export function useSeen<T extends Element>(margin = '0px 0px -18% 0px') {
  const ref = useRef<T>(null), [seen, set] = useState(false)
  useEffect(() => {
    if (!ref.current || seen) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect() } }, { rootMargin: margin }); io.observe(ref.current)
    return () => io.disconnect()
  }, [seen, margin])
  return [ref, seen] as const
}
/** True cât timp elementul e aproape de ecran. Scenele 3D se montează și se eliberează după el. */
export function useNear<T extends Element>(margin = '70% 0px') {
  const ref = useRef<T>(null), [near, set] = useState(false)
  useEffect(() => { if (!ref.current) return; const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: margin }); io.observe(ref.current); return () => io.disconnect() }, [margin])
  return [ref, near] as const
}
export const store = {
  get(k: string) { try { return localStorage.getItem(k) } catch { return null } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); return true } catch { return false } },
}
export function saveBlob(b: Blob, name: string) { const u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000) }
export const canShareFiles = () => !isServer && typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] })
