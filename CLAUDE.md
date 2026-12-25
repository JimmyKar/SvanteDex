# SvanteDex – regler för den som bygger vidare

SvanteDex är en Pokédex med spel för barn (6 och 9 år) på iPad. Allt i appen är på enkel svenska.
Appen ligger på GitHub Pages: https://jimmykar.github.io/SvanteDex/

## Viktigast: barnens framsteg får aldrig försvinna

Allt barnen har samlat (tränare, äventyr, mynt, kläder, sedda Pokémon) sparas i `localStorage` på iPaden, inte på GitHub.
En ny version av koden får aldrig göra att gamla sparningar slutar fungera.

1. **Byt aldrig namn på en sparnyckel och ta aldrig bort någon.** Nycklarna är:
   - `svantedex-profiles` – listan med tränare (namn, utseende, läsnivå)
   - `svantedex-p<id>-seen`, `-fav`, `-memory` – SvanteDex för varje tränare
   - `svantedex-p<id>-adventure` – äventyret (har fältet `v`, just nu `v: 2`; fältet `deep` och området `djupet` hör till Mörka djupet; fältet `extra` hör till sidostigar och hyddor; `extra.palm.done` är Mankey i palmen, `extra.fish.bottle` är flaskposten och `extra.puzzle` är det hemliga pusslet: `got`, `placed`, `done`; `extra.drak.met` betyder att man har träffat Morbror Olof; `extra.egg` är drakägget: `taken`, `warm`, `hatched`; `extra.peaks` är topparna ovanför molnen: `is`, `ask`, `eld`; `extra.master` är Mästarön: `visited`, `best`, `champ`, `teams`, `end`)
   - `svantedex-p<id>-morgon` – akt 2, Morgonlandet (samma form som äventyret med `v: 2`, plus `land: 'morgon'` och `here`: true när tränaren är där; `extra.intro`, `extra.karta.got` = område-id:n för kartbitar, `extra.beats` = händelser i historien som har visats, `extra.skola` = `{ day, n }` för läxorna, `extra.dag` = `{ day, id, uid0, done }` för Lotta och Stefans dagens uppdrag, `extra.fyren.lit` = dagen fyren tändes, `extra.fish` = fiskeboken i Morgonlandet, `extra.agg` = `{ has, warm: [dagar], hatched: [id], lastHatch }` för äggen på fritids, `extra.lek` = dagen för kurragömma, `extra.tav` = `{ day, caught, id, lvl, score, best, wins }` för insektstävlingen, `extra.helpers` = `[{ uid, id, lvl }]` kopior av Kanto-Pokémon som hjälper (Kanto ändras inte), `extra.hgift` = dagen för hjälparnas present, `extra.unown` = `{ got: [bokstäver], day, words }` för Unown-väggen, `extra.lykt` = `{ day, n }` för lyktfesten, `extra.tid` = dagen för tidtabellen, `extra.paket` = `{ day, to, who, where, done }` för Tobias paket, `extra.karta.stolen` = område-id för kartbiten som Nattskuggan stal (biten finns kvar i `got`), `extra.urverk` = dagen för klockfrågorna, `extra.spel` = `{ day, n }` för klockspelet, `extra.strom` = `{ day, n }` för strömmarna, `extra.dyk` = `{ day, n }` för dykningen, `extra.bastu` = `{ thawed, day, n }` för Topis bastu och utmaning, `extra.glid` = `{ day, n }` för isglidet, `extra.vaxel` = `{ day, n }` för tågväxlarna, `extra.gruva` = dagen för gruvan; `extra.beats.natt` = den långa natten har börjat, `beats.morgon` = Morgonklockan ringer igen, `beats.ljus`, `beats.tagstal`, `beats.rune`, `beats.kartahel`; Nattborgen: `beats.borgen` = framme första gången, `beats.dorr` = dörren öppnad, `beats.slut` = slutet på akt 2 har visats, `beats.hooh`, `beats.lugia`, `beats.celebi` = fångade efteråt; `extra.joined` = Kanto-uid:n för hjälpare som redan har kopierats in i Morgonlandets lag eller låda; `extra.dfro` = dagen man senast fick ett drakfruktsfrö på marknaden; `extra.brev` = antal lästa brev från Professor Carl (standard 0); `extra.kusin` = `{ day, wins }` för kusinstriderna; `beats.familj` = Morfar Anders och Lillemor har varit på lyktfesten; `extra.revansch` = `{ <område-id>: { day, wins } }` för ledarna som kämpar igen; `extra.cykel` = `{ day, wins, best }` för cykelbanan; finalen: `beats.vakt` = nattväktaren har gett tillbaka kläppen, `beats.lon` = slutets belöning är given (äldre sparningar: manteln räknas som bevis), `beats.fest` = festen och slutet har visats; `beats.vag` = Överfarten på stigen i Virvelöarna är klar, `beats.vagskatt` = skattkistan där är tagen; `beats.barspar`, `beats.lyktbro`, `beats.isbro` = momenten på stigen i Bärskogen, Lyktstaden och Isgrottan är klara; `extra.hund` = dagen för senaste försöket att fånga Raikou, Entei eller Suicune i Brända tornet; `extra.agg.hatched` kan också innehålla 152, 155 och 158 och samma bebis flera gånger; `extra.agg.want` = bebisen som barnet har önskat, standard `null`; `extra.forlust` = `{ <område-id>: antal förluster }` mot ledarna, standard `{}`; `extra.niva` = `{ <område-id>: { <stopp>: nivåer } }`, höjningen som låstes vid första mötet med en tränare eller ledare, standard `{}`). Kanto-sparningen rörs inte när man är i Morgonlandet.
   - `svantedex-p<id>-vader` – akt 3, Väderlandet (samma form som `-morgon`, med `land: 'vader'`). Skapas först när någon reser dit. Högst ett av länderna har `here: true`.
   - `svantedex-p<id>-stories` – lästa sagor (lista med saga-id:n, standard `[]`)
   - `svantedex-p<id>-chapters` – kapitelböckerna (`{ resa: { n: lästa kapitel, day: dag för senaste }, morgon: { n, day } }`, ett nytt kapitel per dag; `morgon` är boken om Morgonlandet och kapitlen kräver att man har kommit så långt). Spara alltid med `saveCh(c, bok)` så att de andra böckerna finns kvar.
   - `svantedex-p<id>-house` – Mitt hus (möbler, tapet, golv, Pokémon som bor där och deras glädje, `sets` för klara möbelset, `candy` för dagens godis, `built` och `rooms` för utbyggda rum, `dinner`, `seekDay` och `chest`; standard är en säng och en matta)
   - `svantedex-p<id>-stuga` – Stugan i Färjestad (`guests` och `hidden`, båda standard `[]`, samt `stage` och `fruit` 0, `watered` tom sträng). Byggen och köp ligger i plånboken. Ändra aldrig Mitt hus när Stugan möbleras. Rismattans båda id:n `s-matta` och `m-rismatta` räknas som samma köp i `PR.owns`. Nya köp använder `m-rismatta`.
   - `svantedex-p<id>-wallet` – mynt och köpta saker (`owned` är en lista med sak-id:n). `morgonReward` har standardvärdet false. Sant betyder att de 300 mynten och manteln sparats ihop i v98 eller senare. `beats.lon` hör till bollarna och hjälparna i Morgonlandet. Behåll mantelkontrollen för äldre finaler. Använd `PR.wallet()` och `PR.saveWallet(w)` eller köp- och myntfunktionerna. Försök aldrig spara en egen tom plånbok vid läsfel.
   - `svantedex-p<id>-skill` – läs- och mattesteg som anpassar sig (`read` 0–4, `math` 0–5, `hist`, `lock` från föräldrarsidan). Startar från tränarens läsnivå om nyckeln saknas.
   - `svantedex-p<id>-matte` – Sifferjakten (`best`: rekord i Räkneracet, sekunder)
   - `svantedex-p<id>-syskon` – Tillsammans (`offer` för byte eller `null`, `inbox` med brev/mynt/saker/bytesbesked, `sent`, `recv`; standard tomt)
   - `svantedex-p<id>-jul` – julen (`{ <årtal>: { eve: julklappen öppnad, got: { coins, item, pk }, days: datum för öppnade mellandagsklappar } }`; årtalet är julaftonens år, standard `{}`)
   - `svantedex-p<id>-tradgard` – Lillemors trädgård (`met`, `quest`, `seeds`, `boxes: [{ seed, water, last }]`, `basket`, `harvests`, `kinds`, `visit`, `joined`, `lmHouse`, `helped`, `gave`, `helps`, `dinners`, `carl` = bananer till Professor Carl; standard `{}`). Äventyret lägger till bananfrön och drakfruktsfrön (från Morgonlandet) via `Tradgard.addSeed`. Syskonet kan skriva `boxes` och `helped` när hen vattnar.
   - `svantedex-p<id>-album` – klistermärkesalbumet (`got`: märkes-id → dag, `seen`: inklistrade märken, `pages`: fulla sidor som gett mynt; standard `{}`). Byt aldrig ett märkes-id. Sidor med `master: true` syns bara för den som är Mästare.
   - `svantedex-uppdrag` – veckans gemensamma uppdrag för hela iPaden (`week`, `kind`, `target`, `base` per tränare, `claimed`)
   - `svantedex-sound` – ljudeffekter på eller av för hela iPaden (`'on'`/`'off'`, standard på)
   - `svantedex-active` (sessionStorage) – vilken tränare som spelar just nu
