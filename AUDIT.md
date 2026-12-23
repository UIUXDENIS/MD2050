# Audit 0.3.0, înainte de V2

23.12.2026. Executat pe o copie identică, în Chromium, cu Playwright și axe-core: 6 lățimi × 3 limbi, apoi teste punctuale. Grafica a rulat în software, fără placă video.

## Ce funcționa
Intro, sărire și reluare; schimbarea limbii; harta (orașe, straturi, tur, 2D cu tastatura); simulatorul (limita de buget, salvare, restaurare, PNG); linkul direct `/ru/#sim`; varianta fără WebGL. Nicio eroare în consolă, nicio depășire orizontală, 0 încălcări axe.

## Probleme găsite
| # | Problemă | Dovadă | Gravitate | Rezolvare în V2 |
|---|---|---|---|---|
| 1 | Harta 3D dispare definitiv după pierderea contextului WebGL; rămân doar etichetele | `WEBGL_lose_context`, captură goală | mare | mesaj, varianta 2D, redesenare automată; test dedicat |
| 2 | Fără JavaScript pagina este goală | `javaScriptEnabled: false` | mare | conținut pre-randat în trei limbi |
| 3 | LCP 10,8 s la prima vizită: mesajul apărea la finalul introducerii | `scripts/measure.mjs` | mare | mesajul și butonul sunt vizibile din primul cadru |
| 4 | Graficul ariilor protejate avea numărul de noduri scris de mână (`i < 11`) | cod | medie | calculat din valoare |
| 5 | Cifre dublate în texte și în date; două maxime de axă scrise de mână | cod, `locales/*.json` | medie | textele primesc valorile din `indicators.ts` |
| 6 | Axa speranței de viață începe la 64 de ani, fără mențiune | inspecție | medie | mențiune lângă grafic |
| 7 | Cifra „2,409.2 thousand” depășea coloana de la 1024 px în sus | măsurare DOM | medie | mărime adaptată, test pe 7 formate |
| 8 | Un singur scenariu salvat, fără nume sau dată | inspecție | medie | până la 12 scenarii; cel vechi este preluat |
| 9 | Linkuri sub 24 px înălțime | măsurare DOM | mică | zonă de apăsare mărită |
| 10 | Tot codul paginii se încărca deodată | build | mică | câte un fișier pe capitol, la apropierea de ecran |

## Limite de conținut
Lipseau capitolele tematice, Time Portal, comparatorul, povestea și capsula. Scena 3D nu avea umbre și nici ocluzie.
