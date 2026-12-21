# Spelmekanik, upplevelse och svårighet (v100)

*Granskat 21 december 2026 på v100. Två ledartips rättades direkt i v101, se avsnitt 6.*

## Sammanfattning

**Det största problemet är att startvännen fastnar.** En Pokémon som är trött efter en strid får ingen erfarenhet. Den som står först i laget slåss först och blir oftast trött först, så den växer inte. I mina genomspelningar slutade Kanto med startvännen på nivå 9 i mitten av alla körningar, och den utvecklades aldrig två gånger. I Morgonlandet stannade den runt nivå 13. Jag kontrollerade regeln i appen: en Quilava som stred först och föll fick 0 erfarenhet, medan Ampharos som avslutade striden gick från nivå 48 till 50.

**Svårigheten kommer i stora toppar, inte jämnt.** Det mesta av akt 2 vinns på 0–2 förluster per område. Virvelöarna, Isgrottan och Stålberget sticker ut. Där behöver 7–36 % av körningarna 10 försök eller fler, beroende på hur barnet sätter ihop laget. I Kanto är toppen ännu större: Mästarön kräver i mitten 21–35 omstarter (rättat i v103, se avsnitt 2).

**En liten ändring löser det mesta.** Låt den som har stridit men blivit trött få en fjärdedel av erfarenheten. Då utvecklas startvännen i alla körningar, nästan ingen del av akt 2 kräver 10 försök, och slutstriden är fortfarande spännande. Ändringen tar inte bort några nivåer. Mästarön behövde mer, se avsnitt 2.

**Resten av mekaniken håller.** Stigen har inga dagsspärrar, en förlust kostar bara två steg, hjälpen i momenten fungerar och slutet går att fortsätta efter avbrott. Upplevelsen blir lite enformig av att alla områden har samma tolv stopp. Momenten och sidoplatserna i akt 2 bryter mönstret på ett bra sätt.

## Hur jag mätte

Jag kopierade stridsreglerna från `aventyr.js` och `aventyr-strid.js` till ett eget program och spelade igenom hela Kanto med Drakfjället och Mästarön, och hela Morgonlandet med Nattborgen. Varje rad bygger på 600 genomspelningar, 200 per startval.

Det simulerade barnet:

- går framåt på stigen
- försöker fånga nya arter och svarar rätt på 85 % av frågorna
- kämpar ibland mot vilda Pokémon som det inte fångar (barn B i 30 % av fallen, barn A aldrig)
- dricker en dryck när livet är under 30 %
- börjar om två steg bakåt efter en förlust, precis som i spelet

Jag provade två sorters barn:

- **Barn A** har startvännen först och resten i den ordning de fångades, och väljer alltid det starkaste draget.
- **Barn B** har startvännen först och sedan de fem starkaste, och trycker på ett slumpat drag.

Det här är modeller och inte barnen. Ris, Mitt hus, dagliga spår, extra träning på gamla områden och att byta ordning i laget finns inte med. Siffrorna visar var spelet är svårt och hur stora skillnaderna är, inte exakt hur det går för Svante och Selma.

**Kontrollera gärna en sak på iPaden:** öppna Laget i Kanto. Om startvännen ligger långt under de andra stämmer modellen.

## 1. Startvännen fastnar

`gainXp` i `aventyr-strid.js` hoppar över alla som har 0 liv. Ordningen leder till en ond cirkel:

1. Strider börjar alltid med den första pigga Pokémon i laget.
2. Om den ligger efter faller den innan den hinner fälla någon.
3. Då får den ingen erfarenhet och ligger ännu mer efter i nästa strid.
4. Efter en vinst får bara de pigga 30 % liv tillbaka, så den trötta startvännen står över resten av vägen till Center.

| Startvännen vid slutet | Kanto i dag | Morgonlandet i dag | Med en fjärdedel till den som föll |
|---|---:|---:|---:|
| Har utvecklats en gång | 31–34 % | 68–71 % | 100 % |
| Har utvecklats två gånger | 0 % | 11–17 % | 100 % |
| Nivå i mitten av körningarna | 9 | 13 | 45–48 |

