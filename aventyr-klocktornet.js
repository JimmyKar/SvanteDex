// Äventyret: akt 2, Klocktornet (PLAN.md Plan 23 steg 9). Vändningen i historien: på tornets topp hinner barnen ifatt
// Kapten Dimma, och Nattskuggan visar sig för första gången, tar klockkläppen och en kartbit. Kapten Dimma byter sida.
// Dessutom: Brända tornet (Raikou, Entei och Suicune springer iväg), Urverket (läsa klockan) och Klockspelet (melodi att minnas).
// Sparas i Morgonlandets state.extra: beats.toppen, beats.brand, beats.holger, karta.stolen (område-id för den stulna biten),
// urverk: dag, spel: { day, n }.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, esc, speak, stopSpeaking, I, view, $, state, save, modal, TRAINER_LOOK, LOTTA_LOOK, STEFAN_LOOK, stats,
    MO, MO_SIDES, MO_EXTRA, MO_BLOCK, MO_ARRIVE, MO_WIN, MO_ICONS, MO_COLOR, MO_QUESTS, rnd } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');
  const today = () => AV.todayStr();
  const both = (h = 100) => `<div class="mo-pair">${PR.avatar(LOTTA_LOOK, h)}${PR.avatar(STEFAN_LOOK, h)}</div>`;

  const HOLGER = { skin: '#F1C7A8', hairStyle: 'kort', hair: '#D5D8E0', mustache: '#D5D8E0', head: 'keps', headColor: '#735797', face: 'glasogon', shirt: '#735797', shirtPattern: 'rand', pants: '#2B2B2B', tall: true };
  Object.assign(TRAINER_LOOK, {
    'Klockledaren Holger': HOLGER,
    'Klockputsaren Alma': { skin: '#F6D2B8', hairStyle: 'tofs', hair: '#C8553D', head: null, shirt: '#B9A8D8', pants: '#3D5A8A' },
    'Spökjägaren Nils': { skin: '#E3B08B', hairStyle: 'lugg', hair: '#2B2B2B', head: 'mossa', headColor: '#2E2A48', shirt: '#2E2A48', pants: '#5A6180' }
  });
  // Nattskuggan: en lång gestalt i svart kappa med huva. Man ser bara två gula ögon.
  const SHADOW = (h = 150) => `<svg class="kt-shadow" width="${Math.round(h * 0.62)}" height="${h}" viewBox="0 0 62 100" aria-hidden="true">
      <path d="M31 2C17 2 11 14 11 26v8C6 50 3 70 2 98h58c-1-28-4-48-9-64v-8C51 14 45 2 31 2z" fill="#0B0A18"/>
      <path d="M31 8c-9 0-14 8-14 18 0 6 4 10 14 10s14-4 14-10c0-10-5-18-14-18z" fill="#05040C"/>
      <ellipse class="kt-eye" cx="25" cy="24" rx="3.4" ry="2.2" fill="#FFE27A"/><ellipse class="kt-eye" cx="37" cy="24" rx="3.4" ry="2.2" fill="#FFE27A"/>
    </svg>`;

  // ---------- Ankomst ----------
  MO_ARRIVE.klock = async () => {
    await modal({ title: 'Klocktornet', html: both(),
      text: 'Ett högt, gammalt torn reser sig mot himlen. Högst upp hänger Morgonklockan. Men den är alldeles tyst. Farfar Stefan viskar: Förr ringde den varje morgon. Nu har den varit tyst i flera veckor.' });
  };
  // Dimma runt toppen tills vändningen har hänt
  MO_EXTRA.klock = (a, STOPS, mx, my) => {
    const top = STOPS[STOPS.length - 1];
    return `<span class="kt-bell" style="left:${mx(top.x + 4)}%;top:${my(top.y - 8)}%" aria-hidden="true"></span>`
      + (MO().beats.toppen ? '' : `<span class="kt-mist" style="left:${mx(top.x + 8)}%;top:${my(top.y + 12)}%" aria-hidden="true"></span>`);
  };

  // ---------- Tornets topp: vändningen ----------
  const TOP_AT = 10;
  MO_BLOCK.klock = {
    at: TOP_AT, label: 'Smyg uppför trappan', hint: 'Någon gäspar högst upp i tornet …',
    done: () => !!MO().beats.toppen,
    run: async () => {
      const e = MO(), dimma = PR.avatar(AV.DIMMA_LOOK, 120);
      await modal({ title: 'Trappan upp', text: 'Trappan till tornets topp är lång och mörk. Högst upp hör du någon som gäspar …', buttons: [['ok', 'Smyg upp!', 'yellow']] });
      await modal({ title: 'Kapten Dimma!', fig: dimma, big: true,
        text: `Där är han! Kapten Dimma står vid Morgonklockan med en stor nyckel i handen. Han hoppar till när han ser dig. "Nej, nej, det var inte min idé!" säger han. "Han lovade att vi skulle få sova för alltid om klockan slutade ringa. Men nu är jag rädd för honom …"`,
        buttons: [['ok', 'Vem då?', 'yellow']] });
      // Det blir mörkt
      const o = document.createElement('div');
      o.className = 'mo-night kt-scene';
      o.innerHTML = `<span class="kt-scene-bell"></span>${SHADOW(260)}`;
      view.appendChild(o);
      await AV.wait(AV.reduced() ? 100 : 600);
      o.classList.add('dark');
      await modal({ title: 'Allt blir mörkt', cls: 'mo-dark-card', html: SHADOW(150),
        text: 'Ljuset försvinner. En kall vind blåser genom tornet. Ur mörkret kliver en lång gestalt i svart kappa. Man ser bara två gula ögon. Det är Nattskuggan!',
        buttons: [['ok', 'Vad vill du?', 'yellow']] });
      await modal({ title: 'Nattskuggan viskar', cls: 'mo-dark-card', html: SHADOW(120),
        text: '"Morgonen behövs inte. Natten är vackrare. Snart blir det natt i hela landet, för alltid." Han tar klockkläppen från Morgonklockan och en av dina kartbitar. Sedan försvinner han i dimman.',
        buttons: [['ok', 'Nej! Kom tillbaka!', 'yellow']] });
      const got = e.karta.got, stolen = got[got.length - 1];
      e.karta.stolen = stolen;
      e.beats.toppen = true; save();
      o.classList.replace('dark', 'light');
      await modal({ title: 'Kapten Dimma', fig: dimma,
        text: `Förlåt, ${ME.name}! Jag ville bara sova länge. Jag förstod inte att han ville göra det mörkt för alltid. Från och med nu hjälper jag dig. Jag vet att han gömmer sig någonstans långt bort, där det alltid är natt.`,
        buttons: [['ok', 'Vi gör det tillsammans!', 'yellow']] });
      o.remove();
      await modal({ title: 'Farmor Lotta och Farfar Stefan', html: both(),
        text: `Är du okej, ${ME.name}? Det där var läskigt. Men du var jättemodig! Nu vet vi vem som har tagit klockkläppen. Klockledaren Holger väntar här uppe. Han kan säkert hjälpa oss.` });
      renderMap();
    }
  };

  // ---------- Brända tornet: tre legendariska Pokémon springer iväg ----------
  const visitBrand = async () => {
    const e = MO();
    if (e.beats.brand) {
      // Efter slutet kommer Raikou, Entei och Suicune tillbaka hit. Ett försök om dagen (extra.hund = dagen).
      const left = [243, 244, 245].filter((id) => !state.caught.includes(id));
      if (e.beats.slut && left.length) {
        if (e.hund === AV.todayStr()) { await modal({ title: 'Brända tornet', text: 'Spåren är borta för i dag. Kom tillbaka i morgon, så kanske de är här igen!' }); return; }
        const id = left[0], nm = BY_ID.get(id).name;
        // Inga bollar: dagens försök sparas till senare (det räknas först när man kan kasta).
        if (state.balls < 1) { await modal({ title: 'Spår i askan!', pic: id, text: `${nm} har kommit hem till tornet! Men du har inga stjärnbollar. Gå till ett Pokémon-center, där får du alltid minst tre. Kom sedan tillbaka, ${nm} väntar.` }); return; }
        const ans = await modal({ title: 'Spår i askan!', pic: id, text: `Nu när morgonen är tillbaka har ${nm} kommit hem till tornet. Den står alldeles stilla och tittar på dig. Vill du försöka fånga den?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
        if (ans !== 'ja') return;
        e.hund = AV.todayStr(); save();
        AV.renderWild({ id, w: 1, lvl: 50, chance: 0.7, label: 'Legendarisk' });
        return;
      }
      await modal({ title: 'Brända tornet', text: e.beats.slut ? 'Raikou, Entei och Suicune vilar i tornet. De känner igen dig!' : 'Det luktar fortfarande rök här. Raikou, Entei och Suicune springer någonstans i Morgonlandet. När morgonen kommer tillbaka kanske de kommer hem hit.' });
      return;
    }
    const ans = await modal({ title: 'Brända tornet', text: 'Bredvid Klocktornet står ett gammalt torn som brann ner för länge sedan. Golvet knarrar. Vill du gå in?', buttons: [['nej', 'Nej'], ['ja', 'Ja, försiktigt', 'yellow']] });
    if (ans !== 'ja') return;
    await modal({ title: 'Något rör sig i källaren!', html: `<div class="kt-beasts">${[243, 244, 245].map((id) => `<img src="${AV.img(id)}" alt="">`).join('')}</div>`,
      text: 'Tre stora Pokémon vaknar och tittar på dig: Raikou, Entei och Suicune! I nästa sekund springer de förbi dig, ut genom dörren och iväg över landet.', buttons: [['ok', 'Wow!', 'yellow']] });
    for (const id of [243, 244, 245]) AV.markSeen(id);
    e.beats.brand = true; state.balls += 3; save();
    const coins = AV.SD.earn(20, 'adv');
    await modal({ title: 'Klockledaren Holger', fig: PR.avatar(HOLGER, 120), text: `Såg du dem? Raikou, Entei och Suicune! Det sägs att de vaknar när något stort håller på att hända. Här, ta ${coins} mynt och 3 stjärnbollar. Du kommer att behöva dem.` });
    renderMap();
  };

  // ---------- Urverket: läsa klockan ----------
  const clockSvg = (h, m) => {
    const ma = m * 6, ha = (h % 12) * 30 + m * 0.5;
    const ticks = Array.from({ length: 12 }, (_, i) => { const a = i * 30 * Math.PI / 180; return `<line x1="${50 + 38 * Math.sin(a)}" y1="${50 - 38 * Math.cos(a)}" x2="${50 + 44 * Math.sin(a)}" y2="${50 - 44 * Math.cos(a)}" stroke="#1D2342" stroke-width="${i % 3 ? 2 : 4}"/>`; }).join('');
    const nums = [12, 3, 6, 9].map((n, i) => { const a = i * 90 * Math.PI / 180; return `<text x="${50 + 30 * Math.sin(a)}" y="${50 - 30 * Math.cos(a) + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="#1D2342">${n}</text>`; }).join('');
    return `<svg class="kt-clock" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#FFF8E8" stroke="#735797" stroke-width="5"/>${ticks}${nums}
      <line x1="50" y1="50" x2="50" y2="26" stroke="#1D2342" stroke-width="6" stroke-linecap="round" transform="rotate(${ha} 50 50)"/>
      <line x1="50" y1="50" x2="50" y2="12" stroke="#E8483B" stroke-width="4" stroke-linecap="round" transform="rotate(${ma} 50 50)"/><circle cx="50" cy="50" r="4" fill="#1D2342"/></svg>`;
  };
  const NUM = ['tolv', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv'];
  const say = (h, m) => {
    const n = (x) => NUM[((x - 1) % 12) + 1];
    if (m === 0) return `Klockan är ${n(h)}`;
    if (m === 30) return `Halv ${n(h + 1)}`;
    if (m === 15) return `Kvart över ${n(h)}`;
    if (m === 45) return `Kvart i ${n(h + 1)}`;
    return '';
  };
  const clockQ = () => {
    const lv = PR.textLevel(), mins = lv === 'latt' ? [0] : lv === 'mellan' ? [0, 30] : [0, 15, 30, 45];
    const h = 1 + rnd(12), m = mins[rnd(mins.length)];
    const right = say(h, m), set = new Set([right]);
    while (set.size < 3) { const hh = 1 + rnd(12), mm = mins[rnd(mins.length)]; set.add(say(hh, mm)); }
    return { h, m, right, choices: AV.shuffle([...set]) };
  };
  const visitUrverk = async () => {
    const e = MO(), fig = PR.avatar(HOLGER, 120);
    if (e.urverk === today()) { await modal({ title: 'Urverket', fig, text: 'Kugghjulen snurrar fint i dag. Tack för hjälpen! Kom tillbaka i morgon.' }); return; }
    const ans = await modal({ title: 'Urverket', fig,
      text: `Här inne finns tornets urverk, alla kugghjul som får klockorna att gå. Holger säger: Klockorna i tornet har blivit förvirrade, ${ME.name}. Kan du läsa vad de visar?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
    if (ans !== 'ja') return;
    for (let n = 0; n < 3; n++) {
      const Q = clockQ();
      for (let first = true; ; first = false) {
        const a = await modal({ title: `Vad är klockan? (${n + 1} av 3)`, html: clockSvg(Q.h, Q.m), buttons: Q.choices.map((c) => [c, esc(c), 'yellow']), say: false });
        const ok = a === Q.right;
        if (first) PR.skillResult('math', ok);
        if (ok) { speak(`Rätt! ${Q.right}.`); break; }
        await modal({ title: 'Nästan!', fig, text: 'Den korta visaren visar timmen. Den långa röda visaren visar minuterna. Titta en gång till!', buttons: [['ok', 'Okej', 'yellow']] });
      }
    }
    e.urverk = today(); state.balls += 2; save();
    const coins = AV.SD.earn(15, 'adv');
    await modal({ title: 'Tick tack!', fig, text: `Alla klockor går rätt igen! Holger ger dig ${coins} mynt och 2 stjärnbollar.` });
    renderMap();
  };

  // ---------- Klockspelet: en melodi att minnas ----------
  const BELLS = [['#E8483B', 523], ['#F2C318', 659], ['#5FAE48', 784], ['#3D8BEA', 1047]];
  let ac = null;
  const ding = (f) => {
    try {
      if (localStorage.getItem('svantedex-sound') === 'off') return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.75);
    } catch (e) {}
  };
  const SP = () => { const s = MO().spel = MO().spel || {}; s.n = +s.n || 0; return s; };
  const playBells = () => new Promise((resolve) => {
    stopSpeaking();
    const lv = PR.textLevel(), len = lv === 'latt' ? [3, 4, 4] : lv === 'mellan' ? [4, 5, 6] : [5, 6, 7];
    let r = 0, seq = [], pos = 0, busy = true;
    view.innerHTML = `<div class="bar"><button type="button" class="btn" id="ktBack">${I.back}Stigen</button>${stats()}</div>
      <section class="panel kt-box"><h1>Klockspelet</h1>
        <p class="lead" id="ktMsg">Lyssna på melodin!</p>
        <div class="kt-bells">${BELLS.map(([c], i) => `<button type="button" class="kt-bellbtn" data-i="${i}" style="--c:${c}" aria-label="Klocka ${i + 1}"><span></span></button>`).join('')}</div>
        <p class="hint" id="ktRound"></p>
      </section>`;
    const btns = [...view.querySelectorAll('.kt-bellbtn')];
    const alive = () => document.body.contains(btns[0]);
    const msg = (t) => { const el = $('#ktMsg', view); if (el && alive()) el.textContent = t; };
    const ring = async (i, ms = 480) => { if (!alive()) return; btns[i].classList.add('on'); ding(BELLS[i][1]); await AV.wait(AV.reduced() ? 250 : ms); btns[i].classList.remove('on'); await AV.wait(150); };
    const show = async () => {
      busy = true; pos = 0;
      if (!alive()) return;
      $('#ktRound', view).textContent = `Melodi ${r + 1} av ${len.length}`;
      msg('Lyssna och titta!');
      await AV.wait(700);
      for (const i of seq) await ring(i);
      busy = false; msg('Nu du! Spela samma melodi.');
    };
    const start = () => { seq = Array.from({ length: len[r] }, () => rnd(BELLS.length)); if (window.Aventyr) window.Aventyr.ktseq = seq; show(); }; // ktseq används av testerna
    $('#ktBack', view).addEventListener('click', () => { resolve(false); renderMap(); });
    btns.forEach((b) => b.addEventListener('click', async () => {
      if (busy) return;
      const i = +b.dataset.i;
      busy = true; await ring(i, 260); busy = false;
      if (i !== seq[pos]) { msg('Oj, fel ton! Lyssna en gång till.'); speak('Lyssna en gång till.'); await AV.wait(900); show(); return; }
      pos++;
      if (pos === seq.length) {
        r++;
        if (r === len.length) { busy = true; resolve(true); return; }
        msg('Vackert! Nu blir melodin längre.'); await AV.wait(900); start();
      }
    }));
    start();
  });
  const visitSpel = async () => {
    const s = SP(), fig = PR.avatar(HOLGER, 120);
    if (s.day === today()) { await modal({ title: 'Klockspelet', fig, text: `Vilken fin melodi du spelade i dag! Du har spelat ${s.n} ${s.n === 1 ? 'gång' : 'gånger'}. Kom tillbaka i morgon.` }); return; }
    const ans = await modal({ title: 'Klockspelet', fig,
      text: 'Här hänger fyra små klockor. Holger säger: Förr spelade de en melodi varje kväll. Kan du spela efter? Lyssna och titta, och tryck sedan på klockorna i samma ordning.', buttons: [['nej', 'Inte nu'], ['ja', 'Ja!', 'yellow']] });
    if (ans !== 'ja') return;
    const ok = await playBells();
    if (!ok) return;
    s.day = today(); s.n += 1; save();
    const coins = AV.SD.earn(15, 'adv');
    await modal({ title: 'Ding, dong!', fig, text: `Melodin ekar över hela staden. Holger ler: Precis så lät det förr! Du får ${coins} mynt.` });
    renderMap();
  };

  // ---------- Klockledaren Holger ----------
  MO_WIN.klock = async () => {
    const e = MO();
    if (e.beats.holger) return;
    e.beats.holger = true; save();
    await modal({ title: 'Klockledaren Holger', fig: PR.avatar(HOLGER, 120),
      text: `Du är modig, ${ME.name}. Utan klockkläppen kan Morgonklockan aldrig ringa. Kapten Dimma säger att Nattskuggan gömmer sig långt bort, där det alltid är natt. Fortsätt samla kartbitarna. Kartan kan visa vägen dit.` });
  };

  // ---------- Kartan: ikoner, färger och uppdrag ----------
  AV.SHADOW = SHADOW;
  Object.assign(MO_ICONS, {
    brand: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M7 21V9l5-5 5 5v12z"/><path d="M12 13c-2 2-2 4 0 5 2-1 2-3 0-5z" fill="#fff"/></svg>',
    urverk: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2" stroke-linecap="round"/></svg>',
    klockspel: '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M12 3a6 6 0 0 1 6 6v5l2 3H4l2-3V9a6 6 0 0 1 6-6z"/><circle cx="12" cy="20" r="2"/></svg>'
  });
  Object.assign(MO_COLOR, { brand: '#8E4A2E', urverk: '#735797', klockspel: '#C9A227' });
  Object.assign(MO_SIDES, { brand: visitBrand, urverk: visitUrverk, klockspel: visitSpel });
  AV.MO_CATCH.push([[243, 244, 245], 'Klocktornet: Brända tornet, efter slutet på akt 2'], [[250], 'Klocktornet: högst upp, efter slutet på akt 2']);
  MO_QUESTS.push(() => {
    const e = MO();
    if (!e.beats['arrive-klock']) return [];
    const out = [];
    out.push([!!e.beats.toppen, 'Tornets topp', e.beats.toppen ? 'Nattskuggan tog klockkläppen och en kartbit. Vi måste få tillbaka dem!' : 'Klättra upp till toppen av Klocktornet.']);
    const dogs = [243, 244, 245].filter((id) => state.caught.includes(id)).length;
    out.push([!!e.beats.brand && (!e.beats.slut || dogs === 3), 'Brända tornet', !e.beats.brand ? 'Något sover i Brända tornet.' : !e.beats.slut ? 'Raikou, Entei och Suicune springer någonstans i landet.' : dogs === 3 ? 'Du har fångat Raikou, Entei och Suicune!' : `Raikou, Entei och Suicune har kommit hem till Brända tornet. Du har fångat ${dogs} av 3.`]);
    out.push([e.urverk === today(), 'Urverket', e.urverk === today() ? 'Klar för i dag!' : 'Hjälp Holger att läsa klockorna.']);
    out.push([SP().day === today(), 'Klockspelet', SP().day === today() ? 'Klar för i dag!' : 'Spela melodin på klockspelet.']);
    return out;
  });
})();
