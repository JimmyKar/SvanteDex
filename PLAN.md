# Plan: avstickare, hyddor och spår

Allt nedan ska byggas. Bygg ett steg i taget. Varje steg är litet nog för en kort arbetsstund.
Läs CLAUDE.md först. Följ reglerna där, särskilt om sparade framsteg.

## Status för planerna

Plan 1–16, Plan 17 steg 1–3 och 5–7 samt Plan 18–22 är klara. Även äventyret i Plan 23, Morgonlandet, är färdigbyggt. Se punkt 20 i Plan 23 för den nya granskningen och föreslagen ordning för rättningar. Slöjdboden i Plan 17 steg 4 är stängd tills föräldern ger klartecken.

Börja här: läs CLAUDE.md och README.md. Planerna nedan beskriver vad som har byggts och var koden finns.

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

Roller som kom senare:
- Kusin **Hugo** – Pikachu-spåret, och tränare i Spökskogen
- Kusin **Sixten** – kristallspåret, och tränare i Spökskogen
- Kusin **Nanna** – tränare på Snöberget och Fågelholken i Himlaskogen
- Kompisen **Signe** – Igloon på Snöberget och tränare i Himlaskogen (inte samma som Moster Signe)
- Kompisen **Hedda** – Pulkabacken på Snöberget och tränare i Himlaskogen
- Kompisen **Ville** – tränare på Snöberget
- Kompisen **Alicia** – Snöledaren (Ismärket)
- Kompisen **Sam** – Tränare Sam på Stranden och Himlaledaren (Molnmärket)

---

# Plan 2: berättelser, alla 151 och tre nya områden

Bygg ett steg i taget, i den här ordningen. Följ CLAUDE.md. Varje steg ska höja `APP` i `sw.js`, testas med gamla sparningar och bockas av här.

## Del A – Pokémon-berättelser (lästräning)

Sagorna handlar om **Pokémon**. Släkten kan vara med lite i bakgrunden.

**Steg A1 – Motor och två sagor.** ✅ KLART (`berattelser.js`, `STORIES`, skärmen `#berattelser`)
- Ny fil `berattelser.js`, som läggs in i `index.html` och i `SHELL` i `sw.js`.
- Ny skärm `#berattelser`, som öppnas från spelmenyn och visar en lista med sagor.
- En saga har 5–8 sidor. Varje sida har en Pokémon-bild och text i tre versioner: Lätt (1 kort mening), Mellan (1–2 meningar) och Svår (2–3 meningar).
- Läs högt markerar orden, och man kan trycka på ett ord för att höra det. Det finns knappar för Nästa och Tillbaka.
- Efter sagan kommer två frågor om vad som hände. Två rätt svar ger 5 mynt, med samma dagstak som minispelen (`kind: 'mini'`).
- Lästa sagor sparas i den nya nyckeln `svantedex-p<id>-stories` (en lista med id:n). Lägg till nyckeln i CLAUDE.md. Läs den med standardvärdet `[]`.
- Bocken "Läst" visas i listan.
- Sagor: "Snorlax som inte ville vakna" och "Magikarp som ville flyga". I den andra blir Magikarp till slut Gyarados.

**Steg A2 – Fyra sagor till:** ✅ KLART
- "Pikachu och åskvädret"
- "Eevee som inte kunde välja"
- "Charmanders lilla låga"
- "Psyduck och huvudvärken"

## Del B – Jakten på alla 151

**Steg B1 – Se till att alla 151 går att få.** ✅ KLART (saknade lades i vilda listor; kontrollskript: se historik)
- Skriv ett skript som listar vilka id:n som inte går att få. En Pokémon går att få om den finns i en vild lista, i ett pris, genom utveckling eller i Mörka djupet.
- Lägg till de som saknas i de vilda listorna, främst i de nya områdena i Del C. Exempel: Farfetch'd, Kangaskhan, Tauros, Mr. Mime, Scyther, Pinsir, Chansey, Tangela, Lickitung, Hitmonlee, Hitmonchan, Porygon, Jynx och Zapdos.
- Gör B1 **efter** C1–C3, så att de nya områdenas listor redan finns.
- Mewtwo och Mew läggs **inte** i någon lista.

**Steg B2 – Mewtwo i Mörka djupet.** ✅ KLART (`doorOpen`, `startMewtwo`, strid nivå 54, fångas på nivå 40, `state.deep.mewtwo`)
- När man har **fem märken** (Snöberget klart) och hoppar ner i hålet finns **Den hemliga dörren** vid utgången.
- Bakom dörren väntar Mewtwo i en stark strid, på ungefär nivå 40. Den som vinner får fånga Mewtwo med en läsfråga, och fångsten är säker.
- Sparas i `state.deep.mewtwo = true`, med standardvärdet `false`.

**Steg B3 – Mew och firandet.** ✅ KLART (Mew i Dagens spår vid 145 fångade, `party151`, `state.extra.all151`, `r-mewkrona`)
- När man har fångat minst 145 olika berättar Professor Carl om en rosa Pokémon som har setts.
- Nästa Dagens spår har då Mew som pris.
- När alla 151 är fångade kommer en stor fest-skärm med Morfar Anders och Professor Carl.
- Belöningen är en ny sak, **Mew-kronan** (`r-mewkrona`).

## Del C – Tre nya områden

Ordning: Vulkanen → **Snöberget** → **Himlaskogen** → **Spökskogen**. Det blir sju märken totalt.

**Viktigt för sparningar och texter:**
- Nya områden läggs **sist** i `AREAS`. `prog()` skapar deras läge.
- Mästarkepsen ges fortfarande vid 4 märken. Ändra aldrig det villkoret.
- En ny belöning, **Stjärnmästarkepsen** (`r-sjumarken`), ges vid alla 7 märken.
- Texter med "alla fyra märken" och visningen `/4` ska räkna med `AREAS.length`.
- Morfar Anders gratulerar vid sista märket.
- Kör balanssimuleringen för varje ledare.

**Steg C1 – Snöberget** (nivå 18–24, öppnas med Eldmärket) ✅ KLART (`sno` i `AREAS`, Snöbyn, sidostigar `collect` (Igloon, `quest.signe`) och `race` (Pulkabacken, `quest.hedda.best`), märkesräkning via `AREAS.length`)
- **Vilda Pokémon:** Seel, Dewgong, Shellder, Cloyster, Jynx, Dratini och Dragonair. Supersällsynta: Lapras och Articuno.
- **Tränare:** kusin Nanna och kompisen Ville.
- **Ledare:** Snöledaren Alicia, som ger **Ismärket**. Lag: Dewgong, Cloyster, Jynx och Lapras, nivå 30–32.
- **By:** Snöbyn med köpmannen Frost. Säljer vinterkläder. Lyxsaken är Snöflingekronan (1 200 mynt).
- **Sidostigar:**
  - **Pulkabacken** med kompisen Hedda: ett läsrace där man läser ett ord snabbt och väljer rätt tre gånger.
  - **Igloon** med kompisen Signe: tre snöbollar längs stigen ger varm choklad (drycker och mynt).

**Steg C2 – Himlaskogen** (nivå 22–28, öppnas med Ismärket) ✅ KLART (`himmel`, Molnbyn, `backType: 'vingar'`, ballongspår med Morfar Anders till Dragonair, Fågelholken `type: 'nest'` med kusin Nanna)
- En skog uppe bland molnen, med flygande och psykiska Pokémon.
- **Vilda Pokémon:** Pidgeotto, Fearow, Doduo, Farfetch'd, Butterfree, Abra, Drowzee, Jigglypuff, Mr. Mime, Scyther och Porygon. Supersällsynta: Zapdos och Dragonite.
- **Tränare:** kompisarna Signe och Hedda.
- **Ledare:** Himlaledaren Sam, som ger **Molnmärket**. Det blir kul att Sam från Stranden har blivit ledare.
- **By:** Molnbyn med köpmannen Fjäder. Lyxsaken är Änglavingar, en ny `backType`.
- **Sidostigar:**
  - **Luftballongen:** ett spår genom molnen som leder till Dratini.
  - **Fågelholken:** hjälp Pidgey-ungar hem, ett läsuppdrag.

**Steg C3 – Spökskogen** (nivå 26–32, öppnas med Molnmärket, sista området) ✅ KLART (`spok`, ledare Spökledaren Luna, Spökbyn med Viskan, `backType: 'lyscape'`, Hemsökta huset `type: 'house'` ger Haunter, Lyktspåret med Spöket Bu ger Gengar, `r-sjumarken` vid 7 märken)
- En mörk skog med lyktor. Spännande, men snäll, inte läskig.
- **Vilda Pokémon:** Gastly, Haunter, Zubat, Golbat, Venonat, Venomoth, Gloom, Parasect, Cubone, Marowak, Hypno och Kangaskhan. Supersällsynt: Gengar.
- **Tränare:** kusinerna Hugo och Sixten.
- **Ledare:** Spökledaren Luna (vald av Claude).
- **By:** Spökbyn med ett snällt spöke som köpman. Lyxsaken är en Spökcape som lyser.
- **Sidostigar:**
  - **Det hemsökta huset:** Gastly leker kurragömma, och man läser ledtrådar för att hitta den.
  - **Lyktspåret:** ett spår där man tänder lyktor.

**Steg C4 – Avslut.** ✅ KLART
- Carl-tips för de nya områdena och Dagens spår-platser (`DAILY_PLACES`) för dem.
- README, test hela vägen med gamla sparningar, och spara till GitHub.

## Ordning att bygga

A1 → A2 → C1 → C2 → C3 → B1 → B2 → B3 → C4.

---

# Plan 3: fler sätt att fånga och fler sidostigar ✅ KLART

1. **Fiske på fler ställen** ✅ KLART
   - Fiskeplatser (`type: 'spot'`, `FISH_POOLS`): Bäcken i Skogen, Underjordiska sjön i Grottan och Isfisket i Snöberget, plus Fiskar-Fabbe på Stranden.
   - Allt fiske räknas i `state.extra.fish.n`. Efter tio fiskar ger Fabbe en Fiskehatt (`r-fiskehatt`).
2. **Glittrande gräs:** ✅ KLART (`glitterBtn`, `state.extra.glitter = { day, done: [områden] }`, fångstchans 0,9)
3. **Kvälls-Pokémon:** ✅ KLART (`isNight`, `NIGHT`-listan, klassen `night-map`)
4. **Safariparken:** ✅ KLART (`SAFARI`, öppnas från Områden efter två märken, 30 mynt för 10 safaribollar, `state.safari`)
5. **En ny sidostig per område:** ✅ KLART (spår med `guide`, `dig` med `sd.dig`, `race` med `sd.race`; Månskensgläntan har `night: true`)
   - Skogen: Bikupan
   - Stranden: Sandslottet
   - Grottan: Gruvvagnen
   - Vulkanen: Lavastenarna
   - Himlaskogen: Regnbågsbron
   - Spökskogen: Månskensgläntan (bara på kvällen)

## Plan 4: bättre fiske ✅ KLART
- Varje fiskeplats har eget utseende (`t-skog`, `t-strand`, `t-grotta`, `t-sno`) och egen lista i `FISH_POOLS`.
- Fiskskuggor simmar i vattnet. Skuggan under flötet visar hur ovanlig fisken är.
- Spön: Metspö, Bra spö efter 10 fiskar och Superspö efter 25. Bättre spö gör ovanliga fiskar vanligare.
- Fiskebok (`renderFishBook`) med alla fiskar per plats, antal och största vikt.
- Varje fisk vägs. Rekordfisken sparas.
- Plask-animation när man drar upp.
- Allt sparas i `state.extra.fish = { n, rod, book, record }`.

## Plan 5: Mitt hus ✅ KLART (första versionen)
- `hus.js`, skärmen `#hus`, knappen Mitt hus på startsidan och i spelmenyn.
- Möbler, tapeter och golv köps under **Hem** i byarna (`slot: 'hem' | 'tapet' | 'golv'` i `ITEMS`). Säng och matta är gratis.
- Möblerna dras fritt med fingret. Ett kort tryck väljer en möbel, och den kan läggas undan.
- Upp till tre Pokémon bor i huset. Man kan mata, leka och borsta dem en gång var per dag (`happy`).
- Glada Pokémon (minst tre hjärtan) får 25 % mer erfarenhet i äventyret (`Hus.happyUids()` i `gainXp`).
- Man kan hälsa på i syskonets hus, men bara titta.
- Idéer: fler möbler per by, väggtavlor med Pokémon man har fångat, flera rum.

