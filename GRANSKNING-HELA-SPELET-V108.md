# Granskning av hela spelet (v108)

*Granskat 23 december 2026. Inga ändringar i spelet är gjorda i samband med granskningen.*

*Uppföljning v109: U1, U3, I1, I2, I3, N1 och J1 är åtgärdade. T1 och T2 är strukna, eftersom barnen klarade 120 lätt och tycker att striderna är för enkla. Aktuell lista finns i PLAN.md.*

*Uppföljning v110: S1 till S5 är åtgärdade.*

*Uppföljning v112: I4, U2, U4, K1 och K2 är åtgärdade. T3 (striderna i akt 2) justerades i v111.*

## Värdering

**Helhetsbetyg: 4 av 5.** Spelet är stabilt, rikt på innehåll och väl anpassat till två barn med olika läsnivå. Inga krascher hittades i vanligt spel. Den största risken är att barnens framsteg kan försvinna: ett barn kan själv radera hela äventyret med två tryck, och ingenting påminner er om att spara en kopia.

| Område | Betyg | Motivering |
|---|:-:|---|
| Stabilitet | 5 | 9 360 slumpade tryck utan något fel som gäller riktiga sparningar |
| Trygga sparningar | 3 | Äventyret och plånboken är väl skyddade. "Börja om" saknar lås, kopior kräver att ni minns dem, och sex mindre nycklar saknar skydd |
| Svårighet | 4 | Jämn i båda akterna efter v105. Isgrottan och Mästarön är topparna |
| Tempo | 3 | Berättelsen flyter, men kravet på 120 fångade kan ge ett långt uppehåll före Mästarön |
| Lärande | 5 | 1 250 frågor utan felaktigt svar i fem svårighetssteg. Bra stegring |
| Berättelse och innehåll | 5 | Två hela akter, sagor, högtider och familjen som figurer |
| Användbarhet på iPad | 4 | Inget hamnar utanför sidan. Gula knappen hamnar under skärmkanten i Morgonlandet |
| Ekonomi | 4 | 214 saker för totalt 16 015 mynt ger mål länge. Inget tak på mynt från äventyret |
| Utan internet | 4 | Appen startar utan nät på 0,2 sekunder. Unown-bilderna sparas inte |
| Kod och underhåll | 3 | Bra regler och dokumentation, men bara tre automatiska tester ligger i repot |

## Åtgärda först

1. **S1:** lås "Börja om äventyret".
2. **S2:** påminn om säkerhetskopia.
3. **U1:** få in gula knappen på skärmen i Morgonlandet.
4. **T1:** följ hur långt barnen har till 120, och sänk kravet om det tar stopp.
5. **I1 och I2:** rätta utvecklingarna för den som är Mästare och de trasiga meningarna.

## Alla fynd per typ

Allvar: **Hög** = framsteg kan försvinna eller barnet kan köra fast. **Medel** = märks och stör. **Låg** = skönhetsfel eller ovanligt läge.

### Sparningar (S)

| Nr | Allvar | Fynd | Förslag |
|---|---|---|---|
| S1 | **Hög** | "Börja om äventyret" ligger längst ner under Laget i Kanto. Två tryck raderar allt i Kanto: fångade Pokémon, lag, märken, pussel och mästartitel. Rutan nämner bara fångade Pokémon och läses inte upp. SvanteDex går från 251 till 151. Morgonlandets sparning finns kvar | Flytta knappen till föräldrarsidan bakom lösenordet, och spara en ångerkopia |
| S2 | **Hög** | Allt finns bara på iPaden. Säkerhetskopian ligger på föräldrarsidan, men inget visar när den senast gjordes. Appen ber inte heller webbläsaren att skydda lagringen (`navigator.storage.persist`) | Visa "Senaste kopia: för 12 dagar sedan" och påminn efter två veckor. Be om skyddad lagring |
| S3 | Medel | Sex nycklar skrivs över om de är oläsbara: `house`, `tradgard`, `album`, `jul`, `seen` och `fav`. Det bryter mot regel 2 i CLAUDE.md. Det kräver en skadad sparning, vilket är ovanligt | Samma skydd som plånboken har |
| S4 | Medel | Om tränarlistan (`profiles`) är oläsbar visas "Skapa din tränare". Koden sparar då en ny lista ovanpå den gamla, och första nya tränaren får id 1 igen. Sista steget är läst i koden, inte provkört | Visa ett felmeddelande och erbjud att läsa in en kopia |
| S5 | Låg | Julklappens Pokémon går förlorad om äventyret är pausat eller låst, till exempel när spelet är öppet i två flikar. Rutan säger ändå att den väntar i lådan, och klappen räknas som öppnad | Kontrollera att äventyret går att spara innan klappen öppnas |

### Svårighet och tempo (T)

| Nr | Allvar | Fynd | Förslag |
|---|---|---|---|
| T1 | Medel | 120 fångade är långt bort. I en räknemodell har barnet omkring 30 arter efter en genomgång av de åtta områdena. Att nå 80 vilda arter kräver omkring 400 möten till. Resten måste komma från utveckling, fiske, safari och sidoplatser | Jämför med barnens siffra i SvanteDex. Sänk till 90–100 om det blir tradigt |
| T2 | Medel | Mästarön skiljer mycket mellan spelsätt. Den som väljer bra drag förlorar 6–8 gånger i mitten (34–41 minuters strid). Den som trycker på måfå förlorar 20 gånger (81 minuter) | Behåll nivåerna. Överväg en extra Mästardryck efter fem förluster |
| T3 | Låg | Isgrottan är fortfarande den brantaste trappan i akt 2. Tove vinns på första försöket i 3–28 % av körningarna, men i mitten räcker 1–2 förluster | Inget nu. Följ upp när barnen är där |

