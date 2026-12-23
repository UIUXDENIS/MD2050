import { store } from '../../utils/hooks'
import { decode, encode, type Allocation } from './model'
export interface Saved { id: string; name: string; at: string; a: Allocation }
const KEY = 'md2050:scenarios', OLD = 'md2050:scenario'
export const MAX_SAVES = 12
export function readSaves(): Saved[] {
  try {
    const raw = store.get(KEY)
    if (raw) return (JSON.parse(raw) as { id: string; name: string; at: string; s: string }[]).flatMap((x) => { const a = decode(x.s); return a && x.id && typeof x.name === 'string' ? [{ id: String(x.id), name: x.name.slice(0, 40), at: x.at, a }] : [] }).slice(0, MAX_SAVES)
    const old = decode(store.get(OLD)) // scenariul unic din versiunea 0.3 este preluat, nu pierdut
    return old ? [{ id: 'v1', name: 'MD.2050 v1', at: new Date().toISOString(), a: old }] : []
  } catch { return [] }
}
export const writeSaves = (l: Saved[]) => store.set(KEY, JSON.stringify(l.map(({ id, name, at, a }) => ({ id, name, at, s: encode(a) }))))
