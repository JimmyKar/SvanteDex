# Morgonlandet – granskning av akt 2

20 december 2026 · Spelgenomgång i v87, uppföljning av Stugan och offline i v88.

## Är det ett stort steg från Kanto?

**Ja för berättelsen och sidospåren. Delvis för spelandet på huvudvägen.** Det bästa är när en händelse ändrar vad barnet gör. Någon stjäl en bit av kartan, Sam tar tillbaka den och hela världen mörknar. Till sist får barnet själv ringa i klockan. Då betyder både platserna och personerna något.

Samtidigt går det att rädda morgonen utan att styra en enda båt, få ett ägg, tända lyktorna, lägga om en växel eller spela klockspelet. Jag gjorde det i genomspelningen. De åtta områdena och borgen använder samma tolv stopp, samma två tränarplatser, samma två kistor och samma plats för vila. Alla använder LAYOUT_A, ibland speglad. Kantos åtta grundområden varierar åtminstone mellan A och B. Det gör att den som följer den gula knappen kan missa det mest originella i akt 2.

**Börja med säker återkomst efter avbrott.** Därefter behöver samlingen bli möjlig att slutföra. När de två problemen är lösta skulle jag ge varje område en egen handling på huvudvägen. Behåll de långa spelen som frivilliga fördjupningar.

## Vad jag provade

- Chromium via Playwright, lokala kopior och påhittade sparningar. Inga uppgifter från barnens iPad. Testade äldre version 2 med och utan nya fält. Kontrollerade lag, fångster, pengar, föremål, Mitt hus och en annan profils stugnyckel.
- Från en sparad mästare via båten, startval, åtta märken, 27 obligatoriska strider, Sam, Nattborgen och de tre klockslagen till slutskärmen. Jag kortade väntetider och förstärkte testlaget till nivå 100 för att pröva flödet. Ett ensamt eldval med en enda attack förlorade upprepade gånger vid Nora. Det bredare testlaget gick hela vägen. Detta mäter varken speltid eller hur svårt barnen har det.
- Laddade om med sparlägen tagna mitt i den genomspelningen. Kontrollerade också landbyte åt båda håll. I Kanto fylldes saknade standardfält i för skogen, pusslet och mästarhistoriken. Testlag, nivå, fångster och resurser fanns kvar.
- Öppnade alla nio färdigspelade kartor, kartboken, uppdragen och områdesvalet vid 768×1024, 820×1180 och 1024×768. På själva kartorna hittade jag ingen knapp under 44×44 CSS-pixlar, blockerad mittpunkt eller horisontell sidrullning. Färjestads namnremsa för spelaren klipptes vid överkanten på sista stoppet i stående läge.
- Löste Isglidet, Strömmarna och växlarna på lätt, mellan och svårt. Kontrollerade Isglidets angivna minsta antal drag med en separat sökning. De nio exemplen gick att klara. Provade även marknaden, fiskeboken med två profiler och nio brev.
- Efter finalen testade jag fångsterna via respektive händelse för Ho-Oh, Lugia och Celebi. Alla tre flaggorna sattes. Med förstärkta testlag gav åtta retursegrar Ledarpokalen. En kusinstrid gav en separat vinst.
- Testade Stugan med pektryck, avbrutet köp, för lite pengar, fullt hus, gömda möbler, flytt, omladdning, tom och fylld fiskebok, fler än sex fiskar, två odlingsdagar och delad frukt. Kontrollerade båda mattköpen. En ofullständig post fick standardvärden. En felaktig lista gav ett meddelande utan att skrivas över.
- Lät en lokal service worker fylla v88-cachen. Kopplade sedan bort nätet, laddade om, köpte loft, laddade om igen och kontrollerade saldo och stuga. Öppnade också sagor, album, Mitt hus, byn, trädgården och Tillsammans offline utan JavaScript-fel.
- **Begränsning:** inte fysisk iPad, Safari, svensk röst eller observation av barnen. Externa bilder och typsnitt var blockerade i testsessionerna. Jag har inte spelat igenom varje slumpvariant, varje kalenderdag eller samlat alla arter manuellt. Bedömningar om barnens upplevelse är förslag att prova.

## 1. Fel som kan stoppa äventyret

### Avbrott mellan en vinst och nästa scen

