# SvanteDex

En Pokédex med spel för Svante (6 år) och Selma (9 år) på iPad. Allt är på enkel svenska, och mycket kan läsas upp.

**Appen:** https://jimmykar.github.io/SvanteDex/. Öppna den i Safari och välj Dela → Lägg till på hemskärmen.

> **Senast uppdaterad den 26 december 2026** (v128). **Nytt i v128:** akt 3 är helt klar, med album, bok, möbler, kläder och belöning för alla 386. Granskningen finns i `GRANSKNING-AKT-3.md`. **Nytt i v127:** fotoautomat och rosetter till Pokémon. **Nytt i v126:** Modehuset med 99 nya plagg, och hår, skor och saker i handen går att färga. **Nytt i v125:** garderoben har Färgverkstad, Rita ett märke och Outfits, för att Selma tyckte att den var tråkig. Föräldern ville inte ha någon modeshow (PLAN.md, Plan 25). **Akt 3, Väderlandet, är hel:** åtta områden, Himmelstornet, slutet och Stjärnkikaren med de tio legendariska. Öppen för den som har klarat akt 2. Alla Pokémon 252–386 går att få. **Nästa:** låt barnen spela och berätta vad som är roligt, för svårt eller för lätt. Sedan album, kläder, möbler, kapitelbok och en granskning av akt 3 (PLAN.md, Plan 24, steg 9). Senaste granskningen: [GRANSKNING-HELA-SPELET-V108.md](GRANSKNING-HELA-SPELET-V108.md).

---

## Fortsätta bygga i en ny session

1. Starta en ny chatt med repot `JimmyKar/SvanteDex`.
2. Skriv till exempel: *"Fortsätt bygga SvanteDex. Läs CLAUDE.md, README.md och PLAN.md först."*
3. **CLAUDE.md** innehåller reglerna som skyddar barnens sparade framsteg. Läs den alltid först.
4. **PLAN.md** innehåller allt som har byggts, steg för steg, och idéer för nästa steg.
5. Efter varje ändring: höj `APP` i `sw.js`, testa med en gammal sparning, uppdatera README.md och PLAN.md och spara till GitHub.

---

## Vad som finns i appen

### Uppslagsverket
- Alla **151 Pokémon** från första generationen, med bild, fakta, styrkor och utveckling.
- Lättlästa texter. **Läs högt** markerar varje ord, och man kan trycka på ett ord för att höra det.
- Sök, filter på typ, favoriter och en samling med de Pokémon man har sett ("Du har sett 37 av 151").
- **Fångade Pokémon** (v107) får en röd-vit boll på kortet (över stjärnan för sett). Filtren **Fångade** och **Inte fångat än** och texten "fångat 12" under rubriken. Uppgiften läses från äventyrets `caught` i både Kanto och Morgonlandet (`readCaught` i `app.js`, bara läsning) och uppdateras när man går tillbaka till startsidan.
- **Var finns den?** visar var Pokémon går att fånga i äventyret.

### Tränare, mynt och byar
- Varje barn har en **egen tränare** med namn, utseende och läsnivå, och egna framsteg.
- **Mynt** fås i äventyret (utan tak) och i minispelen (högst 50 per dag).
- **Garderoben** (flikar i Byn, `garderob.js`): **Färga** om kläder man har, med 20 gratis färger och 8 specialfärger som köps en gång (guld, natthimmel, regnbåge med flera). **Rita** ett eget märke på 12 × 12 rutor som sitter på tröjan i hela spelet. **Outfits**: spara upp till 12 hela klädbyten med egna namn, eller blanda fram något tokigt.
- **Modehuset** (första fliken i affären, öppet från början, `klader.js`): 99 plagg att köpa: klänningar, kjolar, hängselbyxor, frisyrer, ögon, ansiktsmålning, skor, smycken, saker i handen, vingar och dräkter (pirat, riddare, rymd och åtta efter Pokémon-typ). Fem ögon och fräknar är gratis för alla. Fyra belöningar ges för 1, 3, 5 och 8 märken i Väderlandet.
- **Fotoautomaten** (`foto.js`, fliken Foto i Byn): en remsa med tre bilder och olika miner. Barnet väljer bakgrund, en fångad Pokémon och om syskonet är med. Några bakgrunder låses upp i äventyret. 20 remsor får plats i albumet.
- **Rosetter** (fliken Rosetter): en liten sak på en Pokémon, bara för den som har klarat något särskilt: alla sju märken, alla sorter hos Lillemor, Mästare, alla 151, morgonen räddad, vädret räddat och alla 386. Syns på kartan, i laget, i Mitt hus, i spegeln och på fotona.
- **Väderboden** i Byn (syns när Väderlandet är öppet): nio plagg och åtta möbler därifrån. Varje märke i Väderlandet ger nya varor.
- **Boken Resan till Väderlandet** (`berattelser.js`): nio kapitel, ett om dagen och bara så långt som barnet har kommit. Sista kapitlet ger Brevet i ram.
- **Alla 386:** Stjärnkappan, Den stora bokpokalen och 386 mynt, en gång (`party386` i `aventyr-karta.js`).
- **Sju byar** med kläder, frisyrer, hårfärger, möbler och en lyxsak var: Lövbyn, Strandbyn, Grottbyn, Eldbyn, Snöbyn, Molnbyn och Spökbyn.
- I **garderoben** byter man kläder, frisyr och hårfärg, och väljer en följeslagare.
- **Hemliga belöningar:** Mästarkeps, Pikachu-gul tröja, Skuggcape, Glödhatt, Fiskehatt, Stjärnmästarkeps, Mew-kronan, Celebi-kransen, Tomteluvan (julklapp), Trädgårdshatten, Carls labbrock, Bananhatten, Drakhuvan, Drakvingarna och Mästarmanteln.

### Äventyret
- Man väljer **Bulbasaur, Charmander eller Squirtle** och går stigen genom **sju områden**: Skogen, Stranden, Grottan, Vulkanen, Snöberget, Himlaskogen och Spökskogen.
- Man fångar Pokémon genom att läsa och svara rätt. **Var tredje fråga är en räknefråga.**
- Strider mot tränare och ledare. **Sju märken.**
- **Mörka djupet:** en hemlighet i Grottan, där man måste kämpa sig ut. Där finns också Mewtwo, bakom den hemliga dörren efter fem märken.
- **Safariparken** (från Områden, efter två märken): inga strider, egna safaribollar.
- **Ungefär 20 sidostigar** med släkt och vänner. Några exempel: Farmor Lottas trädkoja, Pikachu-spåret med kusin Hugo, Snorlax, Kapten Saras båt till Lapras, Farfar Stefans fossiler, kristallspåret, Varma källan med Moster Signe, Hannes typpussel, Igloon, Pulkabacken, Luftballongen med Morfar Anders, Fågelholken, Hemsökta huset, Lyktspåret, Bikupan, Sandslottet, Gruvvagnen, Lavastenarna, Regnbågsbron och Månskensgläntan (bara på kvällen).
- **Fiske** på fyra platser: Bäcken, Havet (Fiskar-Fabbe), Underjordiska sjön och Isfisket.
  - Fiskskuggor visar hur ovanlig fisken är.
  - Spöna blir bättre efter 10 och 25 fiskar.
  - Varje fisk vägs, och rekordfisken sparas.
  - I fiskeboken finns Fabbes utmaningar och en fisketävling mellan syskonen.
  - På kvällen nappar andra fiskar.
