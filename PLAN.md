# Plan: avstickare, hyddor och spår

Allt nedan ska byggas. Bygg ett steg i taget. Varje steg är litet nog för en kort arbetsstund.
Läs CLAUDE.md först. Följ reglerna där, särskilt om sparade framsteg.

## Status: hela planen (steg 1–11) är klar. Nästa idéer: fler sidostigar, en roll åt kusin Nanna och kompisarna, och ett femte område.

Börja här. Läs CLAUDE.md och steg 1-koden i `aventyr.js` (sök på `PLAN.md steg 1`).

1. **Data:** lägg till `trails: [{ id: 'skog-pika', from: 5, x: .., y: .., prize: [25, 6], who: 'Hugo' }]` i Skogen. Kusinen Hugo står vid spårets början och berättar om de gula fotspåren.
2. **Kartan:** rita spåret som en prickad sidostig från stopp `from`, på samma sätt som Trädkojan (`side-road`). Stoppet ritas med gula fotspår. Lägg klickhanteraren på egen data-attribut, inte på `.stop`, och testa att `.stop[data-i]` inte krockar.
3. **Spåret:** en egen skärm `renderTrail(trail)` med 3 steg. Varje steg har en kort ledtråd och 2–3 vägval som bilder eller ord.
   - Lätt: 2 val och ett ord att läsa, till exempel "träd".
   - Mellan: 2–3 val och en mening.
   - Svår: 3 val och två meningar.
   - Fel val: "Hoppsan, spåren tar slut här. Försök igen!"
   - Allt ska kunna läsas upp.
4. **Slutet:** Pikachu sitter och väntar. Använd den vanliga fångstfrågan (`renderWild`-flödet, eller `makeQuestion` och samma kast). Pikachu ska alltid gå att fånga, och man får försöka igen om man missar.
5. **Sparning:** `state.extra.trail['skog-pika'] = true` när spåret är klart. Efteråt står det "Spåret är klart" vid stoppet.
6. **Test:** gammal sparning utan `extra`, gammal sparning med `extra.quest.lotta`, och en hel runda genom spåret. Kontrollera också att inga fel syns i appen.
7. **Avslut:** höj `APP` i `sw.js`, bocka av steg 2 här och spara till GitHub.

Om det finns tid kvar efteråt, gör steg 3 (Snorlax) med samma sidostigsmotor.

## Grundidé

- Huvudstigen (12 stopp per område) ändras inte. Stoppens nummer får inte flyttas, eftersom `beaten` och `opened` sparar dem.
- Nyheterna läggs på **sidostigar** som delar sig från ett stopp på huvudstigen. De är valfria och stoppar aldrig huvudstigen.
- En sidostig öppnas när spelaren har gått förbi stoppet den delar sig från (`P.pos >= from`).

## Sparning (nytt, med standardvärden)

Nytt fält i äventyret: `state.extra`. Om det saknas, använd `{}`. Ingen ny version behövs.

```js
state.extra = {
  side: { skog: { s1: { pos: 0, done: false } } }, // läge på varje sidostig
  quest: { lotta: { got: [], done: false } },        // uppdrag i hyddor
  trail: { 'skog-pika': true },                      // klarade spår
  daily: { day: '2026-12-20', done: false }          // Dagens spår
};
```

Läs alltid med standardvärden, till exempel `const X = () => (state.extra = state.extra || {})`.
Nya kläder som belöning läggs till sist i `ITEMS` och ges via `checkRewards()`.

## Steg

**Steg 1 – Motor för sidostigar och hyddor (Skogen: Trädkojan).** ✅ KLART (enkel version: hyddan sitter på en prickad sidostig, `sides` och `berries` i Skogen, uppdraget i `state.extra.quest.lotta`)
- I `AREAS` får varje område `sides: [{ id, from, stops: [{ kind, x, y, ... }] }]`.
- Sidostigen ritas som en smalare väg med mindre stopp. Man går dit genom att trycka på första stoppet.
- Ny stopptyp `hut`: en figur (`PR.avatar`) och ett kort samtal i `modal`, som går att läsa upp.
- Farmor Lotta i Trädkojan ber om 3 bär. Bären ligger som små plockbara saker på huvudstigen i Skogen. Belöningen är 2 drycker och 20 mynt.

**Steg 2 – Motor för spår (Skogen: Pikachu-spåret).** ✅ KLART (`TRAILS` + `renderTrail` i `aventyr.js`, sidostig med `type: 'trail'`, kusin Hugo, `renderWild(forced)` för säker fångst, sparas i `state.extra.trail`)
- Ny stopptyp `trail`: 3–4 steg. Varje steg är en kort ledtråd med 2–3 vägval, anpassad efter läsnivån (Lätt/Mellan/Svår).
- Fel val ger "Hoppsan, spåren tar slut här. Försök igen!" och man får försöka igen på samma steg.
- I slutet finns en Pikachu som alltid går att fånga, med en vanlig läsfråga.

