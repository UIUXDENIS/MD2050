// Edge Function (Deno). Validare pe server, limitare și moderare. Nu a fost rulată: necesită un proiect Supabase.
import { createClient } from 'npm:@supabase/supabase-js@2'

const CATS = ['place', 'people', 'nature', 'work', 'memory', 'other'], LANGS = ['ro', 'en', 'ru']
const ORIGIN = Deno.env.get('SITE_ORIGIN') ?? '', SALT = Deno.env.get('RATE_SALT') ?? ''
const cors = { 'access-control-allow-origin': ORIGIN, 'access-control-allow-headers': 'content-type, apikey, authorization', 'access-control-allow-methods': 'POST', vary: 'origin' }
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'content-type': 'application/json' } })

function check(s: string): string | null { // identic cu validate() din src/features/capsule/api.ts
  if (s.length < 10) return 'short'
  if (s.length > 240) return 'long'
  if (/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|md|ru|ro|net|org|info|io)\b)/i.test(s) && !/@/.test(s)) return 'link'
  if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(s) || /(?:\+?\d[\s().-]?){8,}/.test(s)) return 'personal'
  if (/(.)\1{6,}/u.test(s) || (s.length > 30 && new Set(s.toLowerCase().split(/\s+/)).size < s.split(/\s+/).length / 3)) return 'spam'
  return null
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors })
  if (req.method !== 'POST') return reply(405, { error: 'net' })
  if (!ORIGIN || !SALT) return reply(500, { error: 'net' })
  if (req.headers.get('origin') !== ORIGIN) return reply(403, { error: 'net' })
  const raw = await req.text(); if (raw.length > 4000) return reply(413, { error: 'long' })
  let b: Record<string, unknown>; try { b = JSON.parse(raw) } catch { return reply(400, { error: 'net' }) }
  const text = String(b.text ?? '').normalize('NFC').replace(/\s+/g, ' ').trim(), name = String(b.name ?? '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 40), cat = String(b.cat), lang = String(b.lang)
  if (b.trap || Number(b.ms) < 2500) return reply(200, { ok: true }) // robot: răspuns normal, fără salvare
  if (!CATS.includes(cat) || !LANGS.includes(lang)) return reply(400, { error: 'net' })
  const e = check(text) ?? (name && /[@\d]{3,}|https?:/i.test(name) ? 'personal' : null); if (e) return reply(422, { error: e })
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? '', day = new Date().toISOString().slice(0, 10)
  const key = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${ip}|${day}|${SALT}`)))].map((x) => x.toString(16).padStart(2, '0')).join('')
  const { count, error: ce } = await db.from('submit_log').select('*', { count: 'exact', head: true }).eq('key', key).gte('at', new Date(Date.now() - 3600_000).toISOString())
  if (ce) return reply(500, { error: 'net' }); if ((count ?? 0) >= 3) return reply(429, { error: 'rate' })
  await db.from('submit_log').insert({ key })
  const { error } = await db.from('messages').insert({ text, name, cat, lang }) // status = 'pending'
  return error ? reply(500, { error: 'net' }) : reply(200, { ok: true })
})