- **Varje dag:** glittrande gräs med en ovanlig Pokémon och Morfar Anders Dagens spår.
- **Kvälls-Pokémon** efter klockan 18.
- **Alla 151 går att fånga.** Den som har alla får en fest och Mew-kronan.
- **Alla 251.** När du har fångat alla i Kanto och Morgonlandet blir det fest på kartan. Du får Celebi-kransen i garderoben. Alla 251 går att fånga med en enda tränare, vilken startpokémon man än väljer (testat med ett skript som räknar alla vägar). Professor Carls tips visar var varje Pokémon finns.
- **Erfarenhetstrappan** (`xpNeed` i `regler.js`, v105): 8 × nivå till nästa nivå upp till nivå 30, sedan gradvis brantare. Nivå 50 kräver 600, nivå 70 kräver 1 120 och nivå 100 kräver 2 200. En motståndare ger 7 × sin nivå, men mot en motståndare mer än 5 nivåer under blir det gradvis mindre, ner till en fjärdedel vid 20 nivåer under (`weakXp`).
- **Erfarenhet i strid:** den som fäller motståndaren får full erfarenhet och de andra pigga i laget hälften. Den som har varit ute i striden men blivit trött får en fjärdedel ("vilar, men lärde sig ändå lite!"). Den förblir trött tills den vilar, även om den går upp i nivå eller utvecklas.
- **Göra Pokémon pigga igen:**
  - **Center** på stigen: där blir hela laget pigga, och man får minst tre stjärnbollar. Efteråt kan man trycka på Center (Vila här) igen när man vill.
  - **Dryck:** ge den under **Laget** eller i en strid, både mot tränare och vilda Pokémon.
  - **Vila i lådan** ger tillbaka lite liv i taget. Tryck på **Vila** under Laget. Efter fem minuter eller fem avslutade strider i samma land är din Pokémon helt pigg. Det som går fortast gäller. Vinster och förluster räknas. Att springa iväg räknas inte.
  - Klockan går även när appen är stängd. Lådan visar liv, tid och strider kvar. Tryck på högtalaren för att höra hur det går. Du kan välja **Ta med** tidigare om det finns plats i laget. Då får din Pokémon behålla det liv den hunnit få.
  - Samma regler gäller alla tränare i Kanto och Morgonlandet. Pokémon som redan låg i lådan före v95 är helt utvilade.
  - **Varma källan** i Vulkanen gör hela laget piggt.
  - Om alla i laget blir trötta mot en tränare eller ledare går man två steg tillbaka och alla blir pigga. Mot en vild Pokémon vilar laget på samma ställe, så att det inte straffas att träna.
  - **Lådan** under Laget kan sorteras med knapparna I ordning (som de kom dit), Nyast, Starkast, Nummer och Typ. Valet gäller tills sidan laddas om och ändrar inte sparningen.
  - **Trötta Pokémon** syns som "zzz" och ett antal på Laget-knappen. När den första i laget är trött säger en röd rad på kartan att man kan vila på Center, ge en dryck eller sätta en pigg Pokémon först.
- **Det hemliga pusslet** (öppnar Drakfjället, som byggs nu): 9 pusselbitar.
  - När ett områdes ledare är besegrad glittrar en bit nära en speciell plats: Trädkojan i Skogen, Sandslottet på Stranden, Kristallspåret i Grottan, Varma källan i Vulkanen, Igloon på Snöberget, Fågelholken i Himlaskogen och Hemsökta huset i Spökskogen.
  - En bit finns i Grottan när man har tagit sig ut ur Mörka djupet, och en hos Lillemor efter första skörden.
  - Professor Carls tips (`puzzleHint`) säger var en glittrande bit finns. Om ingen glittrar än berättar han hur man får fram nästa: skörda hos Lillemor, ta sig ut ur Mörka djupet eller besegra ledaren i området.
  - Man tar en bit genom att lösa en gåta som passar läsnivån. Carl tipsar om var nästa bit finns.
  - Knappen **Pusslet** på kartan öppnar pusselramen. Där trycker man på en bit och sedan på rutan med samma bild.
  - När alla bitar ligger på plats visas bilden och namnet **Drakfjället**. Området öppnas när alla sju märken också är klara.
- **Drakfjället** (hemligt åttonde område, nivå 32–38):
  - Det syns under Områden först när pusslet är klart. Fram till dess står det "En hemlig plats" under Var finns den? i SvanteDex.
  - **Morbror Olof** möter barnet första gången. Han har kort brunt hår (nästan inget) och mustasch.
  - Det finns två tränare, Klättraren Måns och Drakvännen Kim, och ledaren **Drakledaren Embla**, som ger **Drakmärket**, det åttonde märket.
  - **Dratini, Dragonair, Dragonite och Aerodactyl** finns bara här. Den som redan har fångat dem behåller dem. Luftballongen i Himlaskogen ger nu en Pidgeot.
  - "Alla märken" betyder fortfarande de sju vanliga. Räknaren på kartan visar 7 tills Drakfjället är öppet och därefter 8.
  - **Vattenfallet:** man fiskar Magikarp, Goldeen, Seadra, Gyarados och Dratini, och på kvällen kan Dragonair nappa.
  - **Fossilklippan:** man gräver med Morbror Olof, hittar en bärnsten och väcker Aerodactyl (nivå 34).
  - **Drakboet:** man tar hand om ett drakägg och värmer det en gång om dagen. Efter tre dagar kläcks en Dratini (nivå 20).
  - Kartan har berg, moln och ett vattenfall.
  - **Molnen:** när Embla är besegrad flyger en Dragonite upp barnet ovanför molnen. Där finns tre toppar, och varje fågel följer med när man har klarat tre uppgifter (nivå 50):
    - **Istoppen** med Articuno: gåtor om is och kyla som följer läsnivån.
    - **Åsktoppen** med Zapdos: räkna blixtar efter räknesteget.
    - **Eldtoppen** med Moltres: vilken typ är stark mot vad?
  - **Articuno, Zapdos och Moltres** finns nu bara här och är borta från Stranden, Snöberget, Himlaskogen och Vulkanen.
  - **Belöningar:** **Drakhuvan** för Drakmärket och **Drakvingarna** när alla tre fåglarna har följt med.
  - **Albumet** har en åttonde sida med 8 märken. Den heter "Hemligt" tills pusslet är klart och sedan "Drakfjället".
  - Det finns en saga, "Morbror Olof och drakägget".
  - Carl påminner om att värma drakägget och om att flyga upp till Molnen.
- **Mästarön** (slutet på akt 1): öppnas med alla åtta märken och minst **120 fångade** av de 151 (v108, `NEED_CAUGHT` i `aventyr-mastar.js`). Kortet under Områden visar hur många som fattas, och Kapten Sara och Carl säger det också. Den som redan har varit på ön (`extra.master.visited`) eller är Mästare stängs aldrig ute.
  - Första gången kör **Kapten Sara** dit med båten.
  - **Träningsstranden** har vilda Pokémon från nivå 47. Sedan kommer ett Center.
  - **Turneringen** består av fyra Mästarvakter i rad: Saga, Alicia, Luna och Embla med nya lag på nivå 52–56. Sist kommer **Mästaren Farbror Danne** (lång, kort brunt hår och svarta glasögon) med Alakazam, Machamp, Snorlax, Gyarados, Charizard och Mew på nivå 58–62.
  - Nivåerna är fasta. **Före varje vakt** visas vaktens Pokémon och typer och vilka typer som är bäst, och barnet väljer vem som börjar (stjärna för den som är bra mot dem). **Efter varje vunnen vakt** blir de som orkade helt pigga, och barnet får två **Mästardrycker** som gör en valfri Pokémon helt pigg, även en trött. Blir hela laget trött i turneringen börjar den om från första vakten, men man tappar inget annat.
  - Vinnaren får titeln "Mästare" på tränarkortet, **Mästarmanteln**, **Mästarpokalen** (en möbel) och ett lag i **Mästarhallen** med datum.
  - Första gången firar alla från spelet, och sedan visar Professor Carl en karta med skuggor av nya Pokémon: **"Slut på akt 1. Fortsättning följer!"**
  - Turneringen går att göra om. Mästarhallen kan visa slutet igen.
- **Professor Carl** ger tips via lampknappen.

### Akt 2: Morgonlandet (se PLAN.md Plan 23)
- **Öppnas** för den som är Mästare: kortet **Morgonlandet** finns under Områden. Kapten Sara kör båten dit och hem igen.
- **Eget äventyr:** man börjar om med Chikorita, Cyndaquil eller Totodile. Lag, låda, bollar, drycker, märken och områden sparas för sig (`svantedex-p<id>-morgon`), så att allt i Kanto ligger kvar orört. Mynt, kläder och SvanteDex är gemensamma.
- **Välkomsten:** Farmor Lotta och Farfar Stefan tar emot i Färjestad, visar sin sönderrivna karta (åtta bitar) och berättar att Morgonklockan har tystnat.
- **Färjestad** (område 1, nivå 3–9): nya vilda Pokémon (och andra på kvällen), Seglaren Mia, Fiskarpojken Kalle och **Vindledaren Vera** som ger Vindmärket och den första kartbiten.
- **Kartan** (knappen på stigen) visar vilka kartbitar man har.
- **Stugan** finns vid Laget i Färjestad. Bjud in två vänner från Morgonlandet eller bland hjälparna. Veranda och loft ger plats för två till. Möblera med rismatta, hängmatta, tågbana, stjärnkikare och lyktor. Lyktor och rismatta kan användas i båda husen. Varje vän får en kudde med sin första bokstav.
  - **Bygg** ett akvarium för 65 mynt. Det visar fiskar från Morgonlandets fiskebok med namn, antal och rekordvikt. Trädgården kostar 50 mynt. Så gratis, vattna två olika dagar, skörda tre drakfrukter och dela med vännerna i stugan.
