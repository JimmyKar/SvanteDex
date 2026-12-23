// Äventyret: läs- och mattefrågor, vilda Pokémon, strider och laget.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const {
    SD, ME, PR, fmt, LV, BY_ID, TYPES, img, tint, esc, speak, stopSpeaking, I, wordsHtml, shuffle, markSeen,
    view, toast, heightText, heightCmp, $, wait, reduced, pick, effect, movesFor, EVOLVE, maxHp, make,
    atkStat, defStat, name, xpNeed, weakXp, healAll, AREAS, allBadges, ANDERS_LOOK, TRAINER_LOOK, state, save,
    resetState, area, prog, rollWild, ICON, isBig, doorOpen, startMewtwo, deepInfo, hpBar, pill, stats, modal,
    Carl, MAIN, secretOpen, badgeTotal, unlocked, OLOF_LOOK, caughtCount, inMorgon, landAreas
  } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const rarity = fwd('rarity');
  const evolveCheck = fwd('evolveCheck');
  const renderStart = fwd('renderStart');
  const renderMap = fwd('renderMap');
  const leaveSafari = fwd('leaveSafari');
  const leaveDeep = fwd('leaveDeep');

  // ---------- Läsfrågor ----------
  const TYPE_LIST = Object.keys(TYPES).filter((t) => t !== 'dark' || PR.dexMax() > 151); // Mörker finns bara i akt 2
  const typeName = (t) => TYPES[t][0];
  // Läsnivå: Lätt = en mening och två svar, Mellan = som förut, Svår = längre text och fyra svar.
  const NOPT_ = () => [2, 2, 3, 4, 4][PR.step('read')];
  const NSENT_ = () => [1, 1, 2, 3, 4][PR.step('read')];
  // ---------- Matte (PLAN.md plan 9) ----------
  // Steg 0–5 från PR.step('math'). Var tredje fångstfråga blir en mattefråga.
  let qCount = 0;
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const numOpts = (ans, spread) => {
    const set = new Set([ans]);
    for (const d of shuffle([1, -1, 2, -2, spread, -spread, 3, -3])) { if (set.size >= 3) break; if (ans + d >= 0) set.add(ans + d); }
    return shuffle([...set]).map(String);
  };
  const makeMath = (id) => {
    const n = BY_ID.get(id).name, st = PR.step('math');
    const T = (text, q, ans, spread = 2, pics) => ({ kind: 'math', math: true, text, q, answer: String(ans), options: numOpts(ans, spread), pics });
    // Från steg 2 är ungefär var tredje uppgift i två led (v109). Första ledets svar är ett av felsvaren.
    const T2 = (text, q, ans, half, spread = 2) => { const o = T(text, q, ans, spread); if (half !== ans && half >= 0) { const w = o.options.filter((x) => x !== String(ans) && x !== String(half)); o.options = shuffle([String(ans), String(half), w[0]]); } return o; };
    if (st >= 2 && Math.random() < 0.35) {
      if (st === 2) { const a = rnd(5, 11), b = rnd(3, 8), c = rnd(2, 6); return T2(`${n} har ${a} bär. Den hittar ${b} till. Sedan äter den upp ${c}.`, 'Hur många bär har den nu?', a + b - c, a + b); }
      if (st === 3) { const a = rnd(40, 90), b = rnd(8, 19), c = rnd(6, 15); return T2(`${n} har ${a} mynt. Den köper en mössa för ${b} mynt och en banan för ${c} mynt.`, 'Hur många mynt är kvar?', a - b - c, a - b, 10); }
      if (st === 4) { const t = rnd(3, 9), k = rnd(3, 8), c = rnd(2, t - 1 || 2); return T2(`Det finns ${k} korgar med ${t} bär i varje. ${n} äter upp ${c} bär.`, 'Hur många bär är kvar?', t * k - c, t * k); }
      const t = rnd(4, 9), k = rnd(3, 6), c = rnd(2, 6); return T2(`${n} samlar ${t * k} bär. Den delar dem lika mellan ${k} vänner. Sedan får varje vän ${c} bär till.`, 'Hur många bär har varje vän nu?', t + c, t);
    }
    if (st === 0) { const a = rnd(1, 4), b = rnd(1, 4); return T(`Här är ${a} ${n}. Det kommer ${b} till.`, 'Hur många är de nu?', a + b, 1, [a, b]); }
    if (st === 1) {
      if (Math.random() < 0.5) { const a = rnd(2, 6), b = rnd(1, 4); return T(`${n} har ${a} bär. ${n} hittar ${b} bär till.`, 'Hur många bär har den nu?', a + b, 1); }
      const a = rnd(5, 10), b = rnd(1, a - 1); return T(`${n} har ${a} bär. Den äter upp ${b}.`, 'Hur många bär är kvar?', a - b, 1);
    }
    if (st === 2) {
      const r = Math.random();
      if (r < 0.35) { const a = rnd(6, 13), b = rnd(3, 7); return T(`${n} hittar ${a} stjärnor i gräset och ${b} stjärnor vid stenen.`, 'Hur många stjärnor blir det?', a + b); }
      if (r < 0.7) { const a = rnd(11, 20), b = rnd(2, 9); return T(`${n} har ${a} mynt. Den köper ett bär för ${b} mynt.`, 'Hur många mynt är kvar?', a - b); }
      const t = pick([2, 5, 10]), k = rnd(2, 5); return T(`${k} ${n} har ${t} bär var.`, 'Hur många bär är det tillsammans?', t * k, t);
    }
    if (st === 3) {
      const r = Math.random();
      if (r < 0.35) { const a = rnd(20, 60), b = rnd(10, 39); return T(`${n} väger ${a} kg. En annan Pokémon väger ${b} kg.`, 'Hur mycket väger de tillsammans?', a + b, 10); }
      if (r < 0.7) { const t = pick([2, 3, 4, 5, 10]), k = rnd(3, 9); return T(`${n} kastar ${k} stjärnbollar. Varje boll ger ${t} poäng.`, 'Hur många poäng blir det?', t * k, t); }
      const a = rnd(50, 99), b = rnd(12, 45); return T(`${n} har ${a} mynt och köper en mössa för ${b} mynt.`, 'Hur många mynt är kvar?', a - b, 10);
    }
    if (st === 4) {
      const r = Math.random();
      if (r < 0.45) { const t = rnd(3, 9), k = rnd(3, 10); return T(`${k} ${n} har ${t} bär var.`, 'Hur många bär är det tillsammans?', t * k, t); }
      if (r < 0.8) { const t = rnd(2, 9), k = rnd(2, 9); return T(`${n} delar ${t * k} bär lika mellan ${k} vänner.`, 'Hur många bär får varje vän?', t, 1); }
      const a = rnd(100, 300), b = rnd(40, 99); return T(`${n} väger ${a} kg. Den äter så att den blir ${b} kg tyngre.`, 'Hur mycket väger den nu?', a + b, 10);
    }
    const r = Math.random();
    if (r < 0.4) { const c = rnd(3, 8), p = rnd(6, 15), m = c * p + rnd(5, 60); return T(`${n} har ${m} mynt. Den köper ${c} bär som kostar ${p} mynt styck.`, 'Hur många mynt har den kvar?', m - c * p, 10); }
    if (r < 0.7) { const t = rnd(4, 12), k = rnd(3, 9); return T(`${t * k} Pokémon ska åka båt. Det får plats ${k} i varje båt.`, 'Hur många båtar behövs?', t, 1); }
    const a = rnd(200, 800), b = rnd(100, 199); return T(`${n} flög ${a} meter på morgonen och ${b} meter på kvällen.`, 'Hur långt flög den sammanlagt?', a + b, 100);
  };
  // ---------- Läsfrågor med förståelse (v109) ----------
  // Frågorna finns i fragor.js. Steg 0–1: lätt fråga med omformulerat svar. Steg 2: mest svåra. Steg 3–4: svåra.
  // Typfrågan är ovanlig och har inte svaret i texten. asked = frågor som redan har ställts om samma vilda Pokémon.
  const meningar = (p) => (p.text.split(p.name).join('§').match(/[^.!?]+[.!?]/g) || [p.text]).map((s) => s.trim().split('§').join(p.name));
  const lasQuestion = (id, st, nopt, asked = new Set()) => {
    const p = BY_ID.get(id), f = FRAGOR.get(id);
    if (!f) return null;
    const hard = st === 0 ? false : st === 1 ? Math.random() < 0.3 : st === 2 ? Math.random() < 0.7 : true;
    const fr = [hard ? f.svar : f.latt, hard ? f.latt : f.svar].find((x) => !asked.has(x.q));
    if (!fr) return null;
    const sent = meningar(p)[f.mening - 1];
    return { kind: 'las', text: st === 0 && fr === f.latt ? sent : p.text, q: fr.q, help: fr === f.latt ? sent : '',
      options: shuffle([fr.right, ...shuffle(fr.wrong).slice(0, nopt - 1)]), answer: fr.right };
  };
  // Texten utan namn till "Vem handlar det om?". Meningar där namnet inte går att byta mot "den" tas bort.
  const hideName = (p, n) => {
    const all = meningar(p), ok = all.filter((s) => !new RegExp(`(^|\\s)(en|varje|bli|blir) ${p.name}`, 'i').test(s));
    return (ok.length ? ok : all).slice(0, n).map((s) => { const x = s.split(p.name).join('den'); return x[0].toUpperCase() + x.slice(1); }).join(' ');
  };
  const makeQuestion = (id, asked = new Set()) => {
    qCount++;
    if (qCount % 3 === 0) return makeMath(id);
    const p = BY_ID.get(id), st = PR.step('read'), r = Math.random();
    if (st === 0 || r < 0.8) { const q = lasQuestion(id, st, NOPT_(), asked); if (q) return q; }
    // Typfrågan visar en mening som inte nämner typen, till exempel inte "är en ovanlig drake".
    const clue = meningar(p).find((s) => !p.types.some((t) => s.toLowerCase().includes(typeName(t).toLowerCase().replace(/(isk|ande)$/, ''))));
    if (st >= 2 && r >= 0.9 && clue) {
      const t = p.types[0], others = shuffle(TYPE_LIST.filter((x) => !p.types.includes(x))).slice(0, NOPT_() - 1);
      return { kind: 'type', text: clue, q: `Vilken typ är ${p.name}?`, options: shuffle([t, ...others].map(typeName)), answer: typeName(t) };
    }
    const others = [];
    while (others.length < NOPT_() - 1) others.push(SD.randId([id, ...others]));
    return { kind: 'who', text: hideName(p, NSENT_()), q: 'Vem handlar det om?',
      options: shuffle([id, ...others].map((x) => BY_ID.get(x).name)), answer: p.name, hideName: true };
  };

  // ---------- Vild Pokémon ----------
  // forced: { id, lvl, w, sure, done } för en Pokémon som alltid går att fånga (spår)
  const renderWild = (forced) => {
    stopSpeaking();
    const wild = forced || rollWild();
    const p = BY_ID.get(wild.id);
    const sure = !!(forced && forced.sure), safari = !!area().safari && !forced;
    const [rareText, chance] = sure ? ['Spårets Pokémon', 1] : forced && forced.chance ? [forced.label || rarity(wild.w)[0], forced.chance] : rarity(wild.w);
    const isNew = !state.caught.includes(wild.id);
    markSeen(wild.id);
    const asked = new Set(); // samma läsfråga ställs inte två gånger om samma Pokémon
    const nextQ = () => { const q = makeQuestion(wild.id, asked); asked.add(q.q); return q; };
    let wrong = 0, busy = false, helped = false, question = nextQ();

    const draw = () => {
      const hide = question.hideName;
      window.Aventyr.question = question; // används av testerna
      view.innerHTML = `
        <div class="bar">
          <div class="adv-foot-btns">
            <button type="button" class="btn" id="run">${I.back}Spring iväg</button>
            ${sure || safari ? '' : `<button type="button" class="btn" id="train">${ICON.sword}Kämpa i stället</button>`}
            <button type="button" class="btn tipbtn" id="tipBtn">${ICON.bulb}Tips</button>
          </div>
          <div class="adv-stats">${pill(`${ICON.ball(26)}<span id="ballN">${safari ? state.safari.balls : state.balls}</span> ${safari ? 'safaribollar' : 'kvar'}`)}</div>
        </div>
        <div class="wild">
          <div class="scene" style="background:linear-gradient(${area().sky || '#CFE6FF'} 0 62%, ${area().bg} 62%)">
            <div class="scene-info"><b class="display">${hide ? 'Vem är det?' : esc(p.name)}</b><span>Nivå ${wild.lvl} · ${rareText}</span></div>
            <div class="scene-mon" id="mon"><img src="${img(wild.id)}" alt="En vild Pokémon"></div>
            <div class="scene-ball" id="ball">${ICON.ball(64)}</div>
            ${isNew ? '<span class="scene-new">Ny för dig!</span>' : ''}
          </div>
          <div class="ask">
            <h1>${hide ? 'En vild Pokémon dök upp!' : `En vild ${esc(p.name)} dök upp!`}</h1>
            <div class="panel ask-card">
              <div class="ask-top"><span>${question.math ? 'Räkna och svara rätt, så får du kasta!' : 'Läs och svara rätt, så får du kasta!'}</span>
                <button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button></div>
              <p class="read-text${LV() === 'latt' ? ' big-read' : ''}" id="qtext">${wordsHtml(question.text)}</p>${question.pics ? `<div class="math-pics">${question.pics.map((c, gi) => `<span>${Array.from({ length: c }, () => `<img src="${img(wild.id)}" alt="">`).join('')}</span>`).join('<b>+</b>')}</div>` : ''}
              <p class="ask-q">${esc(question.q)}</p>
            </div>
            <div class="ask-opts">${question.options.map((o) => `<button type="button" class="pick" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
            <div class="feedback" id="fb" aria-live="polite"></div>
          </div>
        </div>`;
      const words = [...view.querySelectorAll('.w')];
      const clear = () => words.forEach((w) => w.classList.remove('hl'));
      $('#read', view).addEventListener('click', () => speak(`${question.text} ${question.q}`, {
        onWord: (ci) => { clear(); let c = null; for (const w of words) if (+w.dataset.i <= ci) c = w; c && c.classList.add('hl'); }, onEnd: clear }));
      words.forEach((w) => w.addEventListener('click', () => { clear(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
      $('#run', view).addEventListener('click', () => { if (!busy) renderMap(); });
      if ($('#train', view)) $('#train', view).addEventListener('click', () => {
        if (busy) return;
        startBattle({ kind: 'wild', who: `Vild ${p.name}`, team: [[wild.id, wild.lvl]] });
      });
      view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', () => answer(b)));
      $('#tipBtn', view).addEventListener('click', () => { if (!busy) Carl.open({ where: 'wild', wild, question, helped: () => helped, onHelp: () => { helped = true; } }); });
      helped = false;
    };

    const answer = async (b) => {
      if (busy) return;
      if (!question.rec) { question.rec = true; PR.skillResult(question.math ? 'math' : 'read', b.dataset.o === question.answer); }
      const fb = $('#fb', view);
      if (b.dataset.o !== question.answer) {
        wrong++;
        b.classList.add('wrong'); b.disabled = true;
        if (wrong >= 2 && !sure) {
          busy = true;
          await modal({ title: `${p.name} sprang iväg!`, text: 'Det gör inget. Det finns fler att hitta.', pic: wild.id });
          renderMap(); return;
        }
        fb.className = 'feedback'; fb.textContent = 'Inte riktigt. Här kommer en ny fråga!';
        speak('Inte riktigt. Här kommer en ny fråga!');
        busy = true; await wait(1400); busy = false;
        question = nextQ(); draw(); return;
      }
      b.classList.add('right');
      if (safari && state.safari.balls <= 0) { busy = true; leaveSafari('Safaribollarna är slut! Tack för besöket.'); return; }
      if (state.balls <= 0 && !sure && !safari) {
        busy = true;
        await modal({ title: 'Du har inga stjärnbollar!', text: 'Hitta fler i kistor, vinn mot tränare eller gå till ett Pokémon-center.' });
        renderMap(); return;
      }
      busy = true;
      if (safari) state.safari.balls--;
      else if (!sure || state.balls > 0) state.balls--;
      save();
      $('#ballN', view).textContent = safari ? state.safari.balls : state.balls;
      fb.className = 'feedback good'; fb.textContent = 'Rätt! Kasta!';
      speak('Rätt! Kasta!');
      const ball = $('#ball', view), mon = $('#mon', view);
      ball.classList.add('throw');
      await wait(reduced() ? 100 : 650);
      mon.classList.add('inside');
      ball.classList.add('wiggle');
      await wait(reduced() ? 300 : 2100);
      if (Math.random() < (safari ? Math.min(0.95, chance + 0.15) : chance)) {
        ball.classList.add('caught');
        const m = make(wild.id, wild.lvl);
        const toTeam = state.team.length < 6;
        (toTeam ? state.team : state.box).push(m);
        if (!state.caught.includes(wild.id)) state.caught.push(wild.id);
        if (forced && forced.done) forced.done();
        save();
        const newCoins = isNew ? SD.earn(5, 'adv') : 0;
        const rw = PR.checkRewards();
        const ans = await modal({ title: `Hurra! Du fångade ${p.name}!`, pic: wild.id, big: wild.w <= 2,
          text: (wild.w <= 2 ? 'Den är supersällsynt! ' : '') + (toTeam ? `${p.name} är nu med i ditt lag.` : `Laget är fullt, så ${p.name} får vila i lådan.`) + (newCoins ? ` Du fick ${newCoins} mynt för en ny Pokémon!` : '') + (forced && forced.note ? ` ${forced.note}` : ''),
          buttons: [[`#p-${wild.id}`, `Läs om ${esc(p.name)}`], ['ok', 'Till stigen', 'yellow']] });
        if (rw.length) await modal({ title: 'En belöning!', text: `Du har fångat 50 olika Pokémon och fick ${rw.join(' och ')}!`, fig: PR.avatar(PR.wear(ME.look, PR.ITEMS.find((it) => it.name === rw[0])), 130), big: true });
        if (ans === 'ok') renderMap();
      } else {
        ball.classList.remove('throw', 'wiggle'); mon.classList.remove('inside');
        fb.className = 'feedback'; fb.textContent = 'Åh nej, den kom loss! Svara på en ny fråga.';
        speak('Åh nej, den kom loss!');
        await wait(1600); busy = false;
        question = nextQ(); draw();
      }
    };
    draw();
  };

  // ---------- Strid ----------
  // cfg: { kind: 'trainer' | 'leader' | 'wild', who, team: [[id, nivå]], stopIndex, badge, look, onWin, onLose }
  const startBattle = (cfg) => {
    stopSpeaking();
    const foes = cfg.team.map(([id, lvl]) => make(id, lvl));
    const wildFight = cfg.kind === 'wild';
    let fi = 0;
    let me = state.team.find((m) => m.hp > 0);
    if (!me) { healAll(); me = state.team[0]; }
    let busy = false;
    // Alla som har varit ute i striden. Den som har blivit trött får ändå en fjärdedel av erfarenheten (v102),
    // så att den som står först i laget inte fastnar på låg nivå.
    const took = new Set(), toldRest = new Set();

    const side = (m, who) => `
      <div class="fighter ${who}">
        <div class="f-info"><div class="f-top"><b class="display">${esc(name(m))}</b><span>Nivå ${m.lvl}</span></div>${hpBar(m)}
          <span class="f-sub">${who === 'foe' ? esc(cfg.who) : `${m.hp} / ${maxHp(m)}`}</span></div>
        <div class="f-pic" id="${who}Pic"><img src="${img(m.id)}" alt="${esc(name(m))}"></div>
        ${who === 'mine' ? `<span class="trainer-fig">${PR.avatar(ME.look, 86)}</span>` : cfg.look ? `<span class="trainer-fig">${cfg.look.svg ? cfg.look.svg(86) : PR.avatar(cfg.look, 86)}</span>` : ''}
      </div>`;
    const draw = (msg) => {
      const foe = foes[fi];
      took.add(me);
      view.innerHTML = `
        <div class="bar">
          <span class="adv-pill">${ICON.person('#1D2342', 24)}${esc(cfg.who)}${wildFight ? '' : ` · ${foes.filter((f) => f.hp > 0).length} kvar`}</span>
          <div class="adv-foot-btns"><button type="button" class="btn tipbtn" id="tipBtn">${ICON.bulb}Tips</button>${stats()}</div>
        </div>
        <div class="arena" style="background:${area().bg}">${side(foe, 'foe')}${side(me, 'mine')}</div>
        <div class="panel msg"><p id="msg">${esc(msg || `Vad ska ${name(me)} göra?`)}</p>
          <button type="button" class="btn round" id="sayMsg" aria-label="Läs högt">${I.speaker}</button></div>
        <div class="actions">
          ${movesFor(me.id).map((mv, k) => `<button type="button" class="move" data-k="${k}" style="background:${tint(mv.type, 30)}">
            <span class="display">${mv.name}</span><span class="mt"><span class="dot" style="background:${TYPES[mv.type][1]}"></span>${typeName(mv.type)}</span></button>`).join('')}
          <button type="button" class="act" id="swap">Byt Pokémon</button>
          <button type="button" class="act" id="potion">${ICON.potion()} Dryck (${state.potions})</button>
          ${wildFight ? '<button type="button" class="act" id="flee">Spring iväg</button>' : ''}
        </div>`;
      $('#sayMsg', view).addEventListener('click', () => speak($('#msg', view).textContent));
      $('#tipBtn', view).addEventListener('click', () => { if (!busy) Carl.open({ where: 'battle', me, foe: foes[fi] }); });
      view.querySelectorAll('.move').forEach((b) => b.addEventListener('click', () => turn(movesFor(me.id)[+b.dataset.k])));
      $('#swap', view).addEventListener('click', swap);
      if (wildFight) $('#flee', view).addEventListener('click', () => { if (!busy) { save(); renderMap(); } });
      $('#potion', view).addEventListener('click', usePotion);
    };
    const say = async (text, ms = 1300) => { const el = $('#msg', view); if (el) el.textContent = text; await wait(reduced() ? 500 : ms); };
    const ready = () => { const el = $('#msg', view); if (el) el.textContent = `Vad ska ${name(me)} göra?`; };
    const lock = (on) => { busy = on; view.querySelectorAll('.actions button').forEach((b) => { b.disabled = on; }); };
    const refresh = () => {
      const foe = foes[fi];
      const fs = view.querySelector('.fighter.foe'), ms = view.querySelector('.fighter.mine');
      if (fs) fs.querySelector('.hp').outerHTML = hpBar(foe);
      if (ms) { ms.querySelector('.hp').outerHTML = hpBar(me); ms.querySelector('.f-sub').textContent = `${me.hp} / ${maxHp(me)}`; }
    };
    const hit = async (who) => { const el = $(`#${who}Pic`, view); if (!el) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); await wait(reduced() ? 0 : 450); };
    const attack = async (att, def, mv, defWho) => {
      await say(`${name(att)} använder ${mv.name}!`, 1000);
      const e = effect(mv.type, BY_ID.get(def.id).types);
      const boost = att !== me && !state.team.includes(att) && !wildFight ? (isBig(cfg.kind) ? 1.2 : 1.35) : 1;
      const dmg = Math.max(2, Math.round((4 + att.lvl * 1.2) * mv.power * e * boost * Math.sqrt(atkStat(att) / defStat(def)) * (0.85 + Math.random() * 0.15)));
      await hit(defWho);
      def.hp = Math.max(0, def.hp - dmg);
      refresh();
      if (e > 1) await say('Det var superbra!', 1100);
      else if (e < 1) await say('Det gick inte så bra…', 1100);
    };
    // Ledarna i Morgonlandet tänker mer (v111): en dryck och ett byte per strid. Båda kostar ledarens tur.
    // Efter två förluster mot samma ledare gör hen inget av det (se AV.leaderLoss). Simulera med node tests/strider.js.
    const clever = cfg.kind === 'leader' && AV.inMorgon() && !cfg.onWin && !(((state.extra || {}).forlust || {})[area().id] >= 2)
      ? { drink: 1, swap: 1 } : { drink: 0, swap: 0 };
    const bestEff = (a, b) => Math.max(...movesFor(a.id).map((m) => effect(m.type, BY_ID.get(b.id).types)));
    const leaderTrick = async () => {
      const foe = foes[fi];
      if (clever.swap && bestEff(me, foe) >= 2) {
        // Byt till den som tål barnets Pokémon bäst. Den starkaste sparas till sist.
        const rank = (f) => bestEff(me, f) / bestEff(f, me);
        const next = foes.slice(fi + 1, -1).filter((f) => bestEff(me, f) < 2).sort((x, y) => rank(x) - rank(y))[0];
        if (next) {
          clever.swap--;
          foes[foes.indexOf(next)] = foe; foes[fi] = next;
          draw(`${cfg.who} byter till ${name(next)}!`);
          lock(true); await wait(reduced() ? 700 : 1600);
          return true;
        }
      }
      if (clever.drink && foe.hp < maxHp(foe) * 0.35) {
        clever.drink--;
        foe.hp = Math.min(maxHp(foe), foe.hp + Math.round(maxHp(foe) / 2));
        refresh();
        await say(`${cfg.who} ger ${name(foe)} en dryck!`, 1600);
        return true;
      }
      return false;
    };
    const enemyTurn = async () => {
      if (await leaderTrick()) return true;
      const foe = foes[fi];
      const foeMoves = movesFor(foe.id);
      const smart = !wildFight && Math.random() < (isBig(cfg.kind) ? 0.75 : 0.6);
      const mv = smart ? foeMoves.map((m) => ({ m, v: effect(m.type, BY_ID.get(me.id).types) * m.power })).sort((x, y) => y.v - x.v)[0].m : pick(foeMoves);
      await attack(foe, me, mv, 'mine');
      if (me.hp <= 0) {
        await say(`${name(me)} är trött och behöver vila.`, 1500);
        const next = state.team.find((m) => m.hp > 0);
        if (!next) { await lose(); return false; }
        me = next; save(); draw(`Kör, ${name(me)}!`);
        lock(true); await wait(900); lock(false);
      }
      return true;
    };
    const gainXp = async (foe) => {
      const gain = foe.lvl * 7;
      // Glada Pokémon i Mitt hus får 25 % mer erfarenhet. Huset hör till Kanto, så bara där
      // (Morgonlandets Pokémon har egna nummer som kan vara samma som i Kanto).
      const happy = window.Hus && !AV.inMorgon() ? window.Hus.happyUids() : [];
      const msgs = [];
      for (const m of state.team) {
        const tired = m.hp <= 0;
        if (tired && !took.has(m)) continue;
        const g = Math.max(1, Math.round(gain * weakXp(m.lvl, foe.lvl))); // mindre mot mycket svagare motståndare
        const share = tired ? Math.ceil(g / 4) : m === me ? g : Math.ceil(g / 2);
        m.xp += Math.round(share * (happy.includes(m.uid) ? 1.25 : 1));
        if (tired && !toldRest.has(m)) { toldRest.add(m); msgs.push(`${name(m)} vilar, men lärde sig ändå lite!`); }
        while (m.xp >= xpNeed(m)) {
          m.xp -= xpNeed(m);
          const before = maxHp(m);
          m.lvl++;
          if (!tired) m.hp = Math.min(maxHp(m), m.hp + (maxHp(m) - before) + 3); // den trötta förblir trött
          msgs.push(`${name(m)} blev starkare! Nivå ${m.lvl}!`);
        }
      }
      save();
      for (const t of msgs) { refresh(); await say(t, 1500); }
    };
    const turn = async (mv) => {
      if (busy) return;
      lock(true);
      const foe = foes[fi];
      await attack(me, foe, mv, 'foe');
      if (foe.hp <= 0) {
        await say(`${name(foe)} är trött!`, 1200);
        await gainXp(foe);
        fi++;
        if (fi >= foes.length) { await win(); return; }
        draw(`${cfg.who} skickar ut ${name(foes[fi])}!`);
        lock(true); await wait(1300); lock(false);
        ready();
        return;
      }
      if (!(await enemyTurn())) return;
      ready(); save(); lock(false);
    };
    const swap = async () => {
      if (busy) return;
      const options = state.team.filter((m) => m !== me && m.hp > 0);
      if (!options.length) { toast('Ingen annan i laget orkar kämpa just nu.'); return; }
      const ans = await modal({ title: 'Vem ska kämpa?', say: false,
        buttons: [...options.map((m) => [String(m.uid), `${esc(name(m))} (nivå ${m.lvl})`]), ['x', 'Avbryt']] });
      if (ans === 'x') return;
      me = state.team.find((m) => String(m.uid) === ans);
      draw(`Kör, ${name(me)}!`);
      lock(true); await wait(900);
      if (await enemyTurn()) { ready(); lock(false); }
    };
    const usePotion = async () => {
      if (busy) return;
      if (state.potions <= 0) { toast('Du har ingen dryck. Leta i kistor!'); return; }
      if (me.hp >= maxHp(me)) { toast(`${name(me)} är redan pigg.`); return; }
      lock(true);
      state.potions--;
      me.hp = Math.min(maxHp(me), me.hp + 15 + me.lvl * 2);
      save(); draw(`${name(me)} dricker och blir piggare!`);
      lock(true); await wait(1200);
      if (await enemyTurn()) { ready(); lock(false); }
    };
    const win = async () => {
      countRestBattle();
      if (wildFight) {
        save();
        await modal({ title: 'Bra kämpat!', text: `${name(foes[0])} sprang iväg. Ditt lag blev starkare av träningen.` });
        await evolveCheck();
        renderMap(); return;
      }
      // Strider utanför stigen (till exempel kusinerna) sköter vinsten själva.
      if (cfg.onWin) { healAll(); save(); await evolveCheck(); await cfg.onWin(); return; }
      const P = prog();
      P.beaten.push(cfg.stopIndex);
      // Efter en vinst får de pigga 30 % liv. På Mästarön blir de pigga helt pigga mellan vakterna (v105); de trötta förblir trötta.
      const back = area().master ? 1 : 0.3;
      state.team.forEach((m) => { if (m.hp > 0) m.hp = Math.min(maxHp(m), m.hp + Math.round(maxHp(m) * back)); });
      if (cfg.kind === 'mewtwo') {
        save();
        await evolveCheck();
        await modal({ title: 'Du vann över Mewtwo!', pic: 150, big: true, text: 'Mewtwo blir lugn. Den tittar på dig och vill följa med. Svara rätt, så kan du fånga den!', buttons: [['ok', 'Fånga!', 'yellow']] });
        renderWild({ id: 150, lvl: 40, w: 1, sure: true, done: () => { state.deep = Object.assign({}, state.deep, { mewtwo: true }); } });
        return;
      }
      if (cfg.kind === 'boss') {
        const first = !deepInfo().done;
        state.deep = Object.assign({}, state.deep, { done: true });
        state.balls += 4;
        const got = SD.earn(first ? 60 : 20, 'adv');
        save();
        await evolveCheck();
        const rw = PR.checkRewards();
        await modal({ title: 'Du vann!', fig: PR.avatar(TRAINER_LOOK[cfg.who], 120),
          text: `${cfg.who} säger: Du är modig! Där borta finns stegen upp. Du fick 4 stjärnbollar och ${got} mynt.` });
        if (rw.length) await modal({ title: 'En hemlig belöning!', text: `Du fick ${rw.join(' och ')}! Titta i garderoben i byn.`, fig: PR.avatar(PR.wear(ME.look, PR.ITEMS.find((it) => it.name === rw[0])), 130), big: true });
        if (doorOpen()) { renderMap(); startMewtwo(); return; }
        leaveDeep();
        return;
      }
      state.balls += cfg.kind === 'leader' ? 4 : 2;
      const coins = SD.earn(cfg.kind === 'leader' ? 50 : 10, 'adv');
      if (cfg.kind === 'leader' && !area().master && !area().castle && !state.badges.includes(area().id)) state.badges.push(area().id);
      if (area().master) AV.masterWin();
      save();
      await evolveCheck();
      const rw = PR.checkRewards();
      if (rw.length) await modal({ title: 'En belöning!', text: `Du fick ${rw.join(' och ')}! Titta i garderoben i byn.`, fig: PR.avatar(PR.wear(ME.look, PR.ITEMS.find((it) => it.name === rw[0])), 130), big: true });
      if (cfg.kind === 'leader' && area().master) { await AV.championWin(cfg); return; }
      if (cfg.kind === 'leader' && area().land) { if (await AV.morgonLeaderWin(cfg, coins) !== 'keep') renderMap(); return; }
      if (cfg.kind === 'leader') {
        const nextArea = AREAS[AREAS.indexOf(area()) + 1];
        if (area().secret) {
          await modal({ title: `Du fick ${cfg.badge}!`, big: true, text: `Du vann mot ${cfg.who}! Nu har du alla åtta märken. Du är en riktig drakmästare!`, buttons: [['ok', 'Hurra!', 'yellow']] });
          await modal({ title: 'Morbror Olof', fig: PR.avatar(OLOF_LOOK, 120), text: `Wow, ${ME.name}! Du vann mot Embla. Det har bara några få klarat. Jag är så stolt över dig!`, buttons: [['ok', 'Tack, Morbror Olof!', 'yellow']] });
        } else if (nextArea && !nextArea.secret) {
          const ans = await modal({ title: `Du fick ${cfg.badge}!`, big: true,
            text: `Du vann mot ${cfg.who} och fick 4 stjärnbollar och ${coins} mynt. Nu kan du gå till ${nextArea.name}!`,
            buttons: [['stay', 'Stanna här'], ['go', `Till ${nextArea.name}`, 'yellow']] });
          if (ans === 'go') { state.area = nextArea.id; prog(); save(); }
        } else {
          await modal({ title: `Du har alla ${allBadges()} märken!`, big: true, text: 'Du är en riktig Pokémon-mästare! Fortsätt fånga tills du har alla 151.', buttons: [['ok', 'Hurra!', 'yellow']] });
          await modal({ title: 'Morfar Anders', fig: PR.avatar(ANDERS_LOOK, 120), text: `Wow, ${ME.name}! Alla ${allBadges()} märkena! Jag är så stolt över dig. Kram från morfar!`, buttons: [['ok', 'Tack, morfar!', 'yellow']] });
          if (nextArea && unlocked(nextArea)) {
            const go = await modal({ title: 'Vägen är öppen!', big: true, text: `Pusslet är klart och du har alla ${allBadges()} märken. Nu kan du åka till ${nextArea.name}!`, buttons: [['stay', 'Stanna här'], ['go', `Till ${nextArea.name}`, 'yellow']] });
            if (go === 'go') { state.area = nextArea.id; prog(); save(); }
          }
        }
      } else {
        await modal({ title: 'Du vann!', text: `${cfg.who} gav dig 2 stjärnbollar och ${coins} mynt.` });
        if (area().master && AV.masterBreak) await AV.masterBreak(); // Mästardrycken mellan vakterna (aventyr-mastar.js)
        if (area().land && AV.MO_TRAINER && AV.MO_TRAINER[cfg.who]) await AV.MO_TRAINER[cfg.who](cfg); // händelser efter vissa tränare i Morgonlandet
      }
      renderMap();
    };
    const lose = async () => {
      countRestBattle();
      if (area().master && await AV.masterLose(cfg)) return;
      if (cfg.onLose) { healAll(); save(); await cfg.onLose(); return; }
      const P = prog();
      // En förlust mot en vild Pokémon flyttar inte barnet (v103): att träna ska inte straffas.
      if (!wildFight) P.pos = Math.max(0, cfg.stopIndex - 2);
      healAll();
      save();
      await modal({ title: 'Alla i laget är trötta.', text: wildFight ? 'Ni vilar en stund här. Sedan kan ni träna mer eller gå vidare!' : 'Ni går tillbaka två steg och vilar. Sedan får du försöka igen!', buttons: [['ok', 'Okej', 'yellow']] });
      if (cfg.kind === 'leader' && AV.inMorgon() && AV.leaderLoss) await AV.leaderLoss(area()); // tips efter två förluster (aventyr-huvudvag.js)
      renderMap();
    };
    draw(wildFight ? `${name(me)} vill kämpa mot ${name(foes[0])}!` : cfg.kind === 'mewtwo' ? 'Mewtwo svävar fram ur mörkret!' : `${cfg.who} skickar ut ${name(foes[0])}!`);
    lock(true);
    setTimeout(() => { if ($('#msg', view)) { ready(); lock(false); } }, reduced() ? 300 : 1500);
  };

  // ---------- Vila i lådan ----------
  // m.hp är livet vid vilans början. Tid och avslutade strider är två parallella vägar.
  // Räkna på nytt vid visning och uttag, även efter en natt med appen stängd.
  const REST_MS = 5 * 60 * 1000, REST_BATTLES = 5;
  const restStatus = (m) => {
    const max = maxHp(m), r = m.rest;
    // Före v95 fick alla i lådan fullt liv vid uttag. Behåll det för gamla sparningar.
    if (!r || !Number.isFinite(r.since) || m.hp >= max) return { hp: max, left: 0 };
    const elapsed = Math.max(0, Date.now() - r.since);
    const battles = Math.max(0, r.battles || 0);
    const progress = Math.max(elapsed / REST_MS, battles / REST_BATTLES);
    if (progress >= 1) return { hp: max, left: 0 };
    return { hp: m.hp + Math.floor((max - m.hp) * progress),
      left: Math.ceil((REST_MS - elapsed) / 1000), fights: REST_BATTLES - battles };
  };
  const finishRest = (m) => {
    m.hp = restStatus(m).hp;
    delete m.rest;
    return m;
  };
  const countRestBattle = () => {
    // win och lose sparar redan landet, även vid returstrider och på Mästarön.
    for (const m of state.box) {
      if (!m.rest) continue;
      m.rest.battles = (m.rest.battles || 0) + 1;
      if (!restStatus(m).left) finishRest(m);
    }
  };
  const restText = ({ left, fights }, aloud = false) => {
    if (!left) return 'Helt pigg!';
    const min = Math.floor(left / 60), sec = left % 60;
    const time = [];
    if (min) time.push(aloud ? (min === 1 ? 'en minut' : min + ' minuter') : min + ' min');
    if (sec) time.push(aloud ? (sec === 1 ? 'en sekund' : sec + ' sekunder') : sec + ' s');
    const when = time.join(aloud ? ' och ' : ' ');
    const battles = fights === 1 ? 'en strid' : fights + ' strider';
    return `Pigg om ${when}${aloud ? ' ' : '\n'}eller ${battles}.`;
  };
  const readRest = (m) => {
    const s = restStatus(m);
    speak(`${name(m)} har ${s.hp} av ${maxHp(m)} liv. ${restText(s, true)}`);
  };
  // Uppdatera bara liv och text. Behåll fokus på knapparna och skriv inget till lagringen.
  const showRest = (el, m) => {
    if (!el.isConnected) return;
    const s = restStatus(m);
    el.innerHTML = `${hpBar({ ...m, hp: s.hp })}<span>${s.hp} av ${maxHp(m)} liv</span><span></span>`;
    el.lastElementChild.textContent = restText(s);
    if (s.left) setTimeout(() => showRest(el, m), 1000);
  };

  // ---------- Laget ----------
  const card = (m, where, i) => `
    <div class="tm${where === 'team' && i === 0 ? ' lead' : ''}">
      <span class="tm-pic" style="background:${tint(BY_ID.get(m.id).types[0], 30)}"><img src="${img(m.id)}" alt=""></span>
      <span class="tm-info"><b class="display">${esc(name(m))}</b>
        <span>Nivå ${m.lvl}${where === 'box' && boxSort === 'typ' ? ` · ${TYPES[BY_ID.get(m.id).types[0]][0]}` : ''}${where === 'team' && i === 0 ? ' · Först i striden' : ''}${where === 'team' && m.hp <= 0 ? ' · Trött' : ''}</span>
        ${where === 'team' ? hpBar(m) : '<span class="tm-rest"></span>'}
        ${EVOLVE[m.id] ? `<span class="tm-evo">Utvecklas på nivå ${Math.min(...EVOLVE[m.id].map(([, l]) => l))}</span>` : ''}</span>
      <span class="tm-btns">
        ${where === 'team' && m.hp < maxHp(m) && state.potions > 0 ? `<button type="button" class="btn" data-drink="${m.uid}">${ICON.potion(22)} Dryck</button>` : ''}
        ${where === 'team' && i > 0 ? `<button type="button" class="btn" data-first="${m.uid}">Först</button>` : ''}
        ${where === 'team' && state.team.length > 1 ? `<button type="button" class="btn" data-rest="${m.uid}">Vila</button>` : ''}
        ${where === 'box' && m.rest ? `<button type="button" class="btn round" data-read-rest aria-label="Läs högt om ${esc(name(m))}">${I.speaker}</button>` : ''}
        ${where === 'box' ? `<button type="button" class="btn" data-join="${m.uid}" ${state.team.length >= 6 ? 'disabled' : ''}>Ta med</button>` : ''}
      </span>
    </div>`;
  // Sortering av lådan (v104): ändrar bara visningen, inte state.box. Minns valet tills sidan laddas om.
  const BOX_SORTS = [['old', 'I ordning'], ['new', 'Nyast'], ['lvl', 'Starkast'], ['num', 'Nummer'], ['typ', 'Typ']];
  let boxSort = 'old';
  const sortedBox = () => {
    const l = state.box.slice(), T = Object.keys(TYPES);
    const typ = (m) => T.indexOf(BY_ID.get(m.id).types[0]);
    if (boxSort === 'new') l.reverse();
    else if (boxSort === 'lvl') l.sort((a, b) => b.lvl - a.lvl || a.id - b.id);
    else if (boxSort === 'num') l.sort((a, b) => a.id - b.id || b.lvl - a.lvl);
    else if (boxSort === 'typ') l.sort((a, b) => typ(a) - typ(b) || a.id - b.id);
    return l;
  };
  const renderTeam = () => {
    stopSpeaking();
    const boxView = sortedBox();
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="toMap">${I.back}Stigen</button>${stats()}</div>
      <div class="adv-head"><h1>Mitt lag</h1><span>${state.team.length} av 6</span></div>
      <div class="team-grid">${state.team.map((m, i) => card(m, 'team', i)).join('')}</div>
      <div class="adv-head"><h2>Vilar i lådan</h2><span>${inMorgon() ? `Fångade här: ${new Set(state.caught).size}` : `Fångade: ${caughtCount()} av 151`}</span></div>
      ${state.box.length > 1 ? `<div class="box-sort" role="group" aria-label="Sortera lådan">${BOX_SORTS.map(([k, l]) => `<button type="button" class="btn${boxSort === k ? ' yellow' : ''}" data-sort="${k}" aria-pressed="${boxSort === k}">${l}</button>`).join('')}</div>` : ''}
      ${state.box.length ? `<div class="team-grid">${boxView.map((m, i) => card(m, 'box', i)).join('')}</div>` : '<p class="hint" style="font-size:18px">Här hamnar Pokémon när laget är fullt.</p>'}
      <div class="adv-head"><h2>Märken</h2><span>${state.badges.length} av ${badgeTotal()}</span></div>
      <div class="badges-row">${landAreas().map((a) => `<span class="badge-slot${state.badges.includes(a.id) ? ' got' : ''}">${ICON.crown(state.badges.includes(a.id) ? '#C9A227' : '#C5CBDD', 30)}<span>${a.badge}</span></span>`).join('')}</div>`;
    $('#toMap', view).addEventListener('click', renderMap);
    view.querySelectorAll('[data-sort]').forEach((b) => b.addEventListener('click', () => {
      boxSort = b.dataset.sort; renderTeam();
      speak(`Lådan: ${BOX_SORTS.find(([k]) => k === boxSort)[1]}`);
    }));
    view.querySelectorAll('.tm-rest').forEach((el, i) => {
      const m = boxView[i];
      showRest(el, m);
      const read = el.closest('.tm').querySelector('[data-read-rest]');
      if (read) read.addEventListener('click', () => readRest(m));
    });
    view.querySelectorAll('[data-first]').forEach((b) => b.addEventListener('click', () => {
      const i = state.team.findIndex((m) => String(m.uid) === b.dataset.first);
      state.team.unshift(...state.team.splice(i, 1)); save(); renderTeam();
    }));
    view.querySelectorAll('[data-rest]').forEach((b) => b.addEventListener('click', () => {
      const i = state.team.findIndex((m) => String(m.uid) === b.dataset.rest);
      if (i < 0 || state.team.length < 2) return;
      const m = state.team.splice(i, 1)[0];
      if (m.hp < maxHp(m)) m.rest = { since: Date.now(), battles: 0 };
      state.box.push(m); save(); renderTeam();
      if (m.rest) readRest(m);
    }));
    view.querySelectorAll('[data-drink]').forEach((b) => b.addEventListener('click', () => {
      const m = state.team.find((x) => String(x.uid) === b.dataset.drink);
      if (!m || state.potions <= 0) return;
      state.potions--;
      m.hp = Math.min(maxHp(m), m.hp + 15 + m.lvl * 2);
      save(); renderTeam();
      const t = m.hp >= maxHp(m) ? `${name(m)} dricker och är helt pigg!` : `${name(m)} dricker och blir piggare!`; toast(t); speak(t);
    }));
    view.querySelectorAll('[data-join]').forEach((b) => b.addEventListener('click', () => {
      if (state.team.length >= 6) return;
      const i = state.box.findIndex((m) => String(m.uid) === b.dataset.join);
      if (i < 0) return;
      const m = state.box.splice(i, 1)[0], tired = m.hp < maxHp(m);
      state.team.push(finishRest(m)); save(); renderTeam();
      if (tired) {
        const t = m.hp === maxHp(m) ? `${name(m)} är helt pigg igen!` : `${name(m)} har ${m.hp} av ${maxHp(m)} liv.`;
        toast(t); speak(t);
      }
    }));
  };

  Object.assign(AV, {
    renderWild, startBattle, renderTeam, finishRest, lasQuestion
  });
})();
