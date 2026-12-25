# MD.2050 — Designing Tomorrow

**Live:** https://uiuxdenis.github.io/MD2050/ · [English](https://uiuxdenis.github.io/MD2050/en/) · [Русский](https://uiuxdenis.github.io/MD2050/ru/)

![Moldova în 2050, țesută din noduri](docs/captures/01-deschidere.jpg)

Experiență web interactivă despre cum ar putea arăta Republica Moldova în 2050. An independent creative initiative by DEN Studio.

**Versiunea 2.0.** Audit: [AUDIT.md](AUDIT.md). Teste: [docs/TEST_REPORT.md](docs/TEST_REPORT.md). Case study: [docs/CASE_STUDY.md](docs/CASE_STUDY.md).

## Pornire locală

Ai nevoie de Node.js 20.19+ sau 22.12+.

1. `npm install`
2. `npm run dev`, apoi deschide adresa afișată (de obicei http://localhost:5173)

Limbi: `/` română, `/en/` engleză, `/ru/` rusă.

## Comenzi

| Comandă | Rol |
|---|---|
| `npm run build` | verifică tipurile, construiește în `dist/` și pre-randează cele trei limbi |
| `npm run scenes` | randează din nou imaginile din `src/assets/scenes/` (are nevoie de ffmpeg) |
| `npm run preview` | servește local versiunea construită |
| `npm run build:preview` | un singur fișier HTML în `preview/`, pentru dublu-clic |
| `npm test` | teste unitare: modelul simulatorului și covorul |
| `npm run test:e2e` | Playwright: funcționalitate, axe WCAG 2.2 AA, layout |
| `npm run geo` | reface `src/data/geo.json` din `data-raw/` |
| `npm run brand` | reface SVG-urile de identitate |
| `node scripts/build-og.mjs` | reface cardurile sociale (cu `npm run preview -- --port 4173` pornit) |

La prima rulare Playwright: `npx playwright install chromium`.

## Publicare

Pe GitHub Pages, fiecare push pe `main` construiește și publică automat (`.github/workflows/deploy.yml`). Pentru altă gazdă:

1. Copiază `.env.example` în `.env` și setează `VITE_SITE_URL`. Fără el, canonical, hreflang, imaginea Open Graph și sitemap-ul nu sunt generate.
2. `npm run build`
3. Încarcă `dist/` pe orice găzduire statică, la rădăcina domeniului. `404.html` este pagina de eroare. Configurează gazda ca `/en` să ducă la `/en/`.
4. Capsula publică este opțională: [docs/CAPSULE_BACKEND.md](docs/CAPSULE_BACKEND.md).

Linkurile de scenariu (`?s=…#sim`) funcționează pe orice adresă http(s). În fișierul standalone, deschis cu `file://`, butonul de link este ascuns intenționat.

## Structură

    src/app/                 aplicația și i18n
    src/sections/            capitolele paginii
    src/features/map/        motorul 3D, geografia, reperele orașelor, harta 2D
    src/features/simulator/  model, covor, poster
    src/features/scenes/     trusa 3D, cele 11 scene, randarea imaginilor
    src/features/chapters/   modelele experiențelor din capitole
    src/features/capsule/    mesajele: mod local sau Supabase
    src/animations/          mișcările la derulare
    supabase/                baza de date și funcția pe server
    src/features/sound/      ambianța generată în browser
    src/brand/               wordmark, simbol, iconuri (matrice de noduri)
    src/data/                indicatori, orașe, straturi, geo.json
    src/locales/             ro, en, ru
    data-raw/                surse geografice originale