## Plan 6: mer i huset ✅ KLART
- Julpynt: Julgran och Julstjärna (gratis, `season: 'jul'`, syns i december till 6 januari) och tomteluvor på Pokémon (`house.xmas`).
- Tavlor med fångade Pokémon (`{ id: 'tavla', pk }`, högst sex per rum).
- Två av varje möbel (`MAXCOPY`), Vänd-knapp (`flip`).
- Nya möbler: Pokéboll-kudde, Badboll, TV, Piano. Trädgårdssaker: Äppelträd (gratis), buske, blomrabatt, staket, parkbänk, damm.
- Trädgården: ett andra rum (`house.garden = { items, pets, petPos }`) med tre egna Pokémon.
- Kväll: rummet blir mörkare och Pokémon sover (Zzz).
- Presenter: glada Pokémon hittar ibland en present (5 mynt), högst en per Pokémon och dag (`house.gifts`).
- Hälsningar: vid besök kan man lämna hjärta, stjärna, blomma eller Pokéboll (`house.notes` hos syskonet). Syns tills man trycker Tack.

## Plan 7: mer fiske ✅ KLART
- Akvarierna i Mitt hus visar fiskar från fiskeboken.
- Kvällsfiske: `NIGHT_FISH` läggs till efter klockan 18.
- Fiskar-Fabbes utmaningar (`CHALLENGES`, hämtas i Fiskeboken, sparas i `fish.claimed`). `fish.places` minns var man har fiskat.
- Fisketävling i Fiskeboken: rekordfisk och antal för varje tränare på iPaden, med krona för den tyngsta.

## Plan 8 ✅ KLART
- **Var finns den?** på varje Pokémon-sida (`Aventyr.whereIs`).
- Fyra nya sagor: Jigglypuff, Onix, Clefairy och "Ditto och {namn}". `{namn}` byts mot tränarens namn.
- Ljudeffekter (`sfx.js`, Web Audio) som reagerar på klasserna right/wrong/caught/throw/go och mynt. Knappen "Ljud: på/av" finns under Spel.
- Fler kläder (bland annat regnbågströja med mönstret `regnbage`) och nio nya möbler.
- Rättat: Snöbyn hade samma sak-id som Lövbyns rosa mössa. Snöbyns blev `h-snomossa` (vit mössa). Den som köpt den behåller rosa mössan.

## Plan 9: anpassad svårighet och matte ✅ KLART
- ✅ Motor i `tranare.js`: `PR.step('read'|'math')`, `PR.textLevel()`, `PR.skillResult(kind, rättFörstaFörsöket)`. Sparas i `svantedex-p<id>-skill`. Tio svar: minst 8 rätt ger steg upp, högst 4 ger steg ner. Tyst för barnen.
- ✅ Föräldrarsidan: Läsning och Matte kan vara Automatisk eller låsta på ett steg.
- ✅ Äventyret: var tredje fångstfråga är matte (`makeMath`, steg 0–5, bilder att räkna på steg 0). Läsfrågor, spår, sagor och grävspelet rapporterar resultat.
- ✅ Minispelet Sifferjakten (`matte.js`, `#matte`; hette först Pokémon-matte): Butiken, Räkna Pokémon och Räknerace med tid och rekord. Ger mynt inom dagstaket.
- ✅ Gissa vem?, Sant eller falskt? (två påståenden i samma mening på steg 3–4) och Bokstavsjakt ("Lagom för dig") följer och rapporterar till motorn.

## Plan 10 ✅ KLART: fler sagor och roligare möbler
- Kapitelboken "{namn}s stora resa" (`BOOK` i `berattelser.js`): fem kapitel, ett nytt per dag. Sparas i `svantedex-p<id>-chapters`.
- Nya sagor: julsagan (bara i december, `season: 'jul'`), Morfar Anders och bollen, Farmor Lottas paj och Gengar.
- Femton nya möbler: kök (kylskåp, spis, matbord, fruktskål), Pokéboll-lampa, Pokéboll-matta, märkeshylla som visar märkena, studsmatta, rutschkana, discokula, godisautomat, raket, fontän, pool och lekslott.
- Roliga möbler reagerar på tryck (`FUN` i `hus.js`). Godisautomaten ger ett hjärta en gång per dag (`house.candy`).
- Möbelset (`SETS` i `hus.js`): Köket 30, Lekplatsen 40 och Festen 50 mynt, en gång var (`house.sets`).

## Plan 11 ✅ KLART: Tillsammans
- Ny sida `#tillsammans` i `syskon.js`, knapp med röd prick på startsidan (syns med minst två tränare).
- Brevlådan: brev (färdiga meningar eller egen text, max 80 tecken), mynt (5/10/20) och kläder som gåva. Sparas i mottagarens `svantedex-p<id>-syskon` (`inbox`).
- Veckans uppdrag i `svantedex-uppdrag` (gemensam): fånga, fiska, läsa eller skicka brev. Startvärde (`base`) sparas per tränare när veckan börjar. 40 mynt var.
- Byten utan att sitta samtidigt: `offer` i den egna `syskon`-nyckeln. Mottagaren väljer vad den ger. Bytet skriver i syskonets sparade äventyr och i det egna via `Aventyr.edit`. Kadabra, Machoke, Graveler och Haunter utvecklas vid byte. Pokémon som byts bort flyttar ut ur huset.

## Plan 12 ✅ KLART: större hus
- `ROOMS` i `hus.js`: Köket, Akvarierummet, Troférummet, Lekrummet och Hemliga källaren. Köpta rum i `house.built`, innehåll i `house.rooms[id]` (`items`, `pets`, `petPos`, `wall`, `floor`). Standard tomt, så gamla hus ser ut som förut.
- Specialsaker: middag (`house.dinner`), kurragömma (5 mynt första gången per dag, `house.seekDay`), stor akvarievägg, troférum, skattkista (`house.chest`). Källaren låses upp med tre knack på luckan i Rummet.
- Pokémon kan bara bo i ett rum åt gången. `happyUids` räknar med alla rum.

## Underhåll 20 december 2026 ✅ KLART
- PLAN.md rättad: början visade gamla steg för Pikachu-spåret, och namnlistan sa att Nanna, Signe, Hedda, Ville och Alicia saknade roller. Ingen kod ändrad, `APP` höjd till v43.

## Plan 13 ✅ KLART: dela upp aventyr.js
- `aventyr.js` (157 kB) är uppdelad i sex filer: `aventyr.js` (grunden), `aventyr-sidostigar.js`, `aventyr-fiske.js`, `aventyr-carl.js`, `aventyr-strid.js` och `aventyr-karta.js`. Koden är densamma, bara flyttad. Inga sparnycklar eller format ändrade.
- Filerna delar på saker via `window.AventyrInre` (se README). `state = fresh()` byttes mot `resetState()`, som tömmer samma objekt.
- Nya filer i `index.html` och `SHELL` i `sw.js`, `APP` v44.
- Test i Chrome: gammal sparning i v1-format (flyttas till v2 som förut), en stor v2-sparning i alla områden och en tom start. Varje klickbar sak på kartan gav exakt samma sida och samma sparade data som den gamla koden. Välj första Pokémon, Börja om och byten via `Aventyr.edit` gav samma resultat. Inga nya fel.

## Plan 14 ✅ KLART: julafton
- Ny fil `jul.js`, sidan `#jul` och knappen `#julBtn` på startsidan (syns 1 december–6 januari, röd prick när en klapp väntar).
- Morfar Anders som tomte (`TOMTE`-utseende med nya huvudbonaden `head: 'tomte'` i `tranare.js`). Allt han säger kan läsas upp, och man kan trycka på orden.
- 1–23 december: nedräkning och ett paket att skaka. Julafton (och fram till 6 januari): tre tryck öppnar klappen med en jul-Pokémon (`GIFT_PK`, den första man inte har fångat), Tomteluva (`r-tomteluva`, ny sist i `ITEMS`) och 100 mynt. Utan äventyr: 50 extra mynt i stället för Pokémon.
- 25–31 december: en liten klapp per dag (`SMALL`: mynt, Pokébollar eller drycker).
- I Mitt hus ligger ett paket vid julgranen när en klapp väntar (`julGift` i `hus.js`).
- Ny nyckel `svantedex-p<id>-jul` (standard `{}`), sparad per julår så att det fungerar nästa jul också. `APP` v45.
- Test i Chrome med låtsat datum (20 dec, 24 dec, 26 dec, 3 jan, 10 feb), med och utan äventyr. Klappen kan inte öppnas två gånger, gamla sparningar ändras inte förrän man öppnar en klapp, och inga fel på någon sida.

## Plan 15 ✅ KLART: klistermärkesalbum
- Ny fil `album.js`, sidan `#album`, kortet Klistermärken i spelmenyn och en röd prick på Spel-knappen (`#spelBtn`).
- `PAGES`: sex sidor med 8 märken var (48 totalt). Varje märke har id, namn, hur man får det, Pokémon på märket och ett villkor som läser de vanliga sparnycklarna (äventyr, fiske, sagor, kapitelbok, Sifferjakten, hus, Tillsammans, uppdrag, jul och sett).
- `check()` delar ut märken automatiskt, även för sådant som gjordes innan albumet fanns, och körs när man kommer till startsidan. Märken försvinner aldrig, även om villkoret slutar stämma (till exempel efter ett byte).
- Klistra in: 5 mynt per nytt märke och 30 mynt per full sida, en gång (`seen` och `pages`).
- Ny nyckel `svantedex-p<id>-album` (standard `{}`). `APP` v46.
- Test i Chrome: en gammal sparning gav 27 märken och 135 mynt en gång (inte igen vid omladdning), en tom sparning gav ett tomt album utan att något sparades, och alla sidor i appen öppnas utan fel.

## Plan 16 ✅ KLART: göra Pokémon pigga
Barnen tyckte att det var konstigt att hela Pokémon. Orsaker: knappen Vila flyttade Pokémon till lådan, men där blev de aldrig piggare. Drycker gick bara att ge i strider mot tränare.
- `aventyr-strid.js`: knappen **Dryck** på trötta Pokémon under Laget (samma mängd som i strid). Dryck finns nu också i strider mot vilda Pokémon. I v47 blev Pokémon helt pigga direkt vid **Ta med**. Det ändrades i v95. Märken visar `av ${AREAS.length}` i stället för `av 4`.
- `aventyr-karta.js` och `aventyr-carl.js`: tipset om trötta Pokémon säger "ge dem en dryck" när inget Center är passerat.
- Inget sparformat ändrat. `APP` v47. Testat i Chrome: dryck på kartan, vila och ta med, Center, dryck i vild strid, inga fel.

### ✅ V95 – vila i lådan över tid

- [x] Samma regler för alla tränare i båda länderna. Efter fem minuter eller fem avslutade strider i landet är vilan klar. Tid och strider räknas parallellt. Center och drycker fungerar som förut.
- [x] Visa livet och hur mycket som återstår med Läs högt. Räkna efter omstart och vid tidigt uttag, även om ett syskonbyte flyttar upp en Pokémon från lådan.
- [x] Provat i Chromium med äldre sparningar, simulerad tid, vinst, förlust, flykt, landbyte, två tränare, syskonbyte, Center, dryck och uppdatering från v94 till v95 med offlinestart.

# Plan 17: Lillemors trädgård

Lillemor är Morfar Anders fru, speciell för barnen. Hon älskar att odla och kan nästan all slöjd (stickning, vävning, täljning, broderi). Hon är lång och smal, har runda glasögon och grått hår ner mot axlarna, och kallas bara Lillemor.