> **Åtgärdat i v89.** Den gula knappen blir "Fortsätt berättelsen" när något saknas (se `aventyr-fortsatt.js`). Alla fem fallen i tabellen är testade. Sparskyddet under "Sparsäkerhet och offline" är också åtgärdat för äventyret (`LOCKED` i `aventyr.js`).

**Återskapat i Chromium.** I `aventyr-strid.js` sparas en besegrad motståndare före flera dialoger och före vissa följdhändelser. Uppstarten i `aventyr-karta.js` visar stigen igen. Spelaren har då redan vunnit, så den kod som normalt fortsätter berättelsen körs inte igen.

| Ladda om vid | Utfall efter omladdning | Vad som behöver hända |
|---|---|---|
| ”Du vann!” mot Sam i Isgrottan | Stopp 8 avklarat. Biten från Lyktstaden fortfarande stulen. Det går att gå vidare, men biten behövs senare. | Fortsätt Sams scen och lämna tillbaka biten. |
| Runes replik efter åttonde märket | Åtta bitar och ingen stulen. ”Till Nattborgen” syns men knappen är inaktiv. | Kontrollera kartan oberoende av om Rune redan har talat. |
| ”Nattskuggan faller” | Sista striden vunnen. Inaktiv ”Nattskuggan väntar”. | Fortsätt till klockan utan ny strid. |
| Klockan före tredje slaget | Vid återkomst visas ”Till Virvelöarna” i Klocktornet. Klockan saknas. | Återställ klockan. Det går bra att ringa om tre gånger. |
| ”Solen går upp!” | Slutet är registrerat. Saldot var 1 545 i stället för 1 845 och manteln saknades. | Slutför belöningen exakt en gång och erbjud festen igen. |

**Föreslagen lösning.** Lägg till ett litet fält för pågående scen i Morgonlandets extra-data, med tomt standardvärde. Spara det samtidigt som vinsten. Återuppta scenen före kartan. Markera den klar först när nästa stabila läge har sparats. Låt plånbokens kvitto och mynt skrivas tillsammans, och lägg motsvarande kvitto för bollar och hjälpare i äventyret. Testa avbrott på båda sidor om varje skrivning. Rör aldrig Kanto för att reparera akt 2.

För befintliga sparningar behöver koden kunna härleda saknade steg från vunna strider, märken, stulen bit och kartan. Visa en enkel knapp ”Fortsätt berättelsen”. En redan ägd mantel ensam bevisar inte att alla belöningar delats ut. Gissa inte bort gamla vinster. Kontrollera även ledarvinster som avbrutits under utveckling innan en kartbit sparats.

Berör särskilt `aventyr-morgon.js` (leaderWin), `aventyr-isgrottan.js` (MO_TRAINER.Sam), `aventyr-stalberget.js` (MO_WIN.stal) och `aventyr-nattborgen.js` (renderBell och sunrise).

### Celebi-kransen går inte att nå i ett vanligt nytt spel

> **Åtgärdat i v90.** Alla 100 nya arter går att nå från varje startval, och alla har ett tips hos Professor Carl. Övergången till Mästare och skolans läsuppgift är också rättade.

**Kodgenomgång och beräkning på spelets tabeller.** Kransen accepterar 251 unika nummer för samma tränare i de två länderna tillsammans. Mitt tidigare test med 250 och 251 visade att utdelningen fungerar när numren redan finns. Det visade inte att de kan samlas in.

Jag räknade generöst med alla tre startvalen, dag och kväll, borgen, fisket, äggen, insekterna, dykningen, gruvan, kammaren, slutets tre fångster och upprepade utvecklingar. **18 av de 100 nya arterna saknar ändå en väg in i samlingen** i de källor jag hittade. Motståndarlag, sedda bilder, sagor och märken ger inga fångster.

| Nummer och art | Förslag på väg |
|---|---|
| 169 Crobat, 182 Bellossom, 186 Politoed, 196 Espeon, 199 Slowking, 212 Scizor, 233 Porygon2, 242 Blissey | Ge en tydlig väg per art via vänskap, plats eller föremål. Allt ska kunna klaras med en profil. |
| 185 Sudowoodo, 194 Wooper, 195 Quagsire, 202 Wobbuffet, 209 Snubbull, 210 Granbull, 213 Shuckle | Lägg grundformer i passande områden. Utvecklingarna 194→195 och 209→210 finns redan. |
| 243 Raikou, 244 Entei, 245 Suicune | Brända tornet registrerar dem som sedda. Låt spåren finnas kvar tills barnet lyckas med en fångst. |

