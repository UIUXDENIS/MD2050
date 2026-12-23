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
| 4 Core Experience | gata |
| 5 Interactive Features | gata; O zi în 2050 are un personaj din șase |
| 6 Community | mod local gata; backendul este scris, dar nerulat |
| 7 QA | automat gata; dispozitive reale și cititoare de ecran, nu |
| 8 Launch | pregătit: SEO, carduri, case study, instrucțiuni. Publicarea așteaptă acordul autorului |

## Ce urmează
1. Test pe telefoane reale, Safari și Firefox.
2. Revizuire nativă pentru rusă și engleză; verificarea cifrelor cu PDF-ul BNS.
3. Proiect Supabase, dacă vrei capsulă publică.
4. Celelalte cinci personaje.
5. Fotografii proprii pentru „Acum și atunci”.

## Decizii tehnice
- **Three.js direct, fără React Three Fiber/Drei.** O singură scenă, 5.027 de noduri într-un singur draw call, shader propriu. R3F ar fi adăugat greutate fără câștig.
- **Fără MapLibre și D3.** Harta este o scenă proprie, iar graficele sunt CSS/SVG simple.
- **Fără Lenis.** Derularea rămâne nativă. ScrollTrigger face trei lucruri: marginile în trepte, titlurile și parallaxul imaginilor mari.
- **Imagini randate din propriile scene**, nu WebGL peste tot: cel mult trei scene 3D pe pagină, eliberate când ies din zonă.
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