1. **Sidostigen och första uppdraget** ✅ KLART: `garden` i Skogen i `AREAS` (från stopp 2), knappen `#gardenStop` i `aventyr-karta.js`, sidan `#tradgard` i den nya filen `tradgard.js`. Hitta vattenkannan, fröpåsen och spaden med läsledtrådar (`QUEST`, tre nivåer). Ger en låda och tre frön.
2. **Odla** ✅ KLART: `PLANTS` (rädisa 1, morot 2, jordgubbe 2, tulpan 2, solros 3, pumpa 4 vattendagar). Vattna en gång om dagen. Färdig dagen efter sista vattningen. Plantor dör aldrig. Dagens frö från Lillemor (`gave`), ett frö tillbaka vid skörd, fler lådor efter 1, 5 och 10 skördar. Växthus på vintern (november–mars).
3. **Pokémon på besök** ✅ KLART: `VISITORS` (Oddish, Bellsprout, Bulbasaur, Butterfree, Paras, Exeggcute, Tangela, Venonat), en per dag när något har vuxit. Rätt svar på en odlingsfråga ger Pokémon via `Aventyr.edit`. Syns i Var finns den?
4. **Slöjdboden** ⏳ VÄNTAR: boden står i trädgården med skylten "Öppnar snart". Idéer: väva en matta efter mönster, fläta en korg genom att läsa stegen i ordning, sticka en halsduk genom att räkna maskor och tälja en fågel. Det man gör blir möbler, och halsdukar kan sättas på Pokémon i huset (som tomteluvorna). Materialet kan komma från korgen (`basket`).
5. **Huset** ✅ KLART: möblerna Tulpaner i vas, Solrosor och Stor pumpa (`g-*` sist i `ITEMS`, ritade i `F` i `hus.js`) ges första gången man skördar sorten. Middag i Köket med en grönsak ur korgen ger två hjärtan (`Tradgard.useVeggie`). Lillemor hälsar på en gång (`lmHouse`). Knapp till trädgården i huset. Belöningar med `slot: 'hem'` visas inte bland klädbelöningarna i byn eller i Troférummet.
6. **Extra** ✅ KLART: syskonen kan vattna varandras lådor (`helped`, `helps`). Trädgårdshatt (`r-tradgardshatt`) vid första skörden. Albumet har sidan Trädgården (8 märken, form `leaf`). Sagan "Lillemor och det lilla fröet" (`lillemor-fro`).
7. **Avslut** ✅ KLART: ny nyckel `svantedex-p<id>-tradgard` (standard `{}`). `APP` v48. Test i Chrome över fyra låtsade dagar (uppdrag, så, vattna, skörda, besök, möbel i huset, middag, vattna åt syskon, syskonets hälsning, albumet) och med gamla sparningar utan nyckeln. Inga fel.

## Plan 18 ✅ KLART: mer varierad Räkna Pokémon
Svante tyckte att Räkna Pokémon var enformigt och lite för lätt. Det ska fortfarande vara svarsalternativ.
- `TYPES` i `matte.js`: 15 sorters uppgifter med lägsta och högsta räknesteg: `rakna`, `plus`, `borta`, `gomda`, `snabb` (bilderna göms efter 2–3 sekunder), `monster`, `flest`, `tio`, `fler`, `dubbelt`, `udda`, `vagen`, `rader`, `dela` och `storst`. Steg 0 har 8 sorter och steg 1 har 12.
- `roundTypes()` blandar sorterna, 8 per omgång, utan samma sort två gånger i rad.
- `ask()` klarar färdiga svar (`choices`, till exempel Jämnt/Udda eller Pokémon-namn), valfritt antal alternativ (`n`, 3 på steg 0 och annars 4) och `after` för snabbtitten.
- `APP` v49. Test i Chrome: 32 uppgifter på varje räknesteg 0–5, rätt svar fanns alltid bland alternativen och det kom inga fel.

## Plan 19 ✅ KLART: Moster Signes utseende
- Moster Signe är lång och smal och har långt, rakt, ljust hår ända ner till rumpan. Ny hårstil `rakt` och ny inställning `tall: true` i `PR.avatar` (`tranare.js`). `SIGNE_LOOK` i `aventyr-sidostigar.js`.
- Lillemor använder också `tall: true` i stället för CSS-skalning. `APP` v50.

## Plan 20 ✅ KLART: bananer till Professor Carl
- Bananfröet hittar man på två sätt:
  - **Mankey i palmen** på Stranden (`palm` i `AREAS`, `visitPalm` i `aventyr-sidostigar.js`, knappen `#palmStop` i kartan). En räkneuppgift efter räknesteget (`palmQuestion`), sparas i `extra.palm.done`.
  - **Flaskpost** i fisket (`aventyr-fiske.js`): en gång, 30 % chans per napp när man har fiskat minst 3, sparas i `extra.fish.bottle`. Brevet är från Kapten Kokos.
- **Bananplantan** `banan` i `PLANTS` (5 vattendagar, ger 2 bananer), ritad som ett bananträd. Lillemors första uppdrag lägger nu till frön i stället för att skriva över dem.
- **Carl** (`aventyr-carl.js`): med en banan i korgen frågar Carl efter den när man trycker på lampan. Första bananen ger ett valfritt pris, `r-labbrock` (nytt tröjmönster `labbrock`) eller `r-bananhatt` (ny huvudbonad `banan`). Andra bananen ger det andra priset, och sedan ger varje banan 3 stjärnbollar. `bananaHint` tipsar om fröet.
- **Albumet:** Trädgården har två nya märken, `g-bananfro` och `g-carl`.
- `APP` v51. Test i Chrome: Mankey (fel och sedan rätt svar), bananfrö före första mötet med Lillemor, skörd, tre bananer till Carl, flaskpost, klistermärken och klicktestet i äventyret. Inga fel.

# Plan 21 ✅ KLART: Drakfjället (hemligt namn tills pusslet är klart)

Ett nytt område med två delar: en dal med drakar längst ner och tre toppar ovanför molnen. Morbror Olof bor där och hjälper barnen. Han har kort brunt hår (nästan inget) och mustasch, och figuren behöver kunna rita mustasch. Ledaren heter Drakledaren Embla. Det finns en ny ledare och ett åttonde märke. Området låses upp med ett pussel, och alla sju tidigare märken måste vara klara.

1. **Pusselbitarna** ✅ KLART: 9 bitar, sparade i `extra.puzzle` (`got`, `placed`; standard tomt).
   - Bitarna i de 7 områdena syns som en glittrande prick på kartan nära en speciell plats, när områdets ledare är besegrad: Skogen (Trädkojan), Stranden (Sandslottet), Grottan (Kristallspåret), Vulkanen (Varma källan), Snöberget (Igloon), Himlaskogen (Fågelholken) och Spökskogen (Hemsökta huset).
   - En bit i Mörka djupet när man har tagit sig ut, och en hos Lillemor efter första skörden.
   - Man tar en bit genom att lösa en liten gåta som passar läsnivån. Carl ger ledtrådar.
2. **Pusselramen** ✅ KLART: en knapp på kartan när man har första biten. Man drar bitarna till rätt plats. Bilden är dold tills alla 9 ligger där. Då visas en dal med en drake och toppar över molnen, och namnet **Drakfjället**. Vägen öppnas när alla 7 märken också är klara.
3. **Dalen** ✅ KLART (platserna i steg 4 saknas än): en ny karta (dimmiga berg, vattenfall, klippor). Starkare tränare än i Spökskogen. Vilda Pokémon är bland andra Gyarados, Lapras, Onix, Seadra, Arbok och Charizard. Morbror Olof möter barnen vid starten.
4. **Speciella platser i dalen** ✅ KLART: Drakboet (ett drakägg som kläcks till Dratini efter några dagar), Fossilklippan (bärnsten väcker Aerodactyl) och Vattenfallet (fiske med Dratini och Gyarados).
5. **Ovanför molnen** ✅ KLART: en vild Dragonite flyger barnet upp. Tre toppar, en isig, en med åska och en brinnande, med Articuno, Zapdos och Moltres. Varje fågel har en utmaning innan man får försöka fånga den.
6. **Ledaren och åttonde märket** ✅ KLART: en ny ledare längst upp i dalen. Se upp med allt som räknar "alla märken" (`allBadges`, Carls tips, albumet och Mewtwo-dörren). Sju märken krävs fortfarande för pusslet.
7. **Flytta** ✅ KLART (drakarna och Aerodactyl i steg 3, fåglarna i steg 5): Dratini, Dragonair, Dragonite, Aerodactyl, Articuno, Zapdos och Moltres finns sedan bara på Drakfjället. Ta bort dem från de vilda listorna i Snöberget, Himlaskogen, Stranden, Vulkanen, Grottan och Safariparken. Luftballongen i Himlaskogen ger i dag Dragonair och behöver ett nytt pris. Fossil i Gruvhyddan ger fortfarande Omanyte och Kabuto. Den som redan har fångat dem behåller dem (sparade data ändras inte).
8. **Extra** ✅ KLART: en albumsida för Drakfjället, drakkläder (drakhuva och drakvingar), en saga, tips från Carl och uppdaterad Var finns den?
9. **Test och avslut** ✅ KLART: gamla sparningar med och utan de flyttade Pokémon, ett helt pussel och alla gamla områden.

Steg 1–2 gjordes 20 december: ny fil `aventyr-pussel.js` (mellan `-strid` och `-karta`). `PIECES` innehåller område, plats, symbol, villkor och gåtor i tre nivåer. Glittret ritas med `spotHtml` i kartan, och `visitPiece` visar gåtan. Pusselramen (`renderPuzzle`) fungerar så att man trycker på en bit och sedan på rätt ruta, och `renderReveal` visar bilden och namnet. Knappen `#puzzleBtn` sitter högst upp på kartan, och Carls tips kommer från `puzzleHint`. Lillemors bit finns i `tradgard.js` via `window.Pussel`. `APP` v52. Testat i Chrome: gåta, Lillemors bit, alla nio lagda, bilden visas, gamla sparningar och inga fel.

Steg 3, 6 och 7 gjordes 20 december:
- `drak` sist i `AREAS` med `secret: true`, nivå 32. Vilda Pokémon: Gyarados, Onix, Seadra, Arbok, Graveler, Rhyhorn, Fearow, Lapras, Rhydon, Charizard, Dratini, Dragonair, Aerodactyl och Dragonite.
- Tränarna Klättraren Måns och Drakvännen Kim, och Drakledaren Embla med Aerodactyl, Gyarados, Dragonair och Dragonite (nivå 46–50).
- `MAIN`, `puzzleDone`, `secretOpen` och `badgeTotal` finns i `aventyr.js`, och `unlocked()` hanterar det hemliga området.
- Områdeslistan visar Drakfjället först när pusslet är klart. När man vinner mot Spökledaren med ett klart pussel kommer rutan "Vägen är öppen!". När man vinner mot Embla gratulerar Morbror Olof. Var finns den? säger "En hemlig plats" tills pusslet är klart.
- Morbror Olof (`OLOF_LOOK`) visas första gången man kommer dit (`extra.drak.met`). Figuren har fått `mustache` och hårstilen `snagg`.
- Flyttat: 142, 147, 148 och 149 är borttagna från Grottan, Snöberget, Himlaskogen och Safariparken. Luftballongen ger Pidgeot (18) i stället för Dragonair. Kusin Nannas Dragonair är kvar som motståndare.
- `APP` v53. Testat i Chrome: sju märken utan pussel (dolt), pussel med sex märken (låst), vinst mot Spökledaren som öppnar vägen och Olof, vinst mot Embla, Var finns den? för alla 151 (alla har en plats) och gamla sparningar. Inga fel.

Steg 4 gjordes 20 december: ny fil `aventyr-drak.js` (mellan `-pussel` och `-karta`).
- **Drakboet**, sidtypen `egg`: `visitEgg` och `extra.egg`. Man värmer ägget en gång om dagen, och efter tre dagar kläcks en Dratini på nivå 20.
- **Fossilklippan:** sidtypen `dig` med `look: 'olof'` (Morbror Olof finns nu i `guide`) och bärnsten som blir Aerodactyl på nivå 34.
- **Vattenfallet:** sidtypen `spot` med `FISH_POOLS.drak`, `NIGHT_FISH.drak` och `FISH_PLACE.drak`.
- `DRAK_DECO` ritar berg, moln och vattenfall på kartan.
- Var finns den? döljer namnet även för fiske och sidoplatser tills pusslet är klart.
- `APP` v55. Testat i Chrome: ägget över tre låtsade dagar, grävspelet startar, fiskeplatsen, kartan och gamla sparningar. Inga fel.