2. **Skriv aldrig över en sparning som inte går att läsa.** I `aventyr.js` låses landet (`LOCKED`) om nyckeln finns men är trasig eller har okänd version, och `save()` gör då ingenting. Ny kod som läser en sparnyckel ska skilja på "saknas" och "går inte att läsa" på samma sätt.
3. **Nya fält ska alltid ha ett standardvärde** när de läses, så att äldre sparningar utan fältet fungerar.
4. **Om formatet måste ändras:** höj versionsnumret och skriv kod som flyttar över gamla sparningar (se hur `v: 1` blir `v: 2` i `aventyr.js`).
5. **Ta aldrig bort en sak från `ITEMS` i `tranare.js`** och byt aldrig ett sak-id. Barnen kan ha köpt den. Göm den hellre från affären.
6. **Ändra aldrig formeln för nivåer eller utveckling så att Pokémon som redan finns tappar nivåer.**
7. **Testa alltid med en gammal sparning** innan ändringen sparas: lägg in sparade data i det gamla formatet, öppna appen och kontrollera att allt finns kvar.
8. **Byt inte namn på repot och flytta inte appen till en annan adress.** Sparade data hör till adressen och skulle se ut att försvinna.

### Samma tränare i två flikar

Skriv äventyret med `save()` i `aventyr.js` eller med `Aventyr.edit` för ändringar i Kanto från andra speldelar. Sparfunktionen jämför innehållet med vad fliken senast läste eller själv skrev. Skriv därför inte direkt till den aktiva tränarens landsnycklar. Vid en förändring utifrån pausas fliken. Testa med `python3 -B tests/flikar.py`.

