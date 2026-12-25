// Äventyret: strider två mot två med Sam (akt 3). Barnet väljer attack och vem som ska träffas, Sam attackerar samma motståndare.
// Reglerna räknas i regler.js (pairRound). Erfarenhet, vinst och förlust sköts av startBattle i aventyr-strid.js.
// Startas med startBattle({ ..., double: { sam: [[id, nivå], ...] } }).
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, TYPES, img, tint, esc, speak, I, view, $, state, save, modal, toast, make, maxHp, movesFor, name, area, hpBar, stats, ICON, SAM_LOOK } = AV;
  AV.PAIR_LOOK = {}; // namn på paret → två utseenden

  AV.playPair = ({ cfg, foes, me, setMe, gainXp, win, lose, wx }) => {
    const R = AV.RULES, sam = cfg.double.sam.map(([id, lvl]) => make(id, lvl)), looks = AV.PAIR_LOOK[cfg.who] || [cfg.look || {}, cfg.look || {}];
    const st = { team: state.team, me, sam, pal: sam[0], foes, on: foes.slice(0, 2), weather: cfg.weather };
    const left = () => foes.filter((f) => f.hp > 0).length, live = () => !!$('.pa-arena', view);
    let busy = true, target = st.on[0];
    const pause = (ms) => AV.wait(AV.reduced() ? Math.min(500, ms) : ms);
    const key = new Map(), k = (m) => { if (!key.has(m)) key.set(m, `pa${key.size}`); return key.get(m); };
    const info = (m, sub) => `<span class="pa-info"><span class="f-top"><b class="display">${esc(name(m))}</b><span>Nivå ${m.lvl}</span></span>${hpBar(m)}${sub ? `<span class="f-sub">${esc(sub)}</span>` : ''}</span>`;
    const draw = (msg) => {
      if (!st.on.includes(target) || target.hp <= 0) target = st.on.find((f) => f.hp > 0) || st.on[0];
      setMe(st.me);
      view.innerHTML = `
        <div class="bar"><span class="adv-pill">${ICON.person('#1D2342', 24)}${esc(cfg.who)} · ${left()} kvar</span><div class="adv-foot-btns">${stats()}</div></div>
        <div class="arena pa-arena${wx ? ` va-wx va-wx-${cfg.weather}` : ''}" style="background:${area().bg}">${wx ? `<span class="va-wxchip">${esc(wx.name)}</span>` : ''}
          <div class="pa-row">${st.on.map((f, i) => `<button type="button" class="pa-foe${f === target ? ' mal' : ''}" id="${k(f)}" data-f="${i}" aria-pressed="${f === target}" aria-label="Sikta på ${esc(name(f))}">${info(f)}<span class="pa-pic"><img src="${img(f.id)}" alt=""></span><span class="pa-fig">${PR.avatar(looks[i] || looks[0], 62)}</span></button>`).join('')}</div>
          <div class="pa-row">
            <div class="pa-vi" id="${k(st.me)}"><span class="pa-fig">${PR.avatar(ME.look, 62)}</span><span class="pa-pic"><img src="${img(st.me.id)}" alt="${esc(name(st.me))}"></span>${info(st.me, `${st.me.hp} / ${maxHp(st.me)}`)}</div>
            <div class="pa-vi" ${st.pal ? `id="${k(st.pal)}"` : ''}><span class="pa-fig">${PR.avatar(SAM_LOOK, 62)}</span>${st.pal ? `<span class="pa-pic"><img src="${img(st.pal.id)}" alt="${esc(name(st.pal))}"></span>${info(st.pal, 'Sam')}` : '<span class="pa-info"><b>Sam hejar på dig!</b></span>'}</div>
          </div></div>
        <div class="panel msg"><p id="msg">${esc(msg || ask())}</p><button type="button" class="btn round" id="sayMsg" aria-label="Läs högt">${I.speaker}</button></div>
        <div class="actions">
          ${movesFor(st.me.id).map((mv, i) => `<button type="button" class="move" data-k="${i}" style="background:${tint(mv.type, 30)}"><span class="display">${mv.name}</span><span class="mt"><span class="dot" style="background:${TYPES[mv.type][1]}"></span>${TYPES[mv.type][0]}</span></button>`).join('')}
          <button type="button" class="act" id="swap">Byt Pokémon</button>
          <button type="button" class="act" id="potion">${ICON.potion()} Dryck (${state.potions})</button>
        </div>`;
      $('#sayMsg', view).addEventListener('click', () => speak($('#msg', view).textContent));
      view.querySelectorAll('.pa-foe').forEach((b) => b.addEventListener('click', () => { const f = st.on[+b.dataset.f]; if (busy || f.hp <= 0) return; target = f; draw(); }));
      view.querySelectorAll('.move').forEach((b) => b.addEventListener('click', () => round({ mv: movesFor(st.me.id)[+b.dataset.k], target })));
      $('#swap', view).addEventListener('click', swap);
      $('#potion', view).addEventListener('click', potion);
      lock(busy);
    };
    const ask = () => (st.on.length > 1 ? `Sikta på ${name(target)}? Tryck på den du vill träffa, och välj attack.` : `Vad ska ${name(st.me)} göra?`);
    const lock = (on) => { busy = on; view.querySelectorAll('.actions button').forEach((b) => { b.disabled = on; }); };
    const say = async (t, ms = 1200) => { const el = $('#msg', view); if (el) el.textContent = t; await pause(ms); };
    const bar = (m, hp) => { const el = document.getElementById(k(m)); if (!el || !el.querySelector('.hp')) return; el.querySelector('.hp').outerHTML = hpBar({ ...m, hp }); const s = el.querySelector('.f-sub'); if (s && m === st.me) s.textContent = `${hp} / ${maxHp(m)}`; };
    const round = async (act) => {
      if (busy) return;
      lock(true);
      const mine = st.me, evs = R.pairRound(st, act, Math.random);
      let redraw = false;
      for (const e of evs) {
        if (!live()) return; // barnet har lämnat striden
        if (e.t === 'hit') {
          await say(e.together ? `Samarbete! ${name(e.att)} hjälper till med ${e.mv.name}!` : `${name(e.att)} använder ${e.mv.name} på ${name(e.def)}!`, 1000);
          const pic = document.querySelector(`#${k(e.def)} .pa-pic`);
          if (pic) { pic.classList.add('hit'); await AV.wait(AV.reduced() ? 0 : 420); pic.classList.remove('hit'); }
          bar(e.def, e.hp);
          if (e.eff !== 1) await say(e.eff > 1 ? 'Det var superbra!' : 'Det gick inte så bra…', 900);
        } else if (e.t === 'faint') {
          const el = document.getElementById(k(e.m)); if (el) el.classList.add('trott');
          await say(`${name(e.m)} är trött${e.foe ? '!' : ' och behöver vila.'}`, 1100);
          if (e.foe) { setMe(mine); await gainXp(e.m); redraw = true; }
        } else if (e.t === 'win') { await win(); return; } else if (e.t === 'lose') { await lose(); return; } else redraw = true;
        if (e.t === 'in' && live()) { draw(e.side === 'foe' ? `${name(e.m)} kommer ut!` : `Kör, ${name(e.m)}!`); lock(true); await pause(1100); } else if (e.t === 'palOut') { draw('Sams Pokémon vilar. Nu hejar Sam på dig!'); lock(true); await pause(1500); }
      }
      if (!live()) return;
      save(); busy = false;
      if (redraw || !st.on.includes(target) || target.hp <= 0) draw(); else { $('#msg', view).textContent = ask(); lock(false); }
    };
    const swap = async () => {
      if (busy) return;
      const opts = state.team.filter((m) => m !== st.me && m.hp > 0);
      if (!opts.length) { toast('Ingen annan i laget orkar kämpa just nu.'); return; }
      const ans = await modal({ title: 'Vem ska kämpa?', say: false, buttons: [...opts.map((m) => [String(m.uid), `${esc(name(m))} (nivå ${m.lvl})`]), ['x', 'Avbryt']] });
      if (ans === 'x' || !live()) return;
      st.me = state.team.find((m) => String(m.uid) === ans);
      draw(`Kör, ${name(st.me)}!`); lock(true); await pause(900); busy = false; round({ target });
    };
    const potion = async () => {
      if (busy) return;
      if (state.potions <= 0) { toast('Du har ingen dryck. Leta i kistor!'); return; }
      if (st.me.hp >= maxHp(st.me)) { toast(`${name(st.me)} är redan pigg.`); return; }
      state.potions--; st.me.hp = R.potionHp(st.me); save();
      draw(`${name(st.me)} dricker och blir piggare!`); lock(true); await pause(1100); busy = false; round({ target });
    };
    draw(`${cfg.who} mot dig och Sam!`);
    (async () => {
      await pause(1500);
      if (live() && !AV.VA().beats.parInfo) {
        AV.VA().beats.parInfo = true; save();
        await modal({ title: 'Två mot två!', fig: PR.avatar(SAM_LOOK, 120), text: `"Vi kör ihop, ${ME.name}!" säger Sam. "Tryck på den du vill träffa. Jag attackerar samma som du, och då slår jag extra hårt. Det kallas samarbete!"`, buttons: [['ok', 'Vi kör!', 'yellow']] });
      }
      if (!live()) return;
      if (wx) { speak(wx.text); await say(wx.text, 2600); }
      if (!live()) return;
      busy = false; draw();
    })();
  };
})();