Steg 5 gjordes 20 december:
- Platsen `drak-moln` (sidtypen `sky`) vid ledaren. Den är låst tills Drakmärket är vunnet. Sedan flyger Dragonite upp barnet (`visitSky`, `renderSky`).
- `PEAK_LIST` innehåller tre toppar med tre uppgifter var: Istoppen (`iceQ`, läsgåtor i tre nivåer), Åsktoppen (`thunderQ`, efter räknesteget) och Eldtoppen (`fireQ`, typer). Fel svar betyder bara att man försöker igen. När man klarar en topp följer fågeln med på nivå 50 (`extra.peaks`).
- Fåglarna 144, 145 och 146 är borttagna från Stranden, Snöberget, Himlaskogen och Vulkanen. Var finns den? visar "Istoppen ovanför molnen" och så vidare, med "En hemlig plats" tills pusslet är klart.
- `APP` v56. Testat i Chrome: låst före Embla, flygturen, alla tre toppar med fel och rätt svar och gamla sparningar. Inga fel.

Steg 8 och 9 gjordes 20 december:
- **Albumet:** sidan `drak` med 8 märken (`d-bit`, `d-pussel`, `d-olof`, `d-agg`, `d-fossil`, `d-embla`, `d-faglar`, `d-dragonite`). Den har `secretName: 'Hemligt'`, och `pageName()` visar det riktiga namnet först när pusslet är klart.
- **Kläder:** `r-drakhuva` (ny huvudbonad `drake`) ges för Drakmärket, och `r-drakvingar` (`backType: 'vingar'`) när alla tre fåglarna har följt med. Båda delas ut via `checkRewards` i `tranare.js`.
- **Sagan** `olof-agg`, "Morbror Olof och drakägget". Den nämner inte namnet Drakfjället.
- **Carl:** `drakHint` i `aventyr-drak.js` påminner om drakägget och Molnen. Carl säger "alla åtta märken" när Drakmärket är vunnet.
- `APP` v57. Avslutande test i Chrome: alla områden med gamla sparningar (klicktest), Var finns den? för alla 151, pusslet, Drakfjället (Olof, Embla, ägget, Fossilklippan, Vattenfallet och topparna), albumet med och utan pussel, kläderna och sagan. Inga nya fel.

# Plan 22: Mästarön (slutet på akt 1)

Mästarön öppnas när man har alla åtta märken. Kapten Sara kör barnet dit med båten från Stranden. Mästaren är **Farbror Danne**. Svårigheten är fast och ganska utmanande.

1. **Vägen dit** ✅: när Drakmärket är vunnet erbjuder Kapten Sara en båttur. Mästarön blir ett eget område (som Safariparken, inte med i `AREAS`), så att "alla märken" och områdeslistan inte påverkas.
2. **Träningsstranden** ✅: vilda Pokémon på nivå 45–55, så att man kan träna inför turneringen. Ett Center finns på ön.
3. **Mästarturneringen** ✅: fem strider i rad mot 4 Mästarvakter (gamla ledare med nya lag på nivå 52–56) och sist Farbror Danne (nivå 58–62). Mellan striderna får man vila på Center och gå hem. Turneringen sparas, så man kan fortsätta en annan dag. Förlorar man börjar man om från första vakten, utan att tappa något annat.
4. **Mästarhallen** ✅: laget som vann sparas med bild och datum. Titeln "Mästaren <namn>" visas på tränarkortet.
5. **Belöningar** ✅: en pokal i Troférummet, en mästarmantel och en albumsida.
6. **Firandet och slutet på akt 1** ✅: alla från spelet gratulerar. Professor Carl visar en karta över ett land långt borta med skuggor av nya Pokémon. Sedan står det "Slut på akt 1. Fortsättning följer!", och man kan fortsätta spela som vanligt.
7. **Test och avslut** ✅: testat med gammal sparning, hela turneringen, förlust, Mästarhallen, belöningar och albumet.

# Plan 23: Akt 2 – Morgonlandet (planeras)

Bestämt:
- **Pokémon:** nästa generation, nr 152–251.
- **Öppnas** när man har blivit Mästare (`extra.master.champ > 0`).
- **Resan:** Kapten Sara kör båten från Mästarön. Farmor Lotta och Farfar Stefan, som har rest mycket, möter upp och är guider.
- **Laget:** nystart med en ny start-Pokémon (Chikorita, Cyndaquil eller Totodile). De gamla Pokémon stannar hemma, och båten går fram och tillbaka. Hur de gamla får följa med står under "De gamla Pokémon" nedan.
- **Akt 2 ska vara större än akt 1.** Mer text är okej, men allt ska gå att läsa högt.
- **Ägg:** babyformer kläcks ur ägg (Pichu, Cleffa, Igglybuff, Togepi, Tyrogue, Smoochum, Elekid, Magby), ungefär som drakägget.
- **Sparning:** inget gammalt får ändras eller försvinna. Morgonlandet får eget lag, egen låda och egna områden som nya fält med standardvärden. Om formatet måste ändras höjs `v` och gamla sparningar flyttas över.
- "Alla 151", Mew-kronan och albummärkena för Kanto behåller sin betydelse.

Ordning (ett steg i taget):
1. **Koden klarar fler än 151** ✅: `Profiles.dexMax()` och `dexList()` i `tranare.js` ger 151 för alla och alla Pokémon i `data.js` för den som är Mästare. SvanteDex, bildsparningen, bläddringen, spelen och tränarkortet använder dem. Kanto-saker ("Alla 151", Mew-kronan, lådan och albumet) räknar bara 1–151. Testat med gammal sparning och med en låtsas-Pokémon nr 152.
2. **Fakta för 152–251** ✅ i `data.js`, i omgångar (lättläst svenska, Läs högt). Siffrorna kommer från PokéAPI:s tabeller på GitHub. Kanto-Pokémon ändras inte, så till exempel Pikachus sida visar inte Pichu.
   - Omgång 1 ✅: 152–181 (Chikorita till Ampharos). Testat som Mästare och som vanlig tränare.
   - Omgång 2 ✅: 182–205 (Bellossom till Forretress). Typen **Mörker** (`dark`) är tillagd: `TYPES` i `app.js` och `MOVE`/`SUPER` i `aventyr.js` (Mörkerbett; superbra mot Psykisk och Spöke; Kamp, Insekt och Fe är superbra mot Mörker). Ingen Kanto-strid ändras. Typknapparna i SvanteDex och sant-falskt-spelet visar bara typer som finns bland de Pokémon man kan se, och Carl nämner Mörker bara för Mästare.
   - Omgång 3 ✅: 206–229 (Dunsparce till Houndoom; Houndoom kom med så att Houndours utvecklingskedja blir hel).
   - Omgång 4 ✅: 230–251 (Kingdra till Celebi). Nu finns alla 251 i `data.js`.
3. **Sparning för Morgonlandet** ✅: egen nyckel `svantedex-p<id>-morgon` med eget lag, egen låda och egna områden. `goLand()` byter land i samma `state`. `Aventyr.edit` skriver alltid i Kanto. Testat: Kanto-sparningen rörs inte, omladdning behåller landet, och gamla sparningar fungerar. (Uppdragsboken flyttas till ett eget steg.)
4. **Resan, start-Pokémon och Färjestad** ✅ (grunden): kortet Morgonlandet under Områden för Mästare, båten dit och hem, välkomsten med Lotta och Stefan, Chikorita/Cyndaquil/Totodile, kartan med åtta bitar, Färjestad (vilda, kvälls-Pokémon, Mia, Kalle, Vindledaren Vera), Vindmärket och första kartbiten, den läskiga fyrscenen och varm choklad. Utvecklingar för nya Pokémon (bara nya id:n i `EVOLVE`). De andra sju områdena syns som "Vägen byggs".
   - 4b ✅: sidospår i Färjestad: Willys (bollar, dryck, drakfruktsjuice), Skolan (dagens läxa, läsning eller räkning varannan dag, tre frågor som följer läs- och räknestegen), Lotta och Stefan (dagens uppdrag: fånga en viss Pokémon), Hamnen (fiske med egen fiskebok) och Fyren (tänds med en elektrisk Pokémon, Fyrvaktaren Gösta). Uppdragsboken med knappen Uppdrag. Testat med gamla sparningar.
   - Kvar till senare steg: fiskeboden (spön och beten, hör till fisket), Dagens resmål när det finns fler områden, och utseendet för fröken Anna och fröken Sara.
5. **Gamla Pokémon som hjälpare** ✅: efter Vindmärket väljer man upp till tre Pokémon från Kanto (kopior, Kanto ändras inte). De syns bredvid tränaren, ger en present varje dag och hjälper i sidospår (`helperWith(typer)`, `helperIs(id:n)`): fyren, jättestenen. Byt hos Lotta och Stefan.
6. **Bärskogen** ✅: vilda och kvälls-Pokémon, lysande ögon i buskarna, Kapten Dimma första gången, fritids (ägg som värms tre dagar och kläcks till en av åtta bebisar, kurragömma), Loppis (tre saker per dag till halva priset, `PR.buyAt`), insektstävlingen (tis, tor, lör), Den gamla stenen (Celebi, stängd), Tim och Lisa, Skogsledaren Ivar och kartbit 2. Rättat: Mörker syns inte längre som svar i fångstfrågorna för den som inte är Mästare.
7. **Ruinerna** ✅: jättestenen (Macke, två räknefrågor eller en stark hjälpare), Unown-väggen (tre ord om dagen efter läsnivå, bokstäverna samlas, AKTA NATTEN), kammaren (12 bokstäver: målningen av nattväktaren och Larvitar), Elsa, Oskar och Stenledaren Greta (kartbit 3). Ny fil `aventyr-ruinerna.js`; `aventyr-morgon.js` har krokar för nya områden.
8. **Lyktstaden** ✅: lyktor på kartan, flytande marknaden (stekt ris, drakfruktsjuice), Lotte Mart (tre våningar; nya saker `h-nonla`, `s-siden-rod`, `s-siden-gul`, `m-lykta`, `m-lyktslinga` och huvudbonaden `nonla`), lyktfesten (lyktorna släcks, Sam i text, lyktmönstret; sedan en gång om dagen, dubbelt på lördagar), stationen med Tobias (tåget till områden man har varit i, tidtabellen med klockfrågor, Tobias paket), Minh, Lan och Lyktledaren Linh (kartbit 4). Ny fil `aventyr-lyktstaden.js`, ny krok `MO_DELIVER` och `moTravel`.
9. **Klocktornet och vändningen** ✅: tornets topp spärrar stigen före ledaren tills vändningen har spelats (Kapten Dimma, Nattskuggan tar klockkläppen och den senaste kartbiten, Dimma byter sida, tröst av Lotta och Stefan). Brända tornet (Raikou, Entei, Suicune springer iväg), Urverket (läsa klockan), Klockspelet (melodi att minnas, egna toner), Alma, Nils och Klockledaren Holger (kartbit 5). Ny fil `aventyr-klocktornet.js`.
10. **Virvelöarna** ✅: flyget (piloten Kim, `island: true`), Flygplatsen (flyga och souvenirbutiken med `f-dykmask` och `n-snacka`), Strömmarna (pilpussel, Lugias sång första gången), Dykplatsen (med dykmask), Bryggan (fiske), Virvelgrottan (stängd), Leo, Ines och Vattenledaren Nora (kartbit 6). Ny fil `aventyr-virvel.js`.
11. **Isgrottan** ✅: Topis frusna bastu (eld-Pokémon eller eld-hjälpare tinar den), Topis galna utmaning (tryckspel och dopp i isvaken), bastuboden (`ft-skridskor`, `h-vitmossa`, `n-bastuhandduk`), Isglidet (glidpussel med lösning, kräver skridskor), Isvaken (fiske), Frida, Sam som tränare och hans vändning (kartbiten tillbaka via ny krok `MO_TRAINER`), Isledaren Tove (kartbit 7). Sam fick utseende: liten kille med brun pottfrisyr (ny frisyr `pott`). Ny fil `aventyr-isgrottan.js`.
12. **Stålberget** ✅: den långa natten (`beats.natt`, `longNight()`: natt i hela Morgonlandet tills Morgonklockan ringer), beckmörk stig tills något lyser (elektrisk eller eld-Pokémon, hjälpare eller ficklampa), Verkstaden och Lotte Marts tredje våning (`u-ficklampa` med ny slot `gear`, `b-ryggsack`), Stationen med tågväxlarna (Tobias, Judith och Siw), Gruvan (Onix och Steelix), Ylva, Arvid och Stålledaren Rune. Den hela kartan visar Nattborgen. Ny fil `aventyr-stalberget.js`. Cykeln är inte gjord än.
13. **Nattborgen och slutstriden** ✅: kortet och båten dit (när kartan är hel), Sam och Kapten Dimma vid porten, mörka vilda Pokémon och två Skuggvakter, Unown-dörren (MORGON), slutstriden mot Nattskuggan (nivå 52–57, inget märke). Ny fil `aventyr-nattborgen.js`, området `NATTBORG` i `aventyr.js`.
14. **Morgonen, legendarerna och slutet på akt 2** ✅: nattväktaren under huvan, klockkläppen tillbaka, Morgonklockan ringer (natten slutar), soluppgången med Ho-Oh, festen med alla, 300 mynt, 10 stjärnbollar och Morgonsolens mantel (`r-morgonmantel`), hjälparna får följa med i laget, "Slut på akt 2. Fortsättning följer!". Efteråt kan Ho-Oh (Klocktornet), Lugia (Virvelgrottan) och Celebi (den gamla stenen) fångas. `APP` v79. Testat hela finalen och med gamla sparningar.
   - Vid v79 återstod bland annat starkare ledare (nivå 65–75), cykeln, Celebi-kransen för alla 251, Stugan och fler kopplingar till akt 1.
