// Tillsammans: brevlåda, gemensamt veckouppdrag och byte av Pokémon mellan tränarna på iPaden.
// Allt fungerar fast man spelar vid olika tillfällen.
// Sparas i svantedex-p<id>-syskon: { offer: { uid, id, lvl, to, day } | null, inbox: [...], sent: antal, recv: antal mottagna byten }
// och i svantedex-uppdrag (gemensam för iPaden): { week, kind, target, base: { pid: tal }, claimed: [pid] }
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return;
  const { ME, PR, esc, speak, stopSpeaking, I, view, img, tint, BY_ID, $, toast } = SD;
  const MYID = String(PR.activeId());
  const keyOf = (pid, name) => `svantedex-p${pid}-${name}`;
  const rd = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? fb; } catch (e) { return fb; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const profiles = () => { const l = rd('svantedex-profiles', {}); return Array.isArray(l.list) ? l.list : []; };
  const others = () => profiles().filter((p) => String(p.id) !== MYID);
  const profOf = (pid) => profiles().find((p) => String(p.id) === String(pid));

  const readSy = (pid) => {
    const s = rd(keyOf(pid, 'syskon'), {});
    const o = s && typeof s === 'object' ? s : {};
    return { offer: o.offer && typeof o.offer === 'object' ? o.offer : null, inbox: Array.isArray(o.inbox) ? o.inbox : [], sent: +o.sent || 0, recv: +o.recv || 0 };
  };
  const saveSy = (pid, s) => wr(keyOf(pid, 'syskon'), s);
  const post = (pid, msg) => { const s = readSy(pid); s.inbox = s.inbox.concat([{ ...msg, from: ME.name, fromId: MYID, day: today() }]).slice(-30); saveSy(pid, s); };
  const countSent = () => { const s = readSy(MYID); s.sent += 1; saveSy(MYID, s); };

  const advOf = (pid) => { const a = rd(keyOf(pid, 'adventure'), null); return a && a.v === 2 && Array.isArray(a.team) ? a : null; };
  const monsOf = (a) => a ? [...a.team.map((m) => ({ m, where: 'team' })), ...(a.box || []).map((m) => ({ m, where: 'box' }))].filter((x) => BY_ID.has(x.m.id)) : [];
  const pname = (id) => BY_ID.get(id).name;
  // Bytesutveckling, som i riktiga Pokémon: de här utvecklas när de byts.
  const TRADE_EVO = { 64: 65, 67: 68, 75: 76, 93: 94 };

  // ---------- Gemensamt uppdrag ----------
  const MKEY = 'svantedex-uppdrag';
  const weekId = () => { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const weekNo = () => Math.floor((Date.now() / 86400000 + 3) / 7);
  const storyTotal = () => { const B = window.Berattelser; return B && Array.isArray(B.STORIES) ? B.STORIES.filter((s) => !s.season).length + 5 : 0; };
  const readCount = (pid) => { const l = rd(keyOf(pid, 'stories'), []); const c = rd(keyOf(pid, 'chapters'), {}); return (Array.isArray(l) ? l.length : 0) + ((c && c.resa && +c.resa.n) || 0); };
  const KINDS = {
    fanga: { goal: 20, text: (n) => `Fånga ${n} Pokémon tillsammans`, unit: 'fångade',
      metric: (pid) => { const a = advOf(pid); return a ? Math.max(0, (+a.uid || 1) - 1 - readSy(pid).recv) : 0; } },
    fiska: { goal: 12, text: (n) => `Fiska upp ${n} fiskar tillsammans`, unit: 'fiskar',
      metric: (pid) => { const a = advOf(pid); return a && a.extra && a.extra.fish ? +a.extra.fish.n || 0 : 0; } },
    lasa: { goal: 4, text: (n) => `Läs ${n} sagor eller kapitel tillsammans`, unit: 'lästa',
      metric: readCount, ok: () => profiles().reduce((s, p) => s + Math.max(0, storyTotal() - readCount(p.id)), 0) >= 4 },
    snall: { goal: 6, text: (n) => `Skicka ${n} brev eller presenter till varandra`, unit: 'skickade',
      metric: (pid) => readSy(pid).sent }
  };
  const ORDER = ['fanga', 'fiska', 'lasa', 'snall'];
  const REWARD = 40;
  const mission = () => {
    let m = rd(MKEY, null);
    if (!m || typeof m !== 'object' || m.week !== weekId() || !KINDS[m.kind]) {
      let i = weekNo() % ORDER.length, kind = ORDER[i];
      for (let t = 0; t < ORDER.length; t++) { kind = ORDER[(i + t) % ORDER.length]; if (!KINDS[kind].ok || KINDS[kind].ok()) break; }
      m = { week: weekId(), kind, target: KINDS[kind].goal, base: {}, claimed: [] };
    }
    m.base = m.base && typeof m.base === 'object' ? m.base : {};
    m.claimed = Array.isArray(m.claimed) ? m.claimed : [];
    let changed = false;
    profiles().forEach((p) => { if (m.base[p.id] === undefined) { m.base[p.id] = KINDS[m.kind].metric(p.id); changed = true; } });
    if (changed || rd(MKEY, {}).week !== m.week) wr(MKEY, m);
    const parts = profiles().map((p) => ({ p, n: Math.max(0, KINDS[m.kind].metric(p.id) - m.base[p.id]) }));
    const sum = parts.reduce((s, x) => s + x.n, 0);
    return { m, parts, sum, done: sum >= m.target };
  };

  // ---------- Saker som går att ge bort ----------
  const giftable = (toId) => {
    const w = PR.wallet(), theirs = rd(keyOf(toId, 'wallet'), {}), tOwned = Array.isArray(theirs.owned) ? theirs.owned : [];
    return w.owned.map((id) => PR.ITEM[id]).filter((it) => it && it.price > 0 && !it.reward && !['hem', 'tapet', 'golv'].includes(it.slot)
      && !PR.isOn(ME.look || {}, it) && !tOwned.includes(it.id));
  };

  // ---------- Hur mycket som väntar (för pricken på startsidan) ----------
  const waiting = () => {
    if (others().length === 0) return 0;
    const mine = readSy(MYID).inbox.length;
    const offers = others().filter((p) => { const o = readSy(p.id).offer; return o && String(o.to) === MYID; }).length;
    let mis = 0; try { const x = mission(); mis = x.done && !x.m.claimed.includes(MYID) ? 1 : 0; } catch (e) {}
    return mine + offers + mis;
  };
  const updateDot = () => {
    const b = document.getElementById('tillBtn');
    if (!b) return;
    b.hidden = others().length === 0;
    const n = waiting(), dot = b.querySelector('.sy-dot');
    if (dot) { dot.textContent = n; dot.hidden = n === 0; }
  };

  // ---------- Sidan ----------
  let mode = 'main', sendTo = null, tradeFor = null;
  const bar = (back) => `<div class="bar">${back ? `<button type="button" class="btn" id="syBack">${I.back}Tillsammans</button>` : `<a class="btn" href="#">${I.back}Hem</a>`}
    <a class="btn" href="#byn">${SD.coinIcon(24)}${PR.wallet().coins} mynt</a></div>`;
  const monBtn = ({ m }, attr) => `<button type="button" class="sy-mon" ${attr}="${m.uid}" style="background:${tint(BY_ID.get(m.id).types[0], 30)}">
    <img src="${img(m.id)}" alt=""><b>${esc(pname(m.id))}</b><span>Nivå ${m.lvl}</span></button>`;

  const render = () => {
    stopSpeaking();
    if (mode === 'send') return renderSend();
    if (mode === 'offer') return renderOffer();
    if (mode === 'trade') return renderTrade();
    const os = others();
    if (!os.length) {
      view.innerHTML = `${bar()}<div class="panel sy-box"><h1>Tillsammans</h1><p>Här kan tränare på samma iPad skicka brev och presenter, byta Pokémon och göra uppdrag tillsammans.</p><p>Det finns bara en tränare än. Skapa en tränare till för att börja.</p></div>`;
      return;
    }
    const sy = readSy(MYID);
    const mine = monsOf(advOf(MYID));
    const offersToMe = os.map((p) => ({ p, o: readSy(p.id).offer })).filter(({ o }) => o && String(o.to) === MYID);
    const myOffer = sy.offer;
    const X = mission(), K = KINDS[X.m.kind], pct = Math.min(100, X.sum / X.m.target * 100);
    const COL = ['#3D8BEA', '#E8483B', '#5FAE48', '#F7A23B', '#7B4FD6', '#E8679E'];
    view.innerHTML = `${bar()}
      <div class="sy-head"><h1>Tillsammans</h1><button type="button" class="btn round" id="syRead" aria-label="Läs upp">${I.speaker}</button></div>

      <section class="panel sy-box">
        <h2>Brevlådan</h2>
        ${sy.inbox.length ? `<ul class="sy-inbox">${sy.inbox.map((x, i) => `<li class="sy-letter">
            <div><b>Från ${esc(x.from)}</b>
            <p>${x.k === 'coins' ? `${x.n} mynt!` : x.k === 'item' ? `En present: ${esc((PR.ITEM[x.item] || {}).name || 'en sak')}!` : x.k === 'trade' ? esc(x.text) : esc(x.text || '')}</p></div>
            <button type="button" class="btn yellow" data-open="${i}">${x.k === 'letter' || x.k === 'trade' ? 'Läst' : 'Ta emot'}</button></li>`).join('')}</ul>`
          : '<p class="hint">Brevlådan är tom.</p>'}
        <div class="sy-row">${os.map((p) => `<button type="button" class="btn" data-send="${esc(String(p.id))}">${PR.face(p.look, 30)}Skicka till ${esc(p.name)}</button>`).join('')}</div>
      </section>

      <section class="panel sy-box">
        <h2>Veckans uppdrag</h2>
        <p class="sy-goal">${K.text(X.m.target)}</p>
        <div class="sy-bar" role="img" aria-label="${X.sum} av ${X.m.target}">${X.parts.map((x, i) => `<span style="width:${Math.min(100, x.n / X.m.target * 100)}%;background:${COL[i % COL.length]}"></span>`).join('')}</div>
        <p class="sy-parts">${X.parts.map((x, i) => `<span><i style="background:${COL[i % COL.length]}"></i>${esc(x.p.name)}: ${x.n}</span>`).join('')} <b>Tillsammans: ${Math.min(X.sum, X.m.target)} av ${X.m.target}</b></p>
        ${X.done ? (X.m.claimed.includes(MYID) ? '<p class="hint">Klart! Du har fått din belöning. Ett nytt uppdrag kommer på måndag.</p>'
          : `<button type="button" class="btn yellow big" id="claim">Hämta ${REWARD} mynt!</button>`) : `<p class="hint">Alla får ${REWARD} mynt när ni klarar det. ${pct >= 50 ? 'Mer än halvvägs!' : ''}</p>`}
      </section>

      <section class="panel sy-box">
        <h2>Byt Pokémon</h2>
        ${offersToMe.map(({ p, o }) => `<div class="sy-offer">
            <img src="${img(o.id)}" alt="">
            <p><b>${esc(p.name)}</b> vill byta bort <b>${esc(pname(o.id))}</b> (nivå ${o.lvl}).${TRADE_EVO[o.id] ? ' Det kanske händer något när den byts!' : ''}</p>
            <button type="button" class="btn yellow" data-trade="${esc(String(p.id))}">Välj vad du ger</button></div>`).join('')}
        ${myOffer ? `<div class="sy-offer mine"><img src="${img(myOffer.id)}" alt=""><p>Du vill byta bort <b>${esc(pname(myOffer.id))}</b>. Nu väntar du på att ${esc((profOf(myOffer.to) || {}).name || 'någon')} väljer.</p>
            <button type="button" class="btn" id="unoffer">Ångra</button></div>`
          : mine.length >= 2 ? `<p class="hint">Lägg upp en Pokémon. Nästa gång ditt syskon spelar får hen välja vad hen vill ge dig.</p>
            <div class="sy-row">${os.map((p) => `<button type="button" class="btn" data-offer="${esc(String(p.id))}">${PR.face(p.look, 30)}Byt med ${esc(p.name)}</button>`).join('')}</div>`
          : '<p class="hint">Du behöver minst två Pokémon i äventyret för att byta.</p>'}
      </section>`;

    $('#syRead', view).addEventListener('click', () => speak(`Tillsammans. ${sy.inbox.length ? `Du har ${sy.inbox.length} saker i brevlådan.` : 'Brevlådan är tom.'} Veckans uppdrag: ${K.text(X.m.target)}. Ni har ${Math.min(X.sum, X.m.target)} av ${X.m.target}.`));
    view.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => openMail(+b.dataset.open)));
    view.querySelectorAll('[data-send]').forEach((b) => b.addEventListener('click', () => { sendTo = b.dataset.send; mode = 'send'; render(); }));
    view.querySelectorAll('[data-offer]').forEach((b) => b.addEventListener('click', () => { sendTo = b.dataset.offer; mode = 'offer'; render(); }));
    view.querySelectorAll('[data-trade]').forEach((b) => b.addEventListener('click', () => { tradeFor = b.dataset.trade; mode = 'trade'; render(); }));
    if ($('#unoffer', view)) $('#unoffer', view).addEventListener('click', () => { const s = readSy(MYID); s.offer = null; saveSy(MYID, s); render(); });
    if ($('#claim', view)) $('#claim', view).addEventListener('click', () => {
      const x = mission();
      if (!x.done || x.m.claimed.includes(MYID)) return;
      x.m.claimed.push(MYID); wr(MKEY, x.m);
      const c = SD.earn(REWARD, 'adv');
      const t = `Bra jobbat tillsammans! Du fick ${c} mynt.`; toast(t); speak(t); pop(); render();
    });
    updateDot();
  };
  const pop = () => { const e = document.createElement('span'); e.className = 'coinpop'; e.hidden = true; document.body.appendChild(e); setTimeout(() => e.remove(), 500); };

  const openMail = (i) => {
    const s = readSy(MYID), x = s.inbox[i];
    if (!x) return;
    s.inbox.splice(i, 1); saveSy(MYID, s);
    let t = '';
    if (x.k === 'coins') { const c = SD.earn(+x.n || 0, 'adv'); t = `${x.from} skickade ${c} mynt till dig!`; pop(); }
    else if (x.k === 'item') {
      const w = PR.wallet();
      if (PR.ITEM[x.item] && !w.owned.includes(x.item)) { w.owned.push(x.item); try { localStorage.setItem(PR.key('wallet'), JSON.stringify(w)); } catch (e) {} }
      t = `${x.from} gav dig ${(PR.ITEM[x.item] || {}).name || 'en sak'}! Den finns i garderoben.`;
    } else t = x.text || '';
    toast(t); speak(x.k === 'letter' ? `${x.from} skriver: ${t}` : t);
    render();
  };

  // Skicka mynt, ett brev eller en sak
  const QUICK = ['Du är bäst!', 'Lycka till med äventyret!', 'Kom och fiska med mig!', 'Tack för presenten!', 'Kram!', 'Jag har fångat en ny Pokémon!'];
  const renderSend = () => {
    const to = profOf(sendTo);
    if (!to) { mode = 'main'; return render(); }
    const coins = PR.wallet().coins, gifts = giftable(sendTo);
    view.innerHTML = `${bar(true)}
      <div class="sy-head"><h1>Skicka till ${esc(to.name)}</h1></div>
      <section class="panel sy-box"><h2>Brev</h2>
        <div class="sy-row">${QUICK.map((q) => `<button type="button" class="btn" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
        <label class="sy-write"><span>Eller skriv själv:</span><input id="syText" maxlength="80" autocomplete="off" placeholder="Skriv här"></label>
        <button type="button" class="btn yellow" id="sendLetter">Skicka brevet</button></section>
      <section class="panel sy-box"><h2>Mynt</h2><p class="hint">Du har ${coins} mynt.</p>
        <div class="sy-row">${[5, 10, 20].map((n) => `<button type="button" class="btn" data-coins="${n}" ${coins < n ? 'disabled' : ''}>${SD.coinIcon(22)}${n} mynt</button>`).join('')}</div></section>
      <section class="panel sy-box"><h2>Ge en sak</h2>
        ${gifts.length ? `<p class="hint">Saken blir ${esc(PR.genitive(to.name))}. Du har den inte kvar sen.</p><div class="sy-row">${gifts.map((it) => `<button type="button" class="btn" data-gift="${esc(it.id)}">${esc(it.name)}</button>`).join('')}</div>`
          : `<p class="hint">Du har inga kläder att ge bort just nu. Kläder du har på dig går inte att ge bort.</p>`}</section>`;
    $('#syBack', view).addEventListener('click', () => { mode = 'main'; render(); });
    view.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => { $('#syText', view).value = b.dataset.q; speak(b.dataset.q); }));
    $('#sendLetter', view).addEventListener('click', () => {
      const text = $('#syText', view).value.trim().slice(0, 80);
      if (!text) { toast('Välj eller skriv något först.'); return; }
      post(sendTo, { k: 'letter', text }); countSent();
      done(`Brevet är skickat! ${to.name} ser det nästa gång.`);
    });
    view.querySelectorAll('[data-coins]').forEach((b) => b.addEventListener('click', () => {
      const n = +b.dataset.coins;
      if (!PR.spend(n)) return;
      post(sendTo, { k: 'coins', n }); countSent();
      done(`Du skickade ${n} mynt till ${to.name}!`);
    }));
    view.querySelectorAll('[data-gift]').forEach((b) => b.addEventListener('click', () => {
      const it = PR.ITEM[b.dataset.gift];
      if (!it || !confirm(`Vill du ge ${it.name} till ${to.name}?`)) return;
      const w = PR.wallet(), i = w.owned.indexOf(it.id);
      if (i < 0) return;
      w.owned.splice(i, 1);
      try { localStorage.setItem(PR.key('wallet'), JSON.stringify(w)); } catch (e) {}
      post(sendTo, { k: 'item', item: it.id }); countSent();
      done(`Du gav ${it.name} till ${to.name}!`);
    }));
  };
  const done = (t) => { toast(t); speak(t); mode = 'main'; render(); };

  // Lägga upp en Pokémon för byte
  const renderOffer = () => {
    const to = profOf(sendTo), mine = monsOf(advOf(MYID));
    if (!to || mine.length < 2) { mode = 'main'; return render(); }
    view.innerHTML = `${bar(true)}<div class="sy-head"><h1>Vilken vill du byta bort?</h1></div>
      <p class="sy-intro">${esc(to.name)} får se den nästa gång och väljer vad du får tillbaka. Du har kvar den tills bytet är klart.</p>
      <div class="sy-grid">${mine.map((x) => monBtn(x, 'data-pick')).join('')}</div>`;
    $('#syBack', view).addEventListener('click', () => { mode = 'main'; render(); });
    view.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
      const x = mine.find((y) => String(y.m.uid) === b.dataset.pick);
      const s = readSy(MYID);
      s.offer = { uid: x.m.uid, id: x.m.id, lvl: x.m.lvl, to: sendTo, day: today() };
      saveSy(MYID, s);
      done(`${pname(x.m.id)} väntar på ${to.name}. Bytet blir klart när ${to.name} har valt.`);
    }));
  };

  // Ta bort en Pokémon ur huset om den inte finns kvar
  const leaveHouse = (pid, uid) => {
    const k = keyOf(pid, 'house'), h = rd(k, null);
    if (!h || typeof h !== 'object') return;
    if (Array.isArray(h.pets)) h.pets = h.pets.filter((u) => u !== uid);
    if (h.garden && Array.isArray(h.garden.pets)) h.garden.pets = h.garden.pets.filter((u) => u !== uid);
    wr(k, h);
  };

  // Välja vad man ger tillbaka, och göra bytet
  const renderTrade = () => {
    const from = profOf(tradeFor), o = from && readSy(tradeFor).offer;
    const mine = monsOf(advOf(MYID));
    if (!o || String(o.to) !== MYID) { mode = 'main'; return render(); }
    view.innerHTML = `${bar(true)}<div class="sy-head"><h1>Byt med ${esc(from.name)}</h1></div>
      <div class="sy-offer"><img src="${img(o.id)}" alt=""><p>Du får <b>${esc(pname(o.id))}</b> (nivå ${o.lvl}). Vad vill du ge ${esc(from.name)}?</p></div>
      ${mine.length >= 2 ? `<div class="sy-grid">${mine.map((x) => monBtn(x, 'data-give')).join('')}</div>` : '<p class="sy-intro">Du behöver minst två Pokémon för att byta. Fånga fler i äventyret!</p>'}
      <div class="sy-row"><button type="button" class="btn" id="noTrade">Nej tack</button></div>`;
    $('#syBack', view).addEventListener('click', () => { mode = 'main'; render(); });
    $('#noTrade', view).addEventListener('click', () => {
      if (!confirm(`Vill du säga nej till bytet? ${from.name} får behålla ${pname(o.id)}.`)) return;
      const s = readSy(tradeFor); s.offer = null; saveSy(tradeFor, s);
      post(tradeFor, { k: 'trade', text: `${ME.name} ville inte byta just nu. Du har kvar ${pname(o.id)}.` });
      done('Okej! Inget byte den här gången.');
    });
    view.querySelectorAll('[data-give]').forEach((b) => b.addEventListener('click', () => {
      const give = mine.find((y) => String(y.m.uid) === b.dataset.give);
      if (!give || !confirm(`Vill du ge ${pname(give.m.id)} och få ${pname(o.id)}?`)) return;
      doTrade(tradeFor, give.m.uid);
    }));
  };

  const doTrade = (fromId, giveUid) => {
    const fs = readSy(fromId), o = fs.offer, from = profOf(fromId);
    const fa = advOf(fromId);
    if (!o || !fa || !window.Aventyr || !window.Aventyr.edit || !window.Aventyr.finishRest) { mode = 'main'; return render(); }
    // Hitta syskonets Pokémon (den kan ha utvecklats sedan den lades upp)
    let got = null;
    for (const list of [fa.team, fa.box || []]) { const i = list.findIndex((m) => m.uid === o.uid); if (i >= 0) { got = list.splice(i, 1)[0]; break; } }
    if (!got || !BY_ID.has(got.id)) { fs.offer = null; saveSy(fromId, fs); toast('Den Pokémon finns inte längre. Bytet blev inte av.'); mode = 'main'; return render(); }
    // Min Pokémon som jag ger
    const mine = window.Aventyr.edit((st) => {
      for (const list of [st.team, st.box]) { const i = list.findIndex((m) => m.uid === giveUid); if (i >= 0) return list.splice(i, 1)[0]; }
      return null;
    });
    if (!mine) { mode = 'main'; return render(); }
    const evoMine = TRADE_EVO[mine.id], evoGot = TRADE_EVO[got.id];
    const maxHp = window.Aventyr.maxHp;
    // Syskonet får min Pokémon
    const toThem = { uid: fa.uid || 1, id: evoMine || mine.id, lvl: mine.lvl, xp: mine.xp || 0, hp: 0 };
    fa.uid = (fa.uid || 1) + 1; toThem.hp = maxHp(toThem);
    if (!fa.team.length && fa.box?.length) fa.team.push(window.Aventyr.finishRest(fa.box.shift()));
    fa.team = fa.team.filter(Boolean);
    (fa.team.length < 6 ? fa.team : (fa.box = fa.box || [])).push(toThem);
    fa.caught = Array.isArray(fa.caught) ? fa.caught : [];
    [mine.id, toThem.id].forEach((id) => { if (!fa.caught.includes(id)) fa.caught.push(id); });
    wr(keyOf(fromId, 'adventure'), fa);
    const seenK = keyOf(fromId, 'seen'), seen = rd(seenK, []);
    if (Array.isArray(seen)) { [mine.id, toThem.id].forEach((id) => { if (!seen.includes(id)) seen.push(id); }); wr(seenK, seen); }
    leaveHouse(fromId, got.uid);
    fs.offer = null; fs.recv += 1; saveSy(fromId, fs);
    post(fromId, { k: 'trade', text: `Bytet är klart! Du gav ${pname(got.id)} och fick ${pname(mine.id)}${evoMine ? `. Den utvecklades till ${pname(evoMine)} när den byttes!` : '.'}` });
    // Jag får syskonets Pokémon
    let newId = evoGot || got.id;
    window.Aventyr.edit((st, h) => {
      const m = h.make(newId, got.lvl); m.xp = got.xp || 0;
      if (!st.team.length && st.box.length) st.team.push(window.Aventyr.finishRest(st.box.shift()));
      st.team = st.team.filter(Boolean);
      (st.team.length < 6 ? st.team : st.box).push(m);
      [got.id, newId].forEach((id) => { if (!st.caught.includes(id)) st.caught.push(id); });
    });
    [got.id, newId].forEach((id) => SD.markSeen(id));
    leaveHouse(MYID, giveUid);
    const me = readSy(MYID); me.recv += 1; if (me.offer && me.offer.uid === giveUid) me.offer = null; saveSy(MYID, me);
    mode = 'main';
    showTrade(got.id, newId, from ? from.name : '');
  };

  const showTrade = (id, newId, name) => {
    const t = newId !== id ? `Du fick ${pname(id)} av ${name}! Oj, den utvecklades till ${pname(newId)} när den byttes!` : `Du fick ${pname(id)} av ${name}! Den finns nu i ditt lag.`;
    view.innerHTML = `${bar(true)}<div class="panel sy-box sy-done">
      <img class="caught" src="${img(newId)}" alt="">
      <h1>Bytet är klart!</h1><p>${esc(t)}</p>
      <div class="sy-row"><a class="btn yellow" href="#aventyr">Till äventyret</a><button type="button" class="btn" id="syOk">Tillbaka</button></div></div>`;
    $('#syBack', view).addEventListener('click', render);
    $('#syOk', view).addEventListener('click', render);
    speak(t);
  };

  const open = () => { mode = 'main'; render(); };
  window.Syskon = { render: open, waiting, mission };
  updateDot();
  if (location.hash === '#tillsammans') open();
})();