Det här drabbar barnets favorit. Carl säger redan "Sätt den först i laget!" om en Pokémon passar mot motståndaren, men inget berättar att den som står först och faller inte växer.

**Förslag:**

1. Den som har varit med i striden och blivit trött får en fjärdedel av erfarenheten.
2. Säg det i striden, till exempel: "Cyndaquil vilar men lärde sig något!"
3. Ändringen ger bara mer erfarenhet. Inga nivåer försvinner, så den bryter inte regel 6 i CLAUDE.md.

## 2. Svårighet område för område

Tabellen visar förluster mot tränare och ledare tillsammans. "Mitten" är medianen, och "10+" är andelen körningar som behövde tio försök eller fler.

### Morgonlandet

| Område (högsta motståndare) | A i dag: mitten | A i dag: 10+ | B i dag: mitten | B i dag: 10+ | A med fix | B med fix |
|---|---:|---:|---:|---:|---:|---:|
| Färjestad (11) | 1 | 0 % | 2 | 0 % | 1 | 1 |
| Bärskogen (17) | 0 | 0 % | 1 | 0 % | 0 | 0 |
| Ruinerna (23) | 1 | 2 % | 1 | 0 % | 0 | 1 |
| Lyktstaden (28) | 1 | 0 % | 1 | 0 % | 0 | 0 |
| Klocktornet (33) | 2 | 1 % | 1 | 0 % | 1 | 0 |
| Virvelöarna (36) | 1 | 7 % | 3 | 15 % | 0 | 1 |
| Isgrottan (44) | 6 | 36 % | 4 | 18 % | 1 | 1 |
| Stålberget (50) | 2 | 18 % | 1 | 7 % | 1 | 1 |
| Nattborgen (57) | 1 | 6 % | 1 | 3 % | 1 | 1 |

Med fixen är andelen 10+ högst 1 % i alla områden.

- **Isgrottan är den brantaste trappan.** Tove ligger 8 nivåer över Nora, och hela hennes lag är is. Barn A förlorar där i mitten 6 gånger.
- **Virvelöarna** är svår med slumpade drag. Hela Noras lag är vatten, och det märks när barnet inte väljer elektriska attacker eller gräsattacker.
- **Startvalet spelar liten roll.** Totodile är något lättast. Skillnaden mellan startvännerna är mindre än skillnaden mellan barn A och B.

Utan fixen hjälper också det som en förälder kan säga: "Sätt den starkaste först." Barn som gör så förlorar i mitten 1–2 gånger per område.

### Kanto (det barnen spelar nu)

| | Drakfjället: mitten | Drakfjället: 10+ |
|---|---:|---:|
| A i dag | 9 | 46 % |
| Startvännen först, sedan de starkaste, bästa draget | 3 | 7 % |
| B i dag | 5 | 13 % |
| A med fix | 1 | 0 % |
| B med fix | 1 | 0 % |

**Rättelse (v103):** de första siffrorna för Mästarön var fel. Simuleringen räknade med två vakter och att barnet bara gick två steg bakåt. I spelet är det fyra vakter i rad före Farbror Danne, och turneringen börjar om från första vakten. Så här blir det med de riktiga reglerna. Siffrorna är hur många gånger turneringen börjar om innan barnet blir Mästare, i mitten av körningarna.

| Mästarön | A | Startvännen först, sedan de starkaste | B |
|---|---:|---:|---:|
| v101 och tidigare | 21 | 22 | 35 |
| v102 (en fjärdedel till den som föll) | 18 | 14 | 22 |
| v103 (taktikruta och Mästardryck) | 7 | 6 | 11 |

Med v103 tar striderna på ön omkring 20–35 minuter för den som blir Mästare, och laget hamnar runt nivå 90–100. Danne vinns på första försöket i bara 8–9 % av körningarna. Turneringen är alltså fortfarande en riktig utmaning, men den går att klara med taktik.