15. **Kopplingar till akt 1** (läggs till efter hand):
   - Omgång 1 ✅: drakfruktsfrö på flytande marknaden (ett om dagen, första gratis, `extra.dfro`) som växer hos Lillemor (3 dagar, möbeln `g-drakfrukt`, räknas som grönsak i Köket), Rismatta (`m-rismatta`) på Lotte Marts andra våning, albumsidan Morgonlandet (8 märken, bara för Mästare, `master: true`), sagan "Nattväktaren och lyktorna" (syns efter `beats.slut`, ger `m-nattlykta`). `APP` v80. Testat med gamla sparningar och som vanlig tränare (sidan och sagan syns inte).
   - Omgång 2 ✅: Professor Carls brev (nio brev, knappen Brev, `extra.brev`), kusinerna Hugo, Sixten och Nanna i Färjestad efter slutet (en strid om dagen, nivå 55–63, `extra.kusin`, `onWin`/`onLose` i `startBattle`), Morfar Anders och Lillemor på lyktfesten efter slutet (`beats.familj`). Ny fil `aventyr-efter.js`. `APP` v81. Testat med gamla sparningar.
   - Omgång 3 ✅: kapitelboken "Resan till Morgonlandet" (`MBOOK` i `berattelser.js`, åtta kapitel, sparas i `chapters.morgon`, kapitel öppnas efter märken och efter slutet, ett per dag). `APP` v82. Testat med gamla sparningar: den gamla bokens framsteg finns kvar.
16. **Efter akt 2: ledarna kämpar igen** ✅: tryck på en vunnen ledare i Morgonlandet efter slutet. Utvecklade lag på nivå 65–75 (`65 + områdets nummer + vinster`, högst +3), en gång om dagen per ledare (`extra.revansch`), 60 mynt och 4 stjärnbollar. Ledarpokalen (`m-ledarpokal`) när alla åtta är vunna igen. `APP` v83.
17. **Cykeln** ✅: `u-cykel` (utrustning, 150 mynt) på Lotte Marts tredje våning, och Cykelbanan i Färjestad: tre filer, stenar och pölar, högst två krockar för att vinna mot Judith och Siw, pris en gång om dagen (`extra.cykel`). `APP` v84.
   - ✅ Celebi-kransen (v85). Fest på kartan i båda länderna när alla 251 är fångade. Garderoben visar om tränaren redan fått kransen. Testat i Chromium med äldre testsparningar vid 250 och 251 samt efter omladdning.
18. ✅ **Stugan vid hamnen** (v86). Egen nyckel, boende, veranda, loft och möbler. Test med äldre sparningar i Chromium.
   - ✅ Akvarium och drakfruktsträdgård (v87). Test i Chromium med äldre sparningar, sidbyte, omladdning, dagbyte, skörd och matning.

   - ✅ v88. Samma rismatta i båda husen. Gamla köp gäller. Kuddar med initialer, tydligare uppläsning och test av offlineköp i Chromium.
19. ✅ **[Granskning av akt 2](GRANSKNING-AKT-2.md)** utförd. Åtgärder i v89–v93 följer här. Se punkt 20 för kvarvarande risker.
   - [x] Återuppta avbrutna scener vid Sam, ledarna och finalen utan förlorade eller dubbla belöningar. Skydda oläsbara sparningar. ✅ v89: `aventyr-fortsatt.js` ("Fortsätt berättelsen" på kartan för saknad kartbit, ledarens scen, Sam, hel karta, slutstriden, klockan, soluppgången och festen), `beats.vakt`/`lon`/`fest` i finalen, Runes text pekar mot båten. `LOCKED` i `aventyr.js`: trasig eller okänd sparning skrivs aldrig över, rutan "Äventyret vilar" med kopiering, meddelande vid skrivfel. Testat i Chromium med alla fem avbrotten från granskningen, en gammal färdig sparning, trasig Kanto, Kanto v3, trasig Morgon och Morgon med trasig Kanto, och de gamla testsparningarna.
   - [x] Gör alla 251 nåbara från varje startval. Rätta ledtrådar och övergången från Mästarön till läxan. ✅ v90: 15 arter i det vilda, fler ägg på fritids (de två andra startfamiljerna, sedan valfritt), Raikou, Entei och Suicune i Brända tornet efter slutet (`extra.hund`), `AV.MO_CATCH` för Carls tips (alla 152–251 har nu ett tips), `refreshDex` i `app.js` och skolans läsuppgift läser `PR.dexList()`. Testat med skript (100 av 100 för alla tre startval) och i Chromium.
   - [x] Rätta tidtabellen, fiskeboken, erfarenheten, ordlistorna och uppdragsboken. ✅ v91: tidtabellen räknar i minuter (inga 8.60), fiskeboken visar bara landets platser, kvällsfiskar, rekord och tävling (Morgonlandet: tre platser), stekt ris använder `xpNeed(m)`, husbonusen bara i Kanto, Unown-ord för alla 26 bokstäver på varje nivå, dagens uppdrag godkänner utvecklad fångst, kartknappen visar "1 stulen", Carl har råd för Stålberget och borgen och tar det som stoppar stigen före läxan, kapitel 7 öppnas efter Sam, räknesteg 1 håller sig till 10, Verkstaden pekar mot Lotte Mart, ledarnas returstrider högst nivå 75. (Äggen rättades i v90.)
   - [x] Prova ett kort vägval i Virvelöarna. ✅ v92: Överfarten (`MO_BLOCK.virvel` vid stopp 2, `playVag` i `aventyr-virvel.js`): vänd en pil, "Hör igen", "Visa mig" efter en miss, blinkande ruta efter två, valfri längre väg till en skattkista (`beats.vag`, `beats.vagskatt`). Testat i Chromium.
   - [x] Fler moment på stigen (föräldern ville bygga vidare och utvärdera senare). ✅ v93: `aventyr-huvudvag.js` med Bärspåret (Bärskogen, stopp 5), Lyktbron (Lyktstaden, stopp 3) och Isbron (Isgrottan, stopp 5). Lyktmönstret och isglidet fick hjälp (nummer, Visa igen, Visa mig, ledtråd efter två missar). Dörren i Nattborgen: uppläst ledtråd, Sam hjälper, gå tillbaka, bara första svaret räknas. Testat i Chromium.
   - [ ] Utvärdera momenten när barnen kommer dit: förstår de målet, vill de göra en tur till, tar Selma den långa vägen? Färjestad, Ruinerna, Klocktornet och Stålberget har redan egna stopp på stigen (fyren, stenen, trappan, ljuset).
20. ✅ **[Ny granskning av akt 2 i v93](GRANSKNING-AKT-2-V93.md)** dokumenterad i v94. Huvudväg, avbrott, samling, stöd, svårighetsgrad, gamla sparningar och offline provade i Chromium. Nedan är förslag från granskningen. Inga av dessa fel har rättats i v94.
   - [x] **v96** Skydda originalen vid ogiltig eller avbruten import och vid fullt lagringsutrymme. `tranare.js` kontrollerar filen, sparar råtexten tillfälligt och verifierar bytet. Vid avbrott återställs originalen före spelstart. `tests/kopia.py` provade i Chromium med två tränare, äldre Kanto, Morgonlandet, full lagring, tio avbrottslägen och elva skrivfel. Även uppdatering från v95 och offlinestart testade.
   - [x] **v97** Pausa äldre flikar vid ändringar i samma tränares äventyr. Kontroller före skrivning, efter vila och när en annan flik sparar. Kistan i Bärskogen, belöningen och framstegen fanns kvar efter omladdning. Även två olika tränare, byte av land och läsfel testades i Chromium med `tests/flikar.py`. Huvudvägen genom akt 2 provades med förstärkt testlag.
   - [x] **v97** Skilj saknad nyckel från läsfel vid resa. Lås även sparad text `null` och ofullständiga äventyr utan att ersätta originalet.
   - [x] **v98** Skilj saknad nyckel från läsfel för plånboken. `tests/final.py` provade fel vid båda delarna av slutbelöningen i Chromium. Efter nytt försök fick tränaren 300 mynt, mantel, tio bollar och hjälpare en gång. Gamla vinster med mantel utan nytt kvitto betalades inte igen. Även avbrotten från granskningen och offlinestart testades.
   - [x] Gör hjälpen synlig i Bärspåret, uppdatera den vid omspelning på Lyktbron och efter ändrade pilar på Överfarten. Stoppa båten när spelaren lämnar. ✅ v99: egna klasser `hv-berry`/`hv-flower` och en gul ring (krockade med de gamla `.berry`-reglerna), lyktmönstret släcker ledtråden under visning och tänder den när barnet får turen, knapparna är låsta under pauserna, Överfartens hjälp börjar om från startläget, båten och Strömmarna stannar när man går ut och kan inte startas två gånger.
   - [x] Behåll dagens försök i Brända tornet när bollar saknas. Kontrollera mattesteg 2 och 3 mot föräldrarsidan. ✅ v99: tornet räknar inget försök utan bollar och pekar mot Center. Skolans steg 0–1 högst 10, steg 2 högst 20, steg 3 högst 100, även felalternativen. Testat i Chromium (hjälpen gjord fel först, enligt granskningen) och med `tests/flikar.py`, `tests/final.py` och `tests/kopia.py`.
   - [x] Visa nästa faktiska hinder och läs upp ett uppdrag åt gången. Prova Veras råd, frivillig omväg till skatten och möjligheten att önska ett nytt ägg med barnen. ✅ v100: gula knappen och Carl säger momentets namn, Uppdragsboken har ett kort med nästa steg som läses upp för sig, ledarna ger tips efter två förluster, Lilla båten ligger kvar tills skatten är tagen och Per-Arne låter barnet önska en bebis. Prova med barnen (se provet i GRANSKNING-AKT-2-V93.md).