Dessutom får en tränare välja **en** av tre startfamiljer. Jag hittade ingen återväg till de två andra och deras fyra utvecklingar. Med ett enda startval saknar alltså minst **24 nummer** en spelbar väg. Fritids ger ett exemplar av varje äggsort och bara ett försök att välja rätt utvecklingsgren för nummer 236. Låt fler ägg gå att få utan en ny profil. Sänk inte kravet för kransen.

Ett automatiskt test bör börja med varje startval separat, räkna alla nåbara arter tills mängden slutar växa och varna för val som utesluter varandra. Kör sedan provfångster för varje unik väg. `whereIs` i `aventyr-carl.js` gav dessutom tom lista för 27 nya nummer, däribland flera ägg och de tre efter finalen. Använd samma källor till ledtrådar och fångster.

## 2. Fel som märks under vanligt spel

> **Åtgärdat i v90–v91.** Alla rader i tabellen nedan är rättade och testade i Chromium.

| Prioritet och belägg | Problem | Åtgärd och kontroll |
|---|---|---|
| Hög, återskapat | Direkt efter första mästarvinsten i samma flik gav `Profiles.dexMax()` 251 men `SD.DEXMAX` 151. Skolans läsuppgift försökte läsa `text` på en art som saknades. Omladdning gav 251. | Uppdatera listor och gränser vid vinsten i akt 1. Använd aktuell lista i skolan och hantera tomt urval. Testa vinst → båt → läxa → ny faktasida utan omladdning. |
| Hög, kod | Tidtabellen i `aventyr-lyktstaden.js` kan på steg 2–3 visa exempelvis 8.60 när 40 minuter läggs till 8.20. | Räkna i minuter, omvandla till 9.00. Testa alla kombinationer och låt rösten säga ”klockan nio”. |
| Hög, återskapat | Fiskeboken visade fem platser från Kanto och tre från Morgonlandet samtidigt. Rivalens 40 kg från Kanto visades i stället för 15 kg här. Uppdraget om fyra platser går inte att klara med de tre lokala. | Filtrera platser och rekord på land i `aventyr-fiske.js`. Räkna rätt lokala mål. Behåll tidigare inlösta belöningar. Visa även arter som bara nappar på kvällen. |
| Medel, återskapat | Stekt ris gav 78 erfarenhet på nivå 8 trots att gränsen är 64. `xpNeed` får ett tal i stället för lagmedlemmen. | Skicka samma objekt som vid strid. 63 + 15 ska bli nivå 9 med 14 kvar. Behåll nivåformeln. |
| Medel, återskapat | En glad vän i Mitt hus gav en helt annan lagmedlem i Morgonlandet 9 i stället för 7 erfarenhet. De råkade ha samma lokala nummer 1. | Avgränsa husbonusen till Kanto. Testa med krockande nummer, både glada och vanliga. |
| Medel, kod | Unown-boken visar 26 bokstäver. Ordlistorna innehåller 18, 15 respektive 17 olika bokstäver. Tillsammans saknas Q, W, X och Z. | Visa uppnåeligt mål eller ge särskilda teckenuppdrag. Kammaren öppnar vid 12 och går att nå. |
| Medel, återskapat | ”Hämta ett ägg” står kvar vid 8 av 8 kläckta. | Markera samlingen klar och erbjud frivillig omgång. Ett ägg behöver tre olika dagar. Alla åtta kräver minst 24 dagar. |
| Medel, kod | Dagens fångst kontrolleras mot nuvarande art i lag eller låda. Den som utvecklar fångsten före återbesöket kan missa belöningen. | Spara träffen när fångsten görs. Behåll kontrollen som reserv för äldre sparningar. |
| Medel, kod | En stulen bit ligger kvar i räknaren. Carls råd om nästa område använder index −1 för borgen och kan peka tillbaka på Färjestad. | Visa ”4 hittade, 1 stulen”. Ge borgen eget råd. Prioritera det som blockerar stigen framför dagens läxa. |
| Lägre, kod | Rune säger att vägen måste byggas fast båten är klar. Verkstaden talar om en ofärdig cykel. Den sista returstriden kan nå 77 trots beskrivningen 65–75. | Peka direkt mot båten och Lotte Mart. Visa motståndarens verkliga nivåspann. |

