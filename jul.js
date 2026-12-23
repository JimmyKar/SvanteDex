// Julafton: Morfar Anders kommer som tomte med en julklapp den 24 december.
// 1–23 december: nedräkning och ett paket man kan skaka. 25–31 december: en liten klapp under granen varje dag.
// Den stora klappen kan öppnas fram till 6 januari, om man inte hann på julafton.
// Sparas i svantedex-p<id>-jul: { <årtal>: { eve: true, got: { coins, item, pk }, days: ['2026-12-25', ...] } }. Standard {}.
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return;
  const { ME, PR, esc, speak, stopSpeaking, I, view, img, BY_ID, $, toast, markSeen, wordsHtml } = SD;
  const KEY = PR.key('jul');
  const rd = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? fb; } catch (e) { return fb; } };
  const wr = (k, v) => PR.saveJSON(k, v); // skriver aldrig över en skadad nyckel
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- Datum ----------
  const now = () => new Date();
  const dayStr = (d = now()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  // Julen räknas till det år julafton var, så att 1–6 januari hör till julen innan.
  const julYear = (d = now()) => d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear();
  const phase = (d = now()) => {
    const m = d.getMonth(), dd = d.getDate();
    if (m === 11 && dd < 24) return 'fore';
    if (m === 11 && dd === 24) return 'eve';
    if (m === 11 && dd > 24) return 'mellan';
    if (m === 0 && dd <= 6) return 'efter';
    return 'none';
  };
  const daysLeft = (d = now()) => 24 - d.getDate();

  // ---------- Sparat ----------
  const readAll = () => { const v = rd(KEY, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
  const readYear = () => {
    const y = readAll()[julYear()];
    const o = y && typeof y === 'object' ? y : {};
    return { eve: !!o.eve, got: o.got && typeof o.got === 'object' ? o.got : null, days: Array.isArray(o.days) ? o.days : [] };
  };
  const saveYear = (y) => { const all = readAll(); all[julYear()] = y; wr(KEY, all); };

  // ---------- Vad väntar? ----------
  const bigWaiting = () => ['eve', 'mellan', 'efter'].includes(phase()) && !readYear().eve;
  const smallWaiting = () => phase() === 'mellan' && !readYear().days.includes(dayStr());
  const waiting = () => (bigWaiting() ? 1 : 0) + (smallWaiting() ? 1 : 0);

  // ---------- Äventyret ----------
  const adv = () => { const a = rd(PR.key('adventure'), null); return a && a.v === 2 && Array.isArray(a.team) ? a : null; };
  const hasTeam = () => { const a = adv(); return !!(a && a.team.length && window.Aventyr && window.Aventyr.edit); };
  // Pokémon som passar till jul. Tomten väljer en som man inte har fångat än, om det går.
  const GIFT_PK = [124, 131, 133, 113, 143, 35, 37, 25, 39, 86, 91, 87];
  const giftPokemon = () => {
    const a = adv(), caught = new Set((a && a.caught) || []);
    const left = GIFT_PK.filter((id) => !caught.has(id));
    const id = left.length ? left[0] : pick(GIFT_PK);
    const lv = a.team.reduce((s, m) => s + (+m.lvl || 5), 0) / a.team.length;
    return { id, lvl: Math.max(5, Math.min(40, Math.round(lv))) };
  };
  const addPokemon = (id, lvl) => window.Aventyr.edit((st, h) => {
    const m = h.make(id, lvl);
    (st.team.length < 6 ? st.team : (st.box = st.box || [])).push(m);
    if (!st.caught.includes(id)) st.caught.push(id);
    return st.team.includes(m) ? 'team' : 'box';
  });

  // ---------- Bilder ----------
  const TOMTE = { skin: '#F6D2B8', hairStyle: 'kort', hair: '#D5D8E0', head: 'tomte', headColor: '#D62B2B', face: 'glasogon', shirt: '#D62B2B', pants: '#1D2342', neck: '#FFFFFF' };
  const GIFT_COL = [['#E8483B', '#FFE27A'], ['#3D8BEA', '#FFFFFF'], ['#5FAE48', '#E8483B'], ['#7B4FD6', '#FFE27A']];
  const giftSvg = (size = 120, col = GIFT_COL[0], open = false) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="${open ? '0 -24 100 124' : '0 0 100 100'}" style="overflow:visible">
    <rect x="14" y="44" width="72" height="50" rx="6" fill="${col[0]}"/><rect x="45" y="44" width="10" height="50" fill="${col[1]}"/>
    <g class="jul-lid"${open ? ' transform="translate(-10 -22) rotate(-20 50 38)"' : ''}><rect x="8" y="30" width="84" height="16" rx="5" fill="${col[0]}" stroke="rgba(0,0,0,.12)" stroke-width="2"/><rect x="45" y="30" width="10" height="16" fill="${col[1]}"/>
    <path d="M50 30c-8-14-26-14-22-4 3 6 14 6 22 4zM50 30c8-14 26-14 22-4-3 6-14 6-22 4z" fill="${col[1]}" stroke="rgba(0,0,0,.15)" stroke-width="2"/></g></svg>`;
  const tree = () => `<svg class="jul-tree" aria-hidden="true" viewBox="0 0 100 80"><path d="M50 6l12 14h-6l16 20h-8l18 24H18l18-24h-8l16-20h-6z" fill="#2F6E22"/>
    <rect x="44" y="64" width="12" height="14" fill="#6B4423"/><path d="M50 0l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#FFE27A"/>
    <circle cx="42" cy="30" r="3" fill="#E8483B"/><circle cx="58" cy="40" r="3" fill="#3D8BEA"/><circle cx="38" cy="52" r="3" fill="#FFE27A"/><circle cx="64" cy="56" r="3" fill="#E8483B"/><circle cx="50" cy="20" r="2.5" fill="#FFE27A"/></svg>`;
  const coin = (s = 30) => SD.coinIcon ? SD.coinIcon(s) : '';
  const snow = () => reduced() ? '' : `<div class="jul-snow" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<span style="left:${(i * 37) % 100}%;animation-delay:${(i * 0.7) % 6}s;animation-duration:${6 + (i % 5)}s"></span>`).join('')}</div>`;
  const confetti = () => reduced() ? '' : `<div class="jul-confetti" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<span style="left:${(i * 29) % 100}%;background:${['#E8483B', '#FFE27A', '#3D8BEA', '#5FAE48', '#E8679E'][i % 5]};animation-delay:${(i % 7) * 0.08}s"></span>`).join('')}</div>`;

  // ---------- Text som går att läsa upp ----------
  const talk = (text) => `<div class="jul-talk">${PR.avatar(TOMTE, 110)}<div class="jul-bubble"><p class="read-text">${wordsHtml(text)}</p>
    <button type="button" class="btn round" id="julRead" aria-label="Läs upp">${I.speaker}</button></div></div>`;
  const bindTalk = (text) => {
    const words = [...view.querySelectorAll('.jul-bubble .w')];
    const clear = () => words.forEach((w) => w.classList.remove('hl'));
    const b = $('#julRead', view);
    if (b) b.addEventListener('click', () => speak(text, { onWord: (ci) => { clear(); let c = null; for (const w of words) if (+w.dataset.i <= ci) c = w; c && c.classList.add('hl'); }, onEnd: clear }));
    words.forEach((w) => w.addEventListener('click', () => { clear(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
  };
  const bar = () => `<div class="bar"><a class="btn" href="#">${I.back}Hem</a><span></span></div>`;
  const others = () => { const l = rd('svantedex-profiles', {}); return (Array.isArray(l.list) ? l.list : []).filter((p) => String(p.id) !== String(PR.activeId())); };

  // ---------- Skärmar ----------
  const render = () => {
    stopSpeaking();
    const ph = phase();
    if (ph === 'none') return renderOff();
    if (ph === 'fore') return renderFore();
    if (bigWaiting()) return renderBig();
    return renderTree();
  };

  const renderOff = () => {
    const text = `Hej ${ME.name}! Julen är slut för i år. Tomten kommer tillbaka nästa jul.`;
    view.innerHTML = `${bar()}<section class="panel jul-box">${talk(text)}</section>`;
    bindTalk(text);
  };

  // 1–23 december: nedräkning och ett paket att skaka.
  const HINTS = ['Det prasslar i paketet!', 'Det låter som en stjärnboll.', 'Paketet är mjukt på ena sidan.', 'Något rör sig där inne!', 'Det klirrar som mynt.'];
  const renderFore = () => {
    const n = daysLeft(), text = n === 1
      ? `Hej ${ME.name}! I morgon är det julafton. Då kommer jag med en julklapp till dig. Du får skaka på paketet, men inte öppna det än!`
      : `Hej ${ME.name}! Det är ${n} dagar kvar till julafton. Då kommer jag med en julklapp till dig. Du får skaka på paketet, men inte öppna det än!`;
    view.innerHTML = `${bar()}${snow()}
      <section class="panel jul-box">
        <h1>${n === 1 ? 'Julafton i morgon!' : `${n} dagar kvar till julafton`}</h1>
        ${talk(text)}
        <button type="button" class="jul-gift" id="julShake" aria-label="Skaka på paketet">${giftSvg(150)}</button>
        <p class="jul-hint" id="julHint" aria-live="polite">Tryck på paketet för att skaka det.</p>
      </section>`;
    bindTalk(text);
    let last = -1;
    $('#julShake', view).addEventListener('click', (e) => {
      const g = e.currentTarget; g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake');
      let k; do { k = Math.floor(Math.random() * HINTS.length); } while (k === last && HINTS.length > 1); last = k;
      $('#julHint', view).textContent = HINTS[k]; speak(HINTS[k]);
    });
  };

  // Julafton (eller senare om man inte hann): den stora klappen.
  const renderBig = () => {
    const late = phase() !== 'eve';
    const text = late
      ? `God jul, ${ME.name}! Jag var här på julafton, men du sov nog. Din julklapp ligger kvar under granen. Tryck på paketet tre gånger för att öppna det!`
      : `God jul, ${ME.name}! Det är jag, Morfar, fast i dag är jag tomte. Här är en julklapp till dig. Tryck på paketet tre gånger för att öppna det!`;
    view.innerHTML = `${bar()}${snow()}
      <section class="panel jul-box">
        <h1>${late ? 'Din julklapp väntar!' : 'God jul!'}</h1>
        ${talk(text)}
        <button type="button" class="jul-gift big" id="julOpen" aria-label="Öppna julklappen">${giftSvg(180)}</button>
        <p class="jul-hint" id="julHint" aria-live="polite">Tryck tre gånger!</p>
      </section>`;
    bindTalk(text);
    let taps = 0;
    $('#julOpen', view).addEventListener('click', (e) => {
      const g = e.currentTarget;
      taps += 1;
      if (taps < 3) { g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake'); $('#julHint', view).textContent = taps === 1 ? 'Två gånger till!' : 'En gång till!'; return; }
      g.disabled = true;
      openBig();
    });
  };

  const openBig = () => {
    const y = readYear();
    if (y.eve) return renderTree(); // redan öppnad, till exempel i en annan flik
    // Klappen öppnas bara om det går att spara, annars kan den försvinna eller ges flera gånger (v110).
    if (!PR.canSave(KEY)) { notNow(); return; }
    const got = { coins: 100, item: 'r-tomteluva', pk: null };
    const g = hasTeam() ? giftPokemon() : null, where = g && addPokemon(g.id, g.lvl);
    if (g && !where) { notNow(); return; } // äventyret är pausat eller låst
    PR.earn(got.coins, 'adv');
    PR.buy(got.item);
    if (g) {
      got.pk = { id: g.id, lvl: g.lvl, where };
      markSeen(g.id);
    } else { PR.earn(50, 'adv'); got.coins += 50; }
    y.eve = true; y.got = got; saveYear(y);
    showBig(got);
  };

  const notNow = () => {
    const t = 'Klappen går inte att öppna just nu. Den ligger kvar! Stäng spelet och öppna det igen, eller be en vuxen om hjälp.';
    const h = $('#julHint', view); if (h) h.textContent = t; else toast(t);
    speak(t);
  };

  const showBig = (got) => {
    const pk = got.pk && BY_ID.get(got.pk.id);
    const sib = others()[0];
    const text = `${pk ? `En ${pk.name}! Den ${got.pk.where === 'team' ? 'är med i ditt lag' : 'väntar i din låda'} i äventyret. ` : ''}Och en tomteluva till dig, och ${got.coins} mynt. God jul, ${ME.name}!${sib ? ` Glöm inte att säga god jul till ${sib.name}.` : ''}`;
    view.innerHTML = `${bar()}${confetti()}
      <section class="panel jul-box">
        <h1>Hurra, en julklapp!</h1>
        <div class="jul-open">${giftSvg(120, GIFT_COL[0], true)}</div>
        <div class="jul-prizes">
          ${pk ? `<div class="jul-prize"><img src="${img(pk.id)}" alt=""><b>${esc(pk.name)}</b><span>Nivå ${got.pk.lvl}</span></div>` : ''}
          <div class="jul-prize">${PR.avatar(Object.assign({}, ME.look, { head: 'tomte', headColor: '#D62B2B', headEmblem: null }), 70)}<b>Tomteluva</b><span>Finns i garderoben</span></div>
          <div class="jul-prize">${coin(56)}<b>${got.coins} mynt</b><span>Till byn</span></div>
        </div>
        ${talk(text)}
        <div class="jul-btns"><a class="btn" href="#byn">Prova luvan i garderoben</a><button type="button" class="btn yellow big" id="julDone">Tack, Morfar!</button></div>
      </section>`;
    bindTalk(text);
    speak(text);
    $('#julDone', view).addEventListener('click', render);
  };

  // 25–31 december: en liten klapp under granen varje dag.
  const SMALL = [
    ['coins', 20, '20 mynt'],
    ['balls', 3, 'tre stjärnbollar'],
    ['potions', 2, 'två drycker'],
    ['coins', 20, '20 mynt'],
    ['balls', 3, 'tre stjärnbollar'],
    ['potions', 2, 'två drycker'],
    ['coins', 30, '30 mynt']
  ];
  const smallToday = () => SMALL[Math.max(0, Math.min(6, now().getDate() - 25))];
  const renderTree = (opened) => {
    const y = readYear(), ph = phase(), can = smallWaiting();
    const text = opened ? `Du fick ${opened}! Kom tillbaka i morgon, då ligger det en ny klapp under granen.`
      : can ? `Hej ${ME.name}! Det ligger en liten klapp under granen. Tryck på den!`
      : ph === 'mellan' ? (now().getDate() === 31 ? `Gott nytt år, ${ME.name}! Nu är alla klappar öppnade.` : `Hej ${ME.name}! Du har öppnat dagens klapp. Kom tillbaka i morgon!`)
      : `Hej ${ME.name}! Hoppas du har haft en fin jul. Tomten kommer tillbaka nästa år.`;
    const pk = y.got && y.got.pk && BY_ID.get(y.got.pk.id);
    view.innerHTML = `${bar()}${opened ? confetti() : snow()}
      <section class="panel jul-box">
        <h1>Under granen</h1>
        <div class="jul-under">${tree()}
          ${can ? `<button type="button" class="jul-gift small" id="julSmall" aria-label="Öppna dagens klapp">${giftSvg(90, GIFT_COL[(now().getDate() - 25) % GIFT_COL.length])}</button>` : ''}
        </div>
        ${talk(text)}
        ${pk ? `<p class="hint jul-note">På julafton fick du ${esc(pk.name)}, en tomteluva och ${y.got.coins} mynt.</p>` : ''}
      </section>`;
    bindTalk(text);
    if (opened) speak(text);
    if (can) $('#julSmall', view).addEventListener('click', (e) => { e.currentTarget.disabled = true; openSmall(); });
  };

  const openSmall = () => {
    const y = readYear();
    if (y.days.includes(dayStr())) return renderTree();
    if (!PR.canSave(KEY)) { toast('Klappen går inte att öppna just nu. Be en vuxen om hjälp.'); return; }
    let [kind, n, label] = smallToday();
    if (kind !== 'coins' && !hasTeam()) { kind = 'coins'; n = 15; label = '15 mynt'; }
    if (kind === 'coins') PR.earn(n, 'adv');
    else if (!window.Aventyr.edit((st) => { st[kind] = (+st[kind] || 0) + n; return true; })) { toast('Klappen går inte att öppna just nu. Den ligger kvar!'); return; }
    y.days = y.days.concat([dayStr()]); saveYear(y);
    renderTree(label);
  };

  // Knappen på startsidan. Syns 1 december–6 januari.
  const home = (btn) => {
    if (!btn) return;
    const ph = phase(), n = waiting();
    btn.hidden = ph === 'none';
    if (btn.hidden) return;
    const label = $('.jul-label', btn), dot = $('.sy-dot', btn);
    if (label) label.textContent = ph === 'fore' ? (daysLeft() === 1 ? 'Julafton i morgon' : `Jul om ${daysLeft()} dagar`) : n ? 'Julklapp!' : 'Granen';
    if (dot) { dot.textContent = n; dot.hidden = n === 0; }
  };

  window.Jul = { render, waiting, home, giftSvg, phase };
  home(document.getElementById('julBtn'));
  if (location.hash === '#jul') render();
})();
