# Raport de testare — 2.0.0, 23.12.2026

Chromium, server local. Grafica a rulat **în software, fără placă video**.

## Rezultate
| Set | Rezultat |
|---|---|
| Unitare (Vitest) | 29 / 29 |
| E2E desktop, 1440×900 | 17 / 17 |
| E2E mobil, 390×844, cu atingere | 17 / 17 |
| Layout: 360, 390, 768, 1024, 1440, 1920 px și landscape 844×390, în trei limbi | 7 / 7 |
| axe WCAG 2.0–2.2 A/AA, toate capitolele, trei limbi, ambele lățimi | 0 încălcări detectate |

## Acoperire cerută
| Cerință | Cum a fost verificată |
|---|---|
| Introducere, Skip, Replay | mesaj vizibil imediat, derulare liberă, reluare, o dată pe sesiune |
| Limbă | inclusiv capitole neîncărcate; scenariul se păstrează |
| Navigare | cuprins, Escape, `/ru/#energy` |
| Orașe, straturi, tur, 2D | plus tur tematic și tastatură |
| Buget, salvare, restaurare | limita de 100, două scenarii, reîncărcare, ștergere |
| Poster, link | PNG, SVG, `?s=` după reîncărcare |
| Time Portal | butoane, săgeți, End, redare, alt loc |
| Before & After | clic, tastatură, toate cele opt imagini încărcate |
| Capitole, poveste, capsulă | fiecare interacțiune principală |
| Situații limită | fără WebGL, context WebGL pierdut și revenit, fără JavaScript |

Verificat separat: fișierul standalone pornește cu `file://`, exportă SVG, schimbă limba și ascunde butonul de link.

## Performanță
Rețea emulată 1,1 MB/s, 60 ms; pe mobil, procesor încetinit de 4×. O singură rulare pe rând.

| | FCP | LCP | CLS | Transfer inițial |
|---|---|---|---|---|
| Desktop, prima vizită | 0,45 s | 0,51 s | 0,014 | 603 kB |
| Desktop, revenire | 0,32 s | 0,48 s | 0,001 | 603 kB |
| Mobil, prima vizită | 0,65 s | 1,02 s | 0,013 | 488 kB |
| Mobil, revenire | 0,64 s | 0,70 s | 0,071 | 488 kB |

În 0.3.0, LCP la prima vizită era 10,8 s pe desktop și 9,8 s pe mobil. Transferul a crescut de la 395 kB.
**Nemăsurate:** INP, cadre pe secundă, scor Lighthouse, consum de baterie.

## Probleme și limite rămase
- Netestat pe telefoane reale, Safari, Firefox, Edge.
- Netestat cu cititoare de ecran (NVDA, VoiceOver). axe găsește doar o parte din probleme.
- Editorul de motive are 81 de butoane: accesibil cu tastatura, dar lent.
- Distribuirea nativă (Web Share) nu a putut fi testată; apare doar pe HTTPS.
- Backendul capsulei nu a fost rulat.
- Imaginile „2026” sunt ilustrații 3D, nu fotografii. Proporțiile clădirilor sunt simplificate.
- Relieful hărții este generalizat, nu provine dintr-un model altimetric.
- Rusa și engleza nu au fost citite de vorbitori nativi.
- Standalone: circa 5 MB, pentru că include toate imaginile.