- **Sidospår i Färjestad:**
  - **Willys:** fem stjärnbollar (20 mynt), en dryck (8 mynt) eller drakfruktsjuice (15 mynt, hela laget blir piggt).
  - **Skolan:** en läxa om dagen med tre frågor. Fröken Anna har läsläxor (läs texten och gissa vilken Pokémon det är) och fröken Sara räkneläxor, varannan dag. Svårigheten följer läs- och räknestegen. Ger mynt och stjärnbollar.
  - **Lotta och Stefan:** Dagens uppdrag, att fånga en viss Pokémon som är lätt att hitta. Knappen syns på kartan i alla områden (v117), och Pokémon väljs helst från området där man frågar. Ger 20 mynt och 3 stjärnbollar. Det räknas även om man hinner utveckla den fångade Pokémon innan man kommer tillbaka.
  - **Hamnen:** fiske med havets Pokémon (Remoraid, Chinchou, Qwilfish, Corsola, Mantine …). Fiskeboken i Morgonlandet är egen: den visar bara Morgonlandets tre fiskeplatser (med fiskar som bara nappar på kvällen), rekord och fisketävling från Morgonlandet, och utmaningen gäller alla tre platserna.
  - **Fyren:** efter den läskiga kvällen är fyren släckt. Fyrvaktaren Gösta behöver en Pokémon av typen Elektrisk (till exempel Mareep) för att tända den igen.
- **Uppdragsboken** (knappen Uppdrag) visar först ett gult kort med **Nästa steg** (`nextGoal()` i `aventyr-morgon.js`: momentet på stigen, berättelsen som väntar, ledaren, kartbitarna eller Nattborgen) som läses upp automatiskt. Under "Fler saker att göra" finns dagens läxa, dagens uppdrag, ägget, insektstävlingen (på tävlingsdagar), fyren, kartan och resten, öppna först. Siffran på knappen visar hur många som är kvar.
- **Läsfrågor när man fångar** (v109): varje Pokémon har en lätt och en svår fråga i `fragor.js`. Lässteg 0–1 får mest den lätta, där svaret är omformulerat. Steg 2 får mest den svåra, och steg 3–4 den svåra, där man måste förstå eller dra en slutsats. "Vem handlar det om?" och en typfråga utan svaret i texten kommer ibland. Samma läsfråga ställs inte två gånger om samma vilda Pokémon. Var tredje fråga är matte, och från mattesteg 2 är ungefär var tredje av dem i två led. Läsläxan i Skolan använder samma läsfrågor.
- **Den gula knappen** säger vad momentet på stigen är (`label` i `MO_BLOCK`, till exempel "Hitta bären"), och texten under kartan (`hint`) berättar vad som har hänt. Carl säger samma sak först i sina tips.
- **Ledartips:** efter två förluster mot samma ledare i Morgonlandet ger ledaren ett konkret tips om vilken typ som hjälper (Vera: Mareep i gräset och Blixt). I Nattborgen viskar Sam tipset. Räknas i `extra.forlust`.
- **Kluriga ledare** (v111): ledarna i Morgonlandet byter Pokémon en gång när barnet har övertag och dricker en dryck en gång. Båda kostar deras tur. Efter två förluster mot samma ledare gör hen inget av det. Gäller inte när ledarna kämpar igen efter slutet.
- **Motståndare som passar laget** (v115): är laget starkt och jämnt höjs tränarna och ledarna på stigen i Morgonlandet, högst 20 nivåer (`matchLift` i `regler.js`). Nivån blir aldrig lägre än i `MORGON`. Den låses vid första mötet (`extra.niva`), så det lönar sig att träna. Från andra förlusten mot en ledare sjunker höjningen med tre nivåer per förlust. De vilda ändras inte.
- **Lilla båten** på Virvelöarna ligger kvar vid bryggan tills skattkistan är tagen, så man kan styra en gång till längs den nedre raden.
- **Önska ett ägg:** när alla åtta bebisar har kläckts en gång frågar Per-Arne vilken bebis nästa ägg ska bli (eller "Överraska mig"). Sparas i `extra.agg.want` tills ägget kläcks.
- **Efter Vera:** en kort läskig scen när fyren slocknar och någon med gula ögon står på klipporna. Sedan varm choklad med Lotta och Stefan.
- **Bärskogen** (område 2, nivå 9–15): insekter och gräs-Pokémon, på kvällen även Gastly och Murkrow. Lysande ögon blinkar i buskarna.
  - **Bärspåret** (på stigen, stopp 5): Kapten Dimma har tappat bär. Barnet hittar och trycker på alla bären (5–7 efter läsnivån; på mellan och svår finns blommor som inte är bär). ”Visa mig” ska få bären att lysa, men markeringen syns inte i Chromium. Spåret leder till Dimmas gömma i en stubbe med 2 drycker.
  - **Kapten Dimma** visar sig första gången: en sömnig figur i nattmössa och pyjamas som har plockat alla bär.
  - **Fritids:** Adde och Per-Arne ger ett Pokémon-ägg. Man värmer det en gång om dagen, och efter tre dagar kläcks en bebis (Pichu, Cleffa, Igglybuff, Togepi, Tyrogue, Smoochum, Elekid eller Magby, alla olika). När alla bebisar är kläckta finns ägg med de startpokémon man inte valde, och sedan kan man få fler ägg om man vill (till exempel en ny Tyrogue för en annan utveckling). Man kan också leka kurragömma en gång om dagen (10 mynt).
  - **Loppis:** tre begagnade saker varje dag (två kläder eller frisyrer och en möbel) till halva priset.
  - **Insektstävlingen** (tisdag, torsdag och lördag): fånga en insekt. Ovanliga och starka ger fler poäng. Man tävlar mot Tim och Lisa om mynt och stjärnbollar.
  - **Den gamla stenen:** Celebis helgedom. Efter slutet på akt 2 lyser den, och Celebi kan fångas.
  - **Skogsledaren Ivar** ger Skogsmärket och kartbit nummer två, och berättar att Kapten Dimma har setts med någon i svart kappa.
- **Hjälpare:** efter första märket hämtar Kapten Sara upp till tre gamla Pokémon från Kanto. De kämpar inte, men syns bredvid tränaren, hjälper till i sidospår (en elektrisk hjälpare kan tända fyren, en stark kan lyfta stenen i Ruinerna) och hittar en liten present varje dag. Man byter hjälpare hos Lotta och Stefan. Kanto ändras inte.
- **Ruinerna** (område 3, nivå 15–21): Unown, Natu, Geodude, Phanpy, Smeargle med flera, och Misdreavus på kvällen.
  - **Jättestenen:** en sten spärrar stigen. **Store starke Macke** lyfter den om man räknar två tal med honom (eller direkt om man har en stark hjälpare, till exempel Machamp eller Snorlax).
  - **Unown-väggen:** en gång om dagen lägger man tre ord med Unown-bokstäver efter en ledtråd (lätta, mellan eller svåra ord efter läsnivån; på svår nivå syns inga bokstäver under). Första gången lyser väggen och skriver AKTA NATTEN. Bokstäverna samlas, och alla 26 går att hitta på varje läsnivå (ord som QUIZ, WOK, ZOO och TAXI).
  - **Kammaren under Ruinerna** öppnas med 12 olika Unown-bokstäver: en målning av en ensam nattväktare, och en Larvitar som sover där.
  - **Stenledaren Greta** ger Stenmärket och kartbit tre, och berättar om nattväktaren som försvann för hundra år sedan.