21. ✅ **[Granskning av spelmekanik och svårighet i v100](GRANSKNING-SPEL-V100.md)**. 600 genomspelningar per lagstrategi av Kanto och Morgonlandet med spelets stridsregler. v101 rättar tipsen från Holger, Tove och Linh. Förslag, i ordning:
   - [x] Ge en fjärdedel av erfarenheten till den som har stridit men blivit trött, så att startvännen inte fastnar (bara mer erfarenhet, inga nivåer försvinner). ✅ v102: `took` i `startBattle` minns vem som har varit ute. Den trötta förblir trött vid nivå och utveckling. Provat i appen: Quilava som föll gick från nivå 15 till 16, och Cyndaquil utvecklades medan den vilade.
   - [x] Låt en förlust mot en vild Pokémon ske på samma ställe i stället för två steg bakåt. ✅ v103
   - [x] Sam ger ett tips efter två förluster mot Nattskuggan. ✅ v103
   - [x] Mjuka upp Mästarön utan att sänka nivåerna. ✅ v103: taktikruta före varje vakt (`masterPlan`) och en Mästardryck efter varje vakt (`masterBreak`). Simulerat: 6–11 omstarter i mitten i stället för 21–35. Halva livet tillbaka gav nästan ingen skillnad, eftersom de trötta förblev trötta. Mät barnens försök innan något mer ändras.
   - [x] Visa trötta Pokémon tydligare och föreslå Center när den första i laget är trött. ✅ v103
   - [x] Egen ritning för stigen i Isgrottan och Nattborgen. ✅ v103: `LAYOUT_IS` och `LAYOUT_BORG` i `aventyr.js`; sidoplatserna i Isgrottan flyttade.
22. ✅ **Sortera lådan (v104):** knappar för I ordning, Nyast, Starkast, Nummer och Typ under Laget. Bara visningen ändras (`sortedBox` i `aventyr-strid.js`), `state.box` sparas i samma ordning som förut.
23. ✅ **Erfarenhetstrappan (v105):** brantare från nivå 30 (nivå 50 ×1,5, nivå 70 ×2), mindre erfarenhet mot motståndare mer än 5 nivåer under (en fjärdedel vid 20 under). Mästarön: de pigga blir helt pigga mellan vakterna och två Mästardrycker. Simulerat: Mästarön 6–9 omstarter och 35–42 minuters strid för barn som väljer bra drag, laget på nivå 70–80 i stället för 85–100. Akt 2 blir något svårare (Tove på första försöket 23 % i stället för 33 %). Utvärdera med barnen.
24. ✅ **Carls pusseltips (v106):** tipsar även om bitar som inte glittrar än (Lillemors trädgård, Mörka djupet, områden utan märke). Svante hade en bit kvar och Carl sa ingenting.
25. ✅ **Fångade i SvanteDex (v107):** boll på kortet, filtren Fångade och Inte fångat än, antal under rubriken. Läser bara äventyrets nycklar; en trasig nyckel ger inga markeringar och rörs inte.
26. ✅ **120 fångade för Mästarön (v108):** Kapten Sara kör båten först när man har fångat 120 av de 151. Inte 151, eftersom Mew dyker upp först vid 145 och Mästarön låser upp akt 2. Den som redan har varit på ön påverkas inte.
27. **[Granskning av hela spelet i v108](GRANSKNING-HELA-SPELET-V108.md)** (betyg 4 av 5). Kvar att göra, i ordning:
   - [x] S1: "Börja om äventyret" finns bara på föräldrarsidan, med ångerkopia. ✅ v110
   - [x] S2: datum för senaste säkerhetskopian, påminnelse efter 14 dagar och skyddad lagring. ✅ v110
   - [x] U1: gula knappen synlig i Morgonlandet när iPaden ligger ner. ✅ v109 (`fitMap` i `aventyr-karta.js`).
   - [x] T1: struket. Barnen klarade 120 lätt.
   - [x] I1: rätt utvecklingar för den som är Mästare (SvanteDex och Sant eller falskt). ✅ v109 (`fam` i `app.js`).
   - [x] I2: rätta meningar där namnet byts mot "Den". ✅ v109 (`hideName` i `aventyr-strid.js`).
   - [x] J1: uppdatera julknappen när appen öppnas igen. ✅ v109.
   - [x] S3 och S4: oläsbara nycklar skrivs aldrig över (`PR.saveJSON`), och en skadad tränarlista kan lagas på föräldrarsidan. ✅ v110
   - [x] K1: skärmgenomgången, slumptesten, testet med gamla sparningar och simulatorn ligger i `tests/`. ✅ v112
   - [x] U3, N1 och I3. ✅ v109
   - [x] T2: struket, spelet är redan för lätt.
   - [x] S5: julklappen ligger kvar om äventyret är pausat eller låst. ✅ v110
   - [x] Låga: I4 (jämförelser som stämmer för 110–145 cm), U2 (figuren ställs bredvid stoppet högst upp, `placeMe`), U4 (ord är minst 44 punkter höga), K2 (`regler.js`). ✅ v112
28. **Lagom svårt i akt 2** (båda barnen är där, december 2026). Föräldern tycker att striderna är för lätta och att läsfrågorna hade svaret direkt i texten.
   - [x] Läsfrågor med förståelse och matte i två led. ✅ v109
   - [x] Strider: samma svårighet för båda barnen. ✅ v111. Bärskogen till Virvelöarna har högre nivåer, Isgrottan till Nattborgen är oförändrade. Ledarna byter en gång och dricker en dryck en gång (`leaderTrick` i `regler.js`), men inte efter två förluster. Simulerat med bra drag (förluster per ledare, före → efter): Färjestad 1,0 → 1,0, Bärskogen 0,3 → 0,8, Ruinerna 0,5 → 1,0, Lyktstaden 0,3 → 1,3, Klocktornet 0,4 → 1,3, Virvelöarna 1,4 → 1,5, Isgrottan 2,2 → 1,9, Stålberget 0,9 → 1,3, Nattborgen 1,3 → 1,6. Den äldre simulatorn räknade för lågt, eftersom trötta Pokémon vaknade när de gick upp i nivå.
   - [x] Selma var på nivå 50–53 vid Isgrottan (Tove har 40–44). Motståndarna passar nu laget och nivån låses vid första mötet. Simulerat för ett sådant lag: 1–2 förluster per ledare (tidigare 0,5–1). ✅ v115
   - [x] Selma klarade hela akt 2 den 25 december. Striderna var ganska enkla.
   - [ ] Fråga var Svante är.

Varje steg är ett eget bygge med test och push. Akt 2 är stor, minst lika stor som akt 1, och tar många omgångar.

**Resorna:**
- **Båt:** Kapten Sara kör från Mästarön till Färjestad. Där tar Farmor Lotta och Farfar Stefan emot, och man väljer start-Pokémon.
- **Tåg:** Morgontåget går mellan städerna. **Tobias** (världens snällaste och hjälpsammaste) kör tåget och hjälper alltid till med tips och vila. Hans barn **Judith och Siw** åker med och visar sina Pokémon.
- **Flyg:** till Virvelöarna, och senare snabbt hem till de gamla områdena.

**Åtta områden med nya ledare** (ordningen kan ändras):
1. **Färjestad**, hamnstaden. Vindledaren Vera (flygande). Skolan där **fröken Anna och fröken Sara** har läs- och mattefrågor som ger belöningar. Fröken Sara är inte samma person som Kapten Sara.
2. **Bärskogen**. Skogsledaren Ivar (insekt och gräs). **Fritids** där **Adde och Per-Arne** passar Pokémon-ägg. Där kläcks babyformerna.
3. **Ruinerna**. Stenledaren Greta. En jättesten spärrar vägen tills **Store starke Macke** lyfter bort den.
4. **Lyktstaden**, en blinkning till Vietnam: lyktor, risterrasser och en flytande marknad med **drakfruktsjuice** (läker laget) och **stekt ris** (middag i Mitt hus). Lyktledaren Linh (eld).
5. **Klocktornet**. Klockledaren Holger. Raikou, Entei och Suicune visar sig här.
6. **Virvelöarna** (man flyger dit). Vattenledaren Nora. Lugia gömmer sig här.
7. **Isgrottan**. Isledaren Tove. Vid sjön har **Topi** (den galne finske killen) en bastu och hittar på galna saker, som ett dopp i isvaken.
8. **Stålberget**. Stålledaren Rune.

**Kompisar:** Ruth, Nathanael och Sam dyker upp längs vägen och vill kämpa. Sam kan vara en rival som kommer tillbaka flera gånger och blir starkare.

**SvanteDex:** de nya Pokémon syns först när man har blivit Mästare.

## Historien (läskigare och mer spännande)

**Grundtanken:** Morgonklockan i Klocktornet väcker solen varje morgon. Någon vill att det aldrig mer ska bli morgon.

**Skurken – Nattskuggan:** en lång gestalt i svart kappa med huva. Man ser bara två lysande gula ögon. Han viskar i stället för att prata och följs av Murkrow och Houndour. Han vill att Morgonlandet ska bli Nattlandet för alltid, så att han och hans mörker-Pokémon får bestämma.

**Gänget Gråväder och Kapten Dimma** är inte de riktiga skurkarna. De ville bara sova länge. Nattskuggan lurade dem: "Hjälp mig att stoppa klockan, så får ni sova för alltid."

**Läskigt men tryggt** (barnen är 6 och 9 år):
- Det läskiga är stämningen: mörker, lysande ögon i buskarna, viskningar, ljus som slocknar ett i taget och en skugga som följer efter på kartan.
- Ingen blir skadad och familjen är aldrig i fara. Läskiga scener är korta och följs alltid av något tryggt (Lotta och Stefan, Tobias, ett Center).
- Förslag: en knapp **"Tänd lyktan"** i läskiga scener som gör allt ljusare. Det blir ingen inställning för "mindre läskigt" (bestämt).

**Hur det går:**
1. **Färjestad:** Lotta och Stefan visar sin gamla karta, sönderriven i åtta bitar. Klockan har tystnat och solen kommer upp sent. På natten slocknar fyren, och någon med gula ögon står på klipporna.
2. **Bärskogen:** gänget har plockat alla bär. Kapten Dimma syns för första gången, gäspande, och barnen tror att han är skurken. I skogen finns lysande ögon som försvinner när man tittar.
3. **Ruinerna:** jättestenen spärrar vägen tills Macke lyfter den. Unown-bokstäverna på väggen bildar en varning: "AKTA NATTEN".
4. **Lyktstaden:** lyktorna släcks en efter en under lyktfesten. Barnen tänder dem igen. Sam dyker upp och verkar veta mer än han säger.
5. **Klocktornet – vändningen:** barnen hinner ifatt Kapten Dimma i tornet. Han är livrädd och säger: "Det var inte min idé!" Då blir allt mörkt. Nattskuggan visar sig för första gången, tar klockkläppen och en av kartbitarna och försvinner i dimman. Kapten Dimma byter sida och börjar hjälpa barnen.
6. **Virvelöarna:** flyget ställs in i ett konstigt mörkt oväder. Lugia hörs sjunga under vattnet, men syns inte.
7. **Isgrottan – Sams vändning:** det visar sig att Sam har hjälpt Nattskuggan för att få en ovanlig Pokémon (Murkrow). Han ångrar sig, lämnar tillbaka den stulna kartbiten och blir barnens vän.
8. **Stålberget – den långa natten:** Nattskuggan har gjort det natt i hela landet. Tåget står still i mörkret. Barnen lyser upp vägen med ljus-Pokémon (Ampharos, Chinchou, Lanturn) och får igång tåget med Tobias.
9. **Nattborgen:** den hela kartan visar en borg gömd i dimman. Där finns mörka gångar, lysande ögon och klurigheter. Slutstriden är mot Nattskuggan med mörker-Pokémon (Murkrow, Houndoom, Umbreon, Tyranitar). Barnen får tillbaka klockkläppen.
10. **Morgonen:** klockan ringer, solen går upp och **Ho-Oh** kommer flygande. Huvan faller av Nattskuggan: han är bara en ensam gammal man som har varit i mörkret så länge att han glömt hur fin morgonen är. Han blir Morgonlandets **nattväktare**, som tänder lyktorna varje kväll. Dag och natt behövs båda.
11. **Efteråt:** Lugias grotta under Virvelöarna öppnas, och Celebis helgedom i Bärskogen vaknar. Sedan kommer "Slut på akt 2".