Mästarön var svårast i hela appen. Det beror på fyra saker:

1. Turneringen börjar om från första vakten vid varje förlust.
2. Bara de som är pigga får tillbaka liv mellan vakterna.
3. Vakterna räknas som vanliga tränare och slår därför hårdare än ledarna. Tränare har 1,35 i styrka och ledare 1,2.
4. Det är 24 motståndare i rad. Även ett lag på nivå 70 orkar inte hela vägen med bara 30 % liv tillbaka mellan vakterna.

Nivåerna är oförändrade i v103. I stället ser barnet nästa vakts Pokémon och väljer vem som börjar, och efter varje vakt gör en Mästardryck en valfri Pokémon helt pigg.

## 3. Avslutningen

- **Vägen till slutet är tydlig.** Kartan blir hel efter Stålberget, Kapten Sara kör till Nattborgen, och där väntar två skuggvakter, dörren med Unown-ordet och Nattskuggan.
- **Det går att fortsätta.** Varje del av slutet sparas med en egen flagga och går att fortsätta efter ett avbrott (`pending()` i `aventyr-fortsatt.js`).
- **Slutet är lagom långt.** Nattborgen och slutscenerna har 13 rutor med omkring 300 ord, och allt läses upp.
- **Slutstriden är spännande men rättvis.** Med fixen vinns den på första försöket i 25–28 % av körningarna och i mitten efter 1 förlust. I dag är det 10–11 % på första försöket, och 6 % av körningarna med barn A behöver 10 försök eller fler.
- **Ett tips saknas.** Efter två förluster mot Nattskuggan kommer inget tips, eftersom `natt` saknas i ledartipsen. Sam kan viska: "Kamp och mark är bra mot Nattskuggans mörker!"
- **Efterspelet är fint.** Ho-Oh, Lugia, Celebi, de tre hundarna och ledarna som kämpar igen på nivå 65–75 ger skäl att fortsätta.
- **Hjälparna kan göra efterspelet för lätt.** De går med på sin nivå från Kanto. En Charizard på nivå 80 gör returmatcherna enkla. Det kan vara helt okej som belöning, men värt att veta.

## 4. Mekaniken i övrigt

**Det som fungerar**

- **Ingen dagsspärr på huvudvägen.** Akt 2 kan spelas i den takt barnet vill. De dagliga sakerna (läxor, ägg, tävlingar, kapitel) ger skäl att komma tillbaka utan att stoppa berättelsen.
- **En förlust kostar lite.** Laget vilar och barnet går två steg tillbaka. Alla strider går därför att vinna till slut, eftersom laget växer för varje försök.
- **Erfarenheten hjälper den som ligger efter.** En motståndare ger 7 × sin nivå, och det behövs 8 × den egna nivån för att gå upp. Den som ligger efter kommer ikapp snabbt, så länge den inte faller.
- **Fånga med frågor** passar barnen bra. Läsnivån anpassar sig, och Center fyller på till minst 3 bollar.
- **Ljuset på Stålberget** stoppar nästan aldrig någon. En elektrisk Pokémon eller en eld-Pokémon räcker, och startvalet Cyndaquil gör det redan.

**Det som skaver**

- **Att träna straffas.** Den som förlorar en frivillig strid mot en vild Pokémon flyttas också två steg bakåt. Det gör det dumt att träna, fast det är det som hjälper. Låt laget vila på samma ställe i stället.
- **Strider har bara två attacker per Pokémon.** Det räcker för en sexåring. För en nioåring blir det lite tunt efter 17 områden. Typvalet är det enda riktiga beslutet, så Carls tips och "Det var superbra!" bär mycket.
- **En trött Pokémon syns dåligt.** Den blir stående på 0 liv efter en vinst. Barnet märker det först när en annan Pokémon börjar nästa strid.

## 5. Upplevelsen

