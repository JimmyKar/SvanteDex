# Morgonlandet efter åtgärderna

**Ny granskning den 21 december 2026** · [Granskad kod i v93](https://github.com/JimmyKar/SvanteDex/tree/9d0780e) · [Förra granskningen](GRANSKNING-AKT-2.md)

**Mitt omdöme är att akt 2 nu tar ett rejält steg från Kanto.** Efter båten behöver barnen leta, minnas, styra och planera för att komma vidare. Den stulna kartbiten får en förklaring och en upplösning. Sam kan till och med hjälpa barnet vid dörren. Det ger vänskapen en betydelse som går att spela.

Jag kunde ta mig från båten till slutet och fortsätta från alla fem avbrott som tidigare ställde till det. Den största kvarvarande risken gäller sparningarna. Jag fick en äldre flik att skriva tillbaka ett tidigare läge. Jag kunde också få återläsningen av en stor säkerhetskopia att lämna testlagringen tom. **Jag skulle säkra de två fallen innan jag bygger ut världen igen.**

För familjen under tiden är mitt råd att ha samma tränare öppen på ett ställe i taget. Spara gärna en daterad kopia från föräldrarsidan och behåll den förra. Undvik att provläsa in filer på den iPad där barnens framsteg finns. Töm aldrig Safari för att försöka rätta ett spelfel.

## Vad som är testat

Allt spelades lokalt med påhittade tränare och isolerad lagring i Chromium via Playwright. Barnens sparningar och den publicerade appens lagring användes aldrig. Jag skiljer nedan på körda försök, vad som följer av koden och förslag som behöver prövas med barnen.

- Jag startade med en Kanto-mästare, åkte båt, valde Cyndaquil, följde alla åtta områden och Nattborgen, passerade de fyra nya momenten, vann de 27 obligatoriska striderna och avslutade festen. Därefter startade jag de tre fångstmötena för Ho-Oh, Lugia och Celebi direkt och spelade igenom frågorna.
- I genomspelningen använde jag ett förstärkt lag, kortade väntetider och styrde knappar med skript. Den visar att delarna hänger ihop. För svårigheten körde jag andra strider med normala nivåer. Jag mätte också tryckytor separat eftersom ett skript kan aktivera en knapp som ett finger inte når.
- Jag laddade om vid avbrott, provade två flikar, bytte land och testade gamla sparningar utan nya fält. Jag framkallade särskilda läs- och skrivfel. De visar vad som kan gå förlorat om ett fel inträffar. Testerna säger inget om hur ofta detta händer på iPad.
- Jag testade lokal offlinestart med riktig service worker och öppnade äventyr, sagor, album, hus, by, trädgård och Tillsammans. Köp av loftet bestod efter omladdning. Externa bilder och typsnitt ingick inte i kontrollen. Jag har inte hört svenska Safari-rösten eller observerat Svante och Selma spela.

## 1. Vad blev rättat sedan v88?

| Moment | Resultat i v93 |
|---|---|
| Sam, Rune och slutet | Från vinst mot Sam, Runes scen, Nattskuggans fall, klockan och soluppgången gick det att fortsätta. Sam lämnade tillbaka biten och borgen öppnades efter Rune. |
| Åtta ledare | Jag tog bort den senast vunna kartbiten ur åtta separata testsparningar. Alla fick tillbaka rätt bit utan ny strid eller extra vinstpengar. |
| Final med fungerande lagring | Från de tre sista avbrotten fick jag vardera en mantel, 300 mynt och tio bollar. Fortsättning mitt i festen gav noll extra. Efter omladdning återstod ingen väntande scen. |
| Första mästarvinsten | Direkt efter vinsten visade profilens lista 251 medan den tidigare listan i fliken fortfarande var 151. Båt och läsläxa fungerade. Vid navigering till faktasidan för nummer 155 visades Cyndaquil och båda listorna var 251. |
| Fiske och erfarenhet | Fiskeboken visade Morgonlandets tre platser. En annan tränares rekord från landet syntes. Stekt ris tog en lagmedlem från nivå 8 med 63 poäng till nivå 9 med 14 kvar. Samma interna nummer som en glad vän i Kanto gav fortfarande 7 poäng i stället för en oavsiktlig bonus. |
| Ord och uppdrag | Alla tre ordlistor innehåller nu A–Z. Ett uppdrag om Sentret godkändes när den nyfångade redan var Furret. Spelet gav 20 mynt och tre bollar. |
| Småfel i koden | Tidtabellen växlar timme vid 60 minuter. Kapitel 7 kräver Sams scen. Kartan visar stölden. Carl har särskilda råd för slutet. Returledarnas övre nivå är 75. |

De viktigaste rättningarna håller i vanliga spelflöden. Det som följer är kvarvarande fel och situationer där skydden fortfarande kan brista.

## 2. Sparsäkerhet

### Högsta prioritet · En misslyckad återläsning kan ta bort allt

**Återskapat med föräldrarsidans export- och importkod** i en fristående testvy. En normal kopia bevarade alla sju testnycklar exakt. Jag gjorde sedan en provkopia där Morgonlandets post var för stor för webbläsarens lagringsutrymme, cirka 5,5 miljoner fyllnadstecken. Efter bekräftelse kom ett riktigt kvotfel. I det försöket blev **noll av sju** nycklar kvar. Vilka poster som hinner skrivas beror på deras ordning i filen.

Även en fil med rätt appnamn och ett tomt dataobjekt erbjöds för bekräftelse trots att den saknade tränare. Jag bekräftade inte den filen. En vanlig export från spelet var långt mindre än stresstestet. Problemet gäller den som aktivt läser in och godkänner en kopia.

I [tranare.js, rad 727–740](tranare.js#L727-L740) raderas befintliga poster före första skrivningen. Validera version, tränarlista, sparformat och innehåll innan frågan visas. Stöd äldre kopior som saknar hela akt 2. Bevara en återställbar originalkopia tills den nya är verifierad. Om båda inte ryms säkert ska bytet avbrytas före radering. Ett felmeddelande efter radering räcker inte.

**Godkänt när** en trasig fil, fullt utrymme eller avbrott mitt i bytet lämnar ett komplett gammalt eller nytt läge efter omstart. Jämför båda barnens lag, lådor, inköp, stugor, album och okända fält.

### Högsta prioritet · Två flikar kan backa äventyret

**Återskapat med vanliga tryck.** Samma tränare stod vid stopp 1 i Bärskogen i båda flikarna. I A öppnade jag kistan. I B tryckte jag sedan på Områden och valde Färjestad.

| Sparat Bärskogen | Före | Efter A | Efter B |
|---|---:|---:|---:|
| Stopp | 1 | 2 | 1 |
| Kista 2 öppnad | Nej | Ja | Nej |
| Drycker | 5 | 6 | 5 |

I ett separat prov försvann även markeringen för hel karta efter Rune. Kistan går att öppna igen. Risken är större om barnet under tiden spelat länge. Jag har visat det här med **samma profil i samma webbläsare**. Två olika barn med egna profiler testades separat och ska fortsatt kunna spela oberoende.

[Äventyrets sparfunktion](aventyr.js#L316-L346) skriver hela den öppna kopian. Kontrollera per tränare och land att den fortfarande är aktuell. Bevaka ändringar från andra flikar och kontrollera igen när appen vaknar och precis före skrivning. Pausa en inaktuell flik och erbjud att läsa det senaste läget. Undvik att lägga ihop två saldon eller lag automatiskt.

### Hög prioritet · Skyddet vid start täcker för få lägen

- Med trasig JSON eller okänd version 3 för landet vid start fick jag ”Äventyret vilar” och originalet låg kvar. Ett äldre Kanto-läge i version 1 flyttades korrekt till version 2 med stopp 7, öppen kista, vunnen strid och lag kvar.
- Efter en lyckad start reste jag till Kanto. Jag lät enbart läsningen av Morgonlandet misslyckas vid återresan. Skrivning fungerade. Två märken blev noll. [Landbytet](aventyr.js#L331-L346) tolkar tomt läsresultat som första resa även om nyckeln inte gick att läsa.
- Den lagrade texten `null` i Kanto ersattes av ett nytt spel. Ett objekt med enbart `v` satt till 2 gav ett JavaScript-fel om `length`. Båda passerade första kontrollen.
- Med en oläsbar plånbok gav nästa intjäning en ny plånbok med tio mynt och tom inköpslista. Se [läsningen](tranare.js#L26) och [plånboken](tranare.js#L485-L490).

Skilj på nyckel som saknas, giltigt äldre läge och läsfel vid **varje** inläsning. Skapa bara nytt när nyckeln verkligen saknas. Kontrollera nödvändiga listor och fyll i frivilliga fält enligt respektive version. Behåll originaltexten vid osäkerhet. Stugan har redan ett användbart exempel där ett läsfel stoppar besöket.

### Hög prioritet · Finalen kan kvittera en delvis utdelad belöning

Jag lät en enda skrivning misslyckas vid soluppgången och lät övriga fungera. I ena försöket fick jag mynt och bollar men saknade manteln. I det andra fick jag mantel och bollar men inga 300 mynt. Efter omstart var `beats.lon` sann i båda fallen och spelet erbjöd ingen komplettering.

[Slutet](aventyr-nattborgen.js#L162-L171) skriver till flera nycklar och [plånboken](tranare.js#L490) döljer skrivfelet. Ge slutbelöningen ett beständigt kvitto i samma skrivning som mynten och manteln. Spara bollar och deras kvitto tillsammans i landet. Vid omstart ska bara återstående delar ges. Prova avbrott efter varje skrivning. Äldre sparningar utan kvitton behöver en egen bedömning så att redan utbetalda mynt inte dubbleras.

## 3. När barnet behöver hjälp

> **Åtgärdat i v99.** Alla fem raderna i tabellen nedan. Skolans räknesteg i del 5 också.

Här är det viktigare att prova en felvänd pil eller ett omtag än att spela perfekt. Den som trycker på hjälp måste kunna lita på den.

| Plats | Så fick jag fram felet | Förslag och nytt prov |
|---|---|---|
| **Bärskogen** | ”Visa mig” försvann och uppläsningen bad mig titta efter lysande bär. Webbläsaren visade exakt samma gröna skugga före och efter. Bärets röda del var bara 16 × 16 pixlar i en 56 × 56 stor knapp. | [De gamla bärreglerna](aventyr.css#L203-L207) påverkar också [Bärspåret](aventyr.css#L549-L555). Ge spårets bär egna regler och en tydlig ring som fungerar med minskad rörelse. Kontrollera den beräknade stilen före och efter hjälp. |
| **Lyktstaden** | Efter två missar fick jag hjälp på följden 6, 1, 3. Jag tryckte rätt på 6 och sedan ”Visa igen”. Efter visningen pekade hjälpen på 1. Spelet väntade på 6 och underkände den markerade lyktan. | [Visa igen](aventyr-lyktstaden.js#L131-L159) börjar om från noll. Släck ledtråden under uppspelning och räkna ut nästa rätta lykta när barnet får turen. Testa också att trycka under pausen efter ett felsvar. |
| **Virvelöarna** | Vänd vänstra pilen på mittenraden två gånger så att den pekar ner. Kör, välj ”Visa mig”, vänd den markerade mittpilen en gång och kör igen. Båten kraschar fortfarande. | [Rådet](aventyr-virvel.js#L122-L155) gäller ursprungsläget. Visa en lösning från aktuell bana eller erbjud ”Börja om med hjälp”. Kontrollera att upprepade råd alltid leder i mål. |
| **Virvelöarna** | Kör med fel väg och tryck omedelbart på Stigen. Kartan syns. Sedan dyker ”Oj!” upp. Efter Okej är man tillbaka i pusslet man just lämnade. | Avbryt pågående körning när barnet går ut. Lås dubbla starter under färden och kontrollera att rätt vy fortfarande är öppen före svar och omritning. Testa även med minskad rörelse. |
| **Brända tornet** | Jag tackade ja med noll bollar och svarade rätt. När jag återvände med tolv bollar var försöket redan förbrukat för dagen. | [Dagen markeras](aventyr-klocktornet.js#L84-L98) innan en boll kastas. Kontrollera saldot före frågan och räkna försöket vid första kastet. Erbjud vägen till Center direkt. |

Bärens mitt gick att trycka på i alla 480 slumpade omgångar, 160 på varje läsnivå. Jag såg alltså inget belägg för att blommorna skulle blockera bären. Det bekräftade felet är att den utlovade hjälpen inte syns.

**Isbron är förebilden.** Låneskridskorna tar bort ett köpkrav. Hjälpen räknar från barnets aktuella position, och jag nådde flaggan med tre råd. Jag löste även de längre sidospelen Isglidet, Strömmarna och tågväxlarna på tre läsnivåer vardera.

**Dörren är betydligt bättre.** På svår nivå kunde jag be Sam visa bokstäverna. Efter två fel pekade han på rätt ord och bara första försöket registrerades. Efter ”Gå tillbaka” och nytt besök räknades ett nytt svar på samma gåta. Det är en rimlig avgränsning om regeln är ett svar per besök. Om nivån ska mäta självständig läsning bör en upprepad, redan avslöjad lösning undantas.

## 4. En större upplevelse än Kanto?

### Det som nu gör skillnad

Kanto lär ut ett språk som barnen redan förstår. De känner igen stigen, gräset, kistorna, Center och tränarna. Morgonlandet kan därför bryta mönstret utan långa instruktioner. Bärspåret berättar något om Dimma, Lyktbron låter barnet tända staden och båten erbjuder ett riktigt vägval. Sam blir någon som hjälper till när det gäller. Det är de starkaste argumenten för en andra akt.

Det finns fortfarande tolv stopp per karta och tre obligatoriska strider på var och en av nio kartor. Efter några områden går det att gissa rytmen. Jag skulle behålla stoppens nummer och använda följder av barnets handlingar för att överraska. Den största möjligheten är att låta ett val på en plats märkas på en annan.

### Svante, 6 år

Vid fem obligatoriska moment talade kartan om vad som låg **efter** uppgiften. Bärspåret och Isbron lovade Center, Lyktbron en tränare, båten vatten och borgdörren en kista. Det kan få ett barn med ett trött lag att tro att en enda tryckning räcker till vila. [Karttexten](aventyr-karta.js#L165-L184) läser nästa vanliga stopp medan knappen först startar uppgiften.

Ge knappen en kort handling som går att läsa upp. Till exempel ”Hitta bären”, ”Tänd bron” eller ”Hjälp Sam öppna dörren”. Efteråt återgår knappen till ”Gå vidare”. Låt samma uppgift komma först hos Carl.

I en färdig testprofil med många sidospår kvar visade boken 30 rader, varav 26 öppna. [Högtalaren](aventyr-morgon.js#L708-L720) läser ihop alla öppna uppdrag. Ett litet första kort med en uppgift, en bild och ett eget öra vore mer användbart för Svante. Lägg resten under ”Fler saker att göra”. Låt ett färdigt slut få vara färdigt även om dagliga sysslor finns kvar.

### Selma, 9 år

Jag nådde skatten med sex tryck genom att vända startpilen neråt och pilarna längst till höger på nedersta och mellersta raden uppåt. Det gav 20 mynt och två bollar. Den som löser den korta vägen först får höra om kistan när överfarten redan är avklarad. Då går det inte att välja om på stigen. Det är lätt att uppfatta ett skickligt förstaförsök som en missad belöning.

Låt båten ligga kvar vid bryggan för en frivillig omväg efteråt. Den första överfarten öppnar alltid resan. Skatten kan bara delas ut en gång. En egen lösning med få drag är ett bättre skäl att återvända än fler dagliga krav. Ge gärna samma möjlighet till barn som passerade ön före v92.

### Hur svår är första ledaren?

Jag körde **240 korta provstrider mot Vera** i spelets stridsmotor. För varje startval provade jag fyra lag, 20 försök per lag. Alla började med full hälsa. Testet valde draget med högst styrka gånger typeffekt, utan drycker eller frivilliga byten. Väntetider kortades, slumpföljden var styrd och startnivåerna sattes direkt. Det här är en jämförelse av lag under lika villkor. Barnens verkliga vinstchans är okänd.

| Lag med startvän på nivå 8 | Chikorita | Cyndaquil | Totodile |
|---|---:|---:|---:|
| Bara startvännen | 0/20 | 0/20 | 0/20 |
| Plus Sentret och Pidgey på 7 | 0/20 | 0/20 | 0/20 |
| Plus Mareep och Pidgey på 7 | 20/20 | 20/20 | 20/20 |
| Fullt lag med bland andra Mareep på 9 | 20/20 | 20/20 | 20/20 |

**En enda lagkamrat gjorde stor skillnad.** Det är bra att artval spelar roll. Carl ger redan typråd. Efter två förluster skulle jag göra rådet mer konkret och låta Vera säga ”Leta efter Mareep i gräset här. Prova Blixt!” Barnet lär sig något som också hjälper i fyren. Behåll möjligheten att vinna med andra lag.

### Senare strider och ekonomi

Jag räknade också på den obligatoriska erfarenheten med två lagmedlemmar från nivå 5. Båda är alltid vakna. Den ena fäller alla motståndare, den andra får delad erfarenhet. Inga sidostrider, bonusar eller måltider ingår. Värdena gäller precis före respektive ledare.

| Plats | Först i laget | Lagkamrat | Motståndare som högst |
|---|---:|---:|---:|
| Färjestad | 8 | 7 | 11 |
| Bärskogen | 15 | 11 | 17 |
| Ruinerna | 23 | 17 | 23 |
| Lyktstaden | 30 | 22 | 28 |
| Klocktornet | 38 | 27 | 33 |
| Virvelöarna | 45 | 32 | 36 |
| Isgrottan | 52 | 37 | 44 |
| Stålberget | 60 | 42 | 50 |
| Borgen | 67 | 48 | 57 |

Kurvan gynnar den som låter en enda vän göra nästan allt. Att den vännen ligger tio nivåer över sista motståndaren betyder inte att hela finalen är lätt. Nattskuggan har fem lagmedlemmar. Prova ett frivilligt ledarmål där två egna vänner får hjälpa till. Jag skulle mäta hur ofta barnen faktiskt byter innan jag ändrar styrka eller erfarenhet.

Åtta områden ger 560 mynt i ordinarie tränar- och ledarvinster före borgen. Stugans alla byggen och möbler kostar tillsammans 615 från tomt förråd med den gemensamma rismattan. Fångster, brev och sidoaktiviteter ger också pengar. Gratis sängplatser och lånade skridskor är viktiga. Låt barnet välja ett sparmål i Stugan och visa ett enda förslag på hur de sista mynten kan tjänas.

## 5. Lärande, samling och återbesök

**Matte.** Den tidigare överträdelsen på steg 1 är rättad för själva talen och rätt svar. [Föräldrasidans nivåer](tranare.js#L193) och [skolans frågor](aventyr-morgon.js#L333-L345) stämmer ännu inte på steg 2 och 3. Steg 2 säger till 20 men kan ge 39 + 10. Steg 3 säger till 100 men kan ge 79 + 39. Felalternativen genereras separat och kan också ligga över gränsen. Testa största och minsta tal, svar och alternativ på varje steg. Låt gärna alla spel använda samma beskrivning av gränserna.

**Läsning och rörelse.** Lyktornas siffror är en förbättring för barn som har svårt att skilja färger. Låt ”Visa igen” också kunna säga siffrorna långsamt. Att minnas ett snabbt ljusmönster och att läsa en lång text är olika färdigheter. Ett barn som läser bra kan fortfarande vilja ha kortare mönster eller mer betänketid vid fiske.

**251.** Jag jämförde fångstplatser, specialkällor, utvecklingskedjor och Carls tips för de nio kombinationerna av startval. Inga nummer saknades i genomgången. Den räknar möjliga vägar och förutsätter att nödvändiga extra exemplar hämtas. Jag fångade inte varje art från början i nio spel.

- Under 30 simulerade dagar per startval i Morgonlandet fick jag varje gång åtta olika bebisar och de två andra startfamiljerna. Raikou, Entei och Suicune fångades under sammanlagt fem simulerade försöksdagar i en körning.
- Med 250 förberedda nummer fick jag ingen krans. Nummer 251 gav Celebi-kransen och en gratulation. Efter omladdning kom ingen ny gratulation.
- Tyrogue kan utvecklas till tre olika arter. Den som väljer en annan utveckling först och senare behöver en ny Tyrogue för Hitmontop får efter de tio första äggen vänta på slumpen. Med åtta lika sannolika bebisar är snittet åtta extra ägg, alltså 24 aktiva dagar. Efter åtta ägg är risken att fortfarande vänta ungefär 34 procent. Låt fritids erbjuda en önskad bebis efter den första kompletta omgången.

**Efter slutet.** Jag läste nio brev, vann returstrider mot alla åtta ledare och fick pokalen, provade en kusinstrid och reste mellan länderna. Jag provade gamla köp av båda rismattorna, gäster, loft, akvarium, odling över dygnsskifte, skörd och matning. Kantos lag, Mitt hus, fiskedata och den andra profilens stuga bestod i de kontrollerna. Ett brev som pekar mot just den här tränarens första saknade art skulle ge en naturlig början på nästa speltillfälle.

**iPad.** Nio kartor i tre storlekar, 768 × 1024, 820 × 1180 och 1024 × 768, gav 27 kontroller. Jag hittade inga blockerade knappmittpunkter, kartknappar mindre än 44 × 44, överlappande stopptexter eller horisontell rullning. Vid 768 × 1024 låg huvudknappens nederkant bara fyra pixlar från skärmens slut vid de nya momenten. Kontrollera Safari med synliga verktygsfält, hemskärmsläge och riktiga typsnitt innan den marginalen bedöms som säker.

## 6. Vad jag skulle göra härnäst

1. **Skydda återläsning och gamla flikar.** Börja med kopian. Gör sedan testet med kistan till ett återkommande prov. Kontrollera också läsfel vid landbyte, plånboken och avbrott mellan finalens skrivningar.
2. **Gör hjälpen pålitlig.** Rätta bären, lyktorna och båten var för sig. Kontrollera varje moment genom att först göra fel, be om hjälp och sedan följa rådet exakt. Skydda dagens försök i tornet.
3. *(Åtgärdat i v100, liksom skatten och äggvalet i punkt 4.)* **Gör nästa steg begripligt.** Säg vilket hinder som faktiskt väntar, läs ett uppdrag åt gången och håll skolans nivågränser. Låt Vera ge en lokal ledtråd efter upprepade förluster.
4. **Ge barnen en anledning att återvända.** Börja med skatten och ett äggval. Därefter skulle jag låta fyren synas från Stugan, använda ett tecken från Ruinerna i borgen och låta en ton från Klocktornet återkomma vid slutet. Gör allt detta frivilligt för gamla sparningar.

### Ett kort prov med barnen

Låt Svante spela med ljudet på utan muntliga instruktioner från en vuxen. Be honom visa vad som ska hända när han trycker på den gula knappen. Låt honom prova hjälp efter ett misstag. Anteckna exakt var han ber en vuxen ta över.

Låt Selma välja väg på Virvelöarna utan att nämna kistan. Fråga efteråt vilken väg hon skulle vilja prova en gång till och varför. Låt henne sedan välja nästa mål från Stugan eller boken.

Prova till sist på en separat testprofil att lägga ifrån sig iPaden mitt i en scen och återkomma nästa dag. Det viktigaste tecknet på att akt 2 fungerar är att båda kan hitta tillbaka till sitt eget mål och själva vill fortsätta.
