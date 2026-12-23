# Design system

**Principiu:** dacă un element nu poate fi construit din noduri sau nu transmite o informație, nu îl adăugăm.

## Culoare
| Token | Hex | Rol |
|---|---|---|
| `--carbon` | #101410 | text, fondul hărții |
| `--lime` | #D4FA52 | acțiune și **imaginat**; fondul manifestului |
| `--ivory` | #F3F3E9 | fond editorial; pe hartă: **există** |
| `--forest` | #34634B | teren, date |
| `--sky` | #A8C9DC | apă, deschidere, simulator |

Regulă semantică pe hartă: alb = există, lime = imaginat. Relieful nu folosește lime. Statutul e dublat de formă (pătrat / romb) și de text.
Fiecare capitol are un singur fond: cer, fildeș, carbon, cer, lime, fildeș.

## Tipografie
- Titluri: Space Grotesk 600, spațiere −0,045 până la −0,065em, interlinie 0,86–1. În rusă: Manrope 600.
- Text: Manrope 500, 17 px / 1,55, maximum 62 de caractere pe rând.
- Fără majuscule spațiate, fără etichete deasupra titlurilor.
- Ambele fonturi: SIL Open Font License 1.1, cu ă â î ș ț.

## Nodul
- **Wordmark**: 9 noduri înălțime, tijă de 2. Punctul este un romb. Cifrele 0–9 există, ca anul să poată număra.
- **Simbol**: romb în trepte, 13×13, cu M în negativ. Spațiu liber: 2 noduri. Minimum 16 px.
- **Iconuri**: 11×11, se desenează doar jumătatea stângă, restul se oglindește (`src/brand/icons.ts`).
- **Motive**: câte unul pentru fiecare dintre cele 9 domenii (`src/features/simulator/carpet.ts`).
- **Tranziții**: margine în trepte, 80×40 px (`StepEdge`).
- **Butoane**: colțuri tăiate în două trepte de 5 px.

## Numerotare
Numerele 01–17 din brief rămân în documentație. În interfață folosim nume: capitolele nu sunt o secvență obligatorie.

## Mișcare
- O singură secvență orchestrată: introducerea (circa 8 s, poate fi sărită, o dată pe sesiune).
- Graficele se construiesc o dată, când apar. Camera se mișcă doar la acțiunea utilizatorului, în tur sau la derularea deschiderii.
- Curbe: `cubic-bezier(.2,.7,.1,1)` pentru apariții, `power3.inOut` pentru cameră.
- `prefers-reduced-motion`: fără intro, tranziții sau pulsații; camera sare direct.

## Extindere
Domeniu nou: `DOMAINS` și ponderi în `model.ts`, icon în `icons.ts`, `DYE` și `MOTIF` în `carpet.ts`, numele în cele trei limbi. TypeScript semnalează intrările lipsă din cod.
