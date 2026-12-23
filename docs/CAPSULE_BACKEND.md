# Capsula timpului: backend

**Stadiu:** codul este scris, dar **nu a fost rulat**, pentru că nu există un proiect Supabase. Site-ul folosește modul local, marcat vizibil. Nu există mesaje fictive.

## De ce Supabase
Postgres cu reguli de acces, funcții pe server și panou în care se poate modera fără alt cod. Verifică prețurile actuale înainte de a crea contul.

## Protecții
| Cerință | Implementare |
|---|---|
| Moderare | mesajele intră `pending`; publicul citește doar vederea `approved_messages` |
| Validare pe server | funcția `submit-message` reia toate regulile din browser, iar tabelul are constrângeri proprii |
| Anti-spam | câmp-capcană, timp minim 2,5 s, maximum 3 mesaje pe oră, detectarea repetițiilor |
| Confidențialitate | fără IP salvat: doar un hash zilnic cu sare, șters după 48 h; telefoanele, e-mailurile și linkurile sunt respinse |
| Acces | rolul public nu poate scrie direct în nicio tabelă |

## Activare
1. Creează proiectul și rulează `supabase/migrations/0001_capsule.sql`.
2. `supabase secrets set SITE_ORIGIN=https://domeniul-tau RATE_SALT=<șir aleator lung>`
3. `supabase functions deploy submit-message`
4. Programează zilnic `select purge_submit_log();`
5. Completează `VITE_SUPABASE_URL` și `VITE_SUPABASE_ANON_KEY` în `.env`, apoi `npm run build`.
6. Testează trimiterea, respingerea și limita înainte de lansare. Adaugă o pagină de confidențialitate și un contact pentru ștergere.