- **Lyktstaden** (område 4, nivå 20–26), en blinkning till Vietnam: lyktor som gungar över kartan, eld-Pokémon i gränderna och på kvällen Houndour, Murkrow och Misdreavus.
  - **Lyktbron** (på stigen, stopp 3): bron över kanalen är mörk. Barnet tänder lyktorna i samma ordning som de blinkar (en eller två korta omgångar). Lyktorna har nummer, "Visa igen" är gratis (följden börjar om) och efter två missar har nästa rätta lykta en gul ring, även efter "Visa igen". Samma hjälp finns nu i lyktfesten.
  - **Flytande marknaden:** stekt ris (20 mynt: hela laget blir pigga och får lite erfarenhet) och drakfruktsjuice (15 mynt). Varje dag finns också ett **drakfruktsfrö** (det första gratis, sedan 10 mynt) som hamnar hos Lillemor i Kanto (`extra.dfro` = dagen).
  - **Lotte Mart:** varuhus med rulltrappa. Våning 1 kläder (Konisk stråhatt, röd och gul sidenskjorta), våning 2 möbler (Röd lykta, Lyktslinga, Rismatta), våning 3 utrustning (Ficklampa, Ryggsäck, Cykel för 150 mynt).
  - **Lyktfesten:** första gången slocknar lyktorna en efter en, två gula ögon lyser och **Sam** visar sig i mörkret (bara text än så länge). Man tänder lyktorna igen genom att trycka i samma ordning som de lyser (tre omgångar, längre efter nivå). Sedan kan man hjälpa till en gång om dagen, med dubbla mynt på lördagar.
  - **Stationen:** **Tobias** kör Morgontåget (Judith och Siw åker med). Tåget går till alla områden man har varit i. Tidtabellen är tre klockfrågor om dagen, och Tobias har ett paket om dagen att lämna på ett ställe i ett annat område.
  - **Lyktledaren Linh** ger Lyktmärket och kartbit fyra, och berättar att Sam sprang mot Klocktornet med Kapten Dimma.
- **Klocktornet** (område 5, nivå 25–31): spöken och psykiska Pokémon i trapporna, Murkrow på kvällen. Morgonklockan högst upp är tyst.
  - **Tornets topp (vändningen):** innan man når ledaren hinner man ifatt Kapten Dimma, som är livrädd. Allt blir mörkt och **Nattskuggan** visar sig för första gången (svart kappa, huva, bara gula ögon). Han tar klockkläppen och den senaste kartbiten. Kapten Dimma ångrar sig och lovar att hjälpa till. Sedan tröstar Lotta och Stefan.
  - Den stulna kartbiten syns på kartan som "Stulen!" (`extra.karta.stolen`), men räknas fortfarande.
  - **Brända tornet:** Raikou, Entei och Suicune vaknar och springer iväg ut i landet (de blir sedda i SvanteDex). Efter slutet på akt 2 kommer de hem till tornet, en i taget. Man får ett försök om dagen (nivå 50). Utan stjärnbollar räknas inget försök.
  - **Urverket:** tre frågor om dagen där man läser en klocka med visare (hela timmar, halv och kvart efter nivå).
  - **Klockspelet:** fyra klockor spelar en melodi som man spelar efter, en gång om dagen.
  - **Klockledaren Holger** ger Klockmärket och kartbit fem.
- **Virvelöarna** (område 6, nivå 30–36): man flyger dit med piloten Kim. Vatten-Pokémon, Lapras som supersällsynt, Chinchou och Lanturn på kvällen. Tåget går inte till öarna.
  - **Överfarten** (på stigen, efter kistan): stigen slutar vid vattnet och barnet styr en liten båt till nästa ö genom att vända en pil. Det räcker med en pil. Efter en miss finns knappen "Visa mig", och efter två missar börjar banan om och rätt ruta blinkar, så att rådet alltid leder i mål. Går man tillbaka till stigen under turen stannar båten. Den som tar den långa vägen längs nedre raden hittar en skattkista (20 mynt och 2 stjärnbollar, en gång).
  - **Flygplatsen:** flyg till andra områden man har varit i, och souvenirbutiken med **Dykmask** (80 mynt, ny ansiktssak `dykmask`) och **Snäckhalsband**.
  - **Strömmarna:** ett rutnät med pilar (3, 4 eller 5 kolumner efter nivå). Man vänder pilarna så att båten kommer fram till ön. Första gången syns Lugia som en stor vit skugga under vattnet och sjunger.
  - **Dykplatsen** (kräver dykmasken): en gång om dagen väljer man var man dyker och hittar en Pokémon, en skattkista eller en pärla.
  - **Bryggan:** fiske med egen lista (bland annat Kingdra som supersällsynt).
  - **Virvelgrottan:** Lugia sover där inne. Efter slutet på akt 2 kan man gå in och fånga Lugia.
  - **Vattenledaren Nora** ger Vågmärket och kartbit sex, och berättar att det mörka ovädret kom från Isgrottan.
- **Isgrottan** (område 7, nivå 36–42, egen stig som går in och ner i grottan till Tove längst ner): Swinub, Seel, Delibird, Sneasel, Jynx med flera, och Lapras som supersällsynt.
  - **Isbron** (på stigen, stopp 5): en frusen sjö. Topi lånar ut skridskor, och barnet glider till flaggan på en liten fast bana (minst tre drag). "Visa mig" visar nästa drag, både här och på det stora Isglidet.
  - **Topis bastu:** bastun har frusit av det mörka ovädret. En eld-Pokémon (i laget, i lådan eller som hjälpare, till exempel Charizard) tinar den. Sedan finns **Topis galna utmaning** en gång om dagen: tryck snabbt så att man springer 12 eller 16 varv runt bastun på 10 sekunder, och sedan ett dopp i isvaken.
  - **Bastuboden:** **Skridskor** (70 mynt, nya fötter `skridskor`), Vit mössa och Bastuhandduk.
  - **Isglidet** (kräver skridskor): man glider tills man stöter i en sten och ska stanna på flaggan. Rutnätet är 5, 6 eller 7 rutor stort efter nivå och har alltid en lösning.
  - **Isvaken:** fiske.
  - **Sam** (liten kille med brun pottfrisyr) står på stigen och vill kämpa. Efter striden ångrar han sig, berättar att Nattskuggan gav honom Murkrow och att han gömmer sig i Nattborgen, och lämnar tillbaka den stulna kartbiten. Nu syns han också som figur vid lyktfesten.
  - **Isledaren Tove** ger Ismärket och kartbit sju, och varnar för att det snart blir natt i hela landet.
- **Stålberget** (område 8, nivå 42–48): Geodude, Onix, Magnemite, Skarmory, Steelix och Larvitar som supersällsynta.
  - **Den långa natten:** när man kommer hit blir det natt i hela Morgonlandet (alla områden visar Kväll och har kvälls-Pokémon) tills Morgonklockan ringer igen.
  - **Mörkret:** stigen är beckmörk tills något lyser: en elektrisk eller eld-Pokémon, en sådan hjälpare, eller en ficklampa.
  - **Verkstaden:** **Ficklampa** (60 mynt, utrustning som inte syns på figuren) och **Ryggsäck**. De finns också på Lotte Marts tredje våning.
  - **Stationen:** tåget står still i mörkret. Man hjälper Tobias att lägga om **tågväxlarna** så att spåret leder till rätt station (fyra eller åtta stationer efter nivå). Första gången rullar tåget igen och Judith och Siw jublar. Sedan en gång om dagen.
  - **Gruvan:** gräv en gång om dagen och hitta en låda, metall eller en Onix (ibland Steelix).
  - **Stålledaren Rune** ger Stålmärket och den sista kartbiten. Kartan blir hel och visar **Nattborgen**. Stigen slutar med knappen "Till Nattborgen".
- **Nattborgen** (nivå 50–57, inget märke, som Mästarön, egen stig som klättrar uppför borgen till tronen): öppnas när kartan är hel. Kapten Sara kör dit, och Sam och Kapten Dimma följer med till porten. Kortet Nattborgen finns under Områden.
  - Stigen har mörka Pokémon och två Skuggvakter. Mitt på stigen står **en stor svart dörr** med tre ord skrivna med Unown. Man läser ledtråden och väljer ordet som öppnar (MORGON). Ledtråden läses upp. På svår nivå kan Sam visa bokstäverna, efter två fel pekar han på rätt ord, man kan gå tillbaka, och bara första svaret räknas för läsnivån.
  - **Slutstriden** mot **Nattskuggan** (Murkrow, Houndoom, Sneasel, Gengar och Tyranitar, nivå 52–57). Förlorar man kan man försöka igen.
  - **Vändningen:** under huvan finns **nattväktaren** från målningen i Ruinerna, en ensam gammal man som glömt hur fin morgonen är. Han ger tillbaka klockkläppen.
  - **Morgonen:** båten skyndar till Klocktornet, man trycker tre gånger på Morgonklockan, och solen går upp. Den långa natten är slut (`beats.morgon`). **Ho-Oh** flyger runt tornet. Nattväktaren blir lykttändare i Lyktstaden.
  - **Festen:** alla från Morgonlandet kommer. Belöning: 300 mynt, 10 stjärnbollar och **Morgonsolens mantel** (`r-morgonmantel`). Nu får **hjälparna** från Kanto följa med i laget eller lådan (kopior, Kanto ändras inte). Sist står det "Slut på akt 2. Fortsättning följer!".
  - **Efteråt:** **Ho-Oh** högst upp i Klocktornet (nivå 60), **Lugia** i Virvelgrottan (nivå 60) och **Celebi** vid den gamla stenen i Bärskogen (nivå 55) kan fångas. Uppdragsboken visar dem.
