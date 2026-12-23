# Raport de testare — 0.3.0, 23.12.2026

## Automat
| Set | Rezultat |
|---|---|
| Unitare (Vitest): model, buget, recomandări, link, covor | 12 / 12 |
| E2E (Playwright, Chromium): 8 scenarii × desktop 1440×900 și mobil 390×844 | 16 / 16 |
| axe WCAG 2.0–2.2 A/AA pe `/`, `/en/`, `/ru/`, ambele lățimi | 0 încălcări detectate |
| Depășire orizontală, erori JavaScript | niciuna |

Scenariile: intro și sărire, schimbarea limbii cu păstrarea scenariului, buget, salvare și descărcarea posterului, hartă, tur, 2D cu tastatura, lipsa WebGL.

## Performanță
Server local, rețea emulată 1,1 MB/s și 60 ms; pe mobil, procesor încetinit de 4×. Grafica a rulat **în software, fără placă video**, deci cadrele pe secundă nu au putut fi evaluate.

| | FCP | LCP | CLS |
|---|---|---|---|
| Desktop, prima vizită | 0,70 s | **10,8 s** | 0,019 |
| Desktop, revenire | 0,51 s | 0,51 s | 0,019 |
| Mobil, prima vizită | 0,98 s | **9,8 s** | < 0,001 |
| Mobil, revenire | 0,94 s | 0,94 s | 0,019 |

Transfer: circa 395 kB.
**LCP la prima vizită depășește ținta de 2,5 s.** Cauza este introducerea: titlul apare la final, iar browserul îl consideră conținutul principal. Subtitlul, butonul și derularea funcționează din prima secundă. Dacă scorul contează mai mult decât efectul, soluția este titlul vizibil de la început. INP nu a fost măsurat.

## Netestat
- Telefoane și tablete reale, Safari, Firefox, Edge.
- Cititoare de ecran (NVDA, VoiceOver). axe găsește doar o parte din problemele de accesibilitate.
- Distribuirea nativă (Web Share), disponibilă doar pe unele dispozitive și prin HTTPS.
- Rusa și engleza, de către vorbitori nativi.
