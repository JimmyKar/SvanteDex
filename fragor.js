// Läsfrågor till alla 386 Pokémon (v109, akt 3 v116). En rad per Pokémon, byggd på texten i data.js:
// id|mening|lätt fråga|rätt|fel|fel||svår fråga|rätt|fel|fel|fel
// "mening" är numret på meningen där svaret till den lätta frågan finns. Den svåra frågan kräver att man förstår
// eller drar en slutsats: svaret ska inte stå ordagrant i texten, och felsvaren ska vara ungefär lika långa som det rätta.
// Ändras en text i data.js måste raden här kontrolleras. Testas av tests/fragor.js.
const FRAGOR = new Map(`
1|2|Vad behöver fröet?|Sol|Snö|Sand||Vad händer nog om Bulbasaur bor i en mörk grotta?|Fröet växer dåligt|Fröet växer fortare|Den får ett till frö|Den blir en grotta
2|2|Varför behövs starka ben?|Knoppen är tung|Den ska simma|Den är rädd||Vad har hänt när Ivysaur har vuxit klart?|Knoppen har blivit en blomma|Knoppen har blivit ett frö|Benen har blivit svaga|Knoppen har trillat av
3|2|Vad gör blomman stark?|Solsken|Månsken|Vind||När är det skönast att stå nära Venusaur?|När det nyss har regnat|När det har varit torrt länge|När blomman sover|När det snöar
4|2|Hur ser man om den mår bra?|Man tittar på elden|Man tittar på tassarna|Man lyssnar på den||Varför gillar den nog inte regn?|Vatten kan släcka elden|Den kan inte simma i sjöar|Den vill ha snö i stället|Regnet gör klorna vassa
5|2|Vad händer när den är arg?|Elden blir större|Elden slocknar|Den somnar||Svansen brinner extra starkt. Hur känner den sig?|Den är arg|Den är trött|Den är glad|Den är kall
6|1|Var kan man se den?|Uppe i luften|Nere i havet|Under jorden||En svag Pokémon vill slåss mot Charizard. Vad gör den nog?|Den bryr sig inte|Den blir jätteglad|Den flyger dit direkt|Den ber om hjälp
7|2|Var är den när den är rädd?|Inne i skalet|Uppe i trädet|Under sängen||Du ser bara ett skal och inget huvud. Vad har nog hänt?|Något har skrämt den|Den har flyttat ut|Den har druckit vatten|Den letar efter mat
8|2|Vad hjälper den i vattnet?|Öronen|Tänderna|Näsan||Varför är svansen bra att ha?|Den gör att den simmar fort|Den värmer dess ägg|Den skrämmer bort regnet|Den kan hålla i en gren
9|2|Hur är vattnet som den sprutar?|Hårt|Varmt|Sött||Varför ska man inte stå framför kanonerna?|Man kan ramla omkull|Man kan bli varm|Man kan bli sten|Man kan somna
10|2|Vad gör den från morgon till kväll?|Äter|Sover|Simmar||Varför luktar antennen illa?|För att skydda den|För att locka vänner|För att den är sjuk|För att löven är gamla
11|1|Vad gör den på dagarna?|Nästan ingenting|Springer runt|Gräver hål||Varför är det bra att skalet är hårt?|Den är trygg medan den förvandlas|Den kan rulla fortare ner för berget|Den kan flyga med skalet|Den slipper äta järn
12|1|Hur tar den sig fram?|Den flyger|Den gräver|Den rullar||Fienden gäspar och lägger sig ner. Vad har nog hänt?|Den har fått pulver på sig|Den har ätit för mycket|Den har sprungit långt|Den har tappat vingarna
13|2|Vad är dess mat?|Löv|Fisk|Honung||Varför ska man se sig för i gräset?|Man kan sticka sig på taggen|Man kan bli biten av tänder|Man kan ramla i ett hål|Löven är giftiga att äta
14|1|Var hittar man den?|I ett träd|I en sjö|I en grotta||Den ser ut att bara vila. Vad händer egentligen?|Den blir starkare inne i skalet|Den letar efter mat i trädet|Den bygger ett nytt bo|Den fryser fast på grenen
15|2|Hur vill den bo?|Tillsammans med andra|Helt ensam|I vattnet||Varför är boet farligt?|Där finns många med vassa taggar|Där är det mörkt, kallt och tyst|Boet ligger under vatten|Boet kan börja brinna
16|2|Vad vill den helst slippa?|Slåss|Flyga|Äta||Någon vill slåss. Hur kan den komma undan?|Den gör ett moln av sand|Den biter med tänderna|Den gömmer sig i havet|Den ropar på en tjur
17|2|Vad gör den medan den flyger?|Håller vakt|Sover|Sjunger||En främling går in i dess område. Vad gör den nog?|Den ser det från luften|Den sover vidare i boet|Den flyttar till havet|Den bjuder på mat
18|2|Vad är den bra på?|Att flyga fort|Att gräva djupt|Att sova länge||Hur kommer den lättast till en ö?|Den flyger dit|Den simmar dit|Den åker båt|Den gräver en tunnel
19|2|Vad händer med tänderna?|De blir längre|De ramlar av|De blir blå||Varför är det bra att den gnager mycket?|Tänderna växer hela tiden|Den blir mindre hungrig|Den blir av med svansen|Öronen blir rena
20|2|Vad är morrhåren bra för?|Att inte ramla|Att äta fort|Att höra bra||Vad händer nog om den tappar morrhåren?|Den går vingligt|Tänderna blir korta|Den kan inte äta|Den börjar flyga
21|1|Hur märker man att den är nära?|Man hör den|Man luktar den|Marken skakar||Varför måste den flaxa så snabbt?|Vingarna är korta|Den är rädd för ljud|Den är väldigt tung|Vingarna är blöta
22|2|Hur länge orkar den flyga?|Hela dagen|En minut|En hel vecka||Den ska resa långt. Vad behöver den inte göra?|Stanna och vila|Använda sina vingar|Öppna sina ögon|Titta på vägen
23|2|Hur rör den sig?|Utan att höras|Med höga skrik|Med stora hopp||Vem har mest skäl att vara rädd för Ekans?|En fågel med ägg i boet|En fisk långt ute i havet|En ko på ängen|En katt i ett hus
24|1|Vad liknar mönstret?|Ett ansikte|En blomma|En sol||Varför springer fienden sin väg?|Den tror att någon stirrar på den|Den tycker att magen luktar illa|Den blir törstig av mönstret|Den hör ett högt ljud
25|1|Var finns dess el?|I kinderna|I öronen|I tassarna||Du retar en Pikachu. Vad kan hända?|Du får en stöt|Du blir blöt|Du blir frusen|Du får ett frö
26|3|Vad leder elen ner i marken?|Svansen|Öronen|Näsan||Varför vill den bli av med lite el?|Den har väldigt mycket el i sig|Den vill bli liten som förut|Den tycker inte om marken|Den ska börja simma i havet
27|2|Vad liknar den när den är rädd?|En boll|En pinne|En fisk||Du ser en boll i öknen som rör sig lite. Vad är det nog?|En rädd Sandshrew|En glad fotbollsspelare|Ett stort fågelägg|En rund kaktus
28|2|Vad gräver den med?|Klorna|Tänderna|Svansen||Varför är det svårt att klappa den på ryggen?|Man sticker sig|Man blir blöt|Ryggen är för varm|Ryggen är osynlig
29|1|Vad ska man akta sig för?|Taggarna|Öronen|Ögonen||Den ser farlig ut. Hur är den egentligen?|Den vill helst vara vän|Den vill alltid slåss|Den är arg hela dagen|Den är stor och stark
30|1|Vem tar den hand om?|Sina ungar|Sina taggar|En båt||Varför fäller den in taggarna när den är lugn?|Då sticker den inte sina ungar|Då ser den mycket farligare ut|Då kan den simma fortare|Då blir taggarna längre
31|2|Vad vill den helst göra?|Skydda ungarna|Rida på ungarna|Måla sin hud||Varför är det tryggt att vara dess unge?|Mamma är hård som en rustning|Mamma kan bli osynlig|Mamma sover hela dagen|Mamma bor i ett högt torn
32|2|Vad lyssnar den efter?|Något farligt|Musik|Regn||Det knakar i skogen. Vem märker det nog först?|Nidoran, för den har stora öron|En sten, för den ligger stilla|En fisk, för den är hal|En blomma, för den doftar
33|2|Hur är dess humör?|Den blir lätt arg|Den är alltid glad|Den är alltid trött||Varför ska man vara snäll mot den?|Den kan stickas med gift|Den kan börja gråta högt|Den kan flyga i väg|Den kan bli osynlig
34|2|Vad kan svansen göra?|Fälla träd|Tända eld|Plocka bär||Ett träd ligger över vägen. Vem har nog varit där?|En Nidoking med sin svans|En liten fågel med ett ägg|En snigel med sitt skal|En fjäril med sina vingar
35|2|Vad gör den när månen lyser?|Dansar|Badar|Gräver||Varför blir folk så glada när de ser en Clefairy?|Den är svår att få se|Den är väldigt stor|Den delar ut mat|Den lagar mynt
36|1|Vad är den bra på?|Att höra|Att springa|Att måla||Varför är det svårt att smyga sig på den?|Den hör minsta ljud|Den luktar illa|Den ser i mörker|Den sover aldrig
37|3|Vad händer när den blir större?|Den får fler svansar|Den tappar svansen|Svansen blir blå||Du ser en Vulpix med bara en svans. Vad vet du då?|Den är väldigt ung|Den är väldigt gammal|Den är arg på dig|Den har simmat
38|2|Vad är den bra på?|Att tänka|Att gräva|Att simma||En Ninetales kan veta mycket om gamla tider. Varför?|Den blir mycket gammal|Den läser många böcker|Den har många öron|Den bor i en skola
39|2|Vad gör man när man hör sången?|Somnar|Dansar|Springer||Varför ska man inte lyssna när man kör bil?|Man kan somna|Man kan bli hungrig|Man kan börja gråta|Man kan bli rosa
40|2|Vad händer när den blåser upp sig?|Den blir jättestor|Den blir osynlig|Den blir blöt||Varför vill den nog blåsa upp sig när någon är dum?|Då ser den större ut|Då hör den bättre|Då blir den varmare|Då får den ny päls
41|2|Vad använder den för att hitta?|Öronen|En karta|En lampa||Varför gör det inget att grottan är mörk?|Den behöver inte se|Den har en lampa|Den är aldrig hemma|Den tänder en eld
42|2|När är den ute?|När det är mörkt|När solen lyser|Vid lunch||Var är Golbat nog mitt på dagen?|Den sover någonstans mörkt|Den flyger runt i solen|Den simmar i en sjö|Den går till affären
43|2|Var är den på dagen?|Nere i marken|Uppe i trädet|Ute på promenad||Varför hittar man den nästan aldrig på dagen?|Den ser ut som en växt i jorden|Den är ute och går långt bort|Den flyger högt över träden|Den simmar i en djup sjö
44|2|Vad är det som luktar?|Blomman|Fötterna|Munnen||Folk håller för näsan och går. Vem är nog nära?|En Gloom|En Clefairy|En Pidgey|En Squirtle
45|2|Vad händer om man får pulvret på sig?|Det kliar|Man blir blå|Man blir stark||Varför ska man inte lukta på blomman nära?|Man kan få pulver på sig|Man kan bli blöt av regn|Blomman kan bita|Blomman är för liten
46|1|Hur många svampar har den?|Två|Tre|Tio||Du ser en Paras med pyttesmå svampar. Vad vet du?|Den är ung|Den är gammal|Den är hungrig|Den är sjuk
47|2|Vem bestämmer vägen?|Svampen|Tränaren|Solen||Parasect vill till vänster men går till höger. Varför?|Svampen vill åt höger|Den har gått vilse i staden|Benen är för korta|Vinden blåser den dit
48|2|Vad är dess mat?|Små kryp|Gräs|Stenar||Varför kan den leta mat på natten?|Ögonen ser bra i mörker|Den har en stor lampa|Maten lyser i mörkret|Den hör inget på dagen
49|1|Vad gillar den på natten?|Lampor som lyser|Tysta sjöar|Kalla stenar||Du har en lampa ute på kvällen. Vad kan hända?|En Venomoth flyger dit|En Venomoth blir rädd|Lampan slocknar direkt|Det börjar regna pulver
50|2|Vad syns över jorden?|Bara huvudet|Bara fötterna|Hela kroppen||Varför blir en bonde glad av Diglett?|Växterna växer bättre|Den äter upp allt ogräs|Den vaktar bondens hus|Den ger ägg varje dag
51|1|Hur många är de?|Tre|Två|Sex||Varför gräver Dugtrio djupare än Diglett?|De är tre som hjälps åt|De har en stor spade|De har längre svansar|Jorden är mjukare för dem
52|2|När letar den efter mynt?|När det är mörkt|När det är ljust|När det regnar||Du tappar en blank krona på kvällen. Vad händer nog?|En Meowth tar den|En Meowth blir rädd|Den växer till ett träd|Den slutar glittra
53|3|Hur kan den vara mot andra?|Lite mallig|Jätterädd|Alltid busig||Du vill leka, men den vänder bort huvudet. Varför?|Den tycker att den är för fin|Den kan inte höra vad du säger|Den har ont i sin sten|Den är rädd för katter
54|1|Var gör det ont?|I huvudet|I magen|I foten||När är Psyduck som starkast?|När den har jätteont i huvudet|När den har sovit gott hela natten|När den har ätit mycket|När den simmar i en sjö
55|2|Var finns den?|I vatten|I öknen|I träd||Varför är långa armar och ben bra för den?|De gör att den simmar fort|De gör att den når äpplen|De håller den varm|De gör den osynlig
56|2|Vad vill den gärna göra?|Bråka|Sova|Sjunga||Du råkar skratta åt en Mankey. Vad händer nog?|Den blir arg och vill slåss|Den skrattar och går hem|Den börjar gråta tyst|Den ger dig en banan
57|2|Vad gör den när någon retar den?|Springer efter|Går och lägger sig|Bjuder på mat||Varför hjälper det inte att springa ifrån den?|Den slutar inte jaga|Den kan flyga högt|Den blir osynlig|Den är snäll mot alla
58|2|Vem skyddar den?|Sin tränare|Sin mat|Sitt träd||En tjuv smyger mot huset. Vad gör Growlithe?|Den skäller och vaktar|Den gömmer sig rädd|Den sover vidare|Den följer med tjuven
59|1|Vad är den bra på?|Att springa|Att flyga|Att gräva||Någon är i fara långt bort. Varför är Arcanine bra att ha?|Den är snabb och vågar|Den är liten och tyst|Den kan bli osynlig|Den har en karta
60|2|Hur går den?|Vingligt|Jättefort|Baklänges||Varför ramlar den ibland?|Den har inte lärt sig gå så bra|Den tittar hela tiden på sin mage|Den har för stora skor|Den är för gammal
61|1|Var kan den bo?|I en sjö eller på en äng|Bara i en sjö|Bara i luften||Varför ska man inte stirra på magen?|Man kan somna|Man kan bli blöt|Den blir ledsen|Spiralen försvinner
62|2|Hur långt orkar den simma?|Jättelångt|Bara lite|Inte alls||Varför orkar den simma så långt?|Den är väldigt stark|Den har en liten båt|Havet är väldigt grunt|Den sover i vattnet
63|1|Vad gör den mest?|Sover|Äter|Springer||Du smyger fram, men plötsligt är den borta. Varför?|Den kände att något var farligt|Den vaknade och blev hungrig|Den sprang in i skogen|Du gick åt fel håll
64|1|Vad har den i handen?|En sked|En blomma|En boll||Vad händer nog om den tappar sin sked?|Dess tankekraft blir svagare|Dess tankekraft blir starkare|Den kan inte äta soppa|Den blir en Abra igen
65|2|Vad är den bra på?|Att minnas|Att glömma|Att hoppa||Du berättade en hemlighet för fem år sedan. Vad gör Alakazam?|Den kommer ihåg den|Den har glömt den|Den förstod den aldrig|Den skriver upp den
66|1|Varför tränar den?|För att bli stark|För att bli lång|För att bli mätt||Varför ska man inte skratta åt att den är liten?|Den är stark ändå|Den blir osynlig|Den är en bebis|Den kan flyga
67|2|Vad hjälper den till med?|Att bära|Att laga mat|Att sjunga||Du ska flytta ett piano. Vem ringer du?|Machoke|Caterpie|Magikarp|Gastly
68|1|Hur många armar har den?|Fyra|Två|Åtta||Varför hinner den slå så många slag?|Den har fler armar än andra|Den har väldigt långa ben|Den är väldigt liten|Den tränar bara på natten
69|2|Vad fångar den?|Små kryp|Fiskar|Fåglar||Vem borde akta sig för bladen?|En fluga|En val|En björn|En häst
70|1|Var är den?|Uppe i ett träd|Nere i ett hål|Ute i havet||Varför ska man titta upp när man går under träden?|Den kan spruta på en|Den kan sjunga för en|Trädet kan gå iväg|Den kan släppa mynt
71|2|Hur lockar den på insekter?|Med god lukt|Med hög sång|Med starkt ljus||En fluga känner en god doft. Varför är det farligt?|Den kan bli uppäten|Den kan bli kall|Den kan bli mätt|Den kan bli vilsen
72|1|Var flyter den?|I havet|I luften|I en flod||Varför är den svår att se när man badar?|Man ser nästan rakt igenom den|Den är nästan alltid uppe på land|Den gömmer sig i sand|Den är liten som en myra
73|2|Vad händer om man rör armarna?|Det gör ont|Det kittlar|Det låter||En Tentacruel simmar nära stranden. Vad ska man göra?|Gå upp ur vattnet|Hålla den i armen|Dyka under den|Ge den en handduk
74|1|Vad liknar den?|En sten|En fisk|En blomma||Varför råkar folk trampa på den?|De tror att den är en sten|De tycker att den är dum|Den ligger på vägen och sover|Den är alldeles osynlig
75|2|Vad är dess mat?|Sten|Bär|Gräs||Varför ska man akta sig nedanför berget?|En Graveler kan komma rullande|En Graveler kan komma flygande|Stenarna där är giftiga|Berget kan börja sjunga
76|2|Vad händer när den rullar?|Den klarar sig bra|Den slår sig illa|Den går sönder||Varför gör den sig inte illa när den rullar?|Skalet är av sten|Berget är mjukt|Den rullar sakta|Den landar i vatten
77|2|Vad är den bra på?|Att hoppa|Att simma|Att sjunga||Det finns ett högt staket. Hur kommer Ponyta förbi?|Den hoppar över|Den gräver under|Den flyger runt|Den väntar tills det rasar
78|1|Hur rör den sig?|Snabbt|Långsamt|Baklänges||Manen hänger rakt ner. Vad gör Rapidash då?|Den står stilla|Den springer fort|Den flyger högt|Den hoppar högt
79|2|Vad fiskar den med?|Svansen|Ett nät|Tänderna||En fisk nappar nu. När drar Slowpoke upp den?|Om en lång stund|Genast|Innan den nappar|I samma sekund
80|1|Vad sitter i svansen?|En Shellder|En krok|En klocka||Slowbro skakar på svansen. Vad händer med Shellder?|Den sitter kvar|Den trillar av|Den simmar bort|Den flyger iväg
81|2|Vad är dess mat?|El|Löv|Fisk||Lampan hemma blir svagare. Vad kan ha hänt?|En Magnemite äter av elen|En Magnemite har somnat|Det är för varmt ute|Lampan har blivit blöt
82|2|Vad händer med radion?|Den låter konstigt|Den blir tyst och kall|Den går i sjön||Radion börjar knastra. Vad kan det bero på?|En Magneton är nära|En Magneton sjunger|Radion är hungrig|Någon har målat radion
83|2|Vad använder den löken till?|Att slåss|Att bada|Att sova på||Varför blir den nog ledsen om någon äter löken?|Då har den inget svärd|Då har den ingen säng|Den är mätt redan|Löken var för gammal
84|2|Hur tar den sig fram?|Den springer|Den flyger|Den simmar||Den är en fågel. Hur kommer den undan om någon jagar den?|Den springer ifrån dem|Den flyger upp i luften|Den dyker ner i sjön|Den gräver ner sig
85|2|Hur känner sig huvudena?|Olika|Lika|Trötta alla tre||Dodrio får en present. Vad händer nog?|Huvudena tycker olika om den|Alla tre blir jätteglada|Alla tre börjar gråta|Den kan inte se presenten
86|2|Var simmar den?|Under isen|I en varm sjö|I en pool||Var skulle Seel inte trivas?|I en varm öken|I ett kallt hav|Under tjock is|Bland stora isberg
87|2|Vad gillar den?|När det är kallt|När det är varmt|När det brinner||Varför är Dewgong svår att se på vintern?|Den är vit som snön|Den sover på vintern|Den blir genomskinlig|Den är för liten
88|1|Vad är den gjord av?|Slem|Sten|Is||Varför trivs den inte i ett nystädat rum?|Den gillar smuts|Den är rädd för folk|Golvet är för kallt|Den vill ha blommor
89|2|Vad händer där den går?|Växterna försvinner|Det växer blommor|Det blir is||Du ser en bit mark där inget växer. Vad kan ha hänt?|En Muk har gått där|En Muk har sått frön|Det har regnat för lite is|En Oddish har sovit där
90|2|Vad kan man se mellan skalen?|En tunga|En pärla|Ett öga||Hur skyddar sig Shellder nog bäst?|Den stänger skalet|Den springer iväg|Den räcker ut tungan|Den blåser upp sig
91|2|Vad kan den skjuta?|Taggar|Vatten|Stenar||Varför är det farligt även långt bort från den?|Taggarna kan flyga ända dit|Skalet kan rulla ända dit|Den hörs på långt håll|Den kan simma snabbt
92|2|Vad är farligt för den?|Blåst|Mörker|Tystnad||Vilken dag borde Gastly stanna inne?|När det stormar|När det är dimma|När det är natt|När det är tyst
93|1|Vad kan den gå igenom?|En vägg|Ett berg av guld|Is||Du låser dörren. Varför hjälper det inte mot Haunter?|Den behöver ingen dörr|Den har en egen nyckel|Den är redan snäll|Den kan ringa på
94|1|Var är den?|I en skugga|I solen|I en låda||Rummet blir plötsligt iskallt. Vad kan det betyda?|En Gengar är där|Elden har blivit större|Sommaren har kommit|En Gengar har gått
95|2|Vad gräver den med?|Huvudet|Tassarna|En spade||Marken skakar och buktar upp. Vad händer nog?|En Onix gräver under dig|En Onix flyger över dig|Det växer ett träd|En Onix sover gott
96|1|Vad är dess mat?|Drömmar|Kuddar|Löv||När vill Drowzee nog vara nära dig?|När du drömmer något roligt|När du är klarvaken|När du drömmer något läskigt|När du äter frukost
97|2|Vad kan pendeln göra?|Få en att gäspa|Få en att skratta|Få en att växa||Hur kan man slippa bli sömnig?|Man tittar inte på pendeln|Man tittar noga på pendeln|Man ger den mat|Man lägger sig ner
98|2|Var hittar man den?|I sanden vid havet|Högt i bergen|I skogen||Du går barfota på stranden. Varför ska du se dig för?|En Krabby kan nypa dig|En Krabby kan bränna dig|Sanden kan bli till is|En Krabby kan flyga på dig
99|1|Vad är jättestort?|Klon|Ögat|Foten||Varför vinkar den nog långsamt?|Klon är tung|Den är blyg|Den fryser|Klon är mjuk
100|1|Vad liknar den?|En boll|En bok|En hatt||Du hittar en boll i ett kraftverk. Varför ska du inte sparka?|Det kan vara en Voltorb|Det kan vara en Pokémons ägg|Den är för mjuk|Den kan bli ledsen
101|1|Vad är den full av?|El|Vatten|Luft||Hur ska man gå förbi en Electrode?|Tyst och sakta|Med stora hopp|Med hög musik|Springande och skrikande
102|2|Hur pratar de?|Utan att låta|Med sång|Med brev||Äggen är tysta men gör samma sak samtidigt. Hur kan det komma sig?|De pratar i tankarna|De har varsin telefon|De sover alla sex|De följer en karta
103|2|Hur tänker huvudena?|Olika|Lika|Inte alls||Varför kan den ha svårt att bestämma sig?|De tre huvudena vill olika saker|Den har inget huvud att tänka med|Palmen är för hög|Den pratar för tyst
104|1|Vad har den på huvudet?|En hjälm|En keps|En krona||Vad är hjälmen nog bra för?|Den skyddar huvudet|Den visar vägen|Den luktar gott|Den håller benet
105|2|Vad händer när den kastar benet?|Det kommer tillbaka|Det försvinner|Det brinner||Varför behöver den inte springa och hämta benet?|Det kommer tillbaka själv|Den har många ben|Någon annan hämtar det|Det är för tungt
106|1|Vad är långt?|Benen|Öronen|Näsan||Varför når den fienden före alla andra?|Benen är så långa|Armarna är så långa|Den är osynlig|Fienden är liten
107|2|Vad gör den ofta?|Tränar|Sover|Äter||Varför har den nog blivit så snabb?|Den övar hela tiden|Den äter snabb mat|Den är född i går|Den har fyra ben
108|1|Vad är extra långt?|Tungan|Svansen|Armen||Glassen står på en hylla. Hur kan Lickitung nå den?|Den sträcker ut tungan|Den hoppar med svansen|Den bygger en trappa|Den flyger upp
109|2|Hur luktar den?|Illa|Gott|Inte alls||Varför håller den sig uppe i luften?|Den är fylld av gas|Den har stora vingar|Den hänger i ett rep|Den är rädd för gräs
110|1|Hur många huvuden har den?|Två|Ett|Tre||Var skulle Weezing inte trivas?|I en skog med frisk luft|I en stor och rökig fabrik|I en dammig källare|Bland gamla sopor
111|1|Hur springer den?|Rakt fram|I en ring|Baklänges||Mitt i språnget ser den förvånad ut. Varför?|Den minns inte vart den skulle|Den har sett en regnbåge på himlen|Den har svängt fel väg|Den har fått nya skor
112|2|Vad klarar den?|Att gå där det är jättehett|Att flyga över lava|Att äta lava||Varför kan den göra tunnlar i berg?|Hornet går igenom sten|Berget är av mjuk sand|Den smälter berget|Den är så liten
113|2|Vad delar den med sig av?|Sitt ägg|Sin säng|Sina skor||Du är hungrig och ledsen. Vad gör Chansey nog?|Den ger dig av sitt ägg|Den springer sin väg|Den äter upp ditt ägg|Den vill slåss
114|1|Vad är den täckt av?|Rankor|Päls|Fjäll||Varför kan ingen rita hela Tangela?|Rankorna döljer den|Den rör sig för fort|Den finns inte på riktigt|Den är rädd för pennor
115|1|Var är ungen?|I fickan|På ryggen|I ett bo||Någon går för nära fickan. Vad händer nog?|Mamman försvarar ungen|Ungen hoppar ut och leker|Mamman ger bort ungen|Fickan går sönder
116|2|Vad gör den när den blir rädd?|Sprutar bläck|Sjunger|Sover||Vattnet blir plötsligt svart. Vad har nog hänt?|Något har skrämt en Horsea|En Horsea är jätteglad|Solen har gått ner|En Horsea har ätit
117|2|Hur gör den virvlar?|Den snurrar|Den gäspar|Den hoppar||Varför är det svårt att hålla fast den?|Den har taggar och snurrar|Den är hal som en tvål|Den är stor som ett hus|Den kan gå genom väggar
118|2|Var simmar den?|I en sjö|I ett träd|I en öken||Du vill se en Goldeen. Vart ska du gå?|Till en flod|Till en vulkan|Till en öken|Till ett berg
119|1|Var har den sitt bo?|I floden|I trädet|I grottan||Vad har den mest nytta av när den bygger bo?|Sitt horn|Sina armar|Sina tänder|Sina öron
120|3|Vad händer om en arm går av?|Den får en ny|Den somnar|Den blir en fisk||Var ser man den lättast?|På en mörk strand|I starkt solsken|I ett ljust rum|Under en stor sten
121|2|Vilken färg har ljuset?|Alla färger|Bara rött|Ingen färg||Du ser en regnbåge lysa i vattnet men solen är borta. Vad är det nog?|Stenen i en Starmie|En båt som brinner|En vanlig regnbåge|En fisk som sover
122|2|Hur ser väggarna ut?|De syns inte|De är röda|De är av sten||Du går in i något fast men ser ingenting. Varför?|Mr. Mime har byggt en vägg|Du har somnat i stolen|Mr. Mime är osynlig|Luften har blivit till is
123|1|Vad liknar armarna?|Knivar|Skedar|Mattor||Vad skulle Scyther vara bra på?|Att klippa högt gräs|Att bära ballonger|Att vagga en bebis|Att blåsa såpbubblor
124|1|Vad ser det ut som att den gör?|Dansar|Simmar|Bakar||Jynx pratar med dig. Varför svarar du inte?|Du förstår inte vad den säger|Den pratar för tyst för dina öron|Du har somnat|Den pratar med tecken
125|1|Vad gillar den?|El|Regn|Löv||Varför är den ofta vid ett kraftverk?|Där finns mycket el|Där är det svalt|Där finns fisk|Där är det tyst
126|1|Hur känns den?|Het|Kall|Blöt||Var har den nog varit om stenarna runt den är svarta?|Vid en vulkan|Vid en frusen sjö|Vid en strand|På en grön äng
127|2|Vad kan den lyfta?|Mycket tunga saker|Bara små saker|Ingenting||Varför är hornen bra att ha när den ska bära?|De kan klämma fast saker|De kan värma saker|De är mjuka som kuddar|De kan sticka hål
128|2|Vad gör den med svansen?|Slår sig själv|Målar|Fiskar||Tauros börjar slå sig med svansen. Vad kommer nog att hända?|Den ska snart springa|Den ska snart sova|Den ska snart äta|Den ska snart bada
129|1|Vad gör den mest?|Plaskar|Flyger|Gräver||Vad är nog överraskningen om man tränar den?|Den blir något stort och starkt|Den blir mindre och svagare|Den slutar att vara en fisk i dag|Den får en ny damm
130|3|Vad var den förr?|En liten fisk|Ett träd|En fågel||Varför ska man vara snäll mot en Magikarp?|Den kan bli en stor sjöorm|Den kan bli en liten fågel|Den kan ge dig mynt|Den är alltid arg
131|2|Vad får människor göra?|Åka på ryggen|Sova i skalet|Dra i svansen||Du vill till en ö men har ingen båt. Vad gör du?|Frågar Lapras om skjuts|Ber Lapras flyga dig|Väntar tills havet tar slut|Ber Lapras bygga en bro
132|2|Vad blir ibland fel?|Ansiktet|Fötterna|Rösten||Två Pikachu står bredvid varandra. Hur ser man vem som är Ditto?|Ansiktet är lite konstigt|Den är mycket större än den andra|Den är grön|Den har ingen svans
133|2|Vad kan den bli?|Olika Pokémon|Bara en Pokémon|Ingen annan||Två vänner har varsin Eevee. Varför kan de se olika ut sedan?|De kan utvecklas på olika sätt|De har målat pälsen i olika färger|De äter olika mat|De byter namn
134|1|Var lever den?|I vatten|I träd|I sand||Du ser krusningar i vattnet men ingen fisk. Vad kan det vara?|En Vaporeon som inte syns|En Vaporeon som flyger|En Vaporeon som sover på land|En sten som simmar
135|1|Vad händer med pälsen när den är arg?|Den blir vass|Den blir blöt|Den faller av||Pälsen är mjuk och ligger ner. Hur känner den sig nog?|Lugn|Arg|Rädd|Sur
136|2|Hur känns pälsen?|Varm|Kall|Hal||Varför vill man gärna krama den på vintern?|Den värmer|Den svalkar|Den sjunger|Den glittrar
137|1|Vad är den gjord av?|Kod|Trä|Glas||Var kan man hitta en Porygon?|Inne i en dator|Nere i en sjö|Uppe i ett träd|I en burk med färg
138|2|Hur många armar hade den?|Tio|Två|Fyra||Varför ser man den inte i havet i dag?|Den levde för länge sedan|Den har bytt färg|Den är för liten att se|Den har flyttat till en sjö
139|1|Hur är skalet?|Tungt|Mjukt|Lätt||Varför simmade den nog långsamt?|Skalet vägde mycket|Den hade inga armar|Vattnet var för varmt|Den var väldigt liten
140|2|Var gömde den sig?|I sanden|I ett moln|I en grotta||Varför var den svår att hitta för sina fiender?|Den låg under sanden|Den var väldigt snabb|Den flög över havet|Den bodde i ett träd
141|2|Vad är den bra på?|Att simma|Att flyga|Att sjunga||Varför är den farlig för fiskar?|Den är snabb och har vassa armar|Den är stor och har mjuka armar|Den sover på botten|Den sjunger dem till sömns
142|1|När levde den?|För jättelänge sedan|I går|Förra sommaren||Vad kan den ha sett som ingen annan har sett?|En levande dinosaurie|Den första bilen|En dator|Din mormor som liten
143|1|Vad gör den gärna?|Äter|Springer|Simmar||Vägen är stängd av något stort som snarkar. Vad har hänt?|En Snorlax har ätit klart|En Snorlax är hungrig|En sten har ramlat ner|En Snorlax är arg
144|3|Vad kommer när den flyger?|Snö|Sol|Åska||Articuno flyger över din strand. Vad behöver du?|Vantar och mössa|Badbyxor och glass|Solkräm och hatt|En simring
145|2|När syns den?|När det blixtrar|När det snöar|När det är sol||Himlen blixtrar och mullrar. Vad kan man få se?|Zapdos|Moltres|Magikarp|Diglett
146|2|Vad händer med vingarna?|De brinner|De fryser|De faller av||Hur kan man se den mitt i natten?|Vingarna lyser upp himlen|Den ropar på alla|Den har en ficklampa|Månen följer efter den
147|2|Vad byter den?|Sin hud|Sina ögon|Sitt namn||Du hittar ett tunt skinn vid sjön. Vad betyder det nog?|En Dratini har blivit större|En Dratini har blivit mindre|En Dratini fryser|Någon har tappat en jacka
148|1|Vad kan den ändra?|Vädret|Tiden|Maten||Picknicken regnar bort. Vem kan nog hjälpa till?|Dragonair|Snorlax|Diglett|Grimer
149|2|Vem hjälper den?|Folk i havet|Fiskar i nät|Fåglar i bo||Du ramlar ur båten. Varför är det bra om Dragonite är nära?|Den räddar dig|Den lagar båten|Den dricker upp havet|Den blir rädd för dig
150|1|Vem gjorde den?|Forskare|En bagare|En fågel||Varför har den inga riktiga föräldrar?|Den gjordes av människor|Den kom från ett ägg|Den är för gammal|Den bor i en grotta
151|2|Vad kan den göra?|Bli osynlig|Bli till sten|Bli en båt||Varför är det så få som har sett Mew?|Den syns inte om den inte vill|Den bor gömd hemma hos forskare|Den sover hela året|Den är för långsam
152|2|Vad luktar bladet?|Gott|Illa|Inget||Vilket väder tycker den bäst om?|Solsken|Snöstorm|Tjock dimma|Hård vind
153|3|Hur känner sig de som står nära?|Glada|Arga|Rädda||Två vänner är osams. Varför är det bra att Bayleef kommer?|Doften gör dem glada|Den äter upp problemet|Den ropar högst|Bladen gömmer dem
154|2|Vad händer när man luktar?|Man blir lugn|Man blir arg|Man blir hungrig||Blomman hemma har torkat. Vad kan Meganium göra?|Få den att växa igen|Plocka och äta den|Göra den till sten|Måla den röd
155|2|När kommer elden?|När den blir rädd|När den sover|När den äter||Elden på ryggen är tänd. Vad ska du göra?|Lugna den|Skrämma den|Bada den i is|Klappa den på ryggen
156|3|Hur blir elden när den är arg?|Hetare|Kallare|Blöt||Elden är liten och svag. Hur mår den nog?|Den är lugn|Den är rasande|Den är rädd för is|Den vill slåss
157|2|Vad gör luften?|Den darrar|Den fryser|Den luktar||Varför träffar fienden ofta fel?|Den är svår att se i den heta luften|Den gömmer sig bakom ett stort berg|Den är väldigt liten|Fienden har somnat
158|2|Vad gör den med saker?|Biter i dem|Kastar dem|Målar dem||Den biter dig i fingret. Varför gör den nog det?|Den vill leka|Den hatar dig|Den är sömnig|Den är rädd för fingrar
159|2|Vad händer om en tand går av?|Den får en ny|Den kan inte äta|Den går till doktorn||Den har bitit i din jacka. Vad händer nu?|Den håller fast länge|Den släpper genast|Den ber om ursäkt|Jackan blir varm
160|2|Varför öppnar den munnen?|För att skrämma|För att sjunga|För att gäspa||Var är det svårast att komma undan den?|I en sjö|Uppe i ett träd|På ett tak|I en bil
161|3|Vad gör den om något är farligt?|Den låter|Den sover|Den äter||Varför ställer den sig på svansen?|Då kommer den högre upp|Då blir svansen varm|Då syns den inte|Då kan den springa
162|2|Vem får plats i gången?|Bara den|En björn|En häst||En stor hund jagar den in i gången. Vad händer?|Hunden är för stor för gången|Hunden springer i kapp den direkt|Gången rasar på den|Den fastnar i sin gång
163|3|När hoar den?|Samma tid varje dag|När den är arg|Bara på julen||Vad kan man använda Hoothoot till?|Att veta vad klockan är|Att bära tunga saker|Att värma sina händer|Att hitta mynt
164|2|Hur låter den när den flyger?|Den låter inte|Den visslar|Den dånar||Varför märker en mus inte att den kommer?|Den hörs inte alls|Den luktar som en mus|Musen är alltid arg|Den går på marken
165|2|Vem vill den vara med?|Sina vänner|Ingen alls|En björn||Varför kryper de ihop när det är kallt?|De värmer varandra|De leker kurragömma|De är arga på varandra|De letar efter mat
166|1|När flyger den?|På kvällen och natten|På morgonen|Vid lunch||En molnig natt syns inga stjärnor. Vad gör Ledian nog?|Stannar hemma|Flyger extra högt|Målar nya prickar|Badar i en sjö
167|2|Vad gör den när nätet är klart?|Väntar|Springer|Sjunger||Varför behöver den inte jaga sin mat?|Maten fastnar i nätet|Maten kommer med posten|Den äter aldrig något|Maten bor på dess rygg
168|3|Vad hjälper tråden till med?|Att inte gå vilse|Att bli varm|Att bli mätt||Den har gått långt i en mörk skog. Hur kommer den hem?|Den följer sin tråd|Den frågar en uggla|Den väntar på bussen|Den tittar på solen
169|1|Hur många vingar har den?|Fyra|Två|Sex||Din Golbat ska bli Crobat. Vad ska du göra?|Vara snäll mot den|Ge den fler vingar|Hålla den vaken|Gömma dig för den
170|2|Vad har den?|Två lampor|Två skal|Två svansar||Varför behöver den lampor?|Det är mörkt där den bor|Den bor i ett hus|Den är rädd för fiskar|Solen är för stark
171|2|Var kan man se ljuset?|Ovanpå vattnet|Inne i en grotta|På månen||Du åker båt och ser ljus nere i vattnet. Vad är det nog?|En Lanturn långt ner|En stjärna som badar|En lampa du tappat i går|En Lanturn i luften
172|2|Vad har den inte lärt sig?|Att styra elen|Att äta själv|Att sova||Varför kan det vara jobbigt att höra något roligt?|Den kan få en stöt när den skrattar|Den blir så trött av skratt att den somnar|Den förstår inga skämt|Den tappar sin svans
173|2|När ser man den?|När stjärnor faller|När det regnar|Mitt på dagen||Vad kan den bli när den blir stor?|Clefairy|En stjärna|Pikachu|Jigglypuff
174|2|Hur tar den sig fram?|Den studsar|Den går|Den flyger||Varför är det svårt för den att stanna i en backe?|Den är rund och studsar|Den sjunger för högt|Den är jättetung|Den har för många ben
175|2|Vem blir glad av den?|Den som är snäll|Den som är elak|Den som är stor||Hur kan man se att två Togepi inte är samma?|Skalen har olika mönster|De har olika många ögon|Den ena är alltid arg|Den ena är ett ägg
176|2|Vart flyger den?|Till snälla människor|Till arga människor|Till månen||Togetic ser ledsen ut. Vad har nog hänt?|Folk har varit elaka|Folk har varit snälla|Den har flugit för högt|Den har ätit för mycket
177|2|Hur tar den sig fram?|Den hoppar|Den flyger|Den simmar||Den sitter i ett högt träd. Hur kom den nog dit?|Den hoppade från gren till gren|Den flög upp dit med sina vingar|Den simmade dit|Den växte upp ur trädet
178|1|Vad gör den hela dagen?|Tittar på solen|Letar mat|Flyger runt||Många frågar Xatu om råd. Varför?|De tror att den vet vad som ska hända|De tror att den kan laga trasiga saker|Den pratar så mycket|Den har en stor bok
179|2|När lyser svansen?|När ullen är full av el|När den är hungrig|När det regnar||Svansen lyser starkt. Varför ska du inte klappa den nu?|Du får en stöt|Du blir blöt|Ullen är smutsig|Den somnar
180|3|När lyser svansen?|När den har mycket el|När den är arg|När det är kallt||Varför fryser den nog mer än Mareep?|Den har mindre ull|Den har mindre el|Den bor i snö|Den är rosa av kyla
181|2|Vad liknar ljuset?|En fyr|En eld|En måne||Det är mörkt på havet. Varför blir kaptenen glad?|Ljuset visar vägen hem|Ljuset värmer båten|Ljuset lockar på fisk|Ljuset stoppar vågorna
182|2|När dansar den?|När det är sol|När det snöar|När det är natt||Det är molnigt och grått. Vad gör Bellossom nog?|Väntar på solen|Dansar hela dagen|Blir en Gloom igen|Äter sin kjol
183|2|Vad gör bollen i vattnet?|Den flyter|Den sjunker|Den lyser||Vad händer om Marill blir trött mitt i sjön?|Den flyter på sin boll|Den sjunker till botten|Den går på vattnet|Bollen går sönder
184|1|Vad är den bra på?|Att höra|Att flyga|Att gräva||Någon ropar på hjälp under vattnet. Vad gör Azumarill?|Den hör det och dyker ner|Den hör inget under vattnet|Den springer till skogen|Den blåser bubblor på land
185|2|Vad gör den när någon kommer?|Står still|Springer|Ropar||Det börjar regna och ett träd springer iväg. Varför?|Det var en Sudowoodo|Träd gillar inte regn|Vinden tog trädet|Trädet var törstigt
186|2|Vilka kommer när den ropar?|Alla Poliwag|Alla hundar|Alla fåglar||Varför kallas den kung?|De andra gör som den säger|Den bor i ett slott|Den har en krona av guld|Den är äldst av alla
187|2|Vad gör den med fötterna?|Håller sig fast|Dansar|Gräver||Den släpper taget när det stormar. Vad händer?|Vinden tar den med sig|Den landar tungt|Vinden slutar blåsa|Den växer fast
188|2|När öppnar sig blomman?|När det är varmt|När det är kallt|När det är mörkt||Blomman är stängd. Hur är vädret nog?|Kallt|Varmt|Hett|Soligt
189|3|Vad gör fjunet?|Sprider frön|Sprider snö|Släcker eld||Det växer nya blommor längs vägen. Vad har nog hänt?|En Jumpluff har svävat förbi|En Jumpluff har ätit där|Någon har tappat bollar|Vinden har slutat blåsa
190|1|Var sitter den extra handen?|På svansen|På magen|På huvudet||Aipom ska plocka ett äpple. Vad använder den helst?|Svansen|Sina händer|Sina fötter|Sina tänder
191|3|Vad dricker den?|Dagg|Mjölk|Havsvatten||När är det bäst att leta efter en törstig Sunkern?|Tidigt på morgonen|Mitt på dagen|Sent på kvällen|Mitt i natten
192|2|Vart tittar den?|Mot solen|Mot månen|Mot marken||Solen går ner. Vad gör Sunflora då?|Den blir nästan stilla|Den börjar springa|Den blir en stjärna|Den vänder sig mot dig
193|2|Vart kan den titta?|Åt alla håll på en gång|Bara framåt|Bara uppåt||Varför kan man inte smyga sig på den bakifrån?|Den ser även bakåt|Den hör allt under vattnet|Den sover aldrig|Den flyger bara baklänges
194|3|Vad händer på land?|Den blir torr|Den blir blöt|Den blir stor||Wooper har varit på land länge. Vad behöver den?|Ett bad|En filt|En smörgås|En varm eld
195|2|Hur får den mat?|Maten simmar in i munnen|Den jagar fort|Den lagar soppa||Varför slår den i huvudet så ofta?|Den ser sig inte för|Den vill hitta mat|Den simmar för fort|Den gillar när det gör ont
196|2|Vad kan den känna?|Vad som kommer att hända|Vad du åt i går|Hur djupt havet är||Espeon går in fast det är soligt. Vad händer nog snart?|Det börjar regna|Det blir ännu soligare|Den ska äta sin pärla|Ingenting alls
197|1|Vad händer med ringarna när det är mörkt?|De lyser|De försvinner|De blir blå||Du vill att din Eevee ska bli Umbreon. När ska den utvecklas?|På natten när den är glad|På dagen när den är glad|På natten när den är arg|På morgonen när den är trött
198|2|Vad samlar den på?|Blanka saker|Löv|Böcker||Din ring är borta och fönstret var öppet. Vem var det nog?|En Murkrow|En Hoppip|En Snorlax|En Slugma
199|1|Vad har den på huvudet?|En Shellder|En hatt|En fågel||Du ställer en fråga men får inget svar direkt. Varför?|Den tänker länge först|Den har inte hört dig|Den är sur på dig|Den kan inte prata
200|3|Vad gör den när någon blir rädd?|Skrattar|Gråter|Somnar||Hur slutar den nog att skrämmas?|När ingen blir rädd|När alla skriker högt|När alla springer|När det blir mörkt
201|1|Vad liknar den?|Bokstäver|Siffror|Blommor||Hur kan forskare använda Unown i ruinerna?|De kan läsa ord på väggen|De kan räkna till hundra|De kan bygga nya hus|De kan få mat
202|1|Vad gör den aldrig?|Börjar bråka|Sover|Äter||Hur gör man för att inte bli slagen av Wobbuffet?|Man låter bli att slå den|Man slår den först och hårt|Man slår den hårt|Man tar dess svans
203|2|Vad gör huvudet på svansen?|Är alltid vaket|Sover alltid|Äter löv||Varför kan den sova lugnt på natten?|Svanshuvudet vaktar|Den bor bakom ett lås|Svanshuvudet sover också|Ingen är vaken då
204|1|Vad liknar den?|En kotte|Ett äpple|Ett löv||Varför ska man inte skaka trädet för att få kottar?|Man kan få en Pineco på sig|Man kan få sönder hela trädet|Trädet blir ledset|Kottarna flyger iväg
205|1|Hur är skalet?|Hårt|Mjukt|Blött||Varför vet ingen hur den ser ut inuti?|Den öppnar aldrig skalet för andra|Den är alldeles tom inuti skalet|Den visar det bara på natten|Alla har glömt att titta
206|2|Vad gräver den med?|Svansen|Vingarna|Näsan||Varför flyger den inte till en annan stad?|Den orkar bara en liten bit|Den har inga vingar|Den är rädd för städer|Den springer bara framåt
207|3|Var trivs den?|Högt upp|Under vatten|Nere i jorden||Vad är klorna mest bra för?|Att hålla sig kvar på klippan|Att flyga fortare i luften|Att äta soppa|Att gräva i havet
208|2|Vart gräver den?|Långt ner|Upp i ett träd|Ut i havet||Varför är Steelix så hård?|Marken har tryckt på den|Den äter bara hårda stenar|Den ligger i solen|Den är gjord av is
209|1|Hur är den egentligen?|Snäll|Elak|Farlig||Varför springer små Pokémon ibland ifrån den?|Den ser arg ut|Den är elak|Den luktar illa|Den springer efter dem
210|2|Hur är den egentligen?|Blyg|Arg|Modig||Granbull skäller högt. Vad har nog hänt?|Något har skrämt den|Den vill bli klappad|Den är jätteglad|Den ska sova
211|1|Vad liknar den när den dricker?|En ballong|En banan|En båt||Den har börjat blåsa upp sig. Vad ska du göra?|Simma undan|Ge den en kram|Peta på den|Simma närmare
212|3|Vad gör vingarna?|De svalkar|De värmer|De låter||Varför tror fienden att den har många ögon?|Klorna ser ut som ögon|Den har åtta ögon|Vingarna är genomskinliga|Den stirrar hela tiden
213|2|Vad har den i skalet?|Bär|Vatten|Stenar||Varför får man vänta på den goda saften?|Bären behöver tid|Bären är för söta|Skalet är låst med nyckel|Den dricker upp stenarna
214|3|Vad är dess favoritmat?|Sav|Sten|Fisk||Var hittar man nog en hungrig Heracross?|På en trädstam|I en djup sjö|På ett isberg|I en tom öken
215|3|När är den ute?|När det är mörkt|När det är ljust|Vid lunch||Äggen är borta på morgonen och ingen hörde något. Varför kan det vara Sneasel?|Den smyger på natten|Den ropar högt på dagen|Den lägger egna ägg|Den sover hela natten
216|2|Vad finns på tassarna?|Honung|Snö|Målarfärg||Vad har den nog letat efter i skogen?|Ett bo med bin|En gul måne|En varm sjö|En liten nalle
217|2|Vad vet den?|Var bären växer|Var guldet är|Vad klockan är||Du är hungrig i skogen. Varför kan det vara bra att följa den?|Den går dit bären finns|Den lagar mat åt dig|Den har mat i sin ring|Den är liten och svag
218|2|Vad måste den göra?|Röra på sig|Sova länge|Dricka is||Du hittar en Slugma som är hård och kall. Vad har den nog gjort?|Stått still för länge|Sprungit för fort|Badat i lava|Ätit för mycket
219|2|Hur känns den?|Jättehet|Iskall|Ljummen||Du vill vinna ett lopp. Varför ska du inte rida på Magcargo?|Den är långsam och bränns|Den är snabb men väldigt hal|Den är rädd för folk|Den är hård som is
220|2|Vad hittar den under snön?|Svamp|Fisk|Mynt||Varför klarar den en iskall vinter?|Pälsen håller den varm|Den sover i en stuga|Den har en eld i magen|Svampen är varm
221|1|Vad är den dålig på?|Att se|Att lukta|Att springa||Du gömmer en korv i snön. Hur hittar den korven?|Den luktar sig fram|Den ser den på håll|Den hör den|Den frågar någon
222|2|Vad händer om en gren går av?|Den får en ny|Den blir en sten|Den sjunker||Havet har blivit smutsigt. Vad gör Corsola nog?|Flyttar till renare vatten|Stannar för att det är fint|Dricker upp allt|Flyttar till en kall sjö
223|1|Vad kan den spruta?|Vatten|Eld|Sand||Varför är en fågel inte säker i luften?|Vattnet når ända upp|Den kan flyga dit|Den hoppar över molnen|Den sjunger så högt
224|1|Hur många armar har den?|Åtta|Fyra|Tio||Varför sprutar den bläck?|Så att ingen ser den|Så att den kan skriva|Så att fler hittar den|Så att vattnet blir varmt
225|2|Vad gör den med sin mat?|Ger bort den|Gömmer den|Kastar den||Varför tänker många på julen när de ser den?|Den bär en säck och ger bort saker|Den har ett långt vitt skägg och glasögon|Den bor i en gran|Den sjunger om snö
226|3|Vilka åker med?|Små fiskar|Stora båtar|Fåglar||Varför kan man tro att den är en fågel?|Den ser ut att flyga över vattnet|Den bygger sitt bo högt uppe i träd|Den har en gul näbb|Den lägger ägg i molnen
227|2|Hur är vingarna?|Hårda|Mjuka|Tunga||Vingarna är av stål. Varför kan den ändå flyga?|De väger inte så mycket|De drivs av en motor|Den hoppar i buskar|Den har fyra vingar
228|2|Varför ylar de?|De pratar|De är hungriga|De sover||Du hör flera yl i mörkret. Vad vet du då?|Det är flera som pratar|Det är en som är ensam|Det är någon som är sjuk|Det är snart morgon
229|2|Vad händer när man hör den?|Man ryser|Man skrattar|Man somnar||Du går hem sent och hör tassar bakom dig. Vad kan det vara?|En Houndoom som följer dig|En Houndoom som sover|En fisk på väg hem|Din egen skugga som pratar
230|2|Hur gör den virvlar?|Den gäspar|Den springer|Den sjunger||Det blir virvlar vid din båt. Hur känner sig nog Kingdra?|Trött|Arg|Hungrig|Rädd
231|2|Vad sprutar den med?|Snabeln|Svansen|Öronen||Du blir blöt av en Phanpy. Varför gjorde den nog det?|Den ville leka|Den var arg på dig|Den ville släcka dig|Den var rädd för vatten
232|2|Hur kan den ta sig fram?|Den rullar|Den flyger|Den simmar||En stor sten ligger på vägen. Varför ska du hämta Donphan?|Den kan flytta stenen|Den kan äta stenen|Den kan flyga över|Den kan måla stenen
233|2|Vad kan den göra själv?|Lära sig saker|Baka bröd|Bygga hus||Varför klarar den saker som ingen har visat den?|Den lär sig på egen hand|Den gissar alltid rätt|Den frågar Porygon|Den kommer från rymden
234|2|Vad händer om man tittar på hornen?|Man blir yr|Man blir stark|Man blir varm||Varför kan man missa den i skogen?|Den är tyst och hornen liknar grenar|Den är så liten att den ser ut som en mus|Den bor under jorden|Den ropar så högt
235|1|Vad målar den med?|Svansen|En pensel|Näsan||Alla träd har ett grönt märke. Vad betyder det nog?|En Smeargle har varit där|Många Smeargle med olika färg har varit där|Träden har blivit sjuka|En Smeargle är rädd för träd
236|2|Vem slåss den mot?|Någon som är större|Någon som är mindre|Ingen||Den har förlorat tre gånger. Vad gör den nu?|Försöker igen|Slutar träna|Gråter och går hem|Letar efter någon svagare
237|1|Vad snurrar den på?|Huvudet|Foten|Svansen||Varför kan den slåss så länge utan att ramla?|Den blir inte yr|Den står stilla|Den har fyra ben|Den sover mellan sparkarna
238|2|Hur lär den känna saker?|Med munnen|Med öronen|Med svansen||Den ser en ny leksak. Vad gör den nog först?|Pussar på den|Sparkar på den|Gömmer den|Lyssnar på den
239|1|Vad snurrar den med?|Armarna|Benen|Huvudet||Varför blir den glad när det mullrar ute?|Den gillar åska|Den gillar tystnad|Den vill sova|Den är rädd för sol
240|2|Vilken färg har elden när den mår bra?|Gul|Grön|Svart||Elden är inte gul i dag. Vad ska du göra?|Ta den till ett Center|Ge den godis och leka|Ingenting, det är bra|Säga att den är frisk
241|1|Vad är mjölken bra för?|Den som är sjuk|Den som är arg|Den som är sen||Din Pokémon har feber. Varför besöker du Miltank?|Mjölken kan göra den frisk|Mjölken gör den större|Miltank kan rulla den hem|Miltank har varm päls
242|2|Vem hjälper den?|Den som mår dåligt|Den som är elak|Den som är bäst||Varför skulle Blissey passa på ett sjukhus?|Den tar hand om sjuka|Den är väldigt stark|Den sover mycket|Den säljer ägg
243|2|Hur springer den?|Snabbt|Sakta|Tyst||Marken skakar men det finns ingen vulkan. Vad kan det vara?|Raikou som ropar|Raikou som sover|Raikou som viskar|En fjäril som landar
244|3|Hur ofta ser man den?|Nästan aldrig|Varje dag|Varje timme||En vulkan får plötsligt utbrott. Vad säger folk då?|Entei har ryat någonstans|Entei har somnat djupt|Entei har badat|Entei fryser
245|2|Var kan den springa?|Ovanpå vattnet|Under jorden|I luften||Sjön är smutsig och fiskarna är sjuka. Vem kan hjälpa?|Suicune|Entei|Raikou|Grimer
246|2|Vad är dess mat?|Jord|Löv|Fisk||Ett helt berg är borta. Vad gör Larvitar nog nu?|Sover och växer|Letar efter nytt berg i havet|Bygger upp berget|Springer runt
247|3|Vad liknar den när den flyger?|En raket|En fjäril|En ballong||Den ser ut som en stilla sten. Vad händer egentligen?|Den blir starkare inuti|Den har blivit sjuk|Den är tom inuti|Den håller på att smälta
248|1|Vad kan den ändra?|Berg|Vädret|Tiden||Varför bryr den sig nog inte om svaga motståndare?|Den söker någon som är lika stark|Den är rädd för att de ska vinna|Den är snäll mot alla|Den ser dem inte
249|2|Vad händer när den slår med vingarna?|Det blåser hårt|Det blir varmt|Det blir tyst||Varför stannar den nog mest på havets botten?|Så att den inte gör storm|För att den är rädd för fiskar|För att den inte har vingar|Så att den kan värma sig
250|2|När flyger den?|På morgonen|Mitt i natten|På kvällen||Du vill se Ho-Oh. Vad ska du göra?|Gå upp tidigt och titta upp|Stanna uppe hela kvällen|Dyka ner i havet|Leta i en mörk grotta
251|2|Vart kommer den?|Till fina skogar|Till smutsiga städer|Till havet||Varför är det viktigt att ta hand om skogen?|Annars kommer inte Celebi|Annars blir Celebi stor|Då kan man resa i tiden själv|Celebi äter alla löv
252|1|Vad har den på fötterna?|Klister|Päls|Hjul||Treecko tar på sig regnrocken fast solen skiner. Varför?|Den känner att det snart regnar|Den har blivit rädd för något|Den ska klättra på en vägg|Den tycker att solen är för kall
253|1|Hur är den i träden?|Snabb|Sömnig|Klumpig||Var är det nog lättast att fånga Grovyle?|På en öppen strand|Högt upp i en ek|Mitt i en tät skog|Bakom stora blad
254|2|Vad växer på ryggen?|Frön|Svampar|Hår||Skogen ser trött ut. Varför är det bra att Sceptile flyttar dit?|Den hjälper träden att må bra|Den hugger ner de trötta träden|Den skrämmer bort alla fåglar|Den äter upp gamla löv
255|2|Hur känns den att krama?|Varm|Hal|Vass||Det är kallt i tältet. Vem vill du ha bredvid dig?|Torchic, för den värmer|Torchic, för den är tyst|En isbit, för den är liten|Ingen, för tältet är varmt
256|2|Vad tränar den?|Benen|Vingarna|Öronen||Combusken ropar jättehögt före en tävling. Hur känner den sig nog?|Lite nervös|Väldigt sömnig|Helt lugn|Mätt och nöjd
257|2|Vad kan den hoppa över?|Ett högt hus|En stjärna|Ett hav||Blazikens eld är jätteliten i dag. Vad tror du om motståndaren?|Den är nog ganska svag|Den är nog väldigt stark|Den är nog gjord av eld|Den är nog högre än ett hus
258|1|Vad har den på huvudet?|En fena|En mössa|Ett horn||Lampan slocknar i grottan. Varför är det bra att ha Mudkip med?|Den hittar vägen utan att se|Den lyser upp hela grottan|Den ropar så att det ekar|Den vågar inte gå vidare
259|1|Var trivs den bäst?|I lera|I sand|I snö||Varför vill Marshtomp nog inte bo i en öken?|Huden skulle torka|Den skulle simma för fort|Leran där är för djup|Det regnar för ofta där
260|1|Vad kan den dra?|Ett skepp|En måne|En sjö||Swampert samlar plötsligt massor av sten. Vad ska du göra?|Gå in, för det blir oväder|Gå och bada i havet|Ta på dig solhatten|Hjälpa den att bygga en båt
261|1|Varför biter den i saker?|Det är roligt|Den är sjuk|Den är blind||Din mössa är borta men den luktar jordgubb. Varför kan Poochyena hjälpa?|Den följer lukten tills den hittar|Den kan sy en ny mössa|Den tycker om att äta jordgubbar|Den blir arg på alla mössor
262|1|Vem bestämmer i flocken?|Ledaren|Den minsta|Ingen||Tio Mightyena sätter sig ner precis samtidigt. Vad har nog hänt?|Ledaren har sagt till|Alla blev hungriga|Någon har sprungit bort|De har glömt vem som leder
263|1|Hur går den?|I sicksack|Baklänges|Rakt fram||Varför hittar Zigzagoon så många borttappade saker?|Den tittar åt alla håll|Den har glasögon på sig|Den ber andra om hjälp|Den tappar sina egna saker
264|2|Vad är den dålig på?|Att svänga|Att springa|Att äta||Vilken väg skulle Linoone vinna ett lopp på?|En lång och rak väg|En väg med många kurvor|En stig mellan täta träd|En trappa som snurrar
265|1|Vad gillar den?|Löv|Stenar|Snö||Du har två Wurmple. Varför kan de bli olika när de växer?|De kan bli två olika sorter|De äter alltid olika mat|Den ena är nog en fågel|De har fått olika namn
266|2|Vad dricker den?|Regnvatten|Mjölk|Saft||Det har varit torrt i flera veckor. Hur mår Silcoon nog?|Den är törstig|Den är mätt|Den är blöt|Den fryser
267|2|Vad äter den?|Nektar|Gräs|Fisk||Hur lockar du Beautifly till din trädgård?|Du planterar blommor|Du klipper ner allt|Du målar huset svart|Du lägger ut stenar
268|2|Vad gör den när någon stör?|Låtsas som ingenting|Springer iväg|Skrattar högt||Du petade på Cascoon i går. Vad händer nog när den har fått vingar?|Den känner igen dig|Den har glömt allting|Den tror att du är ett löv|Den vill ha tillbaka skalet
269|1|Vad flyger den runt?|Lampor|Tåg|Berg||Dustox flyger i ett kolsvart rum utan att krocka. Hur går det till?|Antennerna känner var saker är|Vingarna lyser upp rummet|Den har tänt en lampa|Den flyger bara på dagen
270|2|Vad gör den med små vänner?|Bär dem|Jagar dem|Målar dem||Varför är Lotad som en liten båt?|Andra kan åka på den|Den har ett segel|Den är gjord av trä|Den tutar när den kommer
271|1|När vaknar den?|På kvällen|På morgonen|Vid lunch||Fiskaren drar upp linan, men kroken är tom. Någon fnissar i vassen. Vem?|Lombre, som har busat|En jättefisk, som är ledsen|En annan fiskare|Solen, som gick ner
272|1|Vad gör den av glad musik?|Dansar|Somnar|Gråter||Ludicolo är trött inför en strid. Vad ska du göra?|Sätta på en glad låt|Stänga av all musik|Be den att sitta still|Läsa en sorglig bok
273|1|Vad ser den ut som?|Ett ekollon|En banan|En boll||Du ser ett ekollon som blänker mer än de andra. Varför gör det nog det?|Det är en Seedot som har putsat sig|Det är ett mycket gammalt ekollon|Det har legat länge i gyttjan|Någon fågel har byggt bo i det
274|1|Vad spelar den på?|Ett blad|En trumma|En sten||Folk säger att det spökar i skogen på kvällen. Vad kan det vara?|Nuzleaf som spelar|Nuzleaf som sover|En trasig trumma|Ett blad som faller
275|2|Vad händer när den viftar?|Det blåser|Det snöar|Det blir natt||Du har glömt drakens snöre och det finns ingen vind. Vem kan få draken att flyga?|Shiftry, med sina händer|Ett mycket gammalt träd|Någon som står stilla|Ett blad på marken
276|2|Vem vågar den möta?|En större fågel|En liten mygga|Ingen alls||Varför kan man vara både modig och ledsen, som Taillow?|Man kan känna olika saker|Man måste alltid välja en|Bara stora fåglar är ledsna|Modiga gråter aldrig
277|2|Vad hjälps de åt med?|Att putsa|Att gräva|Att räkna||Swellow har fått lera på vingarna. Vad gör den först?|Tvättar sig|Flyger ett varv|Tar en tupplur|Letar efter mer lera
278|1|Var bygger den bo?|På klippor|I en grotta|Under vatten||Du hittar en fisk uppe på taket. Hur kom den dit?|En Wingull har gömt den|Den hoppade upp själv|Den blåste dit från havet|Taket är egentligen en båt
279|1|Vad bär den saker i?|Näbben|Svansen|Fötterna||Varför är Pelipper bra på att vara brevbärare?|Mycket får plats i näbben|Den kan läsa alla brev|Den bor i en brevlåda|Den är rädd för havet
280|2|Vad händer när du är glad?|Den blir glad|Den blir röd|Den blir mätt||Du hittar inte Ralts någonstans. Vad ska du fråga dig själv?|Är jag på dåligt humör?|Är jag för liten?|Är jag för glad?|Är jag hungrig?
281|1|När dansar den?|När den är lycklig|När den är arg|När den är sjuk||Hur kan du hjälpa Kirlia att dansa mer?|Genom att själv vara glad|Genom att spela sorgligt|Genom att gå hem|Genom att vara tyst
282|1|Vem skyddar den?|Sin tränare|Sin mat|Sitt hus||Gardevoir drar plötsligt bort dig från trädet. Vad har den nog känt?|Att en gren ska falla|Att trädet är vackert|Att du är för tung|Att det är läggdags
283|1|Var kan den springa?|På vattnet|På molnen|I elden||Någon har tvättat bort oljan från Surskits fötter. Vad händer på sjön?|Den blir blöt|Den springer fortare|Den börjar flyga|Sjön blir till is
284|2|Vad tror fåglarna att de ser?|Ett argt ansikte|En god maskros|En stor lampa||Varför äter fåglar nog sällan Masquerain?|De vågar inte|De är för mätta|Den smakar sirap|Den är osynlig
285|1|Hur är marken där den bor?|Fuktig|Torr|Het||Hur gör du bäst om du träffar en Shroomish?|Pratar lugnt och går sakta|Skriker och stampar högt|Skakar den fram och tillbaka|Lyfter upp alla löven snabbt
286|1|Vad är snabbt på den?|Fötterna|Öronen|Ögonen||Breloom står långt bort men når ändå bollen. Hur?|Armarna blir längre|Svansen växer ut|Bollen rullar själv|Den blåser på den
287|2|Hur många löv äter den?|Tre|Hundra|Noll||Det är läggdags men du är pigg. Vad kan du göra?|Titta på Slakoth en stund|Springa runt huset|Äta hundra löv|Väcka Slakoth med musik
288|1|Vad kan den inte?|Sitta still|Springa|Hoppa||Vad skulle vara jobbigast för Vigoroth?|En lång kö|En löpartävling|En studsmatta|En snabb lek
289|2|När flyttar den sig?|När gräset är slut|Varje minut|När det regnar||Runt Slaking är marken helt kal. Vad händer nog snart?|Den går till en ny plats|Den planterar nytt gräs|Den börjar springa lopp|Den sover i tio år till
290|1|Var bor den?|Under jorden|I ett moln|I en bil||Varför gör det inget att Nincada ser dåligt?|Det är ändå mörkt där nere|Den har starka glasögon|Den bor mitt i solen|Någon annan leder den
291|2|Vad hör man?|Ett surr|En sång|Ett skall||Det surrar runt huvudet men du ser ingenting. Vad är det nog?|En Ninjask som far förbi|En Ninjask som sover|En trasig klocka|Någon som sjunger
292|1|Vad finns inuti skalet?|Ingenting|Godis|Ett ägg||En vetenskapsman ritar ett frågetecken på Shedinja. Varför?|Den är ett mysterium|Den är väldigt hungrig|Den kan inte stava|Den heter Frågetecken
293|1|Hur pratar den oftast?|Tyst|Argt|Snabbt||Hela skogen hörde ett skrik, och sedan blev det tyst. Vad gör Whismur nu?|Sover|Flyger flygplan|Skriker igen|Äter middag
294|1|Vad gör den när den ropar?|Stampar|Sover|Simmar||Du frågar något precis efter ropet, men Loudred svarar inte. Varför?|Den hör dig inte|Den är arg på dig|Den kan inte prata|Den har gått hem
295|1|Vad har den på kroppen?|Rör|Löv|Fjädrar||Varför behöver Exploud ingen telefon?|Den hörs ändå överallt|Den har inga vänner|Den är för liten|Den gillar bara brev
296|1|Vad gör den när den ramlar?|Reser sig|Ger upp|Gråter||Vad kan man lära sig av Makuhita?|Att försöka en gång till|Att aldrig träna alls|Att alltid springa bort|Att träd är farliga
297|1|Vad är stort på den?|Händerna|Näsan|Svansen||Varför ska du nog inte göra high five med Hariyama?|Det kan göra ont|Den blir ledsen|Den har inga fingrar|Den vill hellre sova
298|1|Vad studsar den på?|Svansen|Huvudet|Magen||Vad händer med en Azurill som aldrig får leka?|Den blir inte så stark|Den studsar högre|Den blir en boll|Den blir jättelång
299|2|Vart pekar näsan?|Norrut|Neråt|Mot maten||Du har gått vilse och solen är borta. Varför frågar du Nosepass?|Den visar vart norr är|Den springer och hämtar hjälp|Den lyser i mörkret|Den kan ringa hem
300|1|Vad jagar den?|Sin svans|Ett hus|En sten||Skitty vinglar och sätter sig med en duns. Varför?|Den har snurrat för mycket|Den har sett en stor hund|Den är arg på sin svans|Den har ätit för lite
301|1|Hur länge bor den på en plats?|Bara kort|Hela livet|Hundra år||Du har byggt ett fint hus åt Delcatty. Varför är det tomt i dag?|Den ville vidare|Huset var för mjukt|Den är rädd för dig|Den har glömt sin päls
302|2|Vad äter den?|Ädelstenar|Pannkakor|Löv||Mammas ring är borta. Varför tittar alla på Sableye?|Den tycker om sådan mat|Den har stora händer|Den brukar gifta sig|Den ser så ledsen ut
303|2|Var sitter den stora käken?|Bak på huvudet|På foten|På magen||Varför blir många lurade av Mawile?|De ser bara framsidan|De tror att den är ett tåg|Den säger att den är farlig|Den gömmer sig i järnet
304|1|Vad äter den?|Järn|Gräs|Bröd||Tåget kan inte åka vidare för att en bit av spåret är borta. Vem ska man leta efter?|En mätt Aron|En törstig fisk|En snabb fågel|En trött lokförare
305|1|Vad smakar vattnet?|Järn|Jordgubb|Choklad||Det smäller högt uppe på berget. Vad händer nog?|Två Lairon mäter sina krafter|En Lairon dricker vatten|En källa har torkat ut|Det snöar på toppen
306|3|Vad planterar den?|Träd|Stenar|Lampor||Varför är berget grönt igen några år efter branden?|Aggron har tagit hand om det|Elden målade det grönt|Träden brann aldrig upp|Någon har lagt ut en matta
307|1|Hur tränar den?|Den sitter still|Den springer|Den simmar||Meditite svävar en bit ovanför golvet. Vad vet du om den?|Den har tränat länge|Den har ätit mycket|Den har fått vingar|Den är helt ny på det
308|2|Vad liknar dess rörelser?|En dans|En krock|En trappa||Du leker kull med Medicham och missar varje gång. Varför?|Den vet vart du ska|Den står helt stilla|Du har för långa armar|Den kan inte reglerna
309|1|Vad samlar den i pälsen?|Ström|Bär|Snö||Du klappar Electrike och ditt hår står rakt upp. Varför?|Den är full av elektricitet|Den tycker illa om ditt hår|Den är blöt av regnet|Den har blåst på dig
310|1|Vad gör den med sin man?|Åskmoln|Kakor|En filt||Var skulle du leta efter Manectric?|Vid ett träd som blixten träffat|På en strand där det alltid är sol|I ett hus med många människor|Under snön på vintern
311|1|Vad hejar den med?|Gnistor|Flaggor|Blommor||Det hörs hög gråt från planen efter matchen. Vad har nog hänt?|Plusles lag förlorade|Plusles lag vann stort|Matchen har inte börjat|Plusle har tappat tofsen
312|1|Vad gör den helst?|Hejar|Sover|Äter||Varför är Minun en bra lagkamrat fast den inte kämpar?|Den ger de andra ny kraft|Den vinner alla matcher själv|Den gömmer sig bakom laget|Den säger åt alla att gå hem
313|2|Vad ritar de på himlen?|Mönster|Bokstäver|Kartor||Du ser små ljus som bildar en stjärna, men de rör på sig. Vad är det?|En grupp Volbeat|En lampa som är trasig|Ett flygplan som sover|Stjärnor som faller
314|2|Hur visar den vägen?|Med doft|Med en karta|Med en flöjt||Illumise är förkyld och doftar ingenting i kväll. Hur går det med ljusspelet?|Det blir rörigt|Det blir finare|Det blir mycket ljusare|Det blir som vanligt
315|1|Vad har den i händerna?|Rosor|Bär|Svärd||Roselias blommor är bleka i år. Vad är nog fel?|Vattnet är smutsigt|Den har ätit för mycket|Taggarna är för vassa|Den har fått nya vänner
316|1|Vad är det mest av på den?|Mage|Päls|Ben||Gulpin är dubbelt så stor som i morse. Vad har nog hänt?|Den har ätit något stort|Den har sovit hela dagen|Den har simmat för länge|Den har fått en ny päls
317|1|Vad saknar den?|Tänder|Mun|Mage||Varför behöver Swalot aldrig gå till tandläkaren?|Det finns inget att laga|Den är rädd för stolen|Den borstar varje dag|Den äter bara mjuk mat
318|3|Hur är den när den är ensam?|Blyg|Arg|Hungrig||En Carvanha gömmer sig bakom en sten. Vad saknar den nog?|Sina kompisar|Sina tänder|Vattnet|Stenen
319|2|Vad händer om den tappar en tand?|Den får en ny|Den gråter|Den slutar äta||Vem vinner om Sharpedo tävlar mot Wailmer en hel dag?|Kanske Wailmer, som orkar längre|Säkert Sharpedo, som har tänder|Ingen, för de kan inte simma|Sharpedo, för den har en båt
320|1|Vad kan den studsa som?|En boll|En fjäder|En sten||Alla barn på stranden blir plötsligt blöta. Vad har nog hänt?|Wailmer har busat|Wailmer har somnat|Havet har torkat|Barnen har sprungit hem
321|2|Vad blir det när den landar?|Stora vågor|En regnbåge|Is||Wailord hoppar nära din båt. Vad är smartast?|Att hålla i sig hårt|Att ställa sig upp|Att bada bredvid den|Att ta en tupplur
322|1|Vad finns i puckeln?|Lava|Vatten|Godis||Numel går väldigt sakta i dag. Vad ska du ge den?|Något att äta|En kall dusch|En ny puckel|En tyngre väska
323|1|Vad har den på ryggen?|Vulkaner|Vingar|En sadel||Varför är det dumt att reta Camerupt?|Det kan komma lava|Den kan börja gråta|Den kan bli en kamel|Det kan börja snöa
324|2|Vad kommer ur skalet?|Rök|Vatten|Musik||Det syns nästan ingen rök i dag. Vad ska du göra?|Ge den mer kol|Berömma den|Öppna ett fönster|Hälla på vatten
325|2|Vad hjälper studsandet?|Hjärtat|Ögonen|Pärlan||Varför stannar Spoink aldrig?|Den måste studsa för att må bra|Den är rädd för sin pärla|Den vill bli längre|Den hittar inte bromsen
326|1|Vad gör den?|Dansar|Sover|Målar||Hela byn dansar på torget utan att veta varför. Vem är nog där?|Grumpig|En trött borgmästare|Någon som säljer pärlor|En som inte kan dansa
327|2|Vad är olika på alla Spinda?|Prickarna|Maten|Namnet||Hur kan du känna igen just din Spinda?|På dess mönster|På att den går rakt|På att den aldrig vinglar|På att den är störst
328|1|Vad gräver den?|En grop|En sjö|En tunnel till havet||Varför har Trapinch inte bråttom?|Den har mycket tålamod|Den har redan ätit|Den är rädd för sand|Gropen gräver sig själv
329|2|Vad kan man få av ljudet?|Huvudvärk|Skratt|Feber||Varför tar Vibrava ofta en paus när den ska långt?|Vingarna håller på att växa|Den tappar bort kartan|Den gillar inte öknen|Den hör inte vart den ska
330|2|Hur låter vingarna?|Som en sång|Som en hund|Som regn||Du hör vacker sång mitt i en sandstorm. Vad är det nog?|En Flygon som flyger|En person som är vilse|En radio i sanden|Vind som har blivit trött
331|2|Vad sparar den i kroppen?|Vatten|Sand|Mynt||Varför ska man nog inte vattna Cacnea varje dag?|Den trivs när det är torrt|Den är gjord av papper|Den är rädd för kannan|Den dricker bara saft
332|1|Vad ser den ut som på dagen?|En kaktus|En hund|En bil||I går stod det fem kaktusar här. I dag är det fyra. Vad har nog hänt?|En av dem var Cacturne|Någon räknade till hundra|Solen har ätit en|Det har kommit en ny
333|2|Vad gillar den att vara?|En hatt|En sko|En kudde||Varför är Swablu bra att ha när man ska städa?|Den tar bort smuts|Den är jättestark|Den gömmer sakerna|Den vaktar dörren
334|2|Vad gör den med sin röst?|Nynnar|Skriker|Hostar||Du har haft en mardröm. Hur kan Altaria hjälpa dig?|Den sjunger för dig|Den tänder en lampa|Den väcker alla|Den flyger bort med sängen
335|2|Vad händer med pälsen?|Den reser sig|Den blir blå|Den trillar av||Varför är det svårt för dem att bli sams?|De vet inte vad bråket handlar om|De bor för långt från varandra|De har alltid varit bästa vänner|De pratar med varandra varje dag
336|1|Vad slipar den?|Svansen|Tänderna|Pennan||Du hör ett ljud som när man vässar en kniv. Vad gör Seviper?|Gör svansen vassare|Äter sin middag|Leker med Zangoose|Sover i gräset
337|2|När blir den stark?|Vid fullmåne|Vid lunch|Vid regn||När är Lunatone nog som svagast?|När månen inte syns|När månen är rund|När natten är klar|När alla är vakna
338|1|Varifrån får den kraft?|Solen|Månen|Havet||Solrock är trött efter en vecka i en mörk grotta. Vad behöver den?|Komma ut i dagsljuset|Få en djupare grotta|Titta på månen|Sluta att snurra
339|1|Hur är kroppen?|Hal|Sträv|Taggig||Varför behöver Barboach inte se bra?|Den känner sig fram|Vattnet är genomskinligt|Någon matar den|Maten lyser i mörkret
340|1|Vad bestämmer den över?|En sjö|En skola|En skog||Whiscash hoppar oroligt i sjön hela morgonen. Vad kan det betyda?|Marken kommer nog att skaka|Den vill ha mer solsken|Sjön är full av godis|Den har fått en ny kompis
341|2|Vad gör den med saker i klon?|Släpper inte|Kastar dem|Målar dem||Corphish har tagit din penna. Vad blir svårt?|Att få tillbaka den|Att hitta Corphish|Att se pennan|Att köpa papper
342|2|Vad använder den för att jaga?|Klorna|En pinne|Rösten||Varför har Crawdaunt så få vänner?|Den kör bort alla|Den bor för högt upp|Den är för liten|Den flyttar varje dag
343|1|Hur rör den sig?|Den snurrar|Den kryper|Den gräver||Hur vet man att Baltoy har funnits länge?|Folk ritade den förr|Den har grått skägg|Den säger det själv|Den är väldigt lång
344|2|Var sitter ögonen?|Runt hela huvudet|På fötterna|På magen||Du smyger dig på Claydol bakifrån. Hur går det?|Den har redan sett dig|Den blir överraskad|Den hör dig men ser dig inte|Den somnar direkt
345|3|Vad ser den ut som?|En blomma|En fisk|Ett skepp||Varför simmar små fiskar ändå fram till Lileep?|De tror att den är ofarlig|De vill väcka den|De är starkare än den|De har sett dess tänder
346|1|Var går den?|På havets botten|På en vägg|På isen||Det stormar och allt flyter runt utom Cradily. Varför?|Den väger mycket|Den håller i en båt|Den är inte i vattnet|Den gillar stormar
347|2|Hur många vingar har den?|Åtta|Två|Hundra||Varför har ingen människa sett en Anorith i gamla tider?|Det fanns inga människor då|Den gömde sig för snabbt|Den var genomskinlig|Alla sov på dagen
348|2|Vad kan klorna göra hål i?|Stål|Luft|Vatten||Vad är annorlunda med Armaldo nu mot förr?|Den lever inte bara i vattnet|Den har blivit mjuk och liten|Den har glömt hur man går|Den kan bara simma
349|3|Vad behöver den?|Kärlek|Pengar|En båt||Vad kan man lära sig av Feebas?|Man ska inte döma någon på ytan|Man ska bara ha vackra vänner|Man ska aldrig simma ensam|Man ska byta kompis ofta
350|2|Vad slutar folk att göra?|Bråka|Äta|Sjunga||Två syskon skriker på varandra vid sjön. Sedan blir det helt tyst. Vad har nog hänt?|De har fått syn på Milotic|De har börjat bråka mer|Sjön har torkat ut|De har glömt var de bor
351|1|När byter den form?|När vädret ändras|När den äter|När den sover||Du är inomhus och ser Castform bli en droppe vid fönstret. Vad ska du ta med dig ut?|Ett paraply|Ett par solglasögon|En snöspade|En badboll
352|2|Vad syns alltid?|Randen|Öronen|Skuggan||Du ser en röd sicksackrand mitt på en grön buske. Vad ska du säga?|Hej, jag ser dig!|Vilken fin blomma!|Någon har målat!|Busken är sjuk!
353|2|Vem dras den till?|Den som är sur|Den som är mätt|Den som är lång||En Shuppet svävar över din säng. Hur blir du av med den?|Du tänker på något roligt|Du blir ännu surare|Du släcker lampan|Du bjuder in fler
354|1|Vad var den förut?|En leksak|En sten|En fisk||Hur känner sig Banette nog innerst inne?|Ensam|Mätt|Stolt|Kall
355|2|Vad kan den gå igenom?|Väggar|Eld|Tiden||Du låser dörren så att Duskull inte ska komma in. Varför hjälper det inte?|Den behöver ingen dörr|Den har en egen nyckel|Den är redan snäll|Den kommer på dagen
356|2|Hur många ögon har den?|Ett|Tio|Inget||Varför är det svårt att prata med Dusclops?|Den svarar inte|Den pratar för fort|Den har för många ögon|Den skrattar åt allt
357|1|Vad växer på halsen?|Frukt|Hår|Svamp||Varför följer barnen gärna efter Tropius?|De hoppas få något gott|De vill klippa bladen|De är rädda för den|De tror att den är vilse
358|1|Vad låter den som?|En klocka|En motor|En katt||Det plingar i trädet, men ingen har hängt upp något. Vad är det?|En Chimecho|Ett tåg som kommer|En fågel som är hes|En telefon som ringer
359|2|Vad vill den göra?|Varna|Skrämma|Leka||Varför var det orättvist att folk var rädda för Absol?|Den försökte ju hjälpa dem|Den var ju jätteliten|Den bodde ju i deras hus|Den kunde ju inte gå
360|2|Vad äter den?|Frukt|Sand|Ost||Hur sover Wynaut varmt på vintern utan filt?|De ligger nära varandra|De eldar en brasa|De sover på dagen|De bor i en frukt
361|1|Vad äter den?|Snö|Bröd|Bär||Varför vill Snorunt nog inte bo på en varm ö?|Den hittar ingen mat där|Den är rädd för palmer|Den får för mycket is|Den har redan ett hus där
362|2|Vad kan den frysa?|Luften|Tiden|Ljudet||Du vill värma upp Glalie med en brasa. Hur går det?|Isen är kvar|Isen blir vatten|Glalie blir en sten|Brasan blir större
363|2|När klappar den?|När den ser mat|När den sover|När den fryser||Spheal ska nerför ett snöigt berg. Hur kommer den nog ner?|Som en snöboll|Med en skidlift|Med små steg|Den simmar ner
364|1|Var snurrar den saker?|På nosen|På svansen|På tungan||Vilken present blir Sealeo nog gladast för?|En boll den aldrig sett|Samma boll som i går|En låda som är tom|En sak som sitter fast
365|1|Vad krossar isen?|Tänderna|Fenorna|Rösten||Båten har fastnat i isen. Varför ropar kaptenen på Walrein?|Den kan göra en väg|Den kan värma kaffet|Den kan blåsa hårt|Den kan köra båten
366|1|Hur många pärlor gör den?|En|Tusen|Tolv||Varför är Clamperl nog så rädd om sin pärla?|Den får aldrig en till|Den är väldigt ful|Den ska äta upp den|Den är gjord av glas
367|2|Vad liknar svansen?|En fisk|En båt|En krok||Varför har Huntail nog en svans som ser ut så?|För att locka andra nära|För att den är förkyld|För att simma baklänges|För att lysa upp havet
368|3|När blir den mer rosa?|På våren|På julafton|På natten||Hur kan du gissa vilken årstid det är i havet?|Man tittar på Gorebyss färg|Man räknar alla fiskar|Man frågar en sten|Man mäter dess mun
369|2|Vem hittade den?|En dykare|En bagare|En fågel||Varför blev dykaren så förvånad?|Ingen trodde att den fanns kvar|Den hade fått helt nya färger|Den var väldigt ung|Den bad om en intervju
370|1|Vad ser den ut som?|Ett hjärta|En stjärna|En fot||Vilket kort skulle Luvdisc passa bäst på?|Ett kort till någon man gillar|Ett kort till tandläkaren|Ett kort över vägar|Ett kort om fotboll
371|1|Vad drömmer den om?|Att flyga|Att sova|Att läsa||Varför har Bagon fått så hårt huvud?|Den har landat på det många gånger|Den har ätit en massa stål|Den bär alltid en tung hatt|Den har aldrig lämnat marken
372|1|Vad gör den i skalet?|Väntar|Dansar|Lagar mat||Bagon drömde om att flyga. Vad är det nog som växer inne i Shelgons skal?|Vingar|Hjul|Fenor|Horn
373|1|Vad fick den till slut?|Vingar|En cykel|Ett slott||Vad kan man säga till någon som övar på något svårt?|Ge inte upp, det tar tid|Sluta, du kan ändå inte|Bara stora kan lyckas|Drömmar är till för natten
374|2|Hur pratar de?|Utan ljud|Med sång|Med brev||Hundra Beldum svänger samtidigt, men ingen har ropat. Hur gick det till?|De pratade tyst med varandra|De råkade bara göra lika|Vinden blåste dem åt sidan|En av dem viftade med en flagga
375|2|Hur många hjärnor har den?|Två|Noll|Nio||Varför är Metang nog bättre på matte än en Beldum?|Två kan tänka tillsammans|Den har större klor|Den har gått i skolan|Den väger mer
376|1|Vad räknar den snabbare än?|En dator|En snigel|En klocka||Metagross ler redan innan striden har börjat. Varför?|Den vet hur den ska vinna|Den har hört ett skämt|Den tänker inte vara med|Den har glömt att räkna
377|1|Vad är den gjord av?|Sten|Is|Trä||Regirocks ena arm har en annan färg. Varför?|Den har lagat sig själv|Den har målat om sig|Den har bränt sig i solen|Den har lånat ut sin arm
378|2|Vad smälter inte isen?|Lava|Saft|Sand||Du ser din andedräkt mitt i sommaren. Vem är nog nära?|Regice|Regirock|Någon som eldar|En glassbil
379|3|Vad har den gjort länge?|Sovit|Simmat|Sjungit||En forskare vill borra ett hål i Registeel. Hur går det?|Borren går sönder|Det blir ett stort hål|Registeel skrattar|Den visar vad den äter
380|2|Vad kan den göra sig?|Osynlig|Jättestor|Rutig||Någon knuffar till dig snällt, men där är ingen. Vem kan det vara?|Latias, som vill leka|Din egen skugga|Ett träd som växer|En vind som är arg
381|2|Vad är det den visar liknar?|En film|En bok|En sång||Varför behöver Latios inte berätta med ord?|Den kan visa bilder i stället|Den har aldrig sett något|Den skriver långa brev|Den flyger för långsamt
382|1|Vad händer när den ropar?|Det regnar|Det blir tyst|Solen går upp||Åkrarna är torra och bönderna är ledsna. Vad kan Kyogre göra?|Ropa en liten stund|Dricka upp sjön|Göra solen varmare|Flytta till berget
383|2|Vad gjorde den förr?|Land|Moln|Snö||Byn har varit översvämmad i en vecka. Varför är det bra att Groudon vaknar en liten stund?|Vattnet torkar bort|Det regnar ännu mer|Havet blir djupare|Alla somnar
384|1|Var bor den?|Ovanför molnen|Under sängen|I havet||Vem i en familj är mest lik Rayquaza?|Den som får andra att sluta bråka|Den som bråkar allra mest|Den som sover hela dagen|Den som äter upp all glass
385|2|Vad kan den uppfylla?|En önskan|En kasse|En läxa||Varför har nästan ingen träffat Jirachi?|Den sover nästan alltid|Den bor på en ö utan namn|Den är rädd för önskningar|Den flyger för högt upp
386|1|Hur kom den hit?|Med en meteor|Med tåg|I en brevlåda||Deoxys tittar länge på en vanlig sked. Varför?|Allt här är nytt för den|Den vill gärna ha soppa|Den har tappat sin meteor|Den kan inte byta form
`.trim().split('\n').map((row) => {
  const [a, b] = row.split('||').map((x) => x.split('|'));
  return [+a[0], { mening: +a[1], latt: { q: a[2], right: a[3], wrong: a.slice(4) }, svar: { q: b[0], right: b[1], wrong: b.slice(2) } }];
}));
