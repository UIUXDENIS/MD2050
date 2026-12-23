# MD.2050 — Designing Tomorrow
*Case study, DEN Studio. Proiect propriu, fără client, finanțare sau parteneri.*

## Problema
Viitorul Moldovei este discutat de obicei în două feluri: statistici fără imagine sau randări fără legătură cu locul. Am vrut o experiență care le ține împreună și care spune mereu și prețul fiecărei alegeri.

## Ideea
O scoarță este o imagine construită din mii de noduri mici. Viitorul, la fel: o țesătură de decizii individuale. **Nodul a devenit unitatea întregului proiect**, de la logo la hartă, grafice, scene 3D, buget și mesajele vizitatorilor.

## Direcția artistică
Swiss și editorial, cu titluri supradimensionate și cinci culori. Fiecare capitol are alt fond și altă compoziție. Un singur accent, lime, are sens fix pe hartă: ce este lime este imaginat.

## Identitatea
Wordmark și cifre pe grilă de noduri, iconuri desenate pe jumătate și oglindite ca la război, nouă motive pentru nouă domenii, margini în trepte între capitole.

## Lumea 3D
Unsprezece diorame construite din cutii: Porțile Orașului, bulevardul Ștefan cel Mare, Orheiul Vechi, Cetatea Soroca, un sat, gara Ungheni, o școală, o fermă, Bălți, Cahul și Comrat. Fiecare cutie are un an în care apare și unul în care dispare. Din același model rezultă portalul temporal, comparatorul și imaginile poveștii.

## Experiențe
- **Portalul temporal:** 2026–2050, patru locuri, continuu.
- **Acum și atunci:** opt locuri, aceeași cameră.
- **Opt capitole, opt interacțiuni:** împarți o stradă, acoperi o zi de consum, țeși o săptămână de școală, treci un câmp prin secetă, urmărești 100 de lei, plasezi centre medicale, desenezi un motiv.
- **Simulatorul:** 100 de noduri, dependențe și compromisuri, un covor unic, postere PNG și SVG.
- **O zi în 2050:** Ana, care are azi zece ani.
- **Capsula timpului:** o țesătură goală, pe care o umplu oamenii.

## Procesul UX
Audit executat al versiunii precedente, zece probleme documentate, apoi reconstrucție. Principii: conținut înaintea animației, tastatura egală cu mouse-ul, sursă la fiecare cifră, imaginatul marcat prin formă și text, nu doar prin culoare.

## Tehnologie
React, TypeScript, Vite, Three.js cu shadere proprii, GSAP, i18next. Trei limbi, HTML pre-randat, cod încărcat pe capitole.

## Rezultate măsurate
Vezi `docs/TEST_REPORT.md`. LCP la prima vizită: de la 10,8 s la 0,5 s pe desktop și 1,0 s pe mobil, în testul de laborator.

## Ce am învățat
- O introducere spectaculoasă care ascunde mesajul costă mai mult decât aduce.
- Un model 3D cu timp în el înlocuiește zeci de ilustrații.
- Regula „lime = imaginat” ne-a obligat să refacem relieful hărții. O regulă de culoare este utilă doar dacă o respecți peste tot.
- La capitolul despre sănătate, prima versiune nu avea nicio alegere reală: orice așezare dădea același rezultat. Am schimbat raza, nu grafica.

*Capturi: `docs/captures/`.*