- **Cykelbanan** i Färjestad (syns med cykel eller fyra märken): styr cykeln mellan tre filer förbi stenar och pölar och tävla mot Judith och Siw. Högst två krockar vinner. Fler hinder och tätare för högre läsnivå och efter fler vinster. Vinst ger 25 mynt (40 utan krockar) en gång om dagen. Det går alltid att cykla för skojs skull.
- **Brev från Professor Carl** (Morgonlandet): knappen **Brev** syns när ett brev väntar. Ett brev kommer när man har kommit fram, ett för varje märke och ett efter slutet (nio i allt). Varje brev har en Pokémon-fakta eller ett tips och en liten present (stjärnbollar, drycker eller mynt).
- **Efter slutet:**
  - **Kusinerna** Hugo, Sixten och Nanna finns i Färjestad. En kusin om dagen vill kämpa med starka Pokémon från Morgonlandet (nivå 55–63, starkare för varje vinst). Vinst ger 3 stjärnbollar och 40 mynt. Förlorar man kan man försöka igen.
  - **Ledarna kämpar igen:** tryck på ledaren i ett område man har klarat. Ledarens Pokémon har utvecklats och är på nivå 65–75 (svårare för varje vinst). En gång om dagen per ledare. Vinst ger 60 mynt och 4 stjärnbollar. Den som har vunnit mot alla åtta igen får **Ledarpokalen** till Mitt hus.
  - **Morfar Anders och Lillemor** kommer till lyktfesten i Lyktstaden en gång. Morfar ger 50 mynt och Lillemor ett drakfruktsfrö.
- Julklappar, byten och trädgården lägger alltid saker i Kanto, även om man är i Morgonlandet.

### Akt 3: Väderlandet (öppen sedan v119, se PLAN.md Plan 24)
- **Öppnas** för den som har klarat akt 2. Kortet **Väderlandet** finns under Områden, och Piloten Kim flyger dit och hem. SvanteDex visar då 386 Pokémon.
- **Man börjar om** med Treecko, Torchic eller Mudkip och får en liten molnvän som man döper själv. Lagen i Kanto och Morgonlandet rörs inte.
- **I hela landet:** Detektivboken med fall att lösa, Maltes prognos (hitta felet, en om dagen), Kecleon som gömmer sig på varje karta och regn eller sol i striderna.
- **Pölbyn** (Torgledaren Tora, Pölmärket): Sicksackjakten, Pölhoppet, Rolles regnbod och fallet Lappen från ingenstans.
- **Svampskogen** (Svampledaren Frans, Svampmärket): Svamptrappan upp till **den hemliga kojan**. Barnet väljer lösenord och ställer in saker. Syskonet får en gåta, gissar lösenordet och kan skriva en hälsning på dörren. Där finns också Slakoths göra-ingenting-tävling, Leta Shroomish på kartan och Karl-Johans bod.
- **Torrhavet** (Kampledaren Ylva, Snäckmärket): havet är borta. **Wailmer-rullen** (vänd plankor så att Wailmer rullar till vattnet, med rätt antal hinkar på högre räknenivå), **Krabbornas kö** (logik med ledtrådar), **Fula fisken** (var snäll mot Feebas i fyra dagar, så blir den Milotic) och fallet Vem stal havet?
- **Åskstaden** (Blixtledaren Volta, Blixtmärket): **Mellan blixtarna** (klockan och minuter), **Pokémon-showen** (välj nummer som passar publiken, träffa strålkastaren och samla fem band), **Spindas danskurs** (minne, tvärtom när Spinda är yr), **Plus och minus** (tänd lampan med rätt summa) och fallet Halva brevet. Detektivboken visar brevets båda halvor bredvid varandra.
- **Snövulkanen** (Lavaledaren Ingeborg, Lavamärket): **Skidliften** (vem kan åka med vem?), **två mot två** med Sam mot Glöd och Droppen, **Parstriden** (ett nytt par varje dag), **Lavaskidor** (kör genom rätt port, ord eller tal), **Kakaoköket** (dubbla, halvera och gör om recept) och fallet Vantarna.
- **Blomöknen** (Drömledaren Mira, Sandmärket): ett trasigt **foto** att pussla ihop, **Blomskrift** (varje blomma är en bokstav), **Fotosafari** (läs en beskrivning och hitta rätt Pokémon), **Fossilverkstaden** (gräv med ledtrådar och väck Lileep och Anorith) och fallet Fotot.
- **Korallstaden** (Pärlledaren Marina, Pärlmärket): det stora fallet i den gamla posten och en viktig sökning efter spår, **Göm pärlan** (följ snäckan), **Bubbelord** (sätt ihop meningar) och **Ubåten** (väderstreck).
- **Molntoppen** (Molnledaren Idun, Molnmärket): **Molnvågen** (lika tungt på båda sidor), **Vädertavlan** (läs ett diagram), **Önskestjärnan** (en önskan varje dag), **Molnhoppet** (hoppa i rätt ögonblick) och två mot två mot kaptenerna.
- **Kecleon** följer med när man har hittat den på alla åtta kartor.
- **Två mot två:** barnet väljer vem som ska träffas och vilken attack. Sam slår alltid på samma motståndare, extra hårt om den fortfarande är pigg (samarbete).
- **Svårighet:** ungefär 1–2 förluster per ledare. Motståndarna passar lagets nivå, som i Morgonlandet.
- **Himmelstornet** (efter alla åtta märken): brevet läses högt i stormen, flöjten spelas, och sedan väntar den sista striden mot Groudon, Kyogre och Rayquaza. Barnet målar den första regnbågen. Belöning: 300 mynt, 10 stjärnbollar, **Regnbågens mantel** (`r-regnbagsmantel`) och molnvännen i laget på riktigt. Regnbågen syns sedan på alla kartor i Väderlandet.
- **Stjärnkikaren** (i tornet, efter slutet): gåtor som leder till tio legendariska. Först Groudon, Kyogre och Rayquaza, sedan Regirock, Regice och Registeel bakom dörrar som ställer frågor, sedan Latias och Latios, sedan Jirachi (efter tre önskningar vid Önskestjärnan) och sist Deoxys.

### Lillemors trädgård
Lillemor är Morfar Anders fru. Hon älskar att odla och är duktig på slöjd. Hon är lång och smal, har runda glasögon och grått hår ner mot axlarna.
- **Vägen dit:** en blomstig i Skogen (från den första kistan) leder till hennes grind. När man har varit där en gång finns också en knapp i Mitt hus.
- **Första besöket:** Lillemor har tappat vattenkannan, fröpåsen och spaden. Man läser ledtrådar och väljer var man letar. Belöningen är en egen odlingslåda och tre frön.
- **Odla:** man trycker på plustecknet för att så och vattnar en gång om dagen. Varje sort behöver vatten ett visst antal dagar: rädisa 1, morot, jordgubbe och tulpan 2, solros 3 och pumpa 4. Dagen efter sista vattningen kan man skörda.
  - Plantor dör aldrig. De växer bara inte en dag man glömmer.
  - Lillemor ger ett nytt frö varje dag, och skörden ger ett frö tillbaka.
  - Man får fler lådor efter 1, 5 och 10 skördar.
  - På vintern odlar hon i ett varmt växthus.
- **Pokémon på besök:** när något har vuxit kommer en gräs- eller insekts-Pokémon på besök, en gång om dagen. Det kan vara Oddish, Bellsprout, Bulbasaur, Butterfree, Paras, Exeggcute, Tangela eller Venonat. Svarar man rätt på en fråga om odling följer den med i äventyret.
- **Huset:** tulpaner, solrosor och pumpa blir möbler i Mitt hus. Grönsakerna i korgen gör middagen i Köket extra god, så att alla får två hjärtan. Lillemor hälsar på i huset en gång.
- **Syskonen** kan vattna varandras plantor. Den andra får veta det nästa gång.
- **Belöningar:** första skörden ger en Trädgårdshatt. Albumet har en sjunde sida, Trädgården, med 8 märken. Det finns en ny saga, "Lillemor och det lilla fröet".
- **Drakfrukt:** fröet köps på flytande marknaden i Lyktstaden (akt 2). Det växer på tre dagar och ger två drakfrukter. Första skörden ger möbeln **Drakfruktskaktus**. Drakfrukt räknas som grönsak till middagen i Köket.
- **Bananer:** bananfröet hittar man på två sätt.
  - **Mankey i palmen på Stranden:** en ny plats vid stigens början. Man räknar Mankeys bananer, med en uppgift som passar räknesteget, och får ett bananfrö.
  - **Flaskpost:** när man har fiskat minst tre Pokémon kan man fiska upp en flaska med ett brev från Kapten Kokos och ett bananfrö. Det händer bara en gång.
  - Bananen växer i Lillemors växthus. Den behöver vatten i 5 dagar och ger 2 bananer.
  - **Ge Professor Carl en banan** genom att trycka på lampan på kartan. Den första bananen ger ett valfritt pris, **Carls labbrock** eller **Bananhatten**. Den andra bananen ger det andra priset, och därefter ger varje banan tre stjärnbollar.
  - Carl tipsar om bananfröet under "Vad ska jag göra nu?" tills man har hittat det.