## Klurigt (tre svårighetsnivåer, som pusselgåtorna i akt 1)
- **Unown-ord** i Ruinerna: Unown ser ut som bokstäver. Man pusslar ihop dem till ord för att öppna dörrar (läsning).
- **Klockan** i Klocktornet: ställ visarna, och lär dig hel, halv och kvart (matte).
- **Klockspelets melodi:** lyssna och spela upp den igen (minne).
- **Lyktmönstret** i Lyktstaden: tänd lyktorna i rätt ordning.
- **Tidtabellen:** läs när tåget går och räkna ut hur länge man måste vänta.
- **Dimlabyrinten:** gå genom dimman med ledtrådar som "två steg mot fyren, sedan vänster".
- **Strömmarna** på Virvelöarna: vänd pilarna så att båten kommer fram.
- **Isglidet** i Isgrottan: man glider tills man stöter i något och ska hitta rätt väg.
- **Tågväxlarna** på Stålberget: ställ växlarna så att tåget kommer till rätt station.
- **Kartbitarnas gåtor:** några bitar ges inte direkt utan finns bakom en gåta.
- **Nattborgens dörr:** öppnas med ett ord som man har samlat ihop under resan.

## Sidospår per område
1. **Färjestad:** skolan (läxor av fröken Anna och fröken Sara), hamnen (fiske med nya fiskar) och fyren som ska tändas igen (Mareep).
2. **Bärskogen:** fritids (ägg och lekar med Adde och Per-Arne), insektstävlingen och Celebis helgedom (stängd till slutet).
3. **Ruinerna:** Unown-kammaren och Mackes styrkeprov.
4. **Lyktstaden:** den flytande marknaden (stekt ris och drakfruktsjuice), risterrasserna och lyktfesten.
5. **Klocktornet:** det brända tornet (Raikou, Entei och Suicune) och klockspelet.
6. **Virvelöarna:** flygplatsen, strömmarna och Lugias grotta (stängd till slutet).
7. **Isgrottan:** Topis bastu och isvaken, och isglidet.
8. **Stålberget:** gruvan med Onix och tågväxlarna.

## Uppdrag som görs på olika ställen (Uppdragsboken)
- **Tobias paket:** hämta på en station och lämna på en annan.
- **Judith och Siws bortsprungna Pokémon:** en gömmer sig i varje område.
- **Gråvädersspåren:** åtta sömniga gängmedlemmar gömmer sig runt om i landet. Hittar man alla blir det något extra.
- **Unown-alfabetet:** bokstäver finns spridda i hela landet och blir en albumsida.
- **Stekt ris-receptet:** ris från terrasserna, ägg från fritids och grönsaker från Lillemors trädgård.
- **Farfar Stefans fotouppdrag:** fota vissa Pokémon på olika ställen till hans resedagbok.
- **Lyktstenarna:** tio små lysande stenar är gömda i landet.
- **Dagens läxa** från fröken Anna och fröken Sara (en om dagen, ger mynt eller klistermärken).
- **Topis galna utmaningar** och **Mackes styrkeprov**, som kommer tillbaka på nya ställen.

## Händelser
- **Dag och natt:** vissa Pokémon syns bara på natten (Hoothoot, Murkrow, Gastly). Man kan "slå upp tältet" för att det ska bli natt i spelet.
- **Veckodagar:** lyktfest på lördagar och insektstävling på tisdagar, torsdagar och lördagar.
- **Gänget Gråväder** och Nattskuggans skugga dyker upp här och där.

## De gamla Pokémon (bestämt)
De gamla lagen är på nivå 60 eller mer. Akt 2 börjar på nivå 5 och slutar runt nivå 60.
- **Efter första märket** får de gamla följa med som **hjälpare**, men inte i strider. De bor i stugan, syns bredvid tränaren och hjälper till i sidospår. Till exempel lyser Pikachu i mörkret, Snorlax bär tunga saker, Lapras simmar ut till öar och Charizard värmer Topis frusna bastu.
- **Efter slutet på akt 2** får de kämpa igen. Då finns efterspelet: Lugia, Celebi och starkare ledare på nivå 65–75.
- Så får barnen ha med sina favoriter hela tiden, men striderna blir aldrig för lätta.

## Nivåer
- Område 1–8 ungefär nivå 5–50, Nattborgen ungefär 55–60, efterspelet 65–75.

## Affärer och marknader (fler än i akt 1)
- **Willys** (Färjestad): mat och dryck. Drakfruktsjuice, drycker, godis till Pokémon i huset, beten till fisket och ingredienser till stekt ris.
- **Lotte Mart** (Lyktstaden): ett stort varuhus med flera våningar: kläder, leksaker, möbler och utrustning. Nya saker på varje våning.
- **Loppis** (Bärskogen): begagnade kläder och möbler. Nya saker varje dag, billigt, och ibland något ovanligt. Man kan bara köpa, inte sälja, så att inget som redan är köpt försvinner.
- **Den flytande marknaden** (Lyktstaden): stekt ris, drakfruktsjuice, lyktor, en konisk stråhatt och sidenkläder.
- **Fiskeboden** i hamnen (Färjestad): spön, beten, fiskehattar och regnställ.
- **Klockmakaren** (Klocktornet): klockor och armbandsur.
- **Verkstaden** (Stålberget): cykel, ficklampa och verktyg.
- **Topis bastubod** (Isgrottan): mössor, vantar, bastuhandduk och skridskor.
- **Souvenirbutiken** på flygplatsen (Virvelöarna): snäckor, solhattar och dykmask.

## Utrustning (nytt i akt 2)
Utrustning syns på figuren och gör att man kan göra nya saker:
- **Cykel:** snabbare på stigen, man kan hoppa över ett steg ibland.
- **Ficklampa:** lyser i mörka grottor och i den långa natten. Läskiga scener blir ljusare.
- **Kamera:** för Farfar Stefans fotouppdrag.
- **Dykmask:** dyka vid Virvelöarna och hitta saker under vattnet.
- **Skridskor:** behövs för isglidet i Isgrottan.
- **Ryggsäck:** plats för fler drycker och bollar.
- **Fiskespön:** Gammalt spö, Bra spö och Superspö. Bättre spö ger fler och ovanligare fiskar.
- **Paraply och regnställ:** för regniga dagar.
Utrustning sparas som vanliga saker i `owned` (nya sak-id:n i `ITEMS`).

## Kläder
- Nya kläder i varje affär, ungefär dubbelt så många som i akt 1.
- **Klädset** som hör ihop, till exempel Nattväktaren, Lyktfesten, Fiskaren och Fjällvandraren. Har man på sig hela setet händer något litet, som att figuren får ett eget ljus eller en egen dans.
- Belöningar från historien: Kapten Dimmas nattmössa, Morgonsolens mantel efter slutet och en Ho-Oh-fjäder.

## Stugan i Färjestad (ett eget hus i Morgonlandet)
- Man får en liten stuga vid hamnen när man kommer till Morgonlandet. Den byggs ut med mynt: veranda, loft, ett akvarium och en trädgård med drakfrukt.
- Nya möbler: lyktor, lyktslinga, rismatta, hängmatta, akvarium, tågbana och stjärnkikare.
- De gamla Pokémon (hjälparna) och de nya kan bo där.
- Sparas under en egen ny nyckel, så att Mitt hus inte ändras.

## Fisket i akt 2 (mer än i akt 1)
- **Fiskeplatser:** hamnen, havet med Kapten Saras båt, Lyktstadens kanaler, risterrassernas dammar, Virvelöarna och isvaken hos Topi.
- **Spön:** Gammalt spö, Bra spö och Superspö. Bättre spö ger fler och ovanligare fiskar.
- **Beten** från Willys och fiskeboden lockar olika fiskar.
- **Nattfiske** med lampa: Chinchou och Lanturn kommer bara när det är mörkt.
- **Fisketävling** varje söndag: den tyngsta fisken vinner, och det finns ett veckorekord.
- **Fiskboken** fortsätter med nya sidor, och den som fångar alla fiskar får en egen hatt.
- **Akvariet** i stugan visar de fiskar man har fångat.
- **Skatter:** flaskpost, gamla kistor och kartbitsledtrådar kan nappa.

## En hemlighet mitt i spelet
- **Kammaren under Ruinerna:** den öppnas när man har hittat tillräckligt många Unown-bokstäver. Väggmålningarna där visar en nattväktare från länge sedan, en ledtråd om vem Nattskuggan är. Där sover också en Larvitar som man kan fånga.

## Varje dag
- **Lotta och Stefans Dagens resmål:** ett ställe där det finns något extra i dag.
- **Dagens läxa** från fröken Anna och fröken Sara.
- **Loppis** har nya saker varje dag.
- **Tobias paket**, ett nytt varje dag.
- **Glittrande gräs** med en ovanlig Pokémon, som i akt 1.

## Fånga alla
- Målet är en fest och en Celebi-krans för alla 251 i båda länderna tillsammans. Se öppna fel i punkt 19.

## Familjen i akt 2
- Kusinerna Hugo, Sixten och Nanna kommer på besök och vill kämpa eller hjälpa till.
- Morfar Anders och Lillemor kommer till lyktfesten. Professor Carl skickar brev.

## Kopplingar till akt 1
- Drakfruktsfrön från Lyktstaden kan odlas i Lillemors trädgård.
- Nya möbler till Mitt hus: lyktor, lyktslinga och rismatta.
- Nya sidor i albumet och nya sagor (till exempel om nattväktaren). Kapitelboken fortsätter.
- Professor Carl ger tips per brev, och båten går hem till de gamla områdena.

**Väntar på utseende** (föräldern beskriver dem senare, tills dess tillfälligt utseende): fröken Anna, fröken Sara, Adde, Per-Arne, Store starke Macke, Tobias, Topi. Judith och Siw nämns bara i text. Sam är klar (liten kille med brun pottfrisyr). Ruth och Nathanael är inte med än. Vänta på beskrivning innan Ruth och Nathanael läggs in.

Inte bestämt än:
- Hur gänget ser ut. Ledaren heter **Kapten Dimma**, en sömnig typ i nattmössa som gäspar hela tiden.
- Hur alla nya personer ser ut (frågas när de byggs).
- Senare kanske: utveckling av vänskap (Crobat, Espeon, Umbreon) och av byte med syskonet (Steelix, Scizor, Kingdra).

# Plan 24: Akt 3 – Väderlandet (öppen sedan v119, steg 1–8 klara)

**Förälderns önskemål:** bra historia och kul spel går först, med roliga extrauppdrag och sidospel. Vädertemat är okej tills vidare. Selma klarade akt 2 på juldagen och striderna var ganska enkla, så akt 3 ska vara lite svårare. Inga nya familjefigurer nu. Hitta inte på utseenden på dem som väntar på beskrivning.

**Namnen på platser och nya figurer är förslag** och kan bytas tills området är byggt.

## Historien

**Grundtanken:** ett brev gick itu, och ingen läste hela. Därför bråkar två syskon, och därför har vädret blivit tokigt.

**Början:** ett vykort från Väderlandet kommer till festen i Morgonlandet. Halva är genomblött och halva är blekt av solen. "Hjälp! Här regnar det uppåt!" Piloten Kim flyger barnet och Sam dit.

**Figurerna:**
- **Plufs**, en ensam liten Castform (351), följer med från första området. Den byter form med vädret, blir rädd för åska och gömmer sig i mössan. Barnet väljer namn på den bland några förslag (Plufs är standard).
- **Sam** är med från början som vän och rival. Han blir starkare för varje gång och vill alltid ha revansch.
- **Moln-Malte** läser väderprognosen i radion och har alltid fel. Ett återkommande skämt, och en läsuppgift: vad är det som inte stämmer?
- **Kapten Solbritt** leder Gänget Sol (solglasögon även på natten). Hon vill ha sol jämt.
- **Kapten Regnar** leder Gänget Regn (gummistövlar även i sängen). Han vill ha regn jämt.

**Hemligheterna, i den ordning barnen upptäcker dem:**
1. Solbritt och Regnar är **syskon**. Som barn spelade de på en flöjt som lugnade vädret. Nu har de varsin halva.
2. Regnar skrev ett brev för att bli sams. Solbritt fick bara vänstra halvan och blev jätteledsen. Regnar fick aldrig något svar.
3. **Plufs** rev brevet av misstag när det blåste. Den har skämts sedan dess och försökt visa barnet var bitarna finns.

**Brevet** är aktens stora läsgåta. Halvan betyder något helt annat än hela brevet:

