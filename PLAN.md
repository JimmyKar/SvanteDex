# Plan: avstickare, hyddor och spår

Allt nedan ska byggas. Bygg ett steg i taget. Varje steg är litet nog för en kort arbetsstund.
Läs CLAUDE.md först. Följ reglerna där, särskilt om sparade framsteg.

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

**Steg 1 – Motor för sidostigar och hyddor (Skogen: Trädkojan).**
- I `AREAS` får varje område `sides: [{ id, from, stops: [{ kind, x, y, ... }] }]`.
- Sidostigen ritas som en smalare väg med mindre stopp. Man går dit genom att trycka på första stoppet.
- Ny stopptyp `hut`: en figur (`PR.avatar`) och ett kort samtal i `modal`, som går att läsa upp.
- Farmor Lotta i Trädkojan ber om 3 bär. Bären ligger som små plockbara saker på huvudstigen i Skogen. Belöningen är 2 drycker och 20 mynt.

**Steg 2 – Motor för spår (Skogen: Pikachu-spåret).**
- Ny stopptyp `trail`: 3–4 steg. Varje steg är en kort ledtråd med 2–3 vägval, anpassad efter läsnivån (Lätt/Mellan/Svår).
- Fel val ger "Hoppsan, spåren tar slut här. Försök igen!" och man får försöka igen på samma steg.
- I slutet finns en Pikachu som alltid går att fånga, med en vanlig läsfråga.

**Steg 3 – Skogen: Snorlax-avstickaren.**
- Snorlax (143) sover på en sidostig. Man väcker den genom att svara på en läsfråga och kan sedan kämpa och fånga den.

**Steg 4 – Stranden: Fiskarstugan och fiskespelet.**
- Fiskar-Fabbe lånar ut sitt metspö.
- Fiskespelet: flötet guppar, man trycker när det dyker och svarar sedan på en läsfråga för att få upp fisken. Fångsten är en vatten-Pokémon från Strandens lista.

**Steg 5 – Stranden: båten till ön.**
- En sidostig med en båt. På ön finns Lapras (131), som går att fånga.

**Steg 6 – Grottan: Gruvhyddan och fossilerna.**
- Gruvis bror gräver efter fossiler. Ett litet grävspel där man trycker på stenar.
- Man väljer att få Omanyte (138) eller Kabuto (140).

**Steg 7 – Grottan: kristallspåret.**
- Använder spårmotorn från steg 2, men med glittrande kristaller i mörkret. Spåret leder till Clefairy (35).

**Steg 8 – Vulkanen: Varma källan.**
- Laget blir piggt gratis. Ibland, ungefär var femte gång, badar en Eevee (133) där och går att fånga.

**Steg 9 – Vulkanen: Glödhyddan och typpusslet.**
- 3 frågor om vilken typ som är bra mot vilken.
- Belöningen är en ny sak, Glödhatt (`r-glodhatt`), som läggs till i `ITEMS`.

**Steg 10 – Dagens spår.**
- Dyker upp en gång per dag i ett slumpat öppet område och använder spårmotorn.
- Belöningen är 15 mynt och en ovanlig Pokémon från området.

**Steg 11 – Avslut.**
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

- **Lotta** – Farmor Lotta i Trädkojan (Skogen)
- **Fabbe** – Fiskar-Fabbe i Fiskarstugan (Stranden)
