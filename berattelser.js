// Pokémon-sagor: lästräning med Läs högt. Texterna finns i tre nivåer.
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return;
  const { PR, esc, speak, stopSpeaking, I, wordsHtml, shuffle, view, img, tint, BY_ID, $, markSeen } = SD;
  const LV = () => PR.textLevel();
  const KEY = PR.key('stories');
  const readList = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const markRead = (id) => { const l = readList(); if (!l.includes(id)) { l.push(id); PR.saveJSON(KEY, l); } };

  // Varje sida: [Pokémon-id, Lätt, Mellan, Svår]. Frågor: [fråga, rätt svar, fel, fel].
  const STORIES = [
    { id: 'snorlax', title: 'Snorlax som inte ville vakna', cover: 143,
      pages: [
        [143, 'Snorlax sover under ett träd.', 'Snorlax ligger och sover under ett stort träd. Den snarkar högt.', 'Under ett stort träd i skogen ligger Snorlax och sover. Den snarkar så högt att löven darrar.'],
        [25, 'Pikachu vill leka.', 'Pikachu kommer springande. Den vill leka med Snorlax.', 'Pikachu kommer springande över ängen. Den har en boll och vill gärna leka med Snorlax.'],
        [143, 'Men Snorlax sover.', 'Pikachu ropar och hoppar. Men Snorlax sover vidare.', 'Pikachu ropar, hoppar och studsar bollen. Men Snorlax vänder sig bara på sidan och sover vidare.'],
        [39, 'Jigglypuff sjunger en sång.', 'Då kommer Jigglypuff. Den sjunger en fin sång.', 'Då kommer Jigglypuff och vill hjälpa till. Den sjunger sin finaste sång, men sången gör alla sömniga.'],
        [25, 'Nu sover Pikachu också!', 'Oj! Nu somnar Pikachu också.', 'Oj då! Nu gäspar Pikachu stort och somnar bredvid Snorlax. Jigglypuff blir lite sur.'],
        [143, 'Då luktar det paj.', 'Plötsligt luktar det nybakad paj. Snorlax öppnar ögonen!', 'Plötsligt luktar det nybakad bärpaj i hela skogen. Snorlax öppnar ena ögat, och sedan det andra.'],
        [143, 'Snorlax vaknar och äter!', 'Snorlax vaknar och äter upp hela pajen. Sedan leker alla tillsammans.', 'Snorlax reser sig och äter upp hela pajen på en gång. Sedan är den pigg, och alla leker tillsammans hela eftermiddagen.']
      ],
      questions: [['Vad väckte Snorlax?', 'Paj', 'En sång', 'En boll'], ['Vem somnade också?', 'Pikachu', 'Jigglypuff', 'Psyduck']] },
    { id: 'magikarp', title: 'Magikarp som ville flyga', cover: 129,
      pages: [
        [129, 'Magikarp bor i en sjö.', 'Magikarp bor i en liten sjö. Den plaskar och hoppar hela dagen.', 'Magikarp bor i en liten sjö bland näckrosorna. Den plaskar och hoppar från morgon till kväll.'],
        [16, 'Magikarp ser en fågel.', 'En dag ser Magikarp en Pidgey som flyger över sjön.', 'En dag flyger en Pidgey högt över sjön. Magikarp tittar upp och tycker att det ser underbart ut.'],
        [129, 'Jag vill flyga, säger Magikarp.', 'Jag vill också flyga, säger Magikarp. Den hoppar så högt den kan.', 'Jag vill också flyga, säger Magikarp bestämt. Den tar sats och hoppar så högt den bara kan.'],
        [129, 'Plask! Den ramlar ner.', 'Men plask! Magikarp ramlar ner i vattnet igen.', 'Men plask! Magikarp landar på magen i vattnet. Alla de andra fiskarna skrattar lite.'],
        [129, 'Magikarp ger inte upp.', 'Magikarp ger inte upp. Den tränar varje dag.', 'Magikarp ger inte upp. Den tränar varje dag, i sol och i regn, och blir lite starkare för varje hopp.'],
        [130, 'Magikarp lyser. Den blir Gyarados!', 'En dag börjar Magikarp lysa. Den växer och blir en stor Gyarados!', 'En morgon börjar Magikarp lysa starkt. Den växer och växer, tills den har blivit en jättestor, blå Gyarados.'],
        [130, 'Nu kan den nästan flyga!', 'Gyarados sträcker sig mot himlen. Nu når den nästan upp till Pidgey!', 'Gyarados reser sig högt ur sjön och sträcker sig mot molnen. Pidgey vinkar, och Gyarados är stoltare än någonsin.']
      ],
      questions: [['Vad ville Magikarp göra?', 'Flyga', 'Simma', 'Sova'], ['Vad blev Magikarp till slut?', 'Gyarados', 'Pidgey', 'Snorlax']] },
    { id: "pikachu", title: "Pikachu och åskvädret", cover: 25,
      pages: [
        [25, "Pikachu leker på en äng.", "Pikachu leker på en solig äng. Den jagar fjärilar.", "Pikachu leker på en solig äng och jagar fjärilar. Svansen viftar av glädje."],
        [25, "Nu kommer det mörka moln.", "Plötsligt kommer stora, mörka moln. Det börjar regna.", "Plötsligt glider stora, mörka moln in över ängen. Det blir kallt, och de första dropparna faller."],
        [133, "Eevee är rädd för åskan.", "Det mullrar och blixtrar. Lilla Eevee blir rädd och gömmer sig.", "Det mullrar och blixtrar över hela himlen. Lilla Eevee blir rädd och kryper ihop under en buske."],
        [25, "Pikachu är inte rädd.", "Men Pikachu är inte rädd. Den älskar blixtar!", "Men Pikachu är inte rädd alls. Den är ju en elektrisk Pokémon, och blixtar känns som att hälsa på en gammal vän."],
        [25, "Pikachu tröstar Eevee.", "Pikachu sätter sig bredvid Eevee. Kinderna lyser med ett litet, varmt sken.", "Pikachu sätter sig tätt bredvid Eevee. Kinderna gnistrar, och ett litet, varmt ljus lyser upp mörkret under busken."],
        [133, "Nu är Eevee glad.", "Eevee slutar darra. Med Pikachu bredvid sig är åskan inte så farlig.", "Eevee slutar darra och lutar sig mot Pikachu. Med en vän bredvid sig känns åskan inte alls lika farlig."],
        [25, "Solen kommer fram!", "Snart kommer solen fram. Över ängen syns en stor regnbåge.", "Till slut drar molnen vidare och solen tittar fram. Över ängen lyser en regnbåge, och två nya vänner springer ut och leker."]
      ],
      questions: [["Vem var rädd för åskan?", "Eevee", "Pikachu", "Snorlax"], ["Vad syntes när solen kom fram?", "En regnbåge", "En båt", "En stjärna"]] },
    { id: "eevee", title: "Eevee som inte kunde välja", cover: 133,
      pages: [
        [133, "Eevee kan bli många saker.", "Eevee är speciell. Den kan utvecklas på flera olika sätt.", "Eevee är en mycket speciell Pokémon. Den kan utvecklas på flera olika sätt, och därför vet den inte vad den vill bli."],
        [134, "Vill du bli Vaporeon?", "Vaporeon simmar förbi. Vill du bli som jag och bo i vattnet?", "Vaporeon glider fram genom sjön. Bli som jag, säger den, så kan du simma djupare än alla andra!"],
        [135, "Vill du bli Jolteon?", "Jolteon rusar fram. Vill du bli som jag och springa snabbt som blixten?", "Jolteon rusar förbi så att det gnistrar i pälsen. Bli som jag, ropar den, så kan du springa snabbare än vinden!"],
        [136, "Vill du bli Flareon?", "Flareon sitter vid en eld. Vill du bli som jag och vara varm och mjuk?", "Flareon sitter vid en sprakande brasa. Bli som jag, säger den mjukt, så blir du aldrig mer kall."],
        [133, "Eevee vet inte.", "Eevee tänker och tänker. Alla verkar ju så roliga!", "Eevee tänker så att det knakar. Alla tre verkar ju fantastiska, och den vill inte göra någon ledsen."],
        [133, "Du är bra som du är.", "Då säger tränaren: Du behöver inte välja nu. Du är bra som du är.", "Då säger tränaren lugnt: Du behöver inte bestämma dig idag. Du är precis bra som du är, och du får välja när du är redo."],
        [133, "Eevee blir så glad!", "Eevee blir så glad att den hoppar runt. Den leker med alla tre.", "Eevee blir så lättad att den hoppar runt i en ring. Sedan leker den med Vaporeon, Jolteon och Flareon hela dagen."]
      ],
      questions: [["Vem ville att Eevee skulle simma?", "Vaporeon", "Jolteon", "Flareon"], ["Vad bestämde Eevee till slut?", "Att vänta", "Att bli Flareon", "Att sova"]] },
    { id: "charmander", title: "Charmanders lilla låga", cover: 4,
      pages: [
        [4, "Charmander har en eld på svansen.", "Charmander har en liten eld på svansen. Den får aldrig slockna.", "Charmander har en liten låga på svansspetsen. Lågan visar hur Charmander mår, och den får aldrig slockna."],
        [4, "Det börjar regna.", "En dag börjar det regna. Charmander blir orolig.", "En kväll börjar det plötsligt ösregna. Charmander tittar oroligt på sin lilla låga, som fladdrar i vinden."],
        [7, "Squirtle kommer.", "Squirtle kommer förbi. Den älskar regn och skrattar.", "Squirtle kommer plaskande genom pölarna. Den älskar regn och förstår inte först varför Charmander ser ledsen ut."],
        [7, "Squirtle hjälper till.", "Squirtle ser lågan och förstår. Den håller sitt skal som ett tak.", "När Squirtle ser den lilla lågan förstår den genast. Den ställer sig nära och håller sitt runda skal som ett paraply över svansen."],
        [1, "Bulbasaur kommer också.", "Bulbasaur kommer också. Den har ett stort blad som skydd.", "Bulbasaur kommer lunkande och vill också hjälpa. Den sträcker fram ett stort blad som skydd mot regnet."],
        [4, "Lågan lyser igen!", "Under skalet och bladet blir lågan stark igen.", "Under skalet och bladet är det torrt och skönt. Den lilla lågan växer och lyser starkare än förut."],
        [4, "Nu är de tre vänner.", "Charmander säger tack. Nu är de tre bästa vänner.", "Charmander säger tack med glänsande ögon. Från den kvällen är Charmander, Squirtle och Bulbasaur de bästa av vänner."]
      ],
      questions: [["Vad fick inte slockna?", "Lågan", "Solen", "Lampan"], ["Vem höll sitt skal som ett tak?", "Squirtle", "Bulbasaur", "Pikachu"]] },
    { id: "psyduck", title: "Psyduck och huvudvärken", cover: 54,
      pages: [
        [54, "Psyduck har ont i huvudet.", "Psyduck har ofta ont i huvudet. Då håller den sig för pannan.", "Psyduck har nästan alltid ont i huvudet. Den står och håller sig för pannan och ser väldigt förvirrad ut."],
        [54, "Psyduck kan inte sova.", "En natt kan Psyduck inte sova. Huvudet värker och värker.", "En natt kan Psyduck inte somna alls. Huvudet bultar, och den vandrar runt vid sjön i månskenet."],
        [79, "Slowpoke sitter vid sjön.", "Vid sjön sitter Slowpoke och fiskar. Den är väldigt lugn.", "Vid sjökanten sitter Slowpoke med svansen i vattnet. Den fiskar, och den är den lugnaste Pokémon som finns."],
        [79, "Andas lugnt, säger Slowpoke.", "Slowpoke säger: Sätt dig här. Andas långsamt in och ut.", "Slowpoke tittar upp och säger väldigt långsamt: Sätt dig här bredvid mig. Andas in genom näsan, och ut genom munnen."],
        [54, "Psyduck andas in och ut.", "Psyduck andas in och ut. Den lyssnar på vattnet.", "Psyduck gör som Slowpoke säger. Den andas lugnt och lyssnar på hur vattnet kluckar mot stenarna."],
        [54, "Nu gör det inte ont.", "Efter en stund gör huvudet inte ont längre.", "Efter en lång stund märker Psyduck att huvudet har slutat bulta. Det känns lätt och skönt, som en fjäder."],
        [54, "Psyduck somnar. God natt!", "Psyduck lutar sig mot Slowpoke och somnar. God natt, Psyduck!", "Psyduck lutar sig mot Slowpoke och somnar med ett leende. Över sjön lyser månen, och allt är tyst. God natt, Psyduck!"]
      ],
      questions: [["Vem hjälpte Psyduck?", "Slowpoke", "Snorlax", "Squirtle"], ["Vad skulle Psyduck göra?", "Andas lugnt", "Springa fort", "Äta paj"]] },
    { id: "jigglypuff", title: "Jigglypuff som ville bli hörd", cover: 39,
      pages: [
        [39, "Jigglypuff älskar att sjunga.", "Jigglypuff älskar att sjunga. Den har en mikrofon i handen.", "Jigglypuff älskar att sjunga mer än något annat. Den bär alltid med sig sin lilla mikrofon."],
        [39, "Men alla somnar!", "Men när Jigglypuff sjunger somnar alla som lyssnar.", "Men varje gång Jigglypuff sjunger blir alla som lyssnar så sömniga att de somnar mitt i sången."],
        [39, "Jigglypuff blir arg.", "Jigglypuff blir arg och blåser upp sig som en ballong.", "Jigglypuff blir arg och blåser upp sig som en rund, rosa ballong. Ingen har ju hört hela sången!"],
        [143, "Snorlax är vaken.", "Då kommer Snorlax. Den har sovit i en vecka och är klarvaken.", "Då kommer Snorlax lunkande. Den har sovit i en hel vecka, så nu är den piggare än någonsin."],
        [39, "Jigglypuff sjunger igen.", "Jigglypuff sjunger hela sången för Snorlax.", "Jigglypuff tar ett djupt andetag och sjunger hela sin sång, från första till sista tonen."],
        [143, "Snorlax klappar händerna!", "Snorlax somnar inte. Den klappar händerna och vill höra mer!", "Snorlax somnar inte en enda gång. Den klappar i sina stora händer och ropar: En gång till!"],
        [39, "Nu är Jigglypuff glad.", "Jigglypuff har äntligen hittat någon som lyssnar. Nu är den glad.", "Jigglypuff har äntligen hittat en vän som lyssnar på hela sången. Den ler så stort att den nästan svävar."]
      ],
      questions: [["Vad hände när Jigglypuff sjöng?", "Alla somnade", "Alla dansade", "Det började regna"], ["Vem lyssnade på hela sången?", "Snorlax", "Pikachu", "Psyduck"]] },
    { id: "onix", title: "Onix som var för stor", cover: 95,
      pages: [
        [95, "Onix är jättestor.", "Onix är en jättestor Pokémon av sten. Den bor i en grotta.", "Onix är en jättelång Pokémon som är gjord av tunga stenar. Den bor djupt inne i en mörk grotta."],
        [95, "Onix vill leka.", "Onix vill leka med de små Pokémon. Men de blir rädda.", "Onix vill gärna leka med de små Pokémon i grottan. Men när den kommer ringlande blir de rädda och springer iväg."],
        [74, "Geodude gömmer sig.", "Geodude gömmer sig bakom en sten. Onix är för stor!", "Geodude gömmer sig bakom en sten och viskar: Onix är alldeles för stor för att leka med oss!"],
        [95, "Onix blir ledsen.", "Onix blir ledsen. Den lägger sig ensam i ett hörn.", "Onix blir så ledsen att den lägger sig ensam i ett hörn av grottan. En liten tår rinner nerför stenarna."],
        [41, "Zubat sitter fast.", "Då flyger Zubat vilse högt uppe i grottan. Den kommer inte ner!", "Plötsligt flyger lilla Zubat vilse högt upp under grottans tak. Den har fastnat i en spricka och kommer inte loss."],
        [95, "Onix är lång. Den hjälper!", "Onix sträcker sig upp mot taket. Den är ju så lång! Zubat kommer loss.", "Onix reser sig och sträcker sig hela vägen upp mot taket. Tack vare att den är så lång kan den försiktigt knuffa loss Zubat."],
        [74, "Nu leker alla med Onix.", "Nu vill alla leka med Onix. Det är bra att vara stor!", "Nu vill alla i grottan leka med Onix. Geodude ropar: Det är ju toppen att du är så stor!"]
      ],
      questions: [["Varför var de små rädda för Onix?", "Den var stor", "Den var arg", "Den var blöt"], ["Vem hjälpte Onix?", "Zubat", "Pikachu", "Snorlax"]] },
    { id: "clefairy", title: "Clefairy och månen", cover: 35,
      pages: [
        [35, "Clefairy älskar månen.", "Clefairy älskar månen. Varje natt tittar den upp mot himlen.", "Clefairy älskar månen mer än allt annat. Varje kväll sitter den på ett berg och tittar upp mot himlen."],
        [35, "En natt är månen borta!", "En natt är himlen mörk. Var är månen?", "En natt är himlen alldeles svart. Clefairy letar och letar, men månen syns ingenstans."],
        [35, "Clefairy blir orolig.", "Clefairy blir orolig. Har någon tagit månen?", "Clefairy blir väldigt orolig. Har någon tagit månen? Eller har den ramlat ner?"],
        [36, "Clefable kommer.", "Då kommer Clefable. Den är klok och har sett många nätter.", "Då kommer den kloka Clefable. Den har sett tusentals nätter och vet mycket om himlen."],
        [36, "Månen vilar, säger Clefable.", "Clefable säger: Ibland vilar månen. Den kommer tillbaka.", "Clefable ler och säger: Ibland syns inte månen alls. Det kallas nymåne. Var lugn, den kommer tillbaka."],
        [35, "Clefairy väntar.", "Clefairy väntar varje kväll. Först syns en liten strimma.", "Clefairy väntar tålmodigt varje kväll. Först syns bara en smal strimma, sedan blir den lite större för varje natt."],
        [35, "Nu är månen rund igen!", "Till slut är månen rund igen. Clefairy dansar av glädje!", "Till slut lyser fullmånen stor och rund över berget. Clefairy dansar av glädje hela natten lång."]
      ],
      questions: [["Vad tittade Clefairy på?", "Månen", "Solen", "Havet"], ["Vem visste att månen skulle komma tillbaka?", "Clefable", "Zubat", "Onix"]] },
    { id: "ditto", title: "Ditto och {namn}", cover: 132,
      pages: [
        [132, "Ditto kan bli allt.", "Ditto är en liten lila Pokémon. Den kan förvandla sig till vad som helst.", "Ditto är en liten, lila och mjuk Pokémon. Den har en hemlig förmåga: den kan förvandla sig till vad som helst."],
        [25, "Ditto blir Pikachu.", "En dag blir Ditto en Pikachu. Men svansen blir lite krokig.", "En dag förvandlar sig Ditto till en Pikachu. Allt ser rätt ut, utom svansen, som blir lite krokig."],
        [7, "Sedan blir den Squirtle.", "Sedan blir Ditto en Squirtle. Men ögonen är fortfarande små prickar.", "Sedan förvandlar sig Ditto till en Squirtle. Men ögonen är fortfarande två små prickar, precis som förut."],
        [132, "Ditto vet inte vem den är.", "Ditto blir förvirrad. Vem är jag egentligen?", "Efter alla förvandlingar blir Ditto förvirrad. Vem är jag egentligen, undrar den, när jag kan vara alla?"],
        [132, "Då kommer {namn}.", "Då kommer tränaren {namn} gående på stigen.", "Just då kommer tränaren {namn} gående på stigen, med en stjärnboll i fickan och ett stort leende."],
        [132, "{namn} gillar Ditto.", "{namn} säger: Jag gillar dig precis som du är, lilla Ditto!", "{namn} sätter sig på huk och säger: Jag gillar dig precis som du är, lilla lila Ditto. Du behöver inte vara någon annan."],
        [132, "Nu är Ditto glad!", "Ditto blir så glad att den hoppar upp i famnen. Nu är de vänner.", "Ditto blir så glad att den studsar rakt upp i famnen på {namn}. Från den dagen är de bästa vänner."]
      ],
      questions: [["Vad kan Ditto göra?", "Förvandla sig", "Flyga", "Simma fort"], ["Vem gillade Ditto som den var?", "{namn}", "Clefable", "Onix"]] },
    { id: "jul-kakor", title: "Snorlax och tomtens kakor", cover: 143, season: "jul",
      pages: [
        [143, "Det är julafton.", "Det är julafton. Tomten har bakat kakor.", "Det är julafton, och tomten har bakat tusen pepparkakor till alla Pokémon i hela världen."],
        [143, "Kakorna är borta!", "Men kakorna är borta! Vem har tagit dem?", "Men när tomten ska packa släden är kakorna borta! Bara några smulor ligger kvar på golvet."],
        [25, "Pikachu följer smulorna.", "Pikachu följer smulorna genom snön.", "Pikachu nosar och följer smulorna i snön, förbi granen och bort mot ett stort, runt snöberg."],
        [143, "Det är Snorlax!", "Det är inget snöberg. Det är Snorlax, med kakor på magen!", "Men det är inget snöberg. Det är Snorlax, som sover med pepparkakssmulor över hela magen."],
        [143, "Snorlax blir ledsen.", "Snorlax vaknar och blir ledsen. Den var bara så hungrig.", "Snorlax vaknar och skäms. Förlåt, säger den, jag var bara så hungrig att jag inte kunde låta bli."],
        [143, "Alla bakar nya kakor.", "Alla hjälps åt att baka nya kakor. Snorlax smakar bara en!", "Alla Pokémon hjälps åt att baka nya kakor hela natten. Snorlax får smaka en enda, och den är den godaste."]
      ],
      questions: [["Vem hade ätit kakorna?", "Snorlax", "Pikachu", "Tomten"], ["Vad gjorde alla till slut?", "Bakade nya kakor", "Åkte pulka", "Sov"]] },
    { id: "lillemor-fro", title: "Lillemor och det lilla fröet", cover: 1,
      pages: [
        [1, "Lillemor har en trädgård.", "Lillemor har en stor trädgård. Hon älskar att odla.", "Lillemor har en stor trädgård bakom huset. Där odlar hon blommor, bär och grönsaker, och hon älskar varje liten planta."],
        [1, "Bulbasaur kommer på besök.", "En dag kommer Bulbasaur på besök. Den har ett frö på ryggen.", "En morgon står en Bulbasaur vid grinden. Den har ett stort frö på ryggen, men fröet vill inte växa."],
        [1, "Fröet är ledset.", "Bulbasaur är ledsen. Fröet växer inte.", "Bulbasaur ser ledsen ut. Alla andra Bulbasaur har knoppar, men mitt frö är fortfarande litet, säger den."],
        [1, "Lillemor vet vad man gör.", "Lillemor vet vad man gör. Fröet behöver vatten och sol.", "Lillemor ler. Ett frö behöver vatten, sol och lite tålamod, säger hon. Och så behöver det en vän."],
        [43, "De vattnar varje dag.", "Varje dag vattnar de. Oddish kommer och hjälper till.", "Varje dag vattnar Lillemor och Bulbasaur tillsammans. Oddish från grannträdgården kommer och hjälper till med att sjunga för fröet."],
        [2, "Fröet blir en knopp!", "En morgon har fröet blivit en knopp! Bulbasaur blev Ivysaur.", "En morgon har fröet blivit en stor knopp. Bulbasaur har blivit en Ivysaur, och Lillemor stickar en grön halsduk som present."]
      ],
      questions: [["Vad behöver ett frö?", "Vatten och sol", "Snö och is", "Godis"], ["Vad blev Bulbasaur till slut?", "Ivysaur", "Oddish", "Pikachu"]] },
    { id: "olof-agg", title: "Morbror Olof och drakägget", cover: 147,
      pages: [
        [149, "Morbror Olof bor på ett fjäll.", "Morbror Olof bor högt uppe på ett fjäll. Där bor drakar.", "Morbror Olof bor högt uppe på ett dimmigt fjäll. Där bor drakar som inte finns någon annanstans i världen."],
        [149, "En drake flyger förbi.", "En dag flyger en stor Dragonite förbi. Den ser ledsen ut.", "En morgon flyger en stor Dragonite förbi hans stuga. Den ser orolig ut och flyger runt, runt."],
        [147, "Det ligger ett ägg i boet.", "I ett bo ligger ett ägg. Det är kallt.", "Olof klättrar upp till ett bo. Där ligger ett blått, prickigt ägg. Det är alldeles kallt."],
        [147, "Olof värmer ägget.", "Olof värmer ägget varje dag. Han sjunger för det.", "Varje dag lägger Olof sina varma händer runt ägget. Han sjunger tyst och berättar om fjället."],
        [147, "Krack! Ägget spricker.", "På tredje dagen spricker ägget. En liten Dratini tittar ut!", "På tredje dagen hörs ett krack. En liten Dratini tittar ut och blinkar mot Olof."],
        [149, "Dragonite blir glad.", "Dragonite landar och blir så glad. Nu är alla tillsammans.", "Dragonite landar mjukt bredvid boet. Den nosar på sin unge och sedan på Olof, som för att säga tack."]
      ],
      questions: [["Hur många dagar värmde Olof ägget?", "Tre", "En", "Tio"], ["Vem kläcktes ur ägget?", "Dratini", "Pikachu", "Magikarp"]] },
    { id: "morfar-boll", title: "Morfar Anders och den försvunna Pokébollen", cover: 52,
      pages: [
        [25, "Morfar har tappat en boll.", "Morfar Anders har tappat sin gamla Pokéboll.", "Morfar Anders har tappat sin allra första Pokéboll, den som han fick när han var liten."],
        [25, "Pikachu vill hjälpa.", "Pikachu vill hjälpa morfar att leta.", "Pikachu spetsar öronen och säger: Pika! Den vill gärna hjälpa morfar att leta överallt."],
        [54, "Psyduck minns inget.", "De frågar Psyduck. Men Psyduck har bara ont i huvudet.", "De frågar Psyduck vid sjön, men Psyduck håller sig för huvudet och minns ingenting alls."],
        [52, "Meowth har något blankt.", "Då ser de Meowth. Den leker med något blankt.", "Bakom en buske sitter Meowth och leker med något runt och blankt, som glittrar i solen."],
        [52, "Det är bollen!", "Det är morfars boll! Meowth tyckte bara att den var fin.", "Det är morfars boll! Meowth älskar saker som glänser och tänkte bara låna den en liten stund."],
        [25, "Morfar blir glad.", "Morfar blir så glad. Han ger Meowth en egen blank knapp.", "Morfar blir så glad att han skrattar högt. Han ger Meowth en blank knapp att leka med i stället."]
      ],
      questions: [["Vad hade morfar tappat?", "En Pokéboll", "En mössa", "En nyckel"], ["Vem hade bollen?", "Meowth", "Psyduck", "Pikachu"]] },
    { id: "lotta-paj", title: "Farmor Lottas pajtävling", cover: 1,
      pages: [
        [1, "Farmor Lotta bakar paj.", "Farmor Lotta ska vara med i en pajtävling.", "I byn är det pajtävling, och Farmor Lotta vill baka den godaste bärpajen någonsin."],
        [1, "Bulbasaur hämtar bär.", "Bulbasaur hjälper till och hämtar bär med sina rankor.", "Bulbasaur hjälper till. Med sina långa rankor plockar den bär från de högsta buskarna."],
        [4, "Charmander värmer ugnen.", "Charmander värmer ugnen med sin låga.", "Ugnen är kall, så Charmander håller sin svanslåga nära, tills ugnen är varm och skön."],
        [143, "Snorlax är domare.", "Snorlax är domare. Den ska smaka alla pajer.", "Domaren är Snorlax, för ingen är bättre på att smaka mat. Den ska prova alla pajer i hela tävlingen."],
        [143, "Snorlax äter allt.", "Snorlax smakar och smakar. Till slut har den ätit alla pajer!", "Snorlax smakar en bit, och en till, och en till. Till slut har den ätit upp alla pajer, med fat och allt."],
        [1, "Alla vinner!", "Snorlax säger: Alla vinner! Och alla får medalj.", "Snorlax klappar sig på magen och säger: Alla pajer var bäst! Så alla vinner, och alla får en medalj."]
      ],
      questions: [["Vem var domare?", "Snorlax", "Bulbasaur", "Charmander"], ["Vem värmde ugnen?", "Charmander", "Squirtle", "Pikachu"]] },
    { id: "gengar", title: "Gengar som var mörkrädd", cover: 94,
      pages: [
        [94, "Gengar bor i skuggor.", "Gengar bor i skuggorna. Men den är rädd för mörkret!", "Gengar är ett spöke som bor i skuggorna. Men den har en hemlighet: den är rädd för mörkret."],
        [94, "Gengar gömmer sig.", "När natten kommer gömmer sig Gengar under en filt.", "När solen går ner och allt blir svart, gömmer sig Gengar under en filt och darrar."],
        [92, "Gastly skrattar.", "Gastly skrattar lite. Ett spöke som är mörkrädd?", "Lilla Gastly fnissar. Ett spöke som är mörkrädd, det har jag aldrig hört förut!"],
        [35, "Clefairy kommer.", "Då kommer Clefairy med en lykta.", "Då kommer Clefairy svävande. Den har med sig en liten lykta som lyser varmt och gult."],
        [35, "Titta på stjärnorna.", "Clefairy säger: Titta upp! Mörkret är fullt av stjärnor.", "Clefairy pekar upp mot himlen och säger: Titta! Utan mörkret skulle vi aldrig kunna se stjärnorna."],
        [94, "Nu gillar Gengar natten.", "Gengar tittar upp och ler. Nu tycker den om natten.", "Gengar tittar upp mot tusen blinkande stjärnor och ler sitt största leende. Natten är ju vacker."]
      ],
      questions: [["Vad var Gengar rädd för?", "Mörkret", "Vatten", "Snö"], ["Vad fanns i mörkret?", "Stjärnor", "Kakor", "Bollar"]] }
    ,{ id: "nattvaktaren", title: "Nattväktaren och lyktorna", cover: 198, after: "slut", reward: "m-nattlykta",
      pages: [
        [198, "Det var en gång en nattväktare.", "För länge sedan fanns en nattväktare i Morgonlandet. Han tände lyktorna varje kväll.", "För hundra år sedan bodde en nattväktare i Morgonlandet. Varje kväll gick han runt med sin lykta och tände alla lyktorna i staden."],
        [198, "Han var ensam.", "Alla andra sov när han jobbade. Bara Murkrow höll honom sällskap.", "Men när han arbetade sov alla andra. Den enda som höll honom sällskap var en liten Murkrow som satt på hans axel."],
        [164, "Natten blev hans vän.", "Till slut tyckte han bara om natten. Han glömde hur fin morgonen var.", "Natt efter natt gick han ensam i mörkret. Till slut tyckte han bara om natten, och han glömde hur fin och varm morgonen var."],
        [250, "Men {namn} ringde i klockan.", "Men så kom {namn} och ringde i Morgonklockan. Solen gick upp!", "Men en dag kom {namn} till Morgonlandet och ringde i Morgonklockan. Solen steg upp över bergen, och Ho-Oh flög i ljuset."],
        [198, "Nattväktaren blev glad.", "Nattväktaren såg solen och log. Han hade saknat den.", "Nattväktaren kisade mot solen och började le. Han hade saknat morgonen mer än han visste, och nu var han inte ensam längre."],
        [181, "Nu tänder han lyktorna igen.", "Nu tänder han lyktorna i Lyktstaden. Och alla barn vinkar till honom.", "Nu tänder han lyktorna i Lyktstaden varje kväll igen. Barnen vinkar, Murkrow kraxar glatt, och på morgonen dricker han drakfruktsjuice i solen."]
      ],
      questions: [["Vem höll nattväktaren sällskap?", "Murkrow", "Pikachu", "Snorlax"], ["Vad hade nattväktaren glömt?", "Hur fin morgonen var", "Var han bodde", "Sitt namn"]] }
  ];

  const CHKEY = PR.key('chapters');
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  // Sparas som { resa: { n, day }, morgon: { n, day } }. Andra böcker i nyckeln behålls när en bok sparas.
  const readAllCh = () => { try { const v = JSON.parse(localStorage.getItem(CHKEY) || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
  const readCh = (book = 'resa') => { const r = readAllCh()[book] || {}; return { n: +r.n || 0, day: r.day || '' }; };
  const saveCh = (c, book = 'resa') => { const all = readAllCh(); all[book] = c; PR.saveJSON(CHKEY, all); };
  // Sagor med after: visas först när det händelsen har hänt i Morgonlandet (extra.beats i svantedex-p<id>-morgon).
  const afterOk = (st) => { if (!st.after) return true; try { const m = JSON.parse(localStorage.getItem(PR.key('morgon')) || 'null'); return !!(m && m.extra && m.extra.beats && m.extra.beats[st.after]); } catch (e) { return false; } };
  const inSeason = (st) => afterOk(st) && !st.season || (st.season === 'jul' && (new Date().getMonth() === 11 || (new Date().getMonth() === 0 && new Date().getDate() <= 6)));

  // Kapitelbok: ett nytt kapitel per dag. Framsteg i svantedex-p<id>-chapters: { resa: { n, day } }
  const BOOK = { id: 'resa', cover: 25, chapters: [
    { title: "Resan börjar", pages: [
      [25, "{namn} packar en väska.", "{namn} packar en väska. I dag börjar en stor resa!", "{namn} packar ner en karta, en flaska vatten och fem stjärnbollar. I dag börjar den stora resan genom alla områdena."],
      [25, "Pikachu vill följa med.", "Pikachu hoppar upp på axeln. Den vill följa med!", "Pikachu skuttar fram och hoppar upp på axeln. Den har bestämt sig: den här resan vill den inte missa."],
      [10, "I skogen bor Caterpie.", "I skogen träffar de en liten Caterpie. Den har tappat sitt löv.", "Inne i den gröna skogen sitter en liten Caterpie och gråter. Den har tappat bort sitt favoritlöv, det största i hela skogen."],
      [25, "De hittar lövet.", "{namn} och Pikachu letar och hittar lövet under en sten.", "{namn} och Pikachu letar under buskar och bakom träd. Till slut hittar de lövet under en mossig sten."],
      [10, "Caterpie blir glad.", "Caterpie blir glad och säger tack. Nu kan resan fortsätta!", "Caterpie blir så glad att den dansar en liten dans. Tack, säger den. Och så fortsätter resan mot havet."]
    ], questions: [["Vem följde med på resan?", "Pikachu", "Snorlax", "Onix"], ["Vad hade Caterpie tappat?", "Ett löv", "En boll", "En mössa"]] },
    { title: "Vid havet", pages: [
      [7, "Vid havet bor Squirtle.", "Vid havet möter de Squirtle. Den surfar på vågorna.", "Vid den långa stranden möter de Squirtle, som surfar på de höga vågorna och skrattar högt."],
      [129, "Magikarp sitter fast.", "Plötsligt ser de en Magikarp som sitter fast i ett nät.", "Plötsligt ser de något som plaskar och sprattlar nära stranden. Det är en Magikarp som har fastnat i ett gammalt nät."],
      [7, "Squirtle hjälper till.", "Squirtle simmar ut och knuffar nätet till land.", "Squirtle dyker ner i vattnet och knuffar försiktigt nätet hela vägen in till land."],
      [25, "{namn} öppnar nätet.", "{namn} öppnar nätet försiktigt. Magikarp är fri!", "{namn} pillar försiktigt upp knuten. Med ett stort plask hoppar Magikarp tillbaka ut i havet."],
      [129, "Magikarp säger tack.", "Magikarp hoppar högt och plaskar. Det betyder tack!", "Magikarp hoppar så högt att det glittrar i solen. Det är dess sätt att säga tack."]
    ], questions: [["Vem hade fastnat i nätet?", "Magikarp", "Squirtle", "Pikachu"], ["Vem simmade ut och hjälpte?", "Squirtle", "Magikarp", "Caterpie"]] },
    { title: "I den mörka grottan", pages: [
      [74, "Grottan är mörk.", "Grottan är mörk och kall. Pikachu lyser med sina kinder.", "Inne i grottan är det mörkt och kallt. Pikachu låter kinderna gnistra, så att de ser vägen."],
      [41, "Zubat flyger förbi.", "Många Zubat flyger förbi. Fladder, fladder!", "En hel flock Zubat fladdrar förbi ovanför deras huvuden. Pikachu blir lite rädd och kryper närmare."],
      [74, "Geodude vet vägen.", "En snäll Geodude visar vägen genom grottan.", "En snäll Geodude rullar fram och säger: Följ mig, jag vet den hemliga vägen genom grottan."],
      [35, "De hittar en kristall.", "Längst in hittar de en kristall som lyser lila.", "Längst in i grottan glittrar en stor kristall i lila och rosa. Den lyser upp hela väggen."],
      [25, "Nu är grottan fin.", "Med kristallen är grottan inte läskig längre.", "Med kristallens ljus är grottan inte alls läskig längre. Den är faktiskt riktigt vacker."]
    ], questions: [["Vem visade vägen?", "Geodude", "Zubat", "Squirtle"], ["Vilken färg hade kristallen?", "Lila", "Grön", "Svart"]] },
    { title: "Eld och snö", pages: [
      [77, "Vid vulkanen är det varmt.", "Vid vulkanen är det varmt. Ponyta springer med sin eldman.", "Vid vulkanen är det så varmt att luften dallrar. Ponyta springer förbi med sin lysande eldman."],
      [4, "Charmander fryser.", "Men högre upp blir det kallt. En liten Charmander fryser.", "Men högre upp på berget börjar det snöa. Där sitter en liten Charmander och fryser, och svanslågan är svag."],
      [25, "{namn} ger sin halsduk.", "{namn} ger Charmander sin halsduk.", "{namn} tar av sig sin varma halsduk och virar den runt Charmander. Genast blir lågan lite starkare."],
      [4, "Lågan blir stor.", "Charmander blir varm. Lågan blir stor och fin igen.", "Charmander blir varm ända in i hjärtat. Lågan på svansen växer sig stor och klar igen."],
      [86, "Seel vinkar hej då.", "En Seel vinkar från isen när de går vidare.", "En glad Seel vinkar med fenan från isen när de fortsätter sin resa upp mot molnen."]
    ], questions: [["Vem frös i snön?", "Charmander", "Ponyta", "Seel"], ["Vad gav {namn} till Charmander?", "En halsduk", "En mössa", "En boll"]] },
    { title: "Uppe bland molnen", pages: [
      [16, "Pidgey bär dem upp.", "En stor flock Pidgey lyfter dem upp till molnen.", "En stor flock Pidgey kommer flygande. Tillsammans lyfter de {namn} och Pikachu ända upp till molnen."],
      [35, "Där är det fest!", "Uppe bland molnen är det fest. Alla Pokémon är där!", "Uppe bland molnen pågår en stor fest. Där är Caterpie, Magikarp, Geodude, Charmander och alla andra vänner."],
      [10, "Alla säger tack.", "Alla Pokémon som {namn} har hjälpt säger tack.", "En efter en kommer alla Pokémon som {namn} har hjälpt på resan och säger tack."],
      [25, "Pikachu ger en present.", "Pikachu ger {namn} en present. Det är en gyllene stjärnboll!", "Till sist ger Pikachu {namn} en present. Det är en gyllene stjärnboll, som bara de modigaste tränarna får."],
      [25, "Slut på resan. Eller?", "Resan är slut. Men nästa äventyr väntar redan!", "Solen går ner bakom molnen. Resan är slut, men {namn} vet att nästa äventyr redan väntar någonstans."]
    ], questions: [["Vem lyfte dem upp till molnen?", "Pidgey", "Zubat", "Squirtle"], ["Vad fick {namn} av Pikachu?", "En gyllene stjärnboll", "En kaka", "En karta"]] }
  ] };

  // Kapitelbok nummer två: Resan till Morgonlandet (akt 2). Syns när man har kommit till Morgonlandet.
  // Varje kapitel öppnas först när man har kommit så långt i äventyret (need), och högst ett nytt kapitel per dag.
  // Framsteg i svantedex-p<id>-chapters: { morgon: { n, day } }, standard tomt.
  const MO_SAVE = () => { try { const m = JSON.parse(localStorage.getItem(PR.key('morgon')) || 'null'); return m && typeof m === 'object' ? m : null; } catch (e) { return null; } };
  const moBadges = (m) => (m && Array.isArray(m.badges) ? m.badges.length : 0);
  const moBeat = (m, b) => !!(m && m.extra && m.extra.beats && m.extra.beats[b]);
  const MBOOK = { id: 'morgon', land: 'Morgonlandet', save: () => MO_SAVE(), title: 'Resan till Morgonlandet', cover: 163, type: 'normal', open: () => { const m = MO_SAVE(); return !!(m && m.extra && m.extra.intro); }, chapters: [
    { title: "Båten till Morgonlandet", need: () => true, pages: [
      [131, "{namn} åker båt.", "{namn} åker båt med Kapten Sara. Havet är stort och blått.", "{namn} står längst fram i Kapten Saras båt. Vågorna glittrar, och långt borta syns ett nytt land."],
      [131, "Där är Morgonlandet!", "Där är Morgonlandet! Farmor Lotta och Farfar Stefan vinkar.", "Båten lägger till i Färjestad. På bryggan står Farmor Lotta och Farfar Stefan och vinkar med båda armarna."],
      [163, "Kartan är sönder.", "Lotta och Stefan har en karta. Men den är sönderriven i åtta bitar.", "Lotta och Stefan visar en gammal karta. Den är sönderriven i åtta bitar, och varje ledare i landet har en bit."],
      [163, "Klockan har tystnat.", "Morgonklockan har slutat ringa. Ingen vet varför.", "Farfar Stefan ser orolig ut. Morgonklockan har slutat ringa, säger han. Ingen vet varför, och nätterna blir allt längre."],
      [152, "{namn} får en ny vän.", "{namn} får en ny Pokémon. Nu börjar äventyret!", "{namn} väljer en ny Pokémon som vän. Tillsammans ska de hitta alla kartbitarna och ta reda på vad som har hänt med klockan."]
    ], questions: [["Vem körde båten?", "Kapten Sara", "Farfar Stefan", "Sam"], ["Hur många bitar var kartan riven i?", "Åtta", "Två", "Tjugo"]] },
    { title: "Ägget på fritids", need: (m) => moBadges(m) >= 1, pages: [
      [175, "På fritids finns ett ägg.", "I Bärskogen finns ett fritids. Där får {namn} ett ägg.", "Mitt i Bärskogen ligger ett fritids. Adde och Per-Arne ger {namn} ett Pokémon-ägg som är varmt och prickigt."],
      [175, "Ägget ska vara varmt.", "Ägget måste vara varmt varje dag. {namn} kramar det.", "Ett ägg behöver värme varje dag, säger Adde. {namn} lindar in det i en filt och kramar det försiktigt."],
      [175, "Krack! Ägget spricker!", "En dag hörs ett krack. Ut kommer en liten bebis!", "På tredje dagen hörs ett litet krack. Skalet spricker, och ut tittar en liten Pokémon-bebis med stora ögon."],
      [163, "Någon har tagit bären.", "Men i skogen är alla bär borta. Vem har tagit dem?", "Men i skogen är något fel. Alla bär är borta från buskarna, och bland träden syns lysande ögon."],
      [163, "Det är Kapten Dimma.", "Det är Kapten Dimma! Han gäspar och har nattmössa.", "Det är Kapten Dimma, en sömnig figur i nattmössa och pyjamas. Han gäspar stort och smyger iväg med en korg full av bär."]
    ], questions: [["Vad fick {namn} på fritids?", "Ett ägg", "En boll", "En karta"], ["Vad hade Kapten Dimma på huvudet?", "En nattmössa", "En krona", "En keps"]] },
    { title: "Bokstäverna på väggen", need: (m) => moBadges(m) >= 2, pages: [
      [201, "Väggen har bokstäver.", "I Ruinerna finns en vägg. Den är full av konstiga bokstäver.", "I de gamla Ruinerna finns en stor stenvägg. Den är full av små svarta figurer som ser ut som bokstäver."],
      [201, "Det är Unown!", "Bokstäverna är Pokémon. De heter Unown.", "Arkeologen Elsa förklarar att figurerna är Pokémon. De heter Unown, och det finns en för varje bokstav."],
      [201, "AKTA NATTEN.", "{namn} läser bokstäverna. Det står AKTA NATTEN.", "{namn} läser bokstav för bokstav. Till slut står det två ord på väggen: AKTA NATTEN. Elsa blir alldeles tyst."],
      [246, "En hemlig kammare.", "Bakom väggen finns ett rum. Där sover en liten Larvitar.", "Bakom väggen öppnas en hemlig kammare. Där sover en liten Larvitar, och på väggen finns en gammal målning."],
      [198, "Målningen visar en man.", "Målningen visar en man med lykta. Vem är han?", "Målningen visar en gammal nattväktare med en lykta och en Murkrow på axeln. Vem var han, och var är han nu?"]
    ], questions: [["Vad heter Pokémon som ser ut som bokstäver?", "Unown", "Onix", "Ditto"], ["Vad stod det på väggen?", "AKTA NATTEN", "HEJ HEJ", "GOD MORGON"]] },
    { title: "Lyktorna slocknar", need: (m) => moBadges(m) >= 3, pages: [
      [170, "Lyktstaden lyser.", "Lyktstaden har tusen lyktor. Det luktar stekt ris.", "Lyktstaden har tusen lyktor i alla färger. På kanalen ligger båtar som säljer stekt ris och drakfruktsjuice."],
      [170, "Det är lyktfest!", "I kväll är det lyktfest. Alla dansar och sjunger.", "I kväll är det lyktfest. Musiken spelar, och alla dansar på gatorna under de färgglada lyktorna."],
      [198, "Lyktorna slocknar!", "Plötsligt slocknar lyktorna. Det blir helt mörkt.", "Plötsligt slocknar lyktorna, en efter en. Musiken tystnar, och bakom en vägg lyser två gula ögon."],
      [198, "En pojke i mörkret.", "En pojke springer iväg. Han heter Sam.", "En liten pojke med pottfrisyr springer iväg i mörkret. Han heter Sam, och han ser ledsen ut."],
      [170, "{namn} tänder lyktorna.", "{namn} tänder lyktorna igen. Alla jublar!", "{namn} tänder lyktorna igen, i rätt ordning. Hela staden lyser och alla jublar. Men varför sprang Sam iväg?"]
    ], questions: [["Vad finns det tusen av i Lyktstaden?", "Lyktor", "Hus", "Katter"], ["Vad hette pojken?", "Sam", "Hugo", "Bo"]] },
    { title: "Klockan som tystnade", need: (m) => moBadges(m) >= 4, pages: [
      [198, "Klocktornet är högt.", "{namn} klättrar upp i Klocktornet. Det knarrar.", "{namn} klättrar upp i det höga Klocktornet. Trappan knarrar, och vinden viner genom fönstren."],
      [198, "Nattskuggan kommer!", "Högst upp står en svart skugga. Det är Nattskuggan!", "Högst upp står en svart skugga med gula ögon. Det är Nattskuggan, och han håller klockans kläpp i handen."],
      [198, "Han tar kläppen.", "Nattskuggan tar kläppen och flyger iväg. Nu kan klockan aldrig ringa.", "Utan kläpp kan Morgonklockan aldrig ringa, skrattar Nattskuggan. Sedan försvinner han i mörkret med en kartbit."],
      [163, "Kapten Dimma vaknar.", "Kapten Dimma blir ledsen. Han ville inte detta.", "Kapten Dimma gnuggar sig i ögonen. Han trodde att det bara var ett skämt. Nu vill han hjälpa {namn} i stället."],
      [244, "Tre hundar springer.", "Tre stora Pokémon springer ut ur det brända tornet.", "Ur det brända tornet bredvid springer tre stora Pokémon ut i natten, snabba som vinden. Vart ska de?"]
    ], questions: [["Vad tog Nattskuggan?", "Klockans kläpp", "En ballong", "En fisk"], ["Vem ville hjälpa {namn} efteråt?", "Kapten Dimma", "Nattskuggan", "Ingen"]] },
    { title: "Stormen vid öarna", need: (m) => moBadges(m) >= 5, pages: [
      [230, "{namn} flyger!", "Piloten Kim flyger {namn} till Virvelöarna.", "Piloten Kim flyger {namn} över havet till Virvelöarna. Under planet snurrar vattnet i stora virvlar."],
      [230, "Strömmarna snurrar.", "Vattnet snurrar. Båten måste ta rätt väg.", "Runt öarna snurrar strömmarna. {namn} vänder pilarna så att den lilla båten kommer fram till ön."],
      [249, "En sång i vattnet.", "Under vattnet hörs en sång. En stor vit skugga simmar förbi.", "Plötsligt hörs en vacker sång under vattnet. En stor vit skugga simmar förbi, och vågorna lugnar sig."],
      [249, "Det är Lugia!", "Det är Lugia. Den sover i en grotta.", "Det är Lugia, säger Vattenledaren Nora. Den sover i Virvelgrottan och vaknar bara när något stort händer."],
      [230, "Ovädret kommer från isen.", "Nora säger att ovädret kommer från Isgrottan.", "Nora pekar mot norr. Det mörka ovädret kommer från Isgrottan, säger hon. Där har någon sett Sam."]
    ], questions: [["Hur kom {namn} till Virvelöarna?", "Med flygplan", "Med tåg", "Med cykel"], ["Vem sjöng under vattnet?", "Lugia", "Magikarp", "Kim"]] },
    { title: "Sam ångrar sig", need: (m) => moBeat(m, 'sam'), /* först när barnet har mött Sam i Isgrottan */ pages: [
      [220, "Isgrottan är kall.", "I Isgrottan är allt is. Swinub letar svamp i snön.", "I Isgrottan glittrar isen överallt. Små Swinub letar svamp under snön med sina nosar."],
      [220, "Topi har en bastu.", "Topi har en bastu. Han springer runt den och badar i isen!", "Den galne Topi har en bastu mitt i isen. Han springer runt den och hoppar sedan i en isvak. Brrr!"],
      [198, "Sam vill kämpa.", "Där står Sam. Han vill kämpa mot {namn}.", "Längre in står Sam med sin Murkrow. Han vill kämpa, men händerna darrar och han ser ledsen ut."],
      [198, "Sam gråter.", "Efter striden gråter Sam. Han säger förlåt.", "Efter striden börjar Sam gråta. Förlåt, säger han. Nattskuggan lovade att jag skulle bli stark om jag hjälpte honom."],
      [198, "Sam blir en vän.", "Sam ger tillbaka kartbiten. Nu är de vänner.", "Sam ger tillbaka den stulna kartbiten. Nattskuggan gömmer sig i Nattborgen, viskar han. Från den dagen är Sam och {namn} vänner."]
    ], questions: [["Vad letar Swinub efter?", "Svamp", "Bollar", "Lyktor"], ["Vad gav Sam tillbaka?", "Kartbiten", "Kläppen", "En mössa"]] },
    { title: "Morgonen kommer tillbaka", need: (m) => moBeat(m, 'slut'), pages: [
      [208, "Det blir natt överallt.", "På Stålberget blir det natt i hela landet.", "När {namn} kommer till Stålberget blir det natt i hela Morgonlandet. Bara ficklampor och lyktor lyser."],
      [248, "Nattborgen är mörk.", "Kartan är hel. Den visar vägen till Nattborgen.", "Till slut är kartan hel, och den visar vägen till den mörka Nattborgen. Sam och Kapten Dimma följer med."],
      [198, "Nattskuggan är nattväktaren!", "{namn} vinner. Under huvan finns en gammal man. Det är nattväktaren!", "{namn} vinner den sista striden. Huvan glider av, och där står den gamle nattväktaren från målningen. Han var bara ensam."],
      [250, "Klockan ringer!", "{namn} ringer i Morgonklockan. Solen går upp!", "Nattväktaren ger tillbaka kläppen. {namn} ringer i Morgonklockan, solen går upp och Ho-Oh flyger i ljuset."],
      [250, "Alla firar.", "Alla firar {namn}. Morgonen är tillbaka!", "Alla i Morgonlandet kommer för att fira. Nattväktaren tänder lyktor igen, och morgonen är tillbaka för alltid."]
    ], questions: [["Vem var Nattskuggan?", "Nattväktaren", "Kapten Dimma", "Sam"], ["Vem flög i solljuset?", "Ho-Oh", "Pidgey", "Zubat"]] }
  ] };

  // Kapitelbok nummer tre: Resan till Väderlandet (akt 3). Kapitlen öppnas av händelserna i slutet på varje område.
  // Sparas som vader: { n, day } i samma nyckel. {plufs} byts mot namnet barnet har valt.
  const VA_SAVE = () => { try { const m = JSON.parse(localStorage.getItem(PR.key('vader')) || 'null'); return m && typeof m === 'object' ? m : null; } catch (e) { return null; } };
  const VBOOK = { id: 'vader', land: 'Väderlandet', title: 'Resan till Väderlandet', cover: 333, type: 'flying', save: VA_SAVE, open: () => { const m = VA_SAVE(); return !!(m && m.extra && m.extra.plufs && m.extra.plufs.namn); }, chapters: [
    { title: "Vykortet", need: () => true, pages: [
      [278, "Ett vykort kommer.", "Ett vykort kommer med posten. Det står: Hjälp! Här regnar det uppåt!", "En morgon ligger ett vykort på mattan. Halva är genomblött och halva är blekt av solen. Hjälp, står det. Här regnar det uppåt!"],
      [278, "{namn} flyger iväg.", "{namn} och Sam flyger dit med Piloten Kim. Planet skakar.", "Piloten Kim startar planet. {namn} och Sam håller i sig hårt, för molnen byter plats hela tiden och kompassen snurrar."],
      [270, "Malte har fel.", "Moln-Malte läser vädret i radion. Sol i dag! säger han. PLASK!", "I Pölbyn står Moln-Malte och pratar i radion. Strålande sol hela dagen, lovar han. I samma stund får han en hel hink regn över sig."],
      [351, "Något rör sig i mössan.", "Något rör sig i mössan. Där sitter en liten grå Castform.", "Plötsligt rör sig mössan. {namn} lyfter försiktigt på den. Där sitter en liten grå Castform och darrar, inte större än ett äpple."],
      [351, "Den heter {plufs}.", "Den får heta {plufs}. Den vill bo i mössan.", "Den får namnet {plufs} och kryper genast ner i mössan igen. Varför är den så ensam, undrar {namn}. Och vad är den rädd för?"]
    ], questions: [["Vad stod det på vykortet?", "Att det regnade uppåt", "Att det var fest", "Att någon fyllde år"], ["Var ville {plufs} bo?", "I mössan", "I en låda", "I planet"]] },
    { title: "Lappen på ryggen", need: (m) => moBeat(m, 'tora'), pages: [
      [263, "Zigzagoon springer.", "En Zigzagoon springer förbi. Den har en lapp på ryggen.", "En Zigzagoon springer i sicksack över gräset. Något vitt fladdrar på dess rygg."],
      [263, "Det står något på lappen.", "På lappen står det: bråka med dig. Vem har skrivit det?", "Det är en blöt lapp som har rivits av från ett större papper. Bråka med dig, står det med blå penna. Vem vill bråka?"],
      [351, "{plufs} blir tyst.", "{plufs} drar mössan över ögonen och blir helt tyst.", "När {namn} håller upp lappen drar {plufs} mössan över ögonen. Den säger inte ett ljud på hela dagen."],
      [283, "Två gäng bråkar.", "På torget bråkar två gäng. SOL! ropar det ena. REGN! ropar det andra.", "På torget står två gäng och skriker. Kapten Solbritt vill ha sol dygnet runt. Kapten Regnar vill ha regn dygnet runt."],
      [283, "Regnet åker uppåt.", "De drar i varsin spak. Då börjar regnet falla uppåt!", "De drar i spakarna på varsin stor maskin. KLONK! Regnet stannar i luften, tänker efter och börjar sedan falla uppåt."]
    ], questions: [["Var satt lappen?", "På ryggen på Zigzagoon", "På ett träd", "I en brevlåda"], ["Vad ville Kapten Solbritt ha?", "Sol hela tiden", "Snö hela tiden", "Lugn och ro"]] },
    { title: "Kojan i eken", need: (m) => moBeat(m, 'frans'), pages: [
      [285, "Det snöar svampar.", "I Svampskogen snöar det svampar. PLOFF på mössan!", "I Svampskogen faller det svampar från himlen. PLOFF! En röd landar på mössan, och {plufs} äter genast upp den."],
      [286, "{namn} klättrar upp.", "Två gäng drar i en ek. {namn} klättrar upp för svamparna.", "Gängen drar i var sin sida av en jättestor ek. {namn} klättrar på svamparna som växer längs stammen, högre och högre."],
      [286, "Där finns en koja!", "Högst upp finns en gammal koja. På dörren står det S + R.", "Högst upp bland grenarna sitter en gammal koja. Någon har ristat på dörren: S + R. Bästa kojan i världen."],
      [287, "De lagar kojan.", "{namn} och Sam lagar taket. En Slakoth tittar på och gäspar.", "{namn} och Sam spikar och sopar hela eftermiddagen. En Slakoth hjälper till genom att ligga helt stilla."],
      [285, "Solbritt gråter.", "Under eken sitter Solbritt ensam. Riv inte kojan, säger hon tyst.", "Under eken sitter Kapten Solbritt alldeles ensam och torkar ögonen. Riv den inte, viskar hon. Snälla. Sedan springer hon iväg."]
    ], questions: [["Vad snöade det i skogen?", "Svampar", "Löv", "Pengar"], ["Vad stod det på dörren?", "S + R", "STOPP", "HEJ"]] },
    { title: "Havet som försvann", need: (m) => moBeat(m, 'ylva'), pages: [
      [341, "Havet är borta!", "{namn} vill bada. Men havet är borta! Där finns bara sand.", "{namn} springer ut på bryggan för att bada. Men det finns inget hav, bara sand så långt man kan se och en mycket förvånad krabba."],
      [320, "Wailmer sitter fast.", "En stor Wailmer ligger på sanden. Den kan inte komma hem.", "Mitt i sanden ligger en Wailmer, rund som en boll och tung som en bil. Den tittar längtansfullt mot den sista poolen."],
      [320, "Wailmer rullar!", "Sam bygger en bana av plankor. Wailmer rullar ner. PLASK!", "Sam bygger en bana av gamla plankor. Wailmer rullar fortare och fortare, studsar en gång och landar i poolen med ett jättelikt plask."],
      [320, "En lapp till!", "Wailmer sprutar ut en lapp. Det står: du är min bästa vän.", "Ut med vattnet flyger en lapp som Wailmer har svalt. Du är min bästa vän, står det. Det är samma blå penna!"],
      [278, "Regnar väntar på brev.", "Regnar tittar i sin brevlåda. Den är tom.", "Längst ut på bryggan sitter Kapten Regnar och tittar ner i en gammal brevlåda. Han skrev ett brev för länge sedan, säger han. Svaret kom aldrig."]
    ], questions: [["Vem satt fast i sanden?", "Wailmer", "Sam", "Slakoth"], ["Vad väntade Regnar på?", "Ett svar på sitt brev", "En buss", "Att det skulle snöa"]] },
    { title: "Blixt varje kvart", need: (m) => moBeat(m, 'volta'), pages: [
      [309, "Molnet är jättestort.", "Över Åskstaden hänger hela havet i ett moln. KRASCH!", "Över Åskstaden hänger ett moln så stort att det täcker himlen. Det är havet som hänger där uppe! Blixten slår ner precis varje kvart."],
      [309, "{namn} gömmer sig.", "{namn} springer in genom en dörr. Någon gråter där inne.", "{namn} räknar minuterna och hinner precis in genom en liten dörr. Där är det mörkt och fullt av kostymer. Och någon snyftar."],
      [351, "Solbritt har ett papper.", "Solbritt läser: Jag vill aldrig mer. Du är inte min vän.", "Kapten Solbritt läser högt ur ett gammalt papper. Jag vill aldrig mer. Du är inte min vän. Kom inte till tornet. Så står det."],
      [351, "Papperet är halvt.", "Papperet är rivet på mitten. Det passar ihop med lapparna!", "Men kanten är riven från topp till tå! {namn} tar fram sina lappar. Jag vill aldrig mer bråka med dig. Du är inte min vän, du är min bästa vän."],
      [310, "Molnet spricker!", "En blixt träffar molnet. Hela havet åker hem igen!", "Då träffar en blixt det stora molnet. Det spricker, och hela havet forsar hem genom gatorna. En glad Wailmer åker förbi på en våg."]
    ], questions: [["Vad var fel med Solbritts papper?", "Det var bara en halva", "Det var tomt", "Det var för litet att läsa"], ["Vart tog havet vägen till slut?", "Hem igen", "Upp i rymden", "Ner i en brunn"]] },
    { title: "En enda skidlift", need: (m) => moBeat(m, 'ingeborg'), pages: [
      [322, "Vulkanen har snö.", "Snövulkanen är varm högst upp och kall längst ner.", "Snövulkanen bubblar av lava högst upp, men längst ner ligger djup snö. {plufs} blir varm på ryggen och kall om nosen."],
      [325, "Det finns bara en lift.", "Det finns bara en lift. Solbritt och Regnar måste dela korg!", "Till toppen går bara en enda skidlift. Solbritt och Regnar måste dela korg, och ingen av dem säger ett ord."],
      [325, "Regnar ger bort vantarna.", "Liften stannar. Ta mina vantar, säger Regnar. Du fryser ju.", "Mitt i luften stannar liften. Ta mina vantar, muttrar Regnar till slut. Du fryser ju alltid om tummarna. Solbritt stirrar på honom."],
      [324, "En lapp i isen.", "I en istapp sitter den sista lappen. Nu är brevet helt.", "I en jättestor istapp sitter något vitt. {plufs} pekar direkt på rätt istapp. Hur kunde den veta det? Nu är hela brevet hittat."],
      [351, "{plufs} vill säga något.", "{plufs} vill säga något. Men den vågar inte.", "Den kvällen öppnar {plufs} munnen flera gånger, som om den ville berätta något viktigt. Men varje gång stänger den munnen igen."]
    ], questions: [["Vad gav Regnar till Solbritt?", "Sina vantar", "Sin glass", "En karta"], ["Vem visste var den sista lappen fanns?", "{plufs}", "Sam", "Malte"]] },
    { title: "Fotot i öknen", need: (m) => moBeat(m, 'mira'), pages: [
      [331, "Öknen har blommor.", "Öknen är full av blommor. AATCHO! Alla nyser.", "Det har inte regnat i öknen på hundra år. Men så kom ett moln på besök, och nu är allt fullt av blommor. AATCHO!"],
      [331, "Cacnea har ett foto.", "Cacnea har hittat ett gammalt foto. Det är i många bitar.", "Cacnea samlar på gamla saker. I sin låda har den en sko, en gaffel och ett foto som har gått i många bitar."],
      [331, "Två barn på fotot.", "På fotot står två barn med en flöjt. Det är Solbritt och Regnar!", "{namn} lägger pusslet. Två barn håller i en lång flöjt. Flickan har solhatt och pojken har gula stövlar. De är syskon!"],
      [351, "Någon i hörnet.", "I hörnet syns ett litet grått moln. Det har två ögon.", "Titta noga, säger Drömledaren Mira. I hörnet svävar ett litet grått moln med två ögon. {namn} lyfter sakta på mössan."],
      [351, "Det är {plufs}!", "Det är {plufs}! Den var syskonens lilla brevbärare.", "Det är {plufs} på fotot! För länge sedan bodde den hos syskonen och bar deras brev. Men vad hände sedan? {plufs} tittar ner i marken."]
    ], questions: [["Vilka var barnen på fotot?", "Solbritt och Regnar", "Sam och Malte", "Kim och Mira"], ["Vad gjorde {plufs} förr?", "Bar brev", "Bakade bröd", "Körde tåg"]] },
    { title: "Förlåt. Det var jag.", need: (m) => moBeat(m, 'marina'), pages: [
      [370, "Staden är under vattnet.", "Korallstaden ligger i en bubbla på havets botten.", "Korallstaden ligger i en enorm luftbubbla på havets botten. Fiskarna simmar förbi utanför fönstren och tittar nyfiket in."],
      [351, "Mössan är tom.", "Mössan är tom! Där ligger en lapp: Förlåt. Det var jag.", "En kväll är mössan tom. Där ligger bara en blöt liten lapp med sneda bokstäver. Förlåt. Det var jag."],
      [351, "{namn} letar.", "{namn} följer små pölar genom staden och hittar {plufs}.", "{plufs} droppar när den är ledsen. {namn} följer pölarna från gata till gata, ända till den minsta luckan på posten."],
      [351, "Det var en olycka.", "Det åskade, och {plufs} blev rädd. Då gick brevet sönder.", "{plufs} berättar. Den skulle lämna ett jättestort brev i stormen. När det small kramade den brevet så hårt att det gick itu. Sedan vågade den aldrig berätta."],
      [351, "Alla gör fel.", "{namn} är inte arg. Alla gör fel ibland, och det går att laga.", "{namn} lyfter upp {plufs} i famnen. Alla gör fel ibland, och det här går att laga. Då blir {plufs} varm och gul som en liten sol."]
    ], questions: [["Varför gick brevet sönder?", "{plufs} blev rädd för åskan", "{plufs} ville vara elak", "Brevet blev uppätet"], ["Hur blev {plufs} när den fick berätta?", "Varm och gul", "Arg och röd", "Osynlig"]] },
    { title: "Den första regnbågen", need: (m) => moBeat(m, 'slut'), pages: [
      [383, "Två jättar vaknar.", "Maskinerna väcker två jättar. Groudon och Kyogre är arga.", "På Molntoppen går maskinerna för fort. Marken spricker och havet reser sig. Groudon och Kyogre har vaknat, och de är inte glada."],
      [351, "{namn} läser brevet.", "{namn} läser hela brevet högt i stormen. {plufs} lämnar det.", "I Himmelstornet läser {namn} hela brevet, högt genom stormen. Sedan flyger {plufs} rakt ut i åskan och lämnar det. Hela vägen fram."],
      [384, "Syskonen spelar.", "Syskonen kramas och spelar på flöjten. Då vaknar Rayquaza.", "Syskonen kramas länge. Sedan sätter de ihop flöjten och spelar den gamla melodin. Högst upp på taket öppnar Rayquaza ett öga."],
      [384, "Vädret blir snällt.", "Rayquaza ryter en gång. Jättarna gäspar och somnar igen.", "{namn} är modig, och Rayquaza bugar. Den ryter en enda gång över himlen. De två jättarna gäspar och går hem och lägger sig."],
      [351, "En regnbåge!", "Sol och regn möts. Där blir en regnbåge. {plufs} ler.", "Precis där solen och regnet möts börjar något lysa. Det är Väderlandets första regnbåge. Man behöver båda, säger syskonen. Och {plufs} ler i mössan."]
    ], questions: [["Vem väcktes av flöjten?", "Rayquaza", "Wailmer", "Snorlax"], ["Vad behövs för att det ska bli en regnbåge?", "Både sol och regn", "Bara sol", "Snö och vind"]], reward: 'm-brevtavla' }
  ] };

  const book = '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/></svg>';

  const renderList = () => {
    stopSpeaking();
    const done = readList(), ch = readCh(), total = BOOK.chapters.length;
    const chOpen = ch.n < total && (ch.n === 0 || ch.day !== today());
    const chText = ch.n >= total ? 'Hela boken är läst!' : chOpen ? `Kapitel ${ch.n + 1} av ${total} väntar!` : 'Nästa kapitel kommer i morgon';
    const list = STORIES.filter(inSeason);
    // Böckerna om Morgonlandet och Väderlandet
    const books = [MBOOK, VBOOK].filter((b) => b.open()).map((b) => {
      const c = readCh(b.id), all = b.chapters.length, ready = c.n < all && b.chapters[c.n].need(b.save()), now = ready && (c.n === 0 || c.day !== today());
      return { b, c, all, ready, now, text: c.n >= all ? 'Hela boken är läst!' : now ? `Kapitel ${c.n + 1} av ${all} väntar!` : ready ? 'Nästa kapitel kommer i morgon' : 'Nästa kapitel kommer när du har rest vidare' };
    });
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#spel">${I.back}Spel</a></div>
      <div class="quiz">
        <h1>Sagor <button type="button" class="btn round" id="sayS" aria-label="Läs upp">${I.speaker}</button></h1>
        <p class="lead">Välj en saga att läsa. Tryck på ett ord om du vill höra det.</p>
        <div class="story-list">
          <button type="button" class="story-card story-book" id="bookBtn">
            <span class="story-pic" style="background:${tint('electric', 30)}"><img src="${img(BOOK.cover)}" alt=""></span>
            <span class="display">${esc(PR.genitive(SD.ME.name))} stora resa</span><span class="hint">Kapitelbok · ${chText}</span>
            ${ch.n >= total ? '<span class="story-done">Läst</span>' : chOpen ? '<span class="story-new">Nytt!</span>' : ''}
          </button>
          ${books.map((k) => `<button type="button" class="story-card story-book" data-book="${k.b.id}">
            <span class="story-pic" style="background:${tint(k.b.type, 30)}"><img src="${img(k.b.cover)}" alt=""></span>
            <span class="display">${esc(k.b.title)}</span><span class="hint">Kapitelbok · ${k.text}</span>
            ${k.c.n >= k.all ? '<span class="story-done">Läst</span>' : k.now ? '<span class="story-new">Nytt!</span>' : ''}
          </button>`).join('')}
          ${list.map((s) => `<button type="button" class="story-card" data-s="${s.id}">
            <span class="story-pic" style="background:${tint(BY_ID.get(s.cover).types[0], 30)}"><img src="${img(s.cover)}" alt=""></span>
            <span class="display">${esc(NM(s.title))}</span>
            ${done.includes(s.id) ? '<span class="story-done">Läst</span>' : ''}
          </button>`).join('')}
        </div>
      </div>`;
    $('#sayS', view).addEventListener('click', () => speak(`Sagor. ${PR.genitive(SD.ME.name)} stora resa. ${chText}. ${books.map((k) => `${k.b.title}. ${k.text}. `).join('')}${list.map((s) => NM(s.title)).join('. ')}`));
    view.querySelectorAll('[data-book]').forEach((el) => el.addEventListener('click', () => {
      const { b, c, all, ready, now } = books.find((k) => k.b.id === el.dataset.book);
      if (c.n < all && !now) { const s = ready ? 'Nästa kapitel kommer i morgon. Då får du veta vad som händer!' : `Nästa kapitel kommer när du har rest vidare i ${b.land}.`; speak(s); SD.toast(s); return; }
      const k = c.n >= all ? 0 : c.n, x = b.chapters[k];
      renderStory({ id: `${b.id}-${k + 1}`, title: `Kapitel ${k + 1}: ${x.title}`, cover: b.cover, pages: x.pages, questions: x.questions, chapter: k + 1, book: b.id, reward: x.reward }, 0);
    }));
    view.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => renderStory(STORIES.find((s) => s.id === b.dataset.s), 0)));
    $('#bookBtn', view).addEventListener('click', () => {
      if (!chOpen && ch.n < total) { speak('Nästa kapitel kommer i morgon. Då får du veta vad som händer!'); SD.toast('Nästa kapitel kommer i morgon!'); return; }
      const k = ch.n >= total ? 0 : ch.n, c = BOOK.chapters[k];
      renderStory({ id: `resa-${k + 1}`, title: `Kapitel ${k + 1}: ${c.title}`, cover: BOOK.cover, pages: c.pages, questions: c.questions, chapter: k + 1 }, 0);
    });
  };

  const NM = (t) => String(t).replace(/\{namn\}/g, SD.ME.name).replace(/\{plufs\}/g, () => { const m = VA_SAVE(); return (m && m.extra && m.extra.plufs && typeof m.extra.plufs.namn === 'string' && m.extra.plufs.namn) || 'Plufs'; });
  const textOf = (pg) => NM(pg[LV() === 'latt' ? 1 : LV() === 'svar' ? 3 : 2]);

  const renderStory = (st, i) => {
    stopSpeaking();
    const pg = st.pages[i], text = textOf(pg), last = i === st.pages.length - 1;
    markSeen(pg[0]);
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="toList">${I.back}Sagor</button><span class="adv-pill">Sida ${i + 1} av ${st.pages.length}</span></div>
      <div class="ask">
        <h1>${esc(NM(st.title))}</h1>
        <div class="story-pic big" style="background:${tint(BY_ID.get(pg[0]).types[0], 30)}"><img src="${img(pg[0])}" alt=""></div>
        <div class="panel ask-card">
          <div class="ask-top"><span>Läs själv, eller tryck på Läs högt.</span><button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button></div>
          <p class="read-text${LV() === 'latt' ? ' big-read' : ''}">${wordsHtml(text)}</p>
        </div>
        <div class="story-nav">
          <button type="button" class="btn big" id="prev" ${i ? '' : 'disabled'}>Tillbaka</button>
          <button type="button" class="btn yellow big" id="next">${last ? 'Klar!' : 'Nästa'}${I.next || ''}</button>
        </div>
      </div>`;
    const words = [...view.querySelectorAll('.w')];
    const clear = () => words.forEach((w) => w.classList.remove('hl'));
    $('#read', view).addEventListener('click', () => speak(text, { onWord: (ci) => { clear(); let c = null; for (const w of words) if (+w.dataset.i <= ci) c = w; c && c.classList.add('hl'); }, onEnd: clear }));
    words.forEach((w) => w.addEventListener('click', () => { clear(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
    $('#toList', view).addEventListener('click', renderList);
    $('#prev', view).addEventListener('click', () => renderStory(st, i - 1));
    $('#next', view).addEventListener('click', () => last ? renderQuestions(st, 0, 0) : renderStory(st, i + 1));
  };

  const renderQuestions = (st, k, rightFirst) => {
    stopSpeaking();
    const [q, ...opts] = st.questions[k].map(NM);
    const shown = shuffle(LV() === 'latt' ? opts.slice(0, 2) : opts.slice());
    let missed = false, busy = false;
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="toList">${I.back}Sagor</button><span class="adv-pill">Fråga ${k + 1} av ${st.questions.length}</span></div>
      <div class="ask">
        <h1>Vad hände i sagan?</h1>
        <div class="panel ask-card">
          <div class="ask-top"><span>Läs frågan.</span><button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button></div>
          <p class="read-text${LV() === 'latt' ? ' big-read' : ''}">${wordsHtml(q)}</p>
        </div>
        <div class="ask-opts">${shown.map((o) => `<button type="button" class="pick" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
        <div class="feedback" id="fb" aria-live="polite"></div>
      </div>`;
    $('#read', view).addEventListener('click', () => speak(`${q} ${shown.join(', ')}`));
    $('#toList', view).addEventListener('click', renderList);
    view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', async () => {
      if (busy) return;
      const fb = $('#fb', view);
      if (!missed && !b.parentNode.dataset.rec) { b.parentNode.dataset.rec = '1'; PR.skillResult('read', b.dataset.o === opts[0]); }
      if (b.dataset.o !== opts[0]) { missed = true; b.classList.add('wrong'); b.disabled = true; fb.className = 'feedback'; fb.textContent = 'Inte riktigt. Försök igen!'; speak('Inte riktigt. Försök igen!'); return; }
      busy = true; b.classList.add('right'); fb.className = 'feedback good'; fb.textContent = 'Rätt!'; speak('Rätt!');
      await new Promise((r) => setTimeout(r, 1000));
      const rf = rightFirst + (missed ? 0 : 1);
      if (k + 1 < st.questions.length) { renderQuestions(st, k + 1, rf); return; }
      const first = !readList().includes(st.id);
      markRead(st.id);
      if (st.chapter) { const bk = st.book || 'resa', c = readCh(bk); if (st.chapter === c.n + 1) saveCh({ n: c.n + 1, day: today() }, bk); }
      const coins = rf === st.questions.length ? SD.earn(5, 'mini') : 0;
      const gift = st.reward && PR.buy(st.reward) ? PR.ITEM[st.reward].name : '';
      view.innerHTML = `
        <div class="bar"><button type="button" class="btn" id="toList">${I.back}Sagor</button></div>
        <div class="quiz story-end">
          <div class="story-pic big" style="background:${tint(BY_ID.get(st.cover).types[0], 30)}"><img src="${img(st.cover)}" alt=""></div>
          <h1>Bra läst, ${esc(SD.ME.name)}!</h1>
          <p class="lead">${first ? 'Du har läst en ny saga.' : 'Du läste sagan igen.'}${coins ? ` Du fick ${coins} mynt!` : ''}${gift ? ` Du fick också ${esc(gift.toLowerCase())} till Mitt hus!` : ''}</p>
          <button type="button" class="btn yellow big" id="more">Fler sagor</button>
        </div>`;
      speak(`Bra läst, ${SD.ME.name}!${coins ? ` Du fick ${coins} mynt!` : ''}${gift ? ` Du fick också ${gift.toLowerCase()} till Mitt hus!` : ''}`);
      $('#toList', view).addEventListener('click', renderList);
      $('#more', view).addEventListener('click', renderList);
    }));
  };

  window.Berattelser = { render: renderList, STORIES, icon: book };
  // Om appen öppnades direkt på sagorna hann app.js visa sidan innan den här filen laddades.
  if (location.hash === '#berattelser') renderList();
})();