- **Slöjdboden** står i trädgården men har en skylt med "Öppnar snart".

### Mitt hus
- **Rum och trädgård** som man inreder fritt genom att dra möbler med fingret.
- Möbler, tapeter och golv köps under **Hem** i byarna. Det finns tavlor med egna Pokémon, och i december julgran och tomteluvor.
- **Sex Pokémon** kan bo i huset, och man kan mata, leka och borsta dem. Glada Pokémon får mer erfarenhet och hittar ibland en present.
- **Kök, Pokéboll-lampa, Pokéboll-matta och märkeshylla.** Hyllan visar de märken man har vunnit.
- **Roliga möbler** gör något när man trycker på dem: discokulan tänder färgljus, studsmattan får Pokémon att hoppa, raketen åker upp och godisautomaten ger alla Pokémon i rummet ett hjärta en gång om dagen. Pool, fontän, trumma, piano och rutschkana låter.
- **Möbelset:** Köket, Lekplatsen och Festen. Har man alla fyra delarna framme får man mynt en gång.
- **Bygg ut huset** med mynt. Varje rum har plats för tre Pokémon till och en egen grej:
  - **Köket** (150): Pokémon äter middag tillsammans en gång om dagen och får ett hjärta.
  - **Akvarierummet** (200): en stor vägg där alla fiskar man har fångat simmar.
  - **Troférummet** (200): märken, rekordfisken, antal fångade och hemliga priser.
  - **Lekrummet** (250): kurragömma, där Pokémon gömmer sig bakom möblerna.
  - **Hemliga källaren** (gratis): hittas genom att knacka tre gånger på en lös golvbräda i Rummet. Där finns en skattkista med mynt en gång om dagen.
- Varje rum har egen tapet och eget golv. Syskonet kan titta i alla rum vid besök.
- På kvällen sover de.
- Man kan **hälsa på hos syskonet** och lämna ett hjärta, en stjärna, en blomma eller en Pokéboll.

### Jul (1 december–6 januari)
- En **julknapp** på startsidan visar hur många dagar det är kvar till julafton. En röd prick betyder att en klapp väntar.
- **1–23 december:** Morfar Anders, klädd som tomte, räknar ner. Man får skaka på paketet och höra vad som kanske finns i det.
- **Julafton:** man trycker tre gånger på paketet för att öppna det. I det finns en jul-Pokémon (den första man inte har av Jynx, Lapras, Eevee, Chansey, Snorlax med flera), en **Tomteluva** och 100 mynt. Den som inte har börjat äventyret får 50 mynt extra i stället för Pokémon.
- Har man inte hunnit öppna klappen på julafton går det fram till 6 januari.
- **25–31 december:** en liten klapp under granen varje dag med mynt, Pokébollar eller drycker.
- Står julgranen framme i Mitt hus ligger ett paket bredvid den när en klapp väntar.

### Tillsammans (för syskonen)
Knappen **Tillsammans** på startsidan syns när det finns minst två tränare. En röd prick visar att något väntar. Allt fungerar fast barnen spelar vid olika tillfällen.
- **Brevlådan:** skicka ett brev (färdiga meningar eller egen text), 5–20 mynt eller kläder man inte har på sig. Syskonet tar emot det nästa gång.
- **Veckans uppdrag:** ett gemensamt mål som byts varje måndag, till exempel att fånga 20 Pokémon, fiska 12 fiskar, läsa 4 sagor eller skicka 6 brev. Stapeln visar vad var och en har bidragit med. Alla får 40 mynt när målet är nått.
- **Byt Pokémon:** den ena lägger upp en Pokémon och har kvar den tills bytet är klart. Nästa gång syskonet spelar väljer hen vad hen ger tillbaka, eller säger nej tack. Kadabra, Machoke, Graveler och Haunter utvecklas när de byts.

### Spel och läsning
- **Sagor:** sexton sagor (och en sjuttonde, "Nattväktaren och lyktorna", som syns först efter slutet på akt 2 och ger möbeln **Nattväktarens lykta**) med text på flera nivåer och två frågor efteråt. Några handlar om familjen (Morfar Anders, Farmor Lotta) och en julsaga visas bara i december.
- **Kapitelboken** "Svantes/Selmas stora resa": fem kapitel där barnets tränare är huvudperson. Ett nytt kapitel öppnas varje dag.
- **Kapitelboken "Resan till Morgonlandet"** syns när man har kommit till Morgonlandet: åtta kapitel som berättar akt 2 (båten, ägget, Unown, lyktfesten, Klocktornet, öarna, Sam och morgonen). Ett kapitel öppnas först när man har kommit så långt i äventyret, och högst ett nytt per dag, så att boken aldrig avslöjar något i förväg.
- **Sifferjakten** (räknespel):
  - Pokémon-butiken: räkna ihop och ge tillbaka växel.
  - Räkna Pokémon: 8 uppgifter per omgång, blandade bland 15 sorter så att samma sort inte kommer två gånger i rad. Sorterna är räkna, plus, några springer iväg, gömda bakom busken, snabbtitt, talmönster, vilka är flest, tiokompisar, hur många fler, dubbelt och hälften, udda eller jämnt, vågen, rader, dela lika och vilket tal är störst. Vilka sorter som kommer beror på räknesteget. Steg 0 har tre svarsalternativ, och därefter är det fyra (två när svaret är ett ord).
  - Räknerace med tid och rekord.
- **Gissa vem?**, **Memory**, **Vem är störst?**, **Sant eller falskt?** och **Bokstavsjakt**.

### Klistermärkesalbumet
- Finns under **Spel → Klistermärken**. Nio temasidor, alltså 74 märken (Trädgården har 10, de andra 8). Den som är Mästare har också en tionde sida, **Morgonlandet** (8 märken: resan, ägget, Unown, lyktfesten, drakfrukten, åtta märken, morgonen och de tre legendarerna). Den åttonde sidan heter "Hemligt" tills det hemliga pusslet är klart: Samla, Typer, Äventyr, Fiske, Läsa och räkna, Hemma och tillsammans och Trädgården.
- Märkena ges **automatiskt** för saker man gör, även sådant man gjorde innan albumet fanns. Exempel: 10 fångade Pokémon, 5 vatten-Pokémon, första märket, tio fiskar, fem lästa sagor, Räkneracet på en minut, ett nytt rum i huset, första brevet till syskonet och julklappen.
- På startsidan visas en röd prick på Spel och ett meddelande när nya märken finns. Man trycker **Klistra in i albumet** och får 5 mynt per märke och 30 mynt för varje full sida.
- Tomma rutor visar en skugga av Pokémon och ett frågetecken. Trycker man på en ruta läses det upp hur man får märket.

### Svårighet som anpassar sig
- Läsning (fem steg) och räkning (sex steg) blir **tyst lättare eller svårare** efter de senaste tio svaren: minst 8 rätt på första försöket ger ett steg upp, och högst 4 rätt ger ett steg ner.
- Läs högt får användas fritt och påverkar inte.
- På **föräldrarsidan** kan man välja Automatisk eller låsa ett steg, för läsning och räkning separat.

### För föräldrar och övrigt
- **Föräldrarsidan** har lösenord. Där kan man byta namn på tränare, ta bort tränare, välja nivå, börja om äventyret (och ångra det) och spara eller läsa in en **säkerhetskopia**. Där står också när den senaste kopian sparades. Efter 14 dagar påminner knappen Föräldrar på startsidan.
- Om listan med tränare är skadad visas "Spelet vilar". På föräldrarsidan kan man läsa in en kopia eller bygga upp listan igen.
- **Ljudeffekter** kan stängas av under Spel.
- **Utan internet:** appen fungerar offline efter första gången, och bilderna kan sparas med knappen längst ner.