| Solbritts halva | Den borttappade halvan |
|---|---|
| Jag vill aldrig mer | bråka med dig. |
| Du är inte min vän, | du är min bästa vän. |
| Kom inte till tornet | utan vår flöjt. |

Ett barn som läser noga kan lista ut det före figurerna i spelet. Rätt gissning ger ett hemligt klistermärke.

**Slutet:** syskonens vädermaskiner väcker Groudon och Kyogre. Barnet läser upp hela brevet. Syskonen spelar flöjten tillsammans och Rayquaza vaknar. Den vill veta om barnet är modigt nog att bli lyssnat på, och det blir den sista striden. Sedan kommer Väderlandets första regnbåge. Plufs får förlåtelse: "Alla gör fel. Man kan laga det."

**Ton:** roligare än akt 2, men med lite spänning. Ingen blir skadad. Ingen är elak på riktigt.

## Områdena

Varje område har ett väder som har blivit tokigt, en egen sak att skratta åt, en ny ledtråd, ett stort sidospel och två små uppdrag.

| # | Område och väder | Ledare | Det händer | Stort sidospel |
|---|---|---|---|---|
| 1 | **Pölbyn:** det regnar bara på torget | Normal | Plufs gömmer sig i barnets mössa. Första brevbiten sitter fast på en Zigzagoon | **Pölhoppet:** hoppa i rätt pölar, stava eller räkna |
| 2 | **Svampskogen:** det snöar svampar | Gräs | Gängen bråkar om ett träd. Man bygger en egen koja | **Kojan:** hemlig bas som syskonet kan besöka |
| 3 | **Torrhavet:** havet är borta | Kamp | Man går på havets botten och hjälper en strandad Wailmer hem | **Wailmer-rullen:** luta banan och rulla den till vattnet |
| 4 | **Åskstaden:** blixtar varje kvart | Elektrisk | Barnet ser Solbritt gråta bakom scenen. Hon har sparat sin brevhalva | **Pokémon-showen:** uppträd, välj rätt nummer till rätt publik och samla band |
| 5 | **Snövulkanen:** en vulkan med snö på | Eld | De två gängen tvingas dela en skidlift. Två mot två med Sam | **Lavaskidor:** åk ner och välj rätt väg efter skyltar |
| 6 | **Blomöknen:** öknen svämmar över av blommor | Psykisk | Ett gammalt foto visar två syskon med en flöjt | **Fossilverkstaden:** gräv fram och pussla ihop Lileep eller Anorith |
| 7 | **Korallstaden:** under vattnet, i en luftbubbla | Vatten | Barnet förstår vem som rev brevet. Plufs springer bort, och man hittar den genom att läsa ledtrådar | **Ubåten:** styr med väderstreck och hitta skatter |
| 8 | **Molntoppen:** molnen är så tjocka att man kan gå på dem | Drake | Båda maskinerna startar. Groudon och Kyogre vaknar | **Molnhoppet:** hoppa mellan moln med Altaria |
| ★ | **Himmelstornet** | – | Brevet läses, flöjten spelas och Rayquaza vaknar | – |

**Avslut på varje område:** en kort scen som slutar spännande, så att man vill vidare.

## Roliga extrauppdrag

- **Detektivboken "Vem rev brevet?":** misstänkta, alibin och ledtrådar från hela landet. Man stryker misstänkta genom att jämföra texter. Falska spår: en hungrig Zigzagoon, Moln-Malte och de osams Zangoose och Seviper.
- **Maltes tokiga prognos:** hitta felet i dagens väderprognos. En om dagen.
- **Spindas danskurs:** kom ihåg stegen. Den snurrar åt fel håll ibland.
- **Kecleons kurragömma:** en osynlig Kecleon gömmer sig i varje område. Bara den randiga magen syns.
- **Fotosafari:** ta en bild som stämmer med beskrivningen ("en blå Pokémon bredvid något som är varmt").
- **Slakoths göra-ingenting-tävling:** rör inte skärmen på 20 sekunder, medan spelet försöker lura dig.
- **Bärköket:** läs receptet i rätt ordning och räkna ut dubbla mängden. Pokémon har olika favoritsmaker.
- **Den fulaste fisken:** alla skrattar åt Feebas. Tar man hand om den i flera dagar blir den Milotic.
- **Önskestjärnan:** varje kväll får man skriva en önskan. Efter slutet svarar Jirachi.

## Spelet: nytt mot akt 2

- **Vädret i strider:** regn gör vatten starkare och eld svagare, sol gör tvärtom. Ledaren kan byta väder en gång. Visas alltid med bild och kort text.
- **Två mot två:** först med Sam som hjälp, senare med två egna.
- **Svårare än akt 2:** målet är ungefär 2 förluster per ledare. Nivåer som passar laget gäller från första området, låses vid första mötet och sjunker efter förluster. Lika svårt för båda barnen, bara läsning och räkning skiljer.
- **Man börjar om** med Treecko, Torchic eller Mudkip på låg nivå. De gamla lagen kan hjälpa till utanför striderna, som i akt 2.
- **Läsning:** att dra slutsatser, jämföra två texter och hitta fel, inte att hitta samma ord i texten. Lätt nivå har korta meningar men samma historia.
- **Räkning för den som ligger långt fram:** multiplikation, dubbelt och hälften, väderstreck och enkla diagram över vädret.

## Pokémon

- 135 nya, 252–386. SvanteDex går då till 386 för den som har klarat akt 2. Bilder från PokéAPI, som förut.
- **Efter slutet:** Groudon, Kyogre och Rayquaza, Regirock, Regice och Registeel (tre låsta rum med gåtor), Latias och Latios, Jirachi och Deoxys. Alla ska gå att fånga med ett enda spel.

## Tekniskt

- Egen sparnyckel `svantedex-p<id>-vader`, samma form som `-morgon`. Akt 1 och 2 rörs inte.
- Kontrollerat i v119: `party251` och albumet räknar fortfarande till 251, och SvanteDex går till 386 efter akt 2.
- Säkerhetskopior från före akt 3 ska fortfarande gå att läsa in.
- Väder och två mot två läggs i `regler.js`, så att simulatorn får med dem.

## Ordning att bygga

1. [x] **Grunden:** tre länder, sparning, kopia och tester. Inget syns för barnen. ✅ v116 (`LANDS`, `VADER` och `goLand` i `aventyr.js`, `tests/lander.py`)
2. [x] **Pokémon 252–386:** fakta, texter, utveckling och två läsfrågor var. Syns inte förrän `AKT3` i `tranare.js` sätts till true. ✅ v116
3. [x] **Pölbyn** med resan dit, Plufs, startvalet, Detektivboken och väder i strider. Även Maltes prognos (dagens uppdrag, syns i alla områden), Sicksackjakten, Pölhoppet, Rolles regnbod och Kecleon. ✅ v118 (`aventyr-vader.js`, `aventyr-polbyn.js`, `tests/vader.py`). Öppnat i v119.
4. [x] **Svampskogen** med kojan. **Första släppet: område 1 och 2.** ✅ v119 (`aventyr-svampskogen.js`): Svamptrappan, kojan med lösenord och syskonbesök, Slakoths tävling, Leta Shroomish, fallet S + R och Svampledaren Frans (1,0–1,7 förluster i simulatorn). `AKT3` är true. **Fråga barnen vad som var roligast innan resten byggs.**
5. [x] **Torrhavet och Åskstaden.** ✅ v120 (`aventyr-torrhavet.js`, `aventyr-askstaden.js`). Föräldern ville bygga vidare utan att vänta på barnens åsikter och justera senare. Havet hänger i ett moln över Åskstaden och kommer tillbaka efter Volta. Brevbit 2 finns i Wailmer, Solbritts halva syns bakom scenen. **Brevbit 3 ("utan vår flöjt.") ska hittas i Snövulkanen eller Blomöknen.** Simulatorn: 1–2 förluster per ledare.
6. [x] Snövulkanen (två mot två) och Blomöknen.
   - [x] **Två mot två** och **Snövulkanen** ✅ v121 (`aventyr-par.js`, `aventyr-snovulkanen.js`). Sista brevbiten finns i istappen. Plufs visste var den satt. Fallet Vantarna visar att kaptenerna nog är syskon. Simulatorn: 0,5–1,7 förluster mot Ingeborg med bra drag.
   - [x] **Blomöknen** ✅ v122 (`aventyr-blomoknen.js`). Fotot visar syskonen, flöjten och ett litet grått moln i hörnet: Plufs var deras Pokémon och brevbärare. Flöjten är i två delar: Solbritt har sin runt halsen, Regnar rör i kakaon med sin. Plufs har erkänt att det är den på fotot, men inte vad som hände med brevet. **Det ska den berätta i Korallstaden.** Simulatorn: 1,4–1,7 förluster mot Mira med bra drag.
   - Kvar att använda: barnet har hela brevet men har inte fått tag i kaptenerna, för de har åkt åt varsitt håll. Sam har sagt att det svåraste är att berätta när man har gjort något dumt.
7. [x] **Korallstaden och Molntoppen.** ✅ v123 (`aventyr-korallstaden.js`, `aventyr-molntoppen.js`). Plufs har erkänt och fått förlåtelse och ska själv lämna brevet. Solbritt och Regnar kämpade ihop två mot två utan att märka det, och Solbritt kände igen Lilla Molnet. Maskinerna går inte att stänga av. Groudon och Kyogre är vakna. Idun har sagt att bara en hel flöjt kan väcka himlens väktare. Simulatorn med bra drag: Marina 0,4–1,1 förluster, Idun 1,0–2,6.
8. [x] **Himmelstornet, slutet och efterspelet.** ✅ v124 (`aventyr-himmelstornet.js`). Alla 252–386 går nu att få. Slutstriden: 1,1–2,2 förluster i simulatorn med bra drag. Testat med avbrott i varje del av finalen. Rättade också vit text på vita knappar i mörka rutor (syntes i Nattborgen).
9. [x] **Det sista i akt 3** ✅ v128. Föräldern ville ha det direkt, utan att vänta på barnens åsikter: två sidor i albumet (Väderlandet och Storsamlaren), gissningen om brevet med det hemliga märket, Väderboden i Byn med kläder och möbler som öppnas av märkena, möbelsetet Vädret, boken Resan till Väderlandet (nio kapitel), belöningen för alla 386 och granskningen `GRANSKNING-AKT-3.md`. Test: `tests/akt3.py`. **Kvar: höra vad barnen tycker och justera.**

Varje område släpps först när det går att spela från början till slut, är simulerat och är testat med gamla sparningar. Området efter det sista färdiga visar "Vägen lagas", som i akt 2.

# Småfel från barnen

- [x] Slowking (199) saknade bild på iPaden. Bilden finns hos PokéAPI, men spelet försökte bara en gång. Nu görs två nya försök, sedan visas en reservbild. ✅ v113
- [x] Adde på fritids hette Abbe. Namnet är rättat överallt. ✅ v114
- [x] Selma: Dagens uppdrag i Morgonlandet fanns bara i Färjestad. Nu finns knappen i alla områden, och det står var Pokémon finns. ✅ v117
- [x] Stående iPad: den gula knappen hamnade under skärmkanten i Morgonlandet sedan knappen Dagens uppdrag kom i v117. Kartan blir nu lite lägre. ✅ v119

## Plan 25: Roligare garderob (december 2026)

Selma tyckte att garderoben var tråkig när hon började på akt 3.

1. [x] **Skapa själv** ✅ v125 (`garderob.js`): Färgverkstaden, Rita ett märke och Outfits. De kläder barnen redan har blir roliga igen.
2. [x] **Mer att välja på** ✅ v126 (`klader.js`, Modehuset i Byn): klänningar, kjolar, hängselbyxor, åtta frisyrer, ögon, ansiktsmålning, skor, smycken, saker i handen, vingar, dräkter efter typ och fyra belöningar för märken i Väderlandet. Hår, skor och saker i handen går att färga.
3. [x] **Fotoautomat och rosetter** ✅ v127 (`foto.js`). Föräldern strök modeshowen. Rosetten på en Pokémon ges bara när något särskilt har klarats av (sju olika). En rosett per Pokémon, och den går att flytta.
   - Rättade också att en present från en hjälpare kunde dyka upp på en annan skärm än kartan i Morgonlandet.