- **Berättelsen har en tydlig båge:** den stulna kartbiten, Kapten Dimmas vändning, Sam som ångrar sig, natten och slutligen Nattväktaren. Det känns större än Kanto.
- **Momenten på stigen** (bär, lyktbro, is, båt, dörr) är korta och har hjälp. Efter v100 säger knappen vad som ska göras.
- **Alla områden ser likadana ut.** De nio platserna i Morgonlandet använder samma ritning med tolv stopp (`LAYOUT_A`, ibland spegelvänd). Sidoplatserna och färgerna gör skillnad, men den femte gången känns stigen bekant. En annan ritning för Isgrottan och Nattborgen skulle märkas.
- **Texterna är korta.** De flesta rutor har under 40 ord, och den längsta har 51 ord. Det fungerar med uppläsning.
- **Två förluster i rad märks.** Det är där ledartipset nu kommer in. Efter fem förluster skulle en vuxenröst behövas mer än ett tips. Farmor Lotta kan säga: "Ska vi träna lite tillsammans?" och peka på gräset.

## 6. Rättat direkt (v101)

Tre av ledartipsen från v100 stämde inte med spelets typtabell:

- **Holger:** tipset sa att kamp är bra mot hans lag. Kamp gör i snitt bara 0,7 i skada mot laget, eftersom kamp inte är superbra mot vanliga Pokémon i SvanteDex. Nu säger han att Mörker och Spöke är bra mot Hypno och Girafarig, och att man ska träna och sätta den starkaste först.
- **Tove:** tipset nämnde eld först. Nu är kamp och stål bäst, och eld och sten fungerar också.
- **Linh:** hennes tips pekade på en brygga som inte finns i Lyktstaden. Det pekar nu på hamnen i Färjestad eller en sten-Pokémon från Ruinerna.

## 7. Förslag i ordning

1. *(Gjort i v102.)* **Ge en fjärdedel av erfarenheten till den som föll.** Det är den största vinsten och den minsta ändringen: några rader i `gainXp`, plus en text.
2. *(Gjort i v103.)* **Låt en vild förlust ske på samma ställe.** Barnet ska inte flyttas bakåt för att det tränade.
3. *(Gjort i v103.)* **Lägg till ett tips från Sam vid Nattborgen** efter två förluster.
4. *(Gjort i v103 med taktikruta och Mästardryck, utan lägre nivåer.)* **Mjuka upp Mästarön:**
   - räkna vakterna som ledare (styrka 1,2)
   - eller låt laget få tillbaka hälften av livet mellan vakterna
   - mät hur det går för barnen innan du gör mer
5. *(Gjort i v103.)* **Visa trötta Pokémon på kartan,** till exempel en liten "zzz" vid Laget, och säg "Gå till Center" när den första i laget är trött.
6. *(Gjort i v103.)* **Ge Isgrottan och Nattborgen en egen ritning** för stigen.

## Ett prov med barnen

1. **Titta i Laget** i Kanto och Morgonlandet. Hur långt efter ligger startvännen?
2. **Låt Svante spela en ledarstrid utan hjälp.** Väljer han attack efter färg, eller trycker han på den första knappen?
3. **Räkna försöken** vid Drakfjället, Mästarön och Isgrottan. Fler än fem försök utan att laget växer märkbart betyder att förslag 1 behövs.

## Uppföljning v105: erfarenhetstrappan

Trappan var linjär: 8 × nivå till nästa nivå, och en motståndare gav 7 × sin nivå. Det betydde ungefär en fälld motståndare per nivå på alla nivåer, och laget kunde nå nivå 85–100 genom att slåss mot vakterna om och om igen. I v105 är trappan brantare från nivå 30, och mycket svagare motståndare ger mindre. Mästarön fick två Mästardrycker, och de pigga blir helt pigga mellan vakterna, så att turneringen går att klara på nivå 70–80 med taktik. Simulerat: 6–9 omstarter och 35–42 minuters strid för barn som väljer bra drag, och omkring 20 omstarter för barn som trycker på måfå.