### Säkerhetskopior

`SvanteDex:import-v1` är en tillfällig ångerkopia i localStorage, utanför `svantedex-`. Den saknas normalt och får aldrig följa med i en export. Kör `recoverImport` före läsning av profilerna och starta inte appen om återställningen misslyckas. Radera aldrig ångerkopian för att komma förbi ett fel. Behåll äldre filformat vid ändringar av `checkBackup`. Kör `python3 tests/kopia.py` vid ändringar av import eller återställning.

### Skydd för skadade sparningar (v110)

- Skriv nycklar som hör till en tränare med `PR.saveJSON(nyckel, värde)`, aldrig med `localStorage.setItem`. Den lämnar en skadad nyckel orörd och svarar `false`. Undantag: äventyret (`save()`, `Aventyr.edit`), plånboken (`PR.saveWallet`) och Stugan har egna skydd.
- Ge en belöning först när den går att spara. `PR.canSave(nyckel)` svarar på det, och `Aventyr.edit` ger `undefined` om äventyret är pausat eller låst.
- Dessa nycklar ligger utanför `svantedex-` och följer inte med i en kopia: `SvanteDex:kopia` (datum för senaste kopian), `SvanteDex:angra-<id>` (Kanto och Morgonlandet från före "Börja om äventyret", ligger kvar tills man ångrar eller börjar om igen) och `SvanteDex:trasig-lista` (råtexten av en skadad tränarlista).
- "Börja om äventyret" får bara finnas på föräldrarsidan.
- Kör `python3 -B tests/trygg.py` vid ändringar av sparningar.

