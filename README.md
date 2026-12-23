# MD.2050 — Designing Tomorrow

Experiență web interactivă despre cum ar putea arăta Republica Moldova în 2050. An independent creative initiative by DEN Studio.

**Stadiu:** versiunea 0.3, Fazele 1–3 (vertical slice). Ce urmează: [PROJECT_PLAN.md](PROJECT_PLAN.md).

## Pornire locală

Ai nevoie de Node.js 20.19+ sau 22.12+.

1. `npm install`
2. `npm run dev`, apoi deschide adresa afișată (de obicei http://localhost:5173)

Limbi: `/` română, `/en/` engleză, `/ru/` rusă.

## Comenzi

| Comandă | Rol |
|---|---|
| `npm run build` | verifică tipurile și construiește în `dist/` |
| `npm run preview` | servește local versiunea construită |
| `npm run build:preview` | un singur fișier HTML în `preview/`, pentru dublu-clic |
| `npm test` | teste unitare: modelul simulatorului și covorul |
| `npm run test:e2e` | Playwright: funcționalitate, axe WCAG 2.2 AA, layout |
| `npm run geo` | reface `src/data/geo.json` din `data-raw/` |
| `npm run brand` | reface SVG-urile de identitate |
| `node scripts/build-og.mjs` | reface cardurile sociale (cu `npm run preview -- --port 4173` pornit) |

La prima rulare Playwright: `npx playwright install chromium`.

## Publicare (doar după aprobare)

1. Copiază `.env.example` în `.env` și setează `VITE_SITE_URL`. Fără el, canonical, hreflang, imaginea Open Graph și sitemap-ul nu sunt generate.
2. `npm run build`
3. Încarcă `dist/` pe orice găzduire statică, la rădăcina domeniului. `404.html` este pagina de eroare.

## Structură

    src/app/                 aplicația și i18n
    src/sections/            capitolele paginii
    src/features/map/        motorul 3D, geografia, reperele orașelor, harta 2D
    src/features/simulator/  model, covor, poster
    src/features/sound/      ambianța generată în browser
    src/brand/               wordmark, simbol, iconuri (matrice de noduri)
    src/data/                indicatori, orașe, straturi, geo.json
    src/locales/             ro, en, ru
    data-raw/                surse geografice originale