### Sparsäkerhet och offline

Stugan använder en egen profilnyckel. Möbler och byggdelar köps i samma plånboksskrivning som myntavdraget. Det är en bra modell att behålla. I v88 får den som redan har rismattan i något av husen använda den i båda. Gamla id:n finns kvar. Hamnens akvarium är en utbyggnad för fiskeboken, separat från prydnaden i Mitt hus.

Det finns en större risk i befintliga `aventyr.js`. Misslyckad läsning kan tolkas som ny spelare och följas av automatisk sparning. Flera skrivfel fångas utan meddelande. Detta är en kodrisk, jag såg ingen förlust i de giltiga äldre testsparningarna. Skilj på saknad nyckel, oläsbar post och okänd version. Vid läsfel bör originalet lämnas helt orört, med möjlighet att ta en kopia. Testa även full lagring, två flikar och avbrott under återläsning av backup. Be aldrig barnet tömma Safari för att lösa ett spelfel.

## 3. Spelupplevelsen för två åldrar

**Svante, 6.** En sak i taget. I min sparning efter slutet fanns 29 uppdragsrader, 27 öppna. Uppläsningen slår ihop alla öppna rader. Visa först ett kort med en handling, exempelvis ”Gå till fyren. Leta efter något som lyser.” Tryck på örat igen för att upprepa bara det kortet. Ge sidospåren en egen flik och visa att det är okej att vänta.

**Selma, 9.** Ge utrymme för ett eget beslut med synlig följd. Låt henne välja väg genom strömmarna, spara en egen lösning och slå sitt tidigare antal drag. Belöna utforskning med en ny ledtråd eller en berättelse i stugan. Längre minnessekvenser ensamma ger begränsat djup.

**Läsning och räkning.** Skolan räknar första försöket, vilket uppmuntrar till att försöka igen. I borgens dörr räknas däremot varje gissning på samma uppgift. Ledtråden ligger i separat HTML medan uppläsningen bara säger att barnet ska läsa den. På svår nivå saknas vanliga bokstäver. Erbjud ”Hör ledtråden”, ”Visa en bokstav” och möjlighet att lämna dörren. Låt stöd vara kostnadsfritt. Kontrollera matteintervallen mot föräldrasidan. Steget som beskrivs som plus och minus till 10 kan i skolan ge 15 + 5.

**Balans.** Jag räknade teoretiska nivåer inför varje ledare med samma erfarenhetsformel som spelet. Två lagmedlemmar startar på 5. Den ena fäller alla obligatoriska motståndare, den andra får delad erfarenhet. Båda förblir vakna. Inga extra strider, måltider eller bonusar.

| Vid ledaren | Fäller alla | Får delad erfarenhet | Starkaste motståndare |
|---|---:|---:|---:|
| Färjestad | 8 | 7 | 11 |
| Bärskogen | 15 | 11 | 17 |
| Ruinerna | 23 | 17 | 23 |
| Lyktstaden | 30 | 22 | 28 |
| Klocktornet | 38 | 27 | 33 |
| Virvelöarna | 45 | 32 | 36 |
| Isgrottan | 52 | 37 | 44 |
| Stålberget | 60 | 42 | 50 |
| Nattborgen | 67 | 48 | 57 |

Största risken är ett kämpigt första område följt av en ensam favorit som springer ifrån resten. Testa alla tre startval med två och fyra lagmedlemmar. Visa hur byte hjälper redan före Vera. Låt en kompis prova en attack i en trygg övning. Ändra varken intjänade nivåer eller formeln.

**Ekonomi.** Åtta områden med två tränare à 10 och en ledare à 50 ger 560 mynt före borgen. Alla byggen och möbler i Stugan kostar tillsammans 615 till ordinarie pris i v88 om man saknar allt. Cykeln kostar 150, skridskorna 70 och ficklampan 60. Brev, fångster och sidospår bidrar och tidigare köp räknas. Gratis boende är viktigt. Visa gärna en sparbild ”35 kvar till loftet” och ett valfritt uppdrag som ger de mynten. Undvik fler obligatoriska köp.