---

## Viktigt om sparade data
- Allt barnen samlar sparas **bara på iPaden** (`localStorage`), inte på GitHub. Alla sparnycklar finns i CLAUDE.md.
- **Ta inte bort ikonen från hemskärmen**, eftersom det kan radera det sparade.
- Gör en **säkerhetskopia** på föräldrarsidan ibland. Behåll tidigare filer också.
- **Läs in kopia** ersätter alla tränare på iPaden efter att en vuxen bekräftat. Stäng först andra flikar med spelet. Kontrollera namnen och varningen om något som finns på iPaden saknas i filen. Äldre kopior utan Morgonlandet går att läsa in.
- Spelet kontrollerar filen och provar att både den och en tillfällig kopia av originalen får plats. Om bytet avbryts återställs originalen vid nästa start. Om det misslyckas vilar spelet. Kontrollera ledigt utrymme och tryck på **Försök igen**. Rensa inte Safari.
- Uppdateringar kommer när appen startas om: svep bort den och öppna den igen.
- Vid trasig JSON eller okänd version i äventyret kan spelet visa ”Äventyret vilar” vid start. En vuxen kan kopiera texten. Töm aldrig Safari för att lösa ett spelfel.
- Om plånboken inte går att läsa skriver spelet inte över den med en tom. Om spelet visar **Vi behöver spara** i finalen, kontrollera utrymmet på iPaden och välj **Fortsätt berättelsen**. Mynt och mantel sparas ihop. Bollar och hjälpare sparas i landet. Spelet kan då slutföra belöningen utan att ge dubbelt. För en äldre final utan separat kvitto räknas en redan ägd mantel som tidigare.
- **Ha samma tränare öppen på ett ställe åt gången.** Om samma tränares äventyr ändras i en annan flik visas **Spelet är pausat**. Tryck på **Hämta det senaste** för att fortsätta där. Skyddet gäller äventyret i båda länderna. Andra delar av appen har egna sparningar. Se [sparriskerna och testfallen](GRANSKNING-AKT-2-V93.md#2-sparsäkerhet).
- **Nya Pokémon i det vilda (v90):** Wooper i Färjestad, Sudowoodo och Bellossom i Bärskogen, Shuckle och Espeon i Ruinerna, Snubbull och Blissey i Lyktstaden, Wobbuffet, Porygon2 och Crobat (kväll) i Klocktornet, Politoed och Slowking på Virvelöarna, Scizor på Stålberget.
- **Fortsätt berättelsen:** om iPaden stängs mitt i en viktig scen i Morgonlandet (efter en ledarvinst, Sam, kartan som blir hel, slutstriden, klockan, soluppgången eller festen) blir den gula knappen på kartan "Fortsätt berättelsen". Scenen visas igen, och belöningen i slutet ges exakt en gång.

---

## Filer

| Fil | Innehåll |
|---|---|
| `index.html` | Sidan som laddar allt |
| `style.css`, `aventyr.css` | Utseende |
| `fragor.js` | Läsfrågorna, en rad per Pokémon. Kontrolleras av `node tests/fragor.js` |
| `data.js` | Fakta och svenska texter för Pokémon 1–251. Nr 152 och uppåt (akt 2) syns bara för den som är Mästare. Siffror från PokéAPI:s tabeller på GitHub. |
| `tranare.js` | Tränare, figurer, kläder, mynt, föräldrarsida, säkerhetskopior, motorn för anpassad svårighet och hur många Pokémon som syns i SvanteDex (`dexMax`) |
| `app.js` | Uppslagsverket, minispelen och navigeringen |
| `regler.js` | Reglerna för strider: attacker, utveckling, liv, skada, erfarenhet och ledarnas knep. Används av spelet och av simulatorn |
| `aventyr.js` | Äventyrets grund: attacker, utveckling, områden, sparat läge, ikoner och rutan som frågar saker |
| `aventyr-sidostigar.js` | Sidostigar, hyddor, spår, Dagens spår och motståndarnas utseende |
| `aventyr-fiske.js` | Fisket, fiskespelet och fiskeboken |
| `aventyr-carl.js` | Professor Carl och Var finns den? |
| `aventyr-strid.js` | Läs- och mattefrågor, vilda Pokémon, strider, laget och vila i lådan |
| `aventyr-pussel.js` | Det hemliga pusslet: bitarna, gåtorna, pusselramen och bilden av Drakfjället |
| `aventyr-drak.js` | Platser på Drakfjället: Drakboet med drakägget, kartans berg och topparna ovanför molnen med de tre fåglarna |
| `aventyr-mastar.js` | Mästarön: båten, turneringen, Mästarhallen, firandet och slutet på akt 1 |
| `aventyr-morgon.js` | Akt 2: båten till och från Morgonlandet, start-Pokémon, Lotta och Stefans karta, områdeslistan, ledarvinster, hjälparna, Färjestad och Bärskogen. Har krokar (`MO_SIDES`, `MO_ARRIVE`, `MO_WIN`, `MO_BLOCK`, `MO_EXTRA`, `MO_SHOW`, `MO_QUESTS`) som andra filer fyller i |
| `aventyr-ruinerna.js` | Akt 2: Ruinerna (jättestenen och Macke, Unown-väggen, kammaren, Greta) |
| `aventyr-klocktornet.js` | Akt 2: Klocktornet (vändningen med Nattskuggan, Brända tornet, Urverket, Klockspelet, Holger) |
| `aventyr-virvel.js` | Akt 2: Virvelöarna (flyget, souvenirbutiken, strömmarna, dykning, Virvelgrottan, Nora) |
| `aventyr-isgrottan.js` | Akt 2: Isgrottan (Topis bastu och utmaning, bastuboden, isglidet, Sams vändning, Tove) |
| `aventyr-stalberget.js` | Akt 2: Stålberget (den långa natten, mörkret och ljuset, Verkstaden, tågväxlarna, Gruvan, Rune och den hela kartan) |
| `aventyr-lyktstaden.js` | Akt 2: Lyktstaden (marknaden, Lotte Mart, lyktfesten, stationen med tåget, tidtabellen och paketen, Linh) |
| `aventyr-huvudvag.js` | Korta moment på stigen i Morgonlandet: Bärspåret, Lyktbron och Isbron (Överfarten finns i `aventyr-virvel.js`) |
| `aventyr-fortsatt.js` | Fortsätt berättelsen i Morgonlandet efter ett avbrott: tittar på sparat läge och visar scenen som saknas |
| `aventyr-efter.js` | Akt 2: Professor Carls brev, kusinerna i Färjestad, Morfar Anders och Lillemor på lyktfesten, ledarna som kämpar igen och cykelbanan |
| `aventyr-nattborgen.js` | Akt 2: Nattborgen, dörren, slutstriden, Morgonklockan, festen, slutet och Ho-Oh, Lugia och Celebi efteråt |
| `aventyr-stuga.js` | Stugan, boende, inredning, akvarium och odling. Egen nyckel `svantedex-p<id>-stuga`, köp i plånboken. |
| `aventyr-vader.js` | Akt 3, hela Väderlandet: vykortet, flyget, startvalet, Plufs, Detektivboken, Uppdragsboken, Maltes prognos, Kecleon och berättelsens fortsättning efter avbrott |
| `aventyr-torrhavet.js` | Akt 3, Torrhavet: Wailmer-rullen, Krabbornas kö, Fula fisken, skepparens båt, Sam och fallet Vem stal havet? |
| `aventyr-askstaden.js` | Akt 3, Åskstaden: Mellan blixtarna, Pokémon-showen, Spindas danskurs, Plus och minus, Prylboden och fallet Halva brevet |
| `aventyr-par.js` | Skärmen för strider två mot två med Sam. Reglerna finns i `regler.js` (`pairRound`) |
| `aventyr-snovulkanen.js` | Akt 3, Snövulkanen: Skidliften, Lavaskidor, Kakaoköket, Parstriden, fallet Vantarna och istappen |
| `aventyr-blomoknen.js` | Akt 3, Blomöknen: fotopusslet, Blomskrift, Fotosafari, Fossilverkstaden och fallet Fotot |
| `aventyr-korallstaden.js` | Akt 3, Korallstaden: fallet Vem rev brevet?, spåren, Göm pärlan, Bubbelord och Ubåten |
| `aventyr-molntoppen.js` | Akt 3, Molntoppen: Molnvågen, Vädertavlan, Önskestjärnan, Molnhoppet och striden mot kaptenerna |
| `aventyr-himmelstornet.js` | Akt 3, Himmelstornet: brevet, flöjten, finalen med regnbågen, festen, slutet och Stjärnkikaren |
| `aventyr-svampskogen.js` | Akt 3, Svampskogen: Svamptrappan, den hemliga kojan med syskonbesök, Slakoths göra-ingenting-tävling, Leta Shroomish, Karl-Johans bod och fallet S + R |
| `aventyr-polbyn.js` | Akt 3, Pölbyn: Sicksackjakten, fallet Lappen från ingenstans, Pölhoppet, Regnboden, Sam och bråket på torget |
| `aventyr-karta.js` | Välj första Pokémon, områden, kartan och stigen, festerna för 151 och 251, Safariparken, Mörka djupet och `window.Aventyr` |
| `byn.js` | Byarnas affärer och garderoben |
| `klader.js` | Ritningar och lista för plaggen i Modehuset. Laddas före `tranare.js` |
| `foto.js` | Fotoautomaten och rosetterna. Laddas före äventyret |
| `garderob.js` | Garderobens flikar Färga, Rita och Outfits |
| `hus.js` | Mitt hus |
| `berattelser.js` | Sagor och de två kapitelböckerna (`BOOK` och `MBOOK`) |
| `matte.js` | Sifferjakten |
| `syskon.js` | Tillsammans: brevlåda, veckans uppdrag och byten |
| `tradgard.js` | Lillemors trädgård: första uppdraget, odling, besökande Pokémon och kopplingar till huset |
| `album.js` | Klistermärkesalbumet: alla märken (`PAGES`), villkoren och sidorna |
| `jul.js` | Julafton: nedräkning, julklappen från Morfar Tomte och små klappar under granen |
| `sfx.js` | Ljudeffekter |
| `sw.js` | Offline och uppdateringar (höj `APP` vid varje ändring) |
| `CLAUDE.md` | Regler för den som bygger vidare |
| `GRANSKNING-AKT-2.md` | Tester och förbättringsförslag för Morgonlandet |
| `GRANSKNING-HELA-SPELET-V108.md` | Hela spelet: betyg per område och alla fynd per typ, med nummer |
| `GRANSKNING-SPEL-V100.md` | Spelmekanik, upplevelse och svårighet i Kanto och Morgonlandet, med provkörda strider |
| `PLAN.md` | Allt som har byggts och idéer för nästa steg |

**Så hänger äventyrets filer ihop:** `aventyr`-filerna läses in i ordningen i `index.html` (`aventyr.js`, `-sidostigar`, `-fiske`, `-carl`, `-strid`, `-pussel`, `-drak`, `-mastar`, `-morgon`, `-ruinerna`, `-lyktstaden`, `-klocktornet`, `-virvel`, `-isgrottan`, `-stalberget`, `-nattborgen`, `-efter`, `-fortsatt`, `-huvudvag`, `-stuga`, `-karta`). Nya områden i Morgonlandet kan läggas i egna filer efter `-morgon` och fylla i krokarna där (se `index.html`). Var och en är en egen funktion som hämtar det den behöver från `window.AventyrInre` och lägger dit det som andra filer använder (`Object.assign(AV, {...})` sist i filen). Funktioner som finns i en fil längre fram hämtas med `fwd('namn')`. Det sparade läget (`state`) är ett och samma objekt i alla filer. Därför byts det aldrig ut: `resetState()` tömmer det i stället.

**Länder:** (från v116 klarar koden också Väderlandet, `svantedex-p<id>-vader`, med åtta områden och Himmelstornet. `AV.land()` ger landet, `AV.away()` är sant utanför Kanto och `AV.landKey()` ger sparnyckeln.) `state` är antingen Kanto (`svantedex-p<id>-adventure`) eller Morgonlandet (`svantedex-p<id>-morgon`). `goLand()` i `aventyr.js` sparar det land man lämnar och lägger in det andra i samma `state`-objekt. `inMorgon()` och `landAreas()` säger vilket land som gäller. Morgonlandets områden ligger i `MORGON` (med `land: 'morgon'`, och `soon: true` för de som inte är byggda). `Aventyr.edit` ändrar alltid Kanto.

---

## Tester

Alla ligger i `tests/` och använder påhittade sparningar. De med Python kräver Playwright och Chromium. Kör till exempel `python3 -B tests/gamla.py`.

| Test | Provar | När |
|---|---|---|
| `gamla.py` | Äldre sparningar (även `v: 1`): inget som barnen har samlat försvinner | Alltid |
| `akt3.py` | Boken om Väderlandet, gissningen om brevet, albumet, Väderboden och alla 386 | Sagor, albumet, affären, Detektivboken |
| `foto.py` | Fotoautomaten och rosetterna, villkor och skadade nycklar | Fotoautomaten, rosetterna |
| `garderob.py` | Färga, rita och outfits, saker som getts bort och skadade nycklar | Garderoben, figuren |
| `trygg.py` | Skadade nycklar, börja om och ångra, påminnelsen om kopia, skadad tränarlista, julklappen | Sparningar |
| `kopia.py` | Säkerhetskopior: full lagring, avbrott och återställning av en äldre kopia | Import, återställning |
| `flikar.py` | Samma tränare i två flikar, omladdning, läsfel under båtresan | `save()`, resor |
| `final.py` | Plånboken och skrivfel mitt i slutbelöningen | Slutet, mynt |
| `ledare.py` | Ledarnas byte, dryck och tips i riktiga strider | Strider |
| `node tests/strider.js` | Simulerar akt 2 och 3 och visar hur ofta man förlorar mot varje ledare | Nivåer, `regler.js` |
| `node tests/fragor.js` | Läsfrågorna till alla 386 | `data.js`, `fragor.js` |
| `dagens.py` | Lotta och Stefans Dagens uppdrag i alla områden | Morgonlandet |
| `skarmar.py [mapp]` | Alla skärmar och kartor i tre storlekar (cirka 4 minuter), med skärmbilder om man anger en mapp | Utseende, kartor |
| `bilder.py` | Bilder som inte kommer fram hämtas igen eller får en reservbild | Bilder, `sw.js` |
| `vader.py [mapp]` | Spelar akt 3 från vykortet med alla sidospel, scener och avbrott | Väderlandet |
| `lander.py` | Resor mellan de tre länderna, skadat Väderland, kopia, och att 252–386 bara syns efter akt 2 | `aventyr.js`, `goLand()`, akt 3 |
| `slump.py [första] [sista]` | Trycker på måfå och letar efter fel och saker som försvinner | Större ändringar |

`hjalp.py` och `sparningar.json` delas av testerna.

## Granskning av akt 2

[Granskningen av spelmekaniken i v100](GRANSKNING-SPEL-V100.md) visade att den som står först i laget och blir trött inte fick erfarenhet, så startvännen fastnade på låg nivå (åtgärdat i v102). Den visar också att Isgrottan och Mästarön är de brantaste topparna. [Den nya granskningen av v93](GRANSKNING-AKT-2-V93.md) följer upp [den första genomgången](GRANSKNING-AKT-2.md). Alla fem testade avbrott gick att fortsätta från. Skolans läsläxa, fiskeboken och de nya vägarna till 251 fungerade i testerna. Återläsning av kopior fick skydd i v96. V97 skyddar äventyret i äldre flikar och vid läsfel under resan. V98 skyddar plånboken och slutbelöningen. Kvar är bland annat hjälpen på stigen, försöket i Brända tornet och skolans matteintervall. Se [Plan 23](PLAN.md) för uppföljning.

## Idéer för nästa steg
- **Slöjdboden hos Lillemor förblir stängd tills föräldern ger klartecken.** Idén är att väva, fläta, sticka och tälja. Det man gör blir möbler, och stickade halsdukar kan sättas på Pokémon.
- Fler kapitelböcker (till exempel en resa i Mörka djupet).
- Syskonkamp (vänskaplig strid mot syskonets lag).
- Skattjakt där den ena gömmer en skatt och skriver en ledtråd.
- "Syskonet har den!" i Pokédexen.
- Läsrapport på föräldrarsidan.
- Fler ägg som kläcks (drakägget på Drakfjället finns redan).
- **Efter akt 2:** Utseende för personerna som väntar. Se PLAN.md (Plan 23).
- Fler klistermärken (till exempel för minispelen, som inte sparar något än).
- Högtider som påsk, sommar och halloween.

---

Fakta och bilder kommer från [PokéAPI](https://pokeapi.co). Texterna är skrivna på enkel svenska för den här appen.
Pokémon och alla tillhörande namn och bilder tillhör Nintendo, Creatures Inc. och GAME FREAK inc. Det här är ett privat fanprojekt.