**Steg 3 – Skogen: Snorlax-avstickaren.** ✅ KLART (sidostig `type: 'sleeper'`, `visitSleeper`, väckfråga i `WAKE`)
- Skogvaktare Olle varnar för Snorlax (143), som sover på en sidostig. Man väcker den genom att svara på en läsfråga och kan sedan kämpa och fånga den.

**Steg 4 – Stranden: Fiskarstugan och fiskespelet.** ✅ KLART (sidostig `type: 'fish'`, `renderFish`, metspöet i `state.extra.quest.fabbe`)
- Fiskar-Fabbe lånar ut sitt metspö.
- Fiskespelet: flötet guppar, man trycker när det dyker och svarar sedan på en läsfråga för att få upp fisken. Fångsten är en vatten-Pokémon från Strandens lista.

**Steg 5 – Stranden: båten till ön.** ✅ KLART (spår med `boat: true`, `TRAILS['strand-lapras']`, Kapten Sara)
- Kapten Sara kör båten. En sidostig med en båt. På ön finns Lapras (131), som går att fånga.

**Steg 6 – Grottan: Gruvhyddan och fossilerna.** ✅ KLART (sidostig `type: 'dig'`, `renderDig` med läsord i `DIG_WORDS`, Farfar Stefan)
- Farfar Stefan gräver efter fossiler. Ett litet grävspel där man trycker på stenar.
- Man väljer att få Omanyte (138) eller Kabuto (140).

**Steg 7 – Grottan: kristallspåret.** ✅ KLART (spår med `crystal: true`, kusin Sixten)
- Använder spårmotorn från steg 2, men med glittrande kristaller i mörkret. Spåret leder till Clefairy (35).

**Steg 8 – Vulkanen: Varma källan.** ✅ KLART (sidostig `type: 'spring'`, `visitSpring`, besök i `state.extra.quest.signe`; Eevee från andra besöket, 25 %)
- Moster Signe sköter källan. Laget blir piggt gratis. Ibland, ungefär var femte gång, badar en Eevee (133) där och går att fånga.

**Steg 9 – Vulkanen: Glödhyddan och typpusslet.** ✅ KLART (sidostig `type: 'quiz'`, `visitQuiz`, belöning `r-glodhatt`)
- Hannes bor i Glödhyddan. 3 frågor om vilken typ som är bra mot vilken.
- Belöningen är en ny sak, Glödhatt (`r-glodhatt`), som läggs till i `ITEMS`.

**Steg 10 – Dagens spår.** ✅ KLART (knappen Dagens spår på kartan, `startDaily`, sparas i `state.extra.daily`; ger en ovanlig men inte supersällsynt Pokémon och 15 mynt)
- Morfar Anders ger Dagens spår. Han är speciell för barnen, så han ska vara varm och glad och säga barnets namn.
- Dyker upp en gång per dag i ett slumpat öppet område och använder spårmotorn.
- Belöningen är 15 mynt och en ovanlig Pokémon från området.

**Steg 11 – Avslut.** ✅ KLART (Carl tipsar om sidostigar och Dagens spår; Morfar Anders gratulerar vid fjärde märket)
- Professor Carl får tips om hyddor och spår.
- Uppdatera README, testa hela vägen med gamla sparningar och höj `APP` i `sw.js`.

## Belöningar (kan ändras)

- Spår och sidostigar ger ovanliga Pokémon.
- Hyddor ger drycker, mynt och ibland kläder.
- Dagens spår ger mynt.

## Varje steg ska

1. Höja `APP` i `sw.js`.
2. Testa med en gammal sparning utan `extra`: allt ska finnas kvar och appen ska inte visa fel.
3. Kontrollera att nya CSS-klassnamn inte krockar med gamla.
4. Sparas till GitHub och bockas av här.

## Namn att använda

Personer i barnens närhet. Använd dem till figurer i spelet. Bara förnamn eller smeknamn, eftersom repot är öppet.

Roller som redan är bestämda:
- **Farmor Lotta** – Trädkojan i Skogen (steg 1)
- **Fiskar-Fabbe** – Fiskarstugan på Stranden (steg 4)
- **Morfar Anders** – speciell för barnen. Ger Dagens spår (steg 10) och kan dyka upp vid stora ögonblick, till exempel när man vinner sista märket.
- **Farfar Stefan** – gräver fossiler i Gruvhyddan (steg 6)
- **Moster Signe** – sköter Varma källan (steg 8)
- **Kapten Sara** – kör båten till ön (steg 5)
- **Hannes** – bor i Glödhyddan (steg 9)
- **Skogvaktare Olle** – varnar för Snorlax (steg 3)

Ännu utan roll, kan bli tränare på sidostigar och i Dagens spår:
- Kusin **Hugo** (Pikachu-spåret) och kusin **Sixten** (kristallspåret) har roller. Kusin **Nanna** har ingen roll än
- Kompisarna **Signe**, **Hedda**, **Ville** och **Alicia** (kompisen Signe är inte Moster Signe)
- Kompisen **Sam** – finns redan som Tränare Sam på Stranden
