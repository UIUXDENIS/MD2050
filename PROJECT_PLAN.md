# Plan de proiect

## Ideea centrală
Un covor moldovenesc este o imagine construită din decizii mici, repetate. MD.2050 folosește **nodul** ca unitate pentru tot: harta, statisticile, bugetul, iconurile, logo-ul, posterul. Forma vine din cultură, nu din science-fiction.

## Public
1. Tineri 16–30 de ani din Moldova și diaspora, de pe telefon: descoperă, construiesc un scenariu, îl distribuie.
2. Profesori și ONG-uri: folosesc datele și simulatorul în discuții.
3. Comunitatea internațională de design: evaluează execuția, în engleză.

## Parcurs
Intro → Moldova astăzi → Harta → Simulatorul → Manifestul → Surse. Fiecare capitol are alt fond și altă compoziție.

## Stadiul fazelor
| Fază | Stadiu |
|---|---|
| 1 Research & Strategy | gata |
| 2 Visual Identity & Design System | gata pentru ce folosește versiunea actuală |
| 3 Vertical Slice | gata: intro, un capitol editorial, scenă 3D, simulator, responsive |
| 4 Core Experience | neînceput: capitolele 04–10; din 03 există scenariile celor 7 orașe pe hartă |
| 5 Interactive Features | parțial: harta 3D, simulatorul și posterul sunt gata; lipsesc Time Portal, O zi în 2050, Before & After |
| 6 Community | neînceput: Capsula timpului, moderare, anti-spam |
| 7 QA | parțial: vezi docs/TEST_REPORT.md |
| 8 Launch | parțial: SEO și carduri sociale; lipsesc case study-ul și materialele de promovare |

## Decizii tehnice
- **Three.js direct, fără React Three Fiber/Drei.** O singură scenă, 5.027 de noduri într-un singur draw call, shader propriu. R3F ar fi adăugat greutate fără câștig.
- **Fără MapLibre și D3.** Harta este o scenă proprie, iar graficele sunt CSS/SVG simple.
- **Fără Lenis și ScrollTrigger.** Derularea nativă ajunge; GSAP este folosit pentru cronologia introducerii și mișcarea camerei.
- **Fără Zustand.** Starea este locală fiecărei secțiuni.
- **Fără IBM Plex Mono.** Două familii ajung. Space Grotesk nu are chirilice, deci titlurile în rusă folosesc Manrope.
- **Supabase** intră abia în Faza 6. Cere un cont și acordul autorului.

## Riscuri
| Risc | Răspuns |
|---|---|
| Relieful nu vine dintr-un model altimetric | declarat în interfață; poate fi înlocuit în `scripts/build-geo.mjs` |
| Simulatorul e luat drept prognoză | avertisment, ipoteze și ponderi vizibile |
| Performanță pe telefoane slabe | rezoluție adaptivă, randare la cerere, alternativă 2D; trebuie testat pe dispozitive reale |
| Date perimate | sursă și an la fiecare grafic; BNS publică anual breviarul |
| Teme sensibile (limbă, teritoriu) | contur recunoscut internațional, ton nepartizan |

## Întrebări deschise pentru autor
1. Domeniul public, pentru `VITE_SITE_URL`.
2. Revizuirea textelor în rusă și găgăuză/toponime de către un vorbitor nativ înainte de lansare.
3. Acord pentru un cont Supabase în Faza 6.