### Innehåll och fakta (I)

| Nr | Allvar | Fynd | Förslag |
|---|---|---|---|
| I1 | Medel | Den som är Mästare får fel besked om utveckling. Onix sida säger att familjen inte finns i SvanteDex än, fast Steelix gör det. Det gäller 17 familjer. "Sant eller falskt" kan också säga att det är falskt att Gloom kan bli Bellossom och att Eevee kan bli Espeon | Använd de nya familjerna när tränaren är Mästare |
| I2 | Medel | I "Vem handlar det om?" byts namnet mot "Den", även mitt i en mening. 16 texter får stor bokstav på fel plats, och tre blir helt fel, till exempel "Varje Den har sin egen färg" (Smeargle, Togepi och Unown) | Skriv "den" inne i meningar, och ge de tre egna texter |
| I3 | Låg | Julen talar om "tre Pokébollar", men i äventyret heter de stjärnbollar | Skriv stjärnbollar |
| I4 | Låg | "Längre än du" räknar med ett barn på 100–130 cm och "tyngre än du" med 15–30 kg. Det kan bli fel för Selma, som är 9 år | Höj gränserna eller låt tränaren ha en längd |

Stavningskontrollen av alla texter gav inga stavfel.

### Användbarhet på iPad (U)

| Nr | Allvar | Fynd | Förslag |
|---|---|---|---|
| U1 | Medel | I Morgonlandet hamnar den gula knappen helt eller delvis under skärmkanten när iPaden ligger ner. Det gäller tre av fyra provade storlekar (1024×768, 1080×810 och 1133×744). I Kanto syns den alltid | Lägg Kartan, Uppdrag, Brev, Byn och Områden på samma rad som rubriken, eller gör kartan lägre |
| U2 | Låg | Namnskylten ovanför figuren klipps av kartans kant vid ledaren i de flesta områden | Visa skylten under figuren högst upp på kartan |
| U3 | Låg | Några ikoner eller texter ligger på varandra: Kistan och Flytande marknaden (Lyktstaden), Kistan och Bryggan (Virvelöarna), Svarta hålet och Tränaren (Grottan, stående), Lillemors trädgård och Zzz (Skogen, stående) | Flytta sidoplatserna några procent |
| U4 | Låg | Ord som går att trycka på är 37–41 punkter höga. Apple rekommenderar 44 | Öka radhöjden lite för läsnivån Lätt |

### Högtider: julen (J)

| Nr | Allvar | Fynd | Förslag |
|---|---|---|---|
| J1 | Medel | Om appen är öppen över natten står det fortfarande "Julafton i morgon" på knappen på julaftons morgon. Klappen finns ändå bakom knappen | Uppdatera knappen när appen öppnas igen. Tills dess: stäng appen och öppna den på nytt |

Julafton är provkörd med fyra olika sparningar. Klappen går att öppna, belöningen ges en gång, och den lilla klappen ligger framme den 25 december.

### Utan internet (N)

| Nr | Allvar | Fynd | Förslag |
|---|---|---|---|
| N1 | Låg | Bokstavsbilderna på Unown-väggen i Ruinerna sparas inte, och "Spara alla bilder" tar inte med dem | Ta med dem i `sw.js` och i knappen |

### Kod och underhåll (K)

| Nr | Allvar | Fynd | Förslag |
|---|---|---|---|
| K1 | Medel | Bara tre tester ligger i repot. Genomgången av skärmar, provspelningen med slumpade tryck, stridssimulatorn och testet med gamla sparningar finns bara i en tillfällig arbetsmiljö | Lägg dem i `tests/`, så att nästa session kan använda dem |
| K2 | Låg | Simulatorn är en kopia av stridsreglerna och måste ändras för hand när reglerna ändras | Flytta reglerna till en egen fil som både spelet och simulatorn läser |

## Det som fungerar särskilt bra

- **Hjälpen på vägen:** nästa steg i Uppdragsboken, Carls tips och knappar som säger vad man ska göra.
- **Två läsnivåer:** frågorna går från 5 till 16 ord i snitt, och räkningen följer med.
- **Familjen i spelet:** det gör berättelsen till barnens egen.
- **Låg kostnad för att misslyckas:** förluster tar aldrig ifrån barnet något.
- **Samling:** alla 251 Pokémon har minst ett sätt att få tag på dem.

## Så gjordes granskningen

| Kontroll | Omfattning | Resultat |
|---|---|---|
| Skärmar | 17 skärmar, 4 sparningar, 3 storlekar | Inga fel, inget utanför sidan i sidled |
| Kartor | 18 områden, liggande och stående | Se U2 och U3 |
| Slumpade tryck | 24 omgångar, 9 360 tryck | Ett verkligt fynd (S1) |
| Trasiga sparningar | 17 nycklar, en i taget | Sex skrivs över (S3), äventyr och plånbok orörda |
| Frågor när man fångar | 1 250 frågor i fem steg | Rätt svar finns alltid med, inga dubbletter |
| Strider | 450 genomspelningar per spelsätt, 9 spelsätt | Se T2 och T3 |
| Utan nät | Omstart med nätet avstängt | Fungerar |
| Repots tester | `flikar`, `final`, `kopia` | Godkända |

### Begränsningar

- Allt är provat i Chromium, inte i Safari på en riktig iPad. Uppläsning och ljud har inte provats.
- Typsnitten från Google laddades inte i testet. Höjderna i U1 kan därför skilja några punkter.
- Simuleringarna är modeller av ett barn, inte Svante och Selma.
- En krasch i fisket dök upp i testet, men den berodde på påhittade testdata och kan inte uppstå i en riktig sparning.
- Hela berättelsen i akt 2 spelades inte om från början till slut den här gången. Den kontrollerades steg för steg i v89–v103.