**iPad och tillgänglighet.** Testa sittande i soffan med en hand, ljud av och minskad rörelse. På liggande skärm bör huvudknappen synas utan att barnen söker under kartan. Använd symboler på lyktorna och siffror på klockorna så att färg, ljud eller snabb reaktion aldrig blir enda vägen. Ge fisket ett lugnt läge. Nu är tiden för att reagera 1,9 eller 1,4 sekunder. Den som behöver uppläsning kan behöva längre tid även på svårare läsnivå.

**Familj och känsla.** Nattväktarens ensamhet, Sams ursäkt och de vuxnas trygghet bär berättelsen. Låt barnen visa den nya vänskapen genom att laga något ihop. Kapitelboken kan avslöja Sams vändning direkt efter sjätte märket, innan mötet i Isgrottan. Lås upp just den delen med Sams händelse. Lägg till en kort återblick för den som varit borta en vecka. Behåll familjens personer i text tills utseenden är bestämda.

## 4. Ge varje plats något bara den kan göra

> **Påbörjat i v92–v93.** Virvelöarna har Överfarten (vänd en pil, valfri skatt). Bärskogen har Bärspåret, Lyktstaden Lyktbron och Isgrottan Isbron. Dörren i Nattborgen har fått hjälp. Utvärderas när barnen kommer dit.

| Plats | Behåll | Nästa förbättring på huvudvägen |
|---|---|---|
| Färjestad | Hamnen, familjen och skolan | Låt ett ljus från fyren synas genom stugfönstret när barnet hjälpt Gösta. Ge en gratis första uppgift hemma. |
| Bärskogen | Ägg och Kapten Dimmas korg | Följ tappade bär till en gömma. Låt en hjälpare hitta ett alternativt spår. |
| Ruinerna | Mackes två sätt att lyfta stenen | Låt tre tecken från väggen bli en ledtråd som barnet faktiskt använder i borgen. |
| Lyktstaden | Marknaden och lyktfesten | Tänd en kort följd för att öppna bron. Låt barnet välja att visa mönstret igen. |
| Klocktornet | Den stulna biten och Dimmas vändning | Låt barnet upptäcka att en ton saknas innan tjuven visar sig. Återanvänd tonen i finalen. |
| Virvelöarna | Båtpusslet | Låt första resan kräva att barnet vänder en pil. Valfri längre väg når en skatt. |
| Isgrottan | Glidet och Sams beslut | Glid tillsammans till kartbiten. Erbjud en lånebana före köp av skridskor. |
| Stålberget | Ljuskällor och växlar | Låt en växel leda fram båten eller tåget. En hjälpare kan följa rälsen med fingret. |
| Nattborgen | Dörren, förlåtelsen och tre slag | Sam hjälper med tecknen, Dimma med ljuset och barnet väljer tonen. Gör det möjligt att prova om direkt. |
| Efteråt | Returer, kusiner, stuga och album | Låt ett brev leda till den första saknade arten och låt en vän i Stugan visa nästa ledtråd. |

Håll varje obligatoriskt smakprov kort. Ge en synlig hjälpknapp och ett alternativ efter två missar. Fullständiga sidospel ska fortfarande löna sig.

## 5. Rekommenderad ordning

1. **Återkomst och sparskydd.** Testa Sam, varje ledare och varje steg i finalen med avbrott före och efter varje dialog. Samma lag, högst en belöning och alltid en fungerande väg vidare.
2. **Samling och ledtrådar.** En ensam tränare ska kunna nå 251 från varje startval. Rätta samtidigt övergången till mästare och skolans tomma lista.
3. **Förtroende för svar och belöningar.** Rätta tidtabell, fiskebok, erfarenhet, uppdragsräknare och ordlistor. Kontrollera med två olika profiler.
4. **Pröva en bättre huvudväg i Virvelöarna först.** Mät om barnet förstår målet och vill göra en tur till. Gör sedan motsvarande korta moment i övriga områden.
5. **Speltest med barnen.** Låt var och en återvända efter en paus och fråga ”Vad vill du göra nu?”, ”Hur vet du vart du ska?” och ”Vad ändrades när du hjälpte till?”. Anteckna var barnet ber om hjälp, vad det väljer frivilligt och vad det återberättar. Ett gott tecken är att barnet beskriver något det gjorde på platsen utan att först behöva namnet på ledaren.

Det här är granskningsfynd och förslag. Kvarstående fel ovan är inte markerade som lösta. Slöjdboden ska fortsätta vara stängd.
