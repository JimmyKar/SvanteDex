# SvanteDex

Svantes egen Pokédex för iPad: bilder och lättlästa fakta om de första 151 Pokémon.

- **Spelare:** varje spelare skapar en egen tränare med namn, utseende och läsnivå (Lätt, Mellan eller Svår). Varje tränare har egen SvanteDex, egna favoriter och ett eget äventyr. Föräldrarsidan (med lösenord) kan byta namn, ta bort tränare och spara eller läsa in en säkerhetskopia.

- **Sök** på namn eller nummer, och **filtrera** på typ.
- **Läs högt** med iPadens svenska röst. Orden markeras medan de läses, och man kan trycka på ett ord för att höra just det.
- **Favoriter** sparas på enheten med hjärtat.
- **Samla:** appen räknar hur många Pokémon man har sett ("Du har sett 37 av 151"), och filtret *Inte sett än* visar resten.
- **Professor Carl** ger tips i äventyret via lampknappen: vad man ska göra nu (anpassat efter hur långt man har kommit), bästa attacken i striden, vilka Pokémon som finns i området och hur typerna fungerar. Hjälp med en fångstfråga kostar 5 mynt.
- **Mynt och byn:** man får mynt i äventyret (10 per tränare, 50 per ledare, 5 per ny Pokémon) och i minispelen (högst 50 mynt per dag). Fyra byar (Lövbyn, Strandbyn, Grottbyn, Eldbyn) öppnas med märkena och säljer kläder, frisyrer och en lyxsak var: Följeslagaren, Surfbrädan, Kristallkronan och Guldkepsen. Mästarkepsen (alla fyra märken) och den Pikachu-gula tröjan (50 fångade) får man som belöning. I garderoben byter man kläder, frisyr och hårfärg. Gratis frisyrer: kort, långt, tofs, page, knut och två tofsar. I byarna kan man köpa spretigt, lockigt, långt lockigt och flätor, och hårfärgerna rosa, blått, lila och silver.
- **Spel** (egen meny):
  - **Mitt hus:** inred ett eget rum med möbler från byarna (dra dem dit du vill), låt upp till tre Pokémon bo där och mata, lek och borsta dem. Glada Pokémon får extra erfarenhet. Man kan hälsa på i syskonets hus.
  - **Sagor:** sex sagor om Pokémon med text på tre läsnivåer, Läs högt och två frågor efteråt.
  - **Äventyret:** välj Bulbasaur, Charmander eller Squirtle och gå stigen genom sju områden: Skogen, Stranden, Grottan, Vulkanen Snöberget (med Snöbyn, Igloon och Pulkabacken) Himlaskogen (med Molnbyn, Luftballongen och Fågelholken) och Spökskogen (med Spökbyn, Hemsökta huset och Lyktspåret). Alla sju märken ger Stjärnmästarkepsen. Alla 151 Pokémon går att få: Mewtwo bakom den hemliga dörren i Mörka djupet (efter fem märken) och Mew i Dagens spår när man har fångat 145. Den som fångar alla 151 får en fest och Mew-kronan. Fler sätt att fånga: fiske vid Bäcken, Fiskarstugan, Underjordiska sjön och Isfisket (tio fiskar ger Fiskehatten), glittrande gräs varje dag, kvälls-Pokémon efter klockan 18 och Safariparken (från Områden, två märken). Nya sidostigar: Bikupan, Sandslottet, Gruvvagnen, Lavastenarna, Regnbågsbron och Månskensgläntan (bara på kvällen). Fånga vilda Pokémon genom att läsa och svara rätt, träna genom att kämpa, se dem utvecklas och vinn fyra märken av ledarna. Allt sparas på enheten. I Grottan finns en hemlighet: marken rasar och man ramlar ner i **Mörka djupet** (sparas som `deep` i äventyret), där man måste vinna mot Skuggtränaren vid utgången för att komma upp. Första gången ger det belöningen Skuggcape. Efteråt syns hålet på kartan och man kan hoppa ner igen. Varje område har också sidostigar med figurer: Farmor Lottas trädkoja, Pikachu-spåret med kusin Hugo och Snorlax med skogvaktare Olle i Skogen; Fiskar-Fabbe med fiskespel och Kapten Saras båt till Lapras på Stranden; Farfar Stefans fossilgrävning och kristallspåret med kusin Sixten i Grottan; Moster Signes Varma källan och Hannes typpussel i Vulkanen. Morfar Anders gömmer ett nytt Dagens spår varje dag.
  - **Gissa vem?** visar en skuggbild och tre namn att välja mellan, bland alla, sedda eller favoriter.
  - **Memory** i tre nivåer (12, 16 eller 20 kort). Bästa resultatet sparas.
  - **Vem är störst?** Två Pokémon: vem är längst eller tyngst? Svaret visas med storlek och staplar.

  - **Sant eller falskt?** Läs ett kort påstående och svara med tummen upp eller ner.
  - **Bokstavsjakt:** bygg Pokémon-namnet med bokstavsbrickor, i tre nivåer.
- **Utan internet:** knappen längst ner sparar alla bilder, så att appen fungerar i bilen.

Öppna sidan i Safari och välj Dela → Lägg till på hemskärmen för att få en app-ikon.

Fakta och bilder kommer från [PokéAPI](https://pokeapi.co). Texterna är skrivna på enkel svenska för den här appen.
Pokémon och alla tillhörande namn och bilder tillhör Nintendo, Creatures Inc. och GAME FREAK inc. Det här är ett privat fanprojekt.

Filerna: `index.html`, `tranare.js` (spelare, tränarfigur, kläder och mynt), `byn.js` (affären och garderoben), `style.css`, `app.js` (logiken), `data.js` (fakta och texter), `aventyr.js` och `aventyr.css` (äventyret), `sw.js` (sparar appen och bilderna för användning utan internet).
