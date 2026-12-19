// Pokémon-sagor: lästräning med Läs högt. Texterna finns i tre nivåer.
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return;
  const { LEVEL, PR, esc, speak, stopSpeaking, I, wordsHtml, shuffle, view, img, tint, BY_ID, $, markSeen } = SD;
  const KEY = PR.key('stories');
  const readList = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const markRead = (id) => { const l = readList(); if (!l.includes(id)) { l.push(id); try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {} } };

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
      questions: [["Vem hjälpte Psyduck?", "Slowpoke", "Snorlax", "Squirtle"], ["Vad skulle Psyduck göra?", "Andas lugnt", "Springa fort", "Äta paj"]] }
  ];

  const book = '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/></svg>';

  const renderList = () => {
    stopSpeaking();
    const done = readList();
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#spel">${I.back}Spel</a></div>
      <div class="quiz">
        <h1>Sagor <button type="button" class="btn round" id="sayS" aria-label="Läs upp">${I.speaker}</button></h1>
        <p class="lead">Välj en saga att läsa. Tryck på ett ord om du vill höra det.</p>
        <div class="story-list">
          ${STORIES.map((s) => `<button type="button" class="story-card" data-s="${s.id}">
            <span class="story-pic" style="background:${tint(BY_ID.get(s.cover).types[0], 30)}"><img src="${img(s.cover)}" alt=""></span>
            <span class="display">${esc(s.title)}</span>
            ${done.includes(s.id) ? '<span class="story-done">Läst</span>' : ''}
          </button>`).join('')}
        </div>
      </div>`;
    $('#sayS', view).addEventListener('click', () => speak(`Sagor. ${STORIES.map((s) => s.title).join('. ')}`));
    view.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => renderStory(STORIES.find((s) => s.id === b.dataset.s), 0)));
  };

  const textOf = (pg) => pg[LEVEL === 'latt' ? 1 : LEVEL === 'svar' ? 3 : 2];

  const renderStory = (st, i) => {
    stopSpeaking();
    const pg = st.pages[i], text = textOf(pg), last = i === st.pages.length - 1;
    markSeen(pg[0]);
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="toList">${I.back}Sagor</button><span class="adv-pill">Sida ${i + 1} av ${st.pages.length}</span></div>
      <div class="ask">
        <h1>${esc(st.title)}</h1>
        <div class="story-pic big" style="background:${tint(BY_ID.get(pg[0]).types[0], 30)}"><img src="${img(pg[0])}" alt=""></div>
        <div class="panel ask-card">
          <div class="ask-top"><span>Läs själv, eller tryck på Läs högt.</span><button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button></div>
          <p class="read-text${LEVEL === 'latt' ? ' big-read' : ''}">${wordsHtml(text)}</p>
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
    const [q, ...opts] = st.questions[k];
    const shown = shuffle(LEVEL === 'latt' ? opts.slice(0, 2) : opts.slice());
    let missed = false, busy = false;
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="toList">${I.back}Sagor</button><span class="adv-pill">Fråga ${k + 1} av ${st.questions.length}</span></div>
      <div class="ask">
        <h1>Vad hände i sagan?</h1>
        <div class="panel ask-card">
          <div class="ask-top"><span>Läs frågan.</span><button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button></div>
          <p class="read-text${LEVEL === 'latt' ? ' big-read' : ''}">${wordsHtml(q)}</p>
        </div>
        <div class="ask-opts">${shown.map((o) => `<button type="button" class="pick" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
        <div class="feedback" id="fb" aria-live="polite"></div>
      </div>`;
    $('#read', view).addEventListener('click', () => speak(`${q} ${shown.join(', ')}`));
    $('#toList', view).addEventListener('click', renderList);
    view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', async () => {
      if (busy) return;
      const fb = $('#fb', view);
      if (b.dataset.o !== opts[0]) { missed = true; b.classList.add('wrong'); b.disabled = true; fb.className = 'feedback'; fb.textContent = 'Inte riktigt. Försök igen!'; speak('Inte riktigt. Försök igen!'); return; }
      busy = true; b.classList.add('right'); fb.className = 'feedback good'; fb.textContent = 'Rätt!'; speak('Rätt!');
      await new Promise((r) => setTimeout(r, 1000));
      const rf = rightFirst + (missed ? 0 : 1);
      if (k + 1 < st.questions.length) { renderQuestions(st, k + 1, rf); return; }
      const first = !readList().includes(st.id);
      markRead(st.id);
      const coins = rf === st.questions.length ? SD.earn(5, 'mini') : 0;
      view.innerHTML = `
        <div class="bar"><button type="button" class="btn" id="toList">${I.back}Sagor</button></div>
        <div class="quiz story-end">
          <div class="story-pic big" style="background:${tint(BY_ID.get(st.cover).types[0], 30)}"><img src="${img(st.cover)}" alt=""></div>
          <h1>Bra läst, ${esc(SD.ME.name)}!</h1>
          <p class="lead">${first ? 'Du har läst en ny saga.' : 'Du läste sagan igen.'}${coins ? ` Du fick ${coins} mynt!` : ''}</p>
          <button type="button" class="btn yellow big" id="more">Fler sagor</button>
        </div>`;
      speak(`Bra läst, ${SD.ME.name}!${coins ? ` Du fick ${coins} mynt!` : ''}`);
      $('#toList', view).addEventListener('click', renderList);
      $('#more', view).addEventListener('click', renderList);
    }));
  };

  window.Berattelser = { render: renderList, STORIES, icon: book };
  // Om appen öppnades direkt på sagorna hann app.js visa sidan innan den här filen laddades.
  if (location.hash === '#berattelser') renderList();
})();
