export const CATS = ['place', 'people', 'nature', 'work', 'memory', 'other'] as const
export type Cat = (typeof CATS)[number]
export interface Msg { id: string; text: string; cat: Cat; name: string; at: string }
export type Err = 'short' | 'long' | 'link' | 'personal' | 'spam' | 'rate' | 'net'
export const MIN = 10, MAX = 240, KEY = 'md2050:capsule'
/** Aceleași reguli rulează și pe server (supabase/functions/submit-message). Validarea din browser este doar pentru confort. */
export function validate(raw: string): Err | null {
  const s = raw.trim()
  if (s.length < MIN) return 'short'
  if (s.length > MAX) return 'long'
  if (/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|md|ru|ro|net|org|info|io)\b)/i.test(s) && !/@/.test(s)) return 'link'
  if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(s) || /(?:\+?\d[\s().-]?){8,}/.test(s)) return 'personal'
  if (/(.)\1{6,}/u.test(s) || (s.length > 30 && new Set(s.toLowerCase().split(/\s+/)).size < s.split(/\s+/).length / 3)) return 'spam'
  return null
}
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined, key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const remote = Boolean(url && key)
const read = (): Msg[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Msg[]; return Array.isArray(v) ? v.filter((m) => m && typeof m.text === 'string' && CATS.includes(m.cat)) : [] } catch { return [] } }
export async function load(): Promise<Msg[]> {
  if (!remote) return read()
  const r = await fetch(`${url}/rest/v1/approved_messages?select=id,text,cat,name,at&order=at.asc&limit=1000`, { headers: { apikey: key! } })
  if (!r.ok) throw new Error('net'); return (await r.json()) as Msg[]
}
export async function send(m: { text: string; cat: Cat; name: string; lang: string; trap: string; ms: number }): Promise<Err | null> {
  const e = validate(m.text); if (e) return e
  if (!remote) { if (m.trap) return null; const all = read(); all.push({ id: crypto.randomUUID?.() ?? String(Date.now()), text: m.text.trim(), cat: m.cat, name: m.name.trim().slice(0, 40), at: new Date().toISOString() }); try { localStorage.setItem(KEY, JSON.stringify(all)); return null } catch { return 'net' } }
  try { const r = await fetch(`${url}/functions/v1/submit-message`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: key!, authorization: `Bearer ${key}` }, body: JSON.stringify(m) }); if (r.ok) return null; if (r.status === 429) return 'rate'; return ((await r.json()) as { error?: Err }).error ?? 'net' } catch { return 'net' }
}
export function removeLocal(id: string) { const all = read().filter((m) => m.id !== id); try { localStorage.setItem(KEY, JSON.stringify(all)) } catch { /* fără stocare */ } return all }
/** Poziția unui nod: împrăștiată, dar mereu aceeași pentru aceeași ordine. */
export const slot = (i: number, n: number) => (i * 389 + 211) % n