## Efter varje ändring

1. Höj `APP` i `sw.js`.
2. Testa med en gammal sparning: `python3 -B tests/gamla.py`. Kör också testerna som hör till ändringen (tabellen under Tester i README).
3. **Uppdatera README.md** så att den beskriver appen som den är nu (avsnitten om innehåll, filer och idéer), och ändra datumet under "Senast uppdaterad".
4. Skriv vad som gjordes i PLAN.md och bocka av.
5. Spara till GitHub (commit och push).

README.md är det som används för att fortsätta i en ny session, så den måste alltid stämma.

## Bra att veta

- **Kända fel i hela spelet:** se `GRANSKNING-HELA-SPELET-V108.md`. Fynden har nummer (S1, U1 och så vidare). Bocka av dem i PLAN.md.
- **Kända fel i akt 2:** se `GRANSKNING-AKT-2.md` för testfall med avbrutna sparningar, övergången mellan länderna och samlingen.
- **Planerat:** se `PLAN.md` för allt som har byggts och nästa utbyggnad. Bygg ett steg i taget.
- **Filer:** `index.html`, `style.css`, `app.js` (SvanteDex och minispelen), `fragor.js` (läsfrågorna), `data.js` (fakta och svenska texter; 1–151 är Kanto, 152–251 är akt 2, 252–386 är akt 3), `tranare.js` (tränare, figur, kläder, mynt, föräldrarsida), `regler.js` (stridsregler utan skärm och sparning, delas med simulatorn), `aventyr.js` + `aventyr.css` (äventyrets grund: områden, sparat läge, ikoner), `aventyr-sidostigar.js`, `aventyr-fiske.js`, `aventyr-carl.js`, `aventyr-strid.js`, `aventyr-pussel.js`, `aventyr-drak.js`, `aventyr-mastar.js`, `aventyr-morgon.js`, `aventyr-ruinerna.js`, `aventyr-lyktstaden.js`, `aventyr-klocktornet.js`, `aventyr-virvel.js`, `aventyr-isgrottan.js`, `aventyr-stalberget.js`, `aventyr-nattborgen.js`, `aventyr-efter.js`, `aventyr-fortsatt.js`, `aventyr-huvudvag.js`, `aventyr-stuga.js` och `aventyr-karta.js` (resten av äventyret, se README för hur de delar på saker via `window.AventyrInre`), `byn.js` (affärer och garderob), `berattelser.js` (Pokémon-sagor), `hus.js` (Mitt hus), `sfx.js` (ljudeffekter), `matte.js` (Sifferjakten, räknespelet; filen och nyckeln heter fortfarande matte), `syskon.js` (Tillsammans: brevlåda, uppdrag och byten; skriver i det aktiva äventyret bara via `Aventyr.edit`), `jul.js` (julafton; skriver också i äventyret bara via `Aventyr.edit`), `tradgard.js` (Lillemors trädgård; skriver i äventyret bara via `Aventyr.edit`), `album.js` (klistermärkesalbumet; läser de andra nycklarna men ändrar dem aldrig), `sw.js` (offline).
- **Höj `APP`-versionen i `sw.js`** vid varje ändring, och lägg till nya filer i `SHELL`, annars får iPaden inte den nya koden.
- **Äventyrets filer:** om en ny sak i en `aventyr`-fil används i en annan fil måste den läggas till i `Object.assign(AV, {...})` sist i filen och hämtas i den andra. Skriv aldrig `state = ...`, använd `resetState()`.
- **Klassnamn i CSS** får inte krocka mellan skärmarna. Kontrollera att ett nytt klassnamn inte redan används någon annanstans.
- **Bilder** hämtas från PokéAPI:s sprites på GitHub när appen körs. Överst i `app.js` hämtas en bild som inte kom fram igen, och till sist visas reservbilden från `other/home` (v113). Kopiera inte in Pokémon-bilder i repot.
- **Föräldrarsidans lösenord** finns bara som SHA-256-kontrollsumma i `tranare.js`. Skriv aldrig in själva lösenordet i koden.
- **Personer:** Lillemor är Morfar Anders fru och speciell för barnen. Hon älskar att odla och kan slöjd. Hon är lång och smal, har runda glasögon och grått hår ner mot axlarna. Kalla henne bara Lillemor.
- **Moster Signe** (Varma källan i Vulkanen) är lång och smal och har långt, rakt, ljust hår ända ner till rumpan (`hairStyle: 'rakt'`, `tall: true`). Hon är inte samma person som kompisen Signe.
- **Morbror Olof** bor på Drakfjället och hjälper barnen där. Han har kort brunt hår (nästan inget) och mustasch.
- **Drakledaren Embla** är ledare på Drakfjället (åttonde märket).
- **Farbror Danne** är Mästaren på Mästarön: lång, kort brunt hår och svarta glasögon.
- **Mästarön** (`MASTER` i `aventyr.js`, `master: true`) ligger inte i `AREAS` och ger inget märke, precis som Safariparken. Nivåerna i turneringen ska vara utmanande och sänks inte. Taktikrutan före varje vakt (`masterPlan`) och Mästardrycken efter varje vakt (`masterBreak`) finns i `aventyr-mastar.js`. Båten kräver 120 fångade (`NEED_CAUGHT`, `masterReady`), men den som redan har varit där stängs aldrig ute.
- **Drakfjället** ligger sist i `AREAS` med `secret: true`. `MAIN` är de sju vanliga områdena. "Alla märken" (`allBadges`, Stjärnmästarkepsen, albumet, pusslet) betyder alltid de sju i `MAIN`. Använd `unlocked(a)`, `secretOpen()` och `badgeTotal()` i stället för att räkna med `AREAS.length`.
- **Två länder i äventyret:** `state` är Kanto eller Morgonlandet. Byt bara land med `goLand()`. Använd `inMorgon()` och `landAreas()` i stället för `AREAS` när något ska fungera i båda länderna. Andra filer (album, hus, tränarkortet, julen, syskon, trädgården) läser och ändrar bara Kanto; `Aventyr.edit` skriver alltid i Kanto.
- **Tre länder (v116):** använd `AV.away()` för det som gäller alla nya länder, `inMorgon()`/`AV.inVader()` för ett visst land, `a.land` för områdets land och `AV.landKey()` för sparnyckeln. Skriv inte `inMorgon() ? … : Kanto`. Kör `python3 -B tests/lander.py`.
- **Akt 3 är dold** tills `AKT3` i `tranare.js` är true. Då visas 252–386 för den som har klarat akt 2 (`beats.slut`). Feebas (349) utvecklas inte av nivå, med flit.
- **Vindledaren Vera** är första ledaren i Morgonlandet (Färjestad, Vindmärket).
- **Fröken Anna och fröken Sara** är lärare i Skolan i Färjestad (Anna läsning, Sara räkning). Fröken Sara är inte Kapten Sara. Deras utseende är tillfälligt tills föräldern har beskrivit dem.
- **Fyrvaktaren Gösta** sköter fyren i Färjestad.
- **Skogsledaren Ivar** är ledare i Bärskogen (Skogsmärket). **Kapten Dimma** (nattmössa och pyjamas, sömnig) leder Gänget Gråväder men är inte den riktiga skurken; det är **Nattskuggan**. **Domaren Bo** håller i insektstävlingen.
- **Stenledaren Greta** är ledare i Ruinerna (Stenmärket). **Arkeologen Elsa** sköter Unown-väggen.
- **Klockledaren Holger** är ledare i Klocktornet (Klockmärket). Där visar sig **Nattskuggan** första gången (ritas som en egen svart siluett med gula ögon, inte med `PR.avatar`). Efter vändningen hjälper Kapten Dimma barnen.
- **Stålledaren Rune** är ledare på Stålberget (Stålmärket, sista märket i Morgonlandet). **Smeden Hedvig** har Verkstaden. Den långa natten styrs av `longNight()` i `aventyr.js`: i Morgonlandet är det natt från `beats.natt` tills `beats.morgon`.
- **Nattborgen** (`NATTBORG` i `aventyr.js`, `castle: true`, `badge: null`) ligger inte i `MORGON` och öppnas av `beats.kartahel`. **Nattskuggan** är egentligen **nattväktaren** från målningen i Ruinerna (gammal man med vitt skägg). Efter slutet blir han lykttändare. Belöningen är `r-morgonmantel`.
- **Sagor** med `after: '<beat>'` syns först när den händelsen finns i Morgonlandets `extra.beats`. `reward` är en sak som ges när sagan läses klart.
- **Scener efter en vinst i Morgonlandet** ska gå att köra igen: varje del vaktas av en `beats`-flagga och visas bara en gång. Lägg till nya sådana scener i `pending()` i `aventyr-fortsatt.js`, så att de fortsätter efter ett avbrott. Belöningar som ges i slutet av en scen ska sparas tillsammans med en flagga (som `beats.lon`).
- **Alla 251 ska gå att fånga** med en tränare och varje startval. En ny plats där man kan få Pokémon utanför gräset läggs i `AV.MO_CATCH` (`[[id, …], 'Plats: hur']`), så att Professor Carls tips (`whereIs`) visar den. Ta inte bort en art från en lista utan att kontrollera att den finns någon annanstans.
- **Vila i lådan (v95)** sparas per Pokémon i respektive lands `box`. Fältet `rest` har standardvärdet `null` när det saknas. Då är en Pokémon i lådan helt utvilad enligt den äldre regeln. Vid ny vila är `rest.since` starttiden i millisekunder och `rest.battles` antalet avslutade strider i landet (standard 0). Behåll `hp` från vilans början. `restStatus` räknar med det högsta av tidsandelen och stridsandelen. Spara aldrig från nedräkningen. Använd `finishRest` vid uttag, även när ett syskonbyte hämtar en ersättare.
- **Erfarenhet:** `xpNeed(m)` tar lagmedlemmen, inte nivån. Trappan är 8 × nivå upp till 30 och sedan brantare (v105); gör den inte brantare igen utan att simulera Mästarön och akt 2. `weakXp(min nivå, motståndarens nivå)` minskar erfarenheten mot mycket svagare motståndare. I strid får den som fäller full erfarenhet, andra pigga hälften och den som har varit ute men blivit trött en fjärdedel (`took` i `startBattle`, v102). En trött Pokémon ska förbli trött (0 liv) när den går upp i nivå eller utvecklas. Glada Pokémon i Mitt hus ger bonus bara i Kanto.
- **Svårighet i akt 2 (v111):** samma för båda barnen, bara läsning och räkning skiljer. Målet är ungefär 1–2 förluster per ledare. Ändra nivåerna i `MORGON` eller `leaderTrick` i `regler.js` först efter `node tests/strider.js`. Ledaren blir lugnare efter två förluster (`extra.forlust`). Kör `python3 -B tests/ledare.py`.
- **Motståndare som passar laget (v115):** `AV.matched` i `aventyr-huvudvag.js` ger lagets nivåer för ett stopp. Använd den i stället för `st.team` när nivån visas eller en strid startar. En låst höjning i `extra.niva` räknas aldrig om uppåt.
- **Stridsregler** ändras bara i `regler.js`. Skriv inte egna formler för liv, skada eller erfarenhet i andra filer.
- **Text med ord att trycka på** (`.read-text .w`) ska vara minst 44 punkter hög. Jämför inte med "du" om det inte stämmer för både en sexåring och en nioåring.
- **Fångade i SvanteDex:** `readCaught` i `app.js` läser `caught` från `-adventure` och `-morgon` och skriver aldrig dit.
- **SvanteDex-antalet** (`SD.DEX`, `SD.DEXMAX`) läses om vid sidbyte. Ändras det (någon blev Mästare) laddas sidan om. Läs hellre `PR.dexList()` direkt i ny kod.
- **Läsfrågor:** `fragor.js` har en lätt och en svår fråga per Pokémon. Svaret på den svåra ska inte stå ordagrant i texten, och felsvaren ska vara rimliga och ungefär lika långa som det rätta. Ändras en text i `data.js` måste frågorna kontrolleras. Kör `node tests/fragor.js`. Hämta frågor med `AV.lasQuestion(id, steg, antal svar, redan ställda)`.
- **Familjer:** `evo` på 1–151 i `data.js` är bara Kanto-familjen. Använd `fam(p)` i `app.js`, som ger hela familjen för den som är Mästare.
- **Hjälp i minispel** ska räknas från barnets aktuella läge, eller börja om från ett känt läge. Lås knapparna under animationer och pauser, och kontrollera att barnet inte har lämnat skärmen innan ett svar visas.
- **Stigar:** `LAYOUT_A` och `LAYOUT_B` delas av många områden. Isgrottan har `LAYOUT_IS` och Nattborgen `LAYOUT_BORG`. Om en ritning ändras: flytta sidoplatserna (`sides`) så att de inte hamnar på stigen och kontrollera med en skärmbild. När iPaden ligger ner gör `fitMap()` kartan lägre (minst 320 punkter) så att gula knappen syns. Lägg därför inte sidoplatser längre ner än y 90.
- **Moment på stigen** (`MO_BLOCK[område]`) har `label` (kort handling på gula knappen, till exempel "Hitta bären") och `hint` (texten under kartan). `nextGoal()` i `aventyr-morgon.js` väljer Uppdragsbokens nästa steg; lägg till nya hinder där.
- **Moment på stigen** (`MO_BLOCK[område]`) gäller bara just det stoppet, så den som redan har gått förbi märker inget. Ett nytt moment ska vara kort, ha en gratis hjälpknapp och bli lättare efter två missar. Bara ett `MO_BLOCK` per område.
- **Strider utanför stigen** (till exempel kusinerna) skickar `onWin` och `onLose` till `startBattle`. Då rörs inte `beaten` eller `pos`.
- **Utrustning** har `slot: 'gear'` i `ITEMS` (till exempel `u-ficklampa` och `u-cykel`). Den syns inte på figuren och säljs inte på Loppis.
- **Isledaren Tove** är ledare i Isgrottan (Ismärket). **Topi** har bastun där; han har tillfälligt utseende tills föräldern har beskrivit honom.
- **Vattenledaren Nora** är ledare på Virvelöarna (Vågmärket). **Piloten Kim** flyger dit. Öarna har `island: true`, så tåget går inte dit.
- **Lyktledaren Linh** är ledare i Lyktstaden (Lyktmärket, eld). **Tobias** kör Morgontåget; hans barn **Judith och Siw** nämns bara i text än så länge. **Sam** är en liten kille med brun pottfrisyr (`hairStyle: 'pott'`, `SAM_LOOK`). Han hjälpte Nattskuggan men ångrar sig i Isgrottan och blir barnens vän.
- **Adde och Per-Arne** (fritids i Bärskogen), **Store starke Macke** (Ruinerna) och **Tobias** (Lyktstaden) har tillfälligt utseende tills föräldern har beskrivit dem. Väntar också på utseende: fröken Anna, fröken Sara, Topi, Ruth och Nathanael (se PLAN.md).
- **Antal Pokémon:** skriv inte 151 i ny kod för det som visas i SvanteDex. Använd `PR.dexMax()`/`PR.dexList()` eller `SD.DEX`/`SD.DEXMAX`. De nya Pokémon (152–251, akt 2) syns bara för den som är Mästare. 151 betyder Kanto: "Alla 151", Mew-kronan och albummärkena räknar bara 1–151.
- **Figurer:** `tall: true` i ett utseende gör figuren lång och smal. Det används för vuxna (Lillemor, Moster Signe).
- **Texter** ska vara korta och lätta att läsa. Allt viktigt ska kunna läsas upp med Läs högt.
