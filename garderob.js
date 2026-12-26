// Garderoben: Färgverkstaden (färga om kläder man har), Rita (ett eget märke på tröjan) och Outfits (spara hela klädbyten).
// Visas som flikar i byn.js. Sparas i svantedex-p<id>-garderob, se PR.garderob i tranare.js. Det man har på sig ligger som förut i
// tränarens utseende (look), så att egna färger och märken syns överallt i spelet, även för syskonet.
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return;
  const { ME, PR, esc, speak, view, $, I } = SD;
  const N = PR.PSIZE, KEY = () => PR.key('garderob');
  const save = (g) => PR.saveJSON(KEY(), g);
  const uid = (l) => l.reduce((m, x) => Math.max(m, +x.id || 0), 0) + 1;
  const coin = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#F6C443" stroke="#B8861B" stroke-width="2"/></svg>';

  // ---------- Färgverkstaden ----------
  const FARGER = [['Svart', '#2B2B2B'], ['Grå', '#9AA3B5'], ['Vit', '#FFFFFF'], ['Röd', '#E8483B'], ['Vinröd', '#8E2440'], ['Orange', '#F28C28'], ['Gul', '#FFC93C'], ['Limegrön', '#A6D13B'], ['Grön', '#3FA34D'], ['Mörkgrön', '#1F5F46'],
    ['Turkos', '#2EC4B6'], ['Ljusblå', '#9FD6F5'], ['Blå', '#3D8BEA'], ['Mörkblå', '#1D2F6F'], ['Lila', '#7B4FD6'], ['Ljuslila', '#C9B6FF'], ['Rosa', '#F08CB8'], ['Cerise', '#D9267A'], ['Beige', '#E6CFA8'], ['Brun', '#7A4E27']];
  const DELAR = [['head', 'Huvudet'], ['hair', 'Håret'], ['shirt', 'Tröjan'], ['pants', 'Byxorna'], ['feet', 'Skorna'], ['neck', 'Halsduken'], ['back', 'Ryggen'], ['hand', 'Det i handen']];
  const canDye = (look, slot) => slot === 'head' ? !!look.head && !!look.headColor && !['krans', 'blomkrans'].includes(look.head) : slot === 'back' ? !!look.back && look.backType !== 'regnbage' : slot === 'neck' ? !!look.neck : slot === 'feet' ? !!look.feetColor : slot === 'hand' ? !!look.handColor : slot === 'pants' ? look.shirtStyle !== 'drakt' : true;
  // Saken man har på sig i en viss plats. En sak som redan är färgad går före en annan med samma utseende.
  const worn = (look, slot, g) => {
    const l = PR.ITEMS.filter((it) => it.slot === slot && PR.owns(it.id) && it.set && PR.isOn(look, PR.dyed(it, g)));
    return l.find((it) => g.farg[it.id]) || l[0] || null;
  };
  // Hårfärgen hör till figuren och inte till en sak, så den sparas bara i utseendet.
  const colorKey = (del) => (del === 'hair' ? 'hair' : PR.COLOR_KEY[del]);
  const LABEL = (s, l) => (s === 'shirt' && ['klanning', 'prinsess'].includes(ME.look.shirtStyle) ? 'Klänningen' : s === 'shirt' && ME.look.shirtStyle === 'drakt' ? 'Dräkten' : s === 'pants' && /kjol|tutu/.test(ME.look.pantsStyle || '') ? 'Kjolen' : l);
  const st = { del: 'shirt', paint: null, mix: null, ed: null, sure: null };
  const fargaHtml = () => {
    const look = ME.look, delar = DELAR.filter(([s]) => canDye(look, s));
    if (!delar.some(([s]) => s === st.del)) st.del = 'shirt';
    const k = colorKey(st.del), now = look[k], p = st.paint ? PR.ITEM[st.paint] : null, g = PR.garderob(), it = st.del === 'hair' ? null : worn(look, st.del, g), coins = PR.wallet().coins;
    return `<div class="chips by-cats">${delar.map(([s, l]) => `<button type="button" class="chip${s === st.del ? ' on' : ''}" data-del="${s}">${LABEL(s, l)}</button>`).join('')}</div>
      <h2 class="shop-h2">Färger</h2>
      <div class="gd-farger">${FARGER.map(([n, c]) => `<button type="button" class="gd-farg${now === c ? ' on' : ''}" data-c="${c}" data-n="${n}" aria-label="${n}" style="background:${c}"></button>`).join('')}</div>
      <h2 class="shop-h2">Specialfärger</h2>
      <div class="gd-special">${PR.ITEMS.filter((x) => x.slot === 'farg').map((x) => { const own = PR.owns(x.id), c = `farg:${x.id.slice(2)}`; return `<button type="button" class="gd-burk${now === c ? ' on' : ''}${st.paint === x.id ? ' picked' : ''}" data-p="${x.id}">${PR.avatar({ ...look, [k]: c }, 58)}<b>${esc(x.name)}</b>${own ? '<small>Din!</small>' : `<small>${coin}${x.price}</small>`}</button>`; }).join('')}</div>
      <div class="shop-action">${p ? (coins >= p.price ? `<button type="button" class="btn yellow big" id="gdKop">Köp ${esc(p.name)} för ${p.price}</button>` : `<button type="button" class="btn big" disabled>Du behöver ${p.price - coins} mynt till</button>`) : it && g.farg[it.id] ? '<button type="button" class="btn" id="gdOrig">Tillbaka till första färgen</button>' : ''}</div>`;
  };
  // Färgen sparas på saken (så att den är kvar nästa gång man tar på den) och på det man har på sig nu.
  const dye = (c) => {
    const k = colorKey(st.del), g = PR.garderob(), it = st.del === 'hair' ? null : worn(ME.look, st.del, g);
    if (it) { g.farg = { ...g.farg, [it.id]: { ...g.farg[it.id], [k]: c } }; if (!save(g)) return false; }
    PR.setLook({ ...ME.look, [k]: c });
    return true;
  };
  const fargaBind = (render) => {
    view.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { st.del = b.dataset.del; st.paint = null; speak(b.textContent); render(); }));
    view.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { st.paint = null; if (dye(b.dataset.c)) speak(b.dataset.n); render(); }));
    view.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
      const x = PR.ITEM[b.dataset.p]; speak(x.name);
      if (PR.owns(x.id)) { st.paint = null; dye(`farg:${x.id.slice(2)}`); } else st.paint = x.id;
      render();
    }));
    if ($('#gdKop', view)) $('#gdKop', view).addEventListener('click', () => {
      const x = PR.ITEM[st.paint];
      if (!PR.buy(x.id)) return;
      st.paint = null; dye(`farg:${x.id.slice(2)}`); if (window.Sfx) window.Sfx.play('coin');
      SD.toast(`Du köpte färgen ${x.name}!`); speak(`Nu kan du färga med ${x.name} så mycket du vill!`); render();
    });
    if ($('#gdOrig', view)) $('#gdOrig', view).addEventListener('click', () => {
      const g = PR.garderob(), it = worn(ME.look, st.del, g), k = PR.COLOR_KEY[st.del];
      if (!it) return;
      g.farg = { ...g.farg }; delete g.farg[it.id];
      if (save(g)) PR.setLook({ ...ME.look, [k]: it.set[k] });
      render();
    });
  };

  // ---------- Rita ett eget märke ----------
  const EMPTY = '.'.repeat(N * N), MAX = 8;
  const NAMN = ['Svart', 'Vit', 'Röd', 'Orange', 'Gul', 'Grön', 'Turkos', 'Blå', 'Lila', 'Rosa', 'Brun', 'Grå'];
  const MALLAR = [
    ['Hjärta', '..............222..222...2212222222..2122222222..2222222222..2222222222...22222222.....222222.......2222.........22.............................'],
    ['Stjärna', '.................44.........4444........4444.....4444444444...44444444.....444444......444444.....44444444....444..444....4......4..............'],
    ['Glad', '...444444.....44444444...4444444444.444044440444444044440444444444444444444444444444440444444044444044440444.4440000444...44444444.....444444...'],
    ['Spöke', '....1111.......111111.....11111111....10011001....10011001....11111111....11199111....11111111....11111111....11111111....1.11.11...............'],
    ['Blixt', '......444........444........444........444........44444444.......444........444........444.........44.........44..........4.....................']
  ];
  const mini = (px, w = 72) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true">${PR.printSvg(px, 0, 0, 2)}</svg>`;
  const ed = () => st.ed || (st.ed = { px: PR.okPrint(ME.look.print) ? ME.look.print : EMPTY, id: (PR.garderob().tryck.find((t) => t.px === ME.look.print) || {}).id || null, col: '2', sym: false, undo: [] });
  const ritaHtml = () => {
    const e = ed(), g = PR.garderob();
    return `<div class="gd-rita"><div class="gd-rut" id="gdRut" role="img" aria-label="Ritruta">${[...e.px].map((c) => `<i style="background:${c === '.' ? '' : PR.PIX[parseInt(c, 12)]}"></i>`).join('')}</div>
        <div class="gd-verktyg"><div class="gd-pennor">${PR.PIX.map((c, i) => `<button type="button" class="gd-farg${e.col === i.toString(12) ? ' on' : ''}" data-pen="${i.toString(12)}" aria-label="${NAMN[i]}" style="background:${c}"></button>`).join('')}</div>
          <div class="gd-knappar"><button type="button" class="btn${e.col === '.' ? ' on' : ''}" data-pen=".">Sudda</button><button type="button" class="btn${e.sym ? ' on' : ''}" id="gdSym" aria-pressed="${e.sym}">Spegla</button>
            <button type="button" class="btn" id="gdUndo" ${e.undo.length ? '' : 'disabled'}>Ångra</button><button type="button" class="btn" id="gdNy">Ny</button></div>
          <button type="button" class="btn yellow big" id="gdSpara">Spara på tröjan</button>
          ${ME.look.print ? '<button type="button" class="btn" id="gdAv">Ta av märket</button>' : ''}</div></div>
      <h2 class="shop-h2">Mina märken (${g.tryck.length} av ${MAX})</h2>
      <div class="gd-hylla">${g.tryck.map((t) => `<div class="gd-kort${t.px === ME.look.print ? ' on' : ''}"><button type="button" data-t="${esc(t.id)}" aria-label="Öppna märket">${mini(t.px)}</button><button type="button" class="gd-bort" data-tb="${esc(t.id)}">${st.sure === `t${t.id}` ? 'Säker?' : 'Ta bort'}</button></div>`).join('') || '<p class="hint">Här hamnar märkena du ritar.</p>'}</div>
      <h2 class="shop-h2">Börja med en mall</h2>
      <div class="gd-hylla">${MALLAR.map(([n, px], i) => `<div class="gd-kort"><button type="button" data-m="${i}">${mini(px)}<b>${n}</b></button></div>`).join('')}</div>`;
  };
  const ritaBind = (render) => {
    const e = ed(), box = $('#gdRut', view), cells = [...box.children];
    let draw = false, last = -1;
    const mirror = () => { const m = $('#mirror svg', view); if (m) m.outerHTML = PR.avatar({ ...ME.look, print: e.px }, 210); };
    const put = (i) => {
      if (i < 0 || i === last) return;
      last = i;
      const a = [...e.px], x = i % N, both = e.sym ? [i, i - x + (N - 1 - x)] : [i];
      for (const k of both) { a[k] = e.col; cells[k].style.background = e.col === '.' ? '' : PR.PIX[parseInt(e.col, 12)]; }
      e.px = a.join('');
    };
    const at = (ev) => { const r = box.getBoundingClientRect(), x = Math.floor((ev.clientX - r.left) / r.width * N), y = Math.floor((ev.clientY - r.top) / r.height * N); return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
    box.addEventListener('pointerdown', (ev) => { ev.preventDefault(); draw = true; last = -1; e.undo.push(e.px); if (e.undo.length > 40) e.undo.shift(); try { box.setPointerCapture(ev.pointerId); } catch (x) {} put(at(ev)); mirror(); });
    box.addEventListener('pointermove', (ev) => { if (draw) put(at(ev)); });
    for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => { if (!draw) return; draw = false; mirror(); $('#gdUndo', view).disabled = false; });
    const change = (px, id) => { e.undo.push(e.px); e.px = px; if (id !== undefined) e.id = id; render(); };
    view.querySelectorAll('[data-pen]').forEach((b) => b.addEventListener('click', () => { e.col = b.dataset.pen; view.querySelectorAll('[data-pen]').forEach((x) => x.classList.toggle('on', x === b)); }));
    $('#gdSym', view).addEventListener('click', () => { e.sym = !e.sym; render(); });
    $('#gdUndo', view).addEventListener('click', () => { if (e.undo.length) { e.px = e.undo.pop(); render(); } });
    $('#gdNy', view).addEventListener('click', () => change(EMPTY, null));
    if ($('#gdAv', view)) $('#gdAv', view).addEventListener('click', () => { PR.setLook({ ...ME.look, print: null }); change(EMPTY, null); });
    $('#gdSpara', view).addEventListener('click', () => {
      if (!PR.okPrint(e.px)) { SD.toast('Rita något först!'); speak('Rita något först!'); return; }
      const g = PR.garderob(), old = g.tryck.find((t) => t.id === e.id);
      if (!old && g.tryck.length >= MAX) { SD.toast('Hyllan är full. Ta bort ett märke först.'); speak('Hyllan är full. Ta bort ett märke först.'); return; }
      const id = old ? old.id : uid(g.tryck);
      g.tryck = old ? g.tryck.map((t) => (t.id === id ? { ...t, px: e.px } : t)) : [...g.tryck, { id, px: e.px }];
      if (!save(g)) return;
      e.id = id; PR.setLook({ ...ME.look, print: e.px }); SD.toast('Ditt märke sitter på tröjan!'); speak('Snyggt! Ditt märke sitter på tröjan.'); render();
    });
    view.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { const t = PR.garderob().tryck.find((x) => String(x.id) === b.dataset.t); if (!t) return; PR.setLook({ ...ME.look, print: t.px }); change(t.px, t.id); }));
    view.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { speak(MALLAR[+b.dataset.m][0]); change(MALLAR[+b.dataset.m][1], null); }));
    view.querySelectorAll('[data-tb]').forEach((b) => b.addEventListener('click', () => {
      if (st.sure !== `t${b.dataset.tb}`) { st.sure = `t${b.dataset.tb}`; render(); return; }
      const g = PR.garderob(); g.tryck = g.tryck.filter((t) => String(t.id) !== b.dataset.tb); st.sure = null; if (String(e.id) === b.dataset.tb) e.id = null; save(g); render();
    }));
  };

  // ---------- Outfits ----------
  const SLOTS = ['head', 'hair', 'hairColor', 'shirt', 'pants', 'face', 'back', 'neck', 'feet', 'eyes', 'smink', 'smycke', 'hand'], KEYS = [...SLOTS.flatMap((s) => PR.SLOT_KEYS[s]), 'print'], OMAX = 12;
  const F1 = ['Storm', 'Glass', 'Månens ', 'Djungel', 'Hemliga ', 'Blixt', 'Söndags', 'Drak', 'Rymd', 'Godis'], F2 = ['piraten', 'detektiven', 'stjärnan', 'ninjan', 'prinsen', 'drottningen', 'roboten', 'dansaren', 'kungen', 'trollet'];
  const pick = (l) => l[Math.floor(Math.random() * l.length)];
  const idea = () => pick(F1) + pick(F2);
  const keep = (look) => Object.fromEntries(KEYS.map((k) => [k, look[k] ?? null]));
  const outfitsHtml = () => {
    const g = PR.garderob();
    if (!st.name) st.name = idea();
    return `<div class="gd-ny"><label for="gdNamn">Vad heter det du har på dig nu?</label><div><input id="gdNamn" maxlength="22" value="${esc(st.name)}" autocomplete="off"><button type="button" class="btn" id="gdIde">Nytt förslag</button><button type="button" class="btn yellow" id="gdSparaO">Spara outfit</button></div></div>
      <div class="gd-knappar"><button type="button" class="btn big" id="gdMix">Blanda fram något tokigt!</button><button type="button" class="btn" id="gdMixUndo" ${st.mix ? '' : 'disabled'}>Ångra</button></div>
      <h2 class="shop-h2">Mina outfits (${g.outfits.length} av ${OMAX})</h2>
      <div class="gd-hylla stor">${g.outfits.map((o) => `<div class="gd-kort"><button type="button" data-o="${esc(o.id)}">${PR.avatar({ ...ME.look, ...keep(o.look) }, 92)}<b>${esc(o.name)}</b></button><button type="button" class="gd-bort" data-ob="${esc(o.id)}">${st.sure === `o${o.id}` ? 'Säker?' : 'Ta bort'}</button></div>`).join('') || '<p class="hint">Spara det du har på dig, så kan du byta tillbaka med ett tryck.</p>'}</div>`;
  };
  const outfitsBind = (render) => {
    const inp = $('#gdNamn', view);
    inp.addEventListener('input', () => { st.name = inp.value; });
    $('#gdIde', view).addEventListener('click', () => { st.name = idea(); speak(st.name); render(); });
    $('#gdSparaO', view).addEventListener('click', () => {
      const g = PR.garderob(), name = (st.name || '').trim() || idea();
      if (g.outfits.length >= OMAX) { SD.toast('Hyllan är full. Ta bort en outfit först.'); speak('Hyllan är full. Ta bort en outfit först.'); return; }
      const items = SLOTS.map((s) => worn(ME.look, s, g)).filter(Boolean).map((it) => it.id);
      g.outfits = [...g.outfits, { id: uid(g.outfits), name, look: keep(ME.look), items }];
      if (!save(g)) return;
      st.name = null; SD.toast(`${name} är sparad!`); speak(`${name} är sparad!`); render();
    });
    view.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => {
      const o = PR.garderob().outfits.find((x) => String(x.id) === b.dataset.o);
      if (!o) return;
      // En sak man har gett bort går inte att ta på. Då behåller man det man har på sig där.
      const look = { ...ME.look, ...keep(o.look) }, gone = (Array.isArray(o.items) ? o.items : []).filter((id) => PR.ITEM[id] && !PR.owns(id));
      for (const id of gone) for (const k of PR.SLOT_KEYS[PR.ITEM[id].slot]) look[k] = ME.look[k] ?? null;
      st.mix = null; PR.setLook(look); speak(gone.length ? `${o.name}. Men du har inte kvar ${PR.ITEM[gone[0]].name}.` : o.name); if (gone.length) SD.toast(`Du har inte kvar ${PR.ITEM[gone[0]].name}`); render();
    }));
    view.querySelectorAll('[data-ob]').forEach((b) => b.addEventListener('click', () => {
      if (st.sure !== `o${b.dataset.ob}`) { st.sure = `o${b.dataset.ob}`; render(); return; }
      const g = PR.garderob(); g.outfits = g.outfits.filter((o) => String(o.id) !== b.dataset.ob); st.sure = null; save(g); render();
    }));
    $('#gdMix', view).addEventListener('click', () => {
      const g = PR.garderob(), before = st.mix || { ...ME.look }; let look = { ...ME.look };
      for (const s of SLOTS.filter((x) => !/hair/.test(x))) {
        const l = PR.ITEMS.filter((it) => it.slot === s && it.set && PR.owns(it.id)), off = PR.TOGGLE.includes(s);
        if (off) for (const k of PR.SLOT_KEYS[s]) look[k] = null; // ta av först, så att samma sak inte växlas bort
        if (l.length && (!off || Math.random() < 0.5)) look = PR.wear(look, PR.dyed(pick(l), g));
      }
      if (g.tryck.length && Math.random() < 0.5) look.print = pick(g.tryck).px;
      st.mix = before; st.name = idea(); PR.setLook(look); speak(st.name); render();
    });
    $('#gdMixUndo', view).addEventListener('click', () => { if (st.mix) { PR.setLook(st.mix); st.mix = null; render(); } });
  };

  const T = { farga: [fargaHtml, fargaBind, 'Välj vad du vill färga. Tryck sedan på en färg. Du kan ändra dig hur många gånger du vill!'], rita: [ritaHtml, ritaBind, 'Rita ett eget märke med fingret. Tryck på Spara, så sitter det på din tröja i hela spelet!'], outfits: [outfitsHtml, outfitsBind, 'Spara hela klädbyten med egna namn. Eller låt mig blanda fram något tokigt!'], ...(window.Foto ? window.Foto.T : {}) };
  window.Garderob = {
    html: (t) => `<div class="gd">${T[t][0]()}</div>`, bind: (t, r) => T[t][1](() => r()), say: (t) => T[t][2],
    preview: (look) => (st.tab === 'farga' && st.paint ? { ...look, [colorKey(st.del)]: `farg:${st.paint.slice(2)}` } : st.tab === 'rita' ? { ...look, print: ed().px } : look),
    enter: (t) => { st.tab = t; st.paint = null; st.mix = null; st.sure = null; st.ed = null; st.name = null; if (window.Foto) window.Foto.enter(); },
    MALLAR
  };
})();
