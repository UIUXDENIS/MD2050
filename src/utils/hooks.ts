import { useEffect, useRef, useState } from 'react'

export function useMedia(q: string) {
  const [m, set] = useState(() => matchMedia(q).matches)
  useEffect(() => { const l = matchMedia(q), f = () => set(l.matches); f(); l.addEventListener('change', f); return () => l.removeEventListener('change', f) }, [q])
  return m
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
export const store = {
  get(k: string) { try { return localStorage.getItem(k) } catch { return null } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); return true } catch { return false } },
}
