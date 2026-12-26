# Granskning av akt 3, Väderlandet (v128, december 2026)

Gjord av den som byggde, inte av ett barn eller på en riktig iPad. Barnens åsikter saknas fortfarande.

## Så kontrollerades det

- Hela akten spelad från vykortet till festen i webbläsare, med avbrott i scenerna (`tests/vader.py`).
- Alla 32 platser i de åtta områdena öppnade med skadade fält i `extra` (sju sorters skräp, två lägen). Inga fel.
- Alla 228 textrutor mätta: 22 ord i snitt, ingen över 45 ord och bara en mening över 16 ord.
- Striderna simulerade (`node tests/strider.js 60`).
- Belöningarna räknade för hand i koden.

## Omdöme

| Område | Betyg | Varför |
|---|---|---|
| Historien | 5/5 | Ledtrådarna hänger ihop och ett barn som läser noga kan lista ut slutet. Nu finns också en gissning som belönar det. |
| Sidospelen | 4/5 | Fler än 25, och ingen är bara en kopia av en annan. Flera belönar läsning. Nackdel: många dagliga saker på en gång mot slutet. |
| Striderna | 4/5 | 1–2 förluster per ledare med bra drag. Den som trycker på måfå kan fastna hos några ledare, men ledaren blir lugnare efter två förluster. |
| Lärande | 4/5 | Bra blandning av slutsatser, kartor, diagram och recept. Räkningen anpassas efter barnets steg. |
| Belöningar | 4/5 | Dagens alla uppdrag i hela landet ger ungefär 400 mynt. Modehuset och Väderboden ger något att spara till. |

## Hittat och åtgärdat i v128

- [x] Det hemliga klistermärket för den som löser brevet tidigt fanns bara i planen. Nu finns gissningen i Detektivboken, och den som redan har hela brevet kan visa att hon eller han kan det utantill.
- [x] Ingen belöning för alla 386. Nu finns Stjärnkappan, bokpokalen, 386 mynt och Guldrosetten.
- [x] Albumet, möblerna och kapitelboken slutade vid akt 2.
- [x] Belöningar i Väderlandet syntes i Lyxhyllan för den som inte har kommit dit (avslöjade att landet finns).
- [x] Alla möbler i affären såg ut att vara valda.
- [x] Mynten för ett klart möbelset sparades först efter en stund och kunde gå förlorade om iPaden stängdes just då.
- [x] En present från en hjälpare i Morgonlandet kunde dyka upp på en annan skärm (v127).

## Att hålla ögonen på (kräver barnen)

- Hur många gånger förlorar Selma mot Svampledaren Frans, Drömledaren Mira, Molnledaren Idun och i tornet? Simulatorn ger 2–3,5 förluster för den som väljer drag på måfå, beroende på startvän. Med Mudkip är Mira svårast. Säg till om det blir tråkigt, så sänks nivåerna.
- Är det för många saker att göra varje dag i slutet av landet?
- Vilka sidospel vill de spela igen?
- Går det bra att rita och dra med fingret på iPaden (kojan, Wailmer-rullen, ubåten)?
