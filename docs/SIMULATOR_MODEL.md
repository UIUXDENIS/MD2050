# Modelul simulatorului

Model educațional. **Nu este validat economic.** Ponderile sunt ipotezele autorilor, alese ca să arate randamente descrescătoare, dependențe și compromisuri. Sursa unică: `src/features/simulator/model.ts`.

1. **Buget:** 100 de noduri, maximum 60 pe domeniu.
2. **Randament descrescător:** `f(x) = 1 − e^(−x/14)`.
3. **Dependențe:** `ef = f(x) · (prag + (1 − prag) · f(necesar))`

| Domeniu | Depinde de | Prag |
|---|---|---|
| Digitalizare | Educație | 0,5 |
| Cercetare | Educație | 0,5 |
| Energie verde | Infrastructură | 0,6 |
| Agricultură | Mediu | 0,6 |
| Sănătate | Infrastructură | 0,7 |

4. **Compromisuri:** `pierdere = k · f(cauză) · (1 − f(remediu))`

| Cauză | Scade | Remediu | k |
|---|---|---|---|
| Infrastructură | Sustenabilitate | Mediu | 0,22 |
| Agricultură | Sustenabilitate | Mediu | 0,18 |
| Digitalizare | Reziliență | Energie verde | 0,14 |
| Digitalizare | Incluziune | Educație | 0,18 |

5. **Scor:** suma ponderată a efectelor minus pierderi, limitată la 0–100. Ponderile sunt afișate în interfață.
6. **Recomandări:** se simulează mutarea a 5 noduri între oricare două domenii și se afișează cea mai bună. Câștigul afișat este cel calculat.

**Limite:** fără timp, demografie, corupție, context extern sau diferențe regionale. „Media” tratează toți indicatorii ca egali, ceea ce este deja o alegere de valori.
