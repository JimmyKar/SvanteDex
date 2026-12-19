// Mitt hus: inred ett rum med möbler från byarna och ta hand om Pokémon.
// Sparas i svantedex-p<id>-house: { v: 1, wall, floor, items: [{ id, x, y }], pets: [uid], happy: { uid: { v, day, did } } }
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return;
  const { ME, PR, esc, speak, stopSpeaking, I, view, img, tint, BY_ID, $, toast } = SD;
  const KEY = PR.key('house');
  const DEF = { v: 1, wall: '#F6E7B8', floor: '#C8A878', items: [{ id: 'm-sang', x: 22, y: 88 }, { id: 'm-matta', x: 55, y: 95 }], pets: [], happy: {} };
  const readHouse = (key) => {
    let h = null;
    try { h = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
    if (!h || typeof h !== 'object') h = JSON.parse(JSON.stringify(DEF));
    h.items = Array.isArray(h.items) ? h.items : [];
    h.pets = Array.isArray(h.pets) ? h.pets : [];
    h.happy = h.happy && typeof h.happy === 'object' ? h.happy : {};
    h.wall = h.wall || DEF.wall; h.floor = h.floor || DEF.floor;
    h.petPos = h.petPos && typeof h.petPos === 'object' ? h.petPos : {};
    return h;
  };
  let house = readHouse(KEY);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(house)); } catch (e) {} };
  const advOf = (key) => { try { return JSON.parse(localStorage.getItem(key) || 'null') || {}; } catch (e) { return {}; } };

  // ---------- Dagar och glädje ----------
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const dayNum = (s) => { const [y, m, d] = String(s).split('-').map(Number); return Math.floor(new Date(y, (m || 1) - 1, d || 1).getTime() / 864e5); };
  const happyOf = (h, uid) => {
    const e = h.happy[uid];
    if (!e) return 0;
    return Math.max(0, Math.min(5, e.v - Math.max(0, dayNum(today()) - dayNum(e.day))));
  };

  // ---------- Möbler (egna enkla bilder) ----------
  const F = {
    'm-sang': [26, '<rect x="5" y="50" width="90" height="34" rx="6" fill="#3D8BEA"/><rect x="5" y="30" width="16" height="60" rx="5" fill="#8E6C4A"/><rect x="24" y="42" width="24" height="14" rx="6" fill="#fff"/><rect x="5" y="84" width="90" height="10" rx="3" fill="#8E6C4A"/>'],
    'm-matta': [30, '<ellipse cx="50" cy="80" rx="48" ry="16" fill="#E8679E"/><ellipse cx="50" cy="80" rx="34" ry="10" fill="#F4A6C8"/>'],
    'm-stol': [11, '<rect x="25" y="10" width="50" height="45" rx="6" fill="#A86B3C"/><rect x="20" y="52" width="60" height="12" rx="4" fill="#8E6C4A"/><rect x="24" y="62" width="8" height="34" fill="#6B4423"/><rect x="68" y="62" width="8" height="34" fill="#6B4423"/>'],
    'm-bord': [18, '<rect x="5" y="40" width="90" height="12" rx="4" fill="#A86B3C"/><rect x="12" y="50" width="9" height="46" fill="#6B4423"/><rect x="79" y="50" width="9" height="46" fill="#6B4423"/><circle cx="50" cy="32" r="8" fill="#E8483B"/>'],
    'm-blomma': [9, '<path d="M30 60h40l-6 36H36z" fill="#C8553D"/><path d="M50 60V30" stroke="#2F6E22" stroke-width="5"/><circle cx="50" cy="24" r="12" fill="#F7D02C"/><circle cx="50" cy="24" r="5" fill="#E8483B"/><ellipse cx="38" cy="44" rx="9" ry="5" fill="#5FAE48"/>'],
    'm-bokhylla': [16, '<rect x="10" y="4" width="80" height="92" rx="4" fill="#8E6C4A"/><rect x="16" y="10" width="68" height="24" fill="#F3E3B5"/><rect x="16" y="40" width="68" height="24" fill="#F3E3B5"/><rect x="16" y="70" width="68" height="22" fill="#F3E3B5"/><rect x="20" y="14" width="8" height="20" fill="#E8483B"/><rect x="30" y="16" width="8" height="18" fill="#3D8BEA"/><rect x="40" y="13" width="8" height="21" fill="#5FAE48"/><rect x="58" y="44" width="8" height="20" fill="#7B4FD6"/><rect x="68" y="46" width="8" height="18" fill="#F7D02C"/>'],
    'm-bollsang': [30, '<path d="M8 70a42 42 0 0 1 84 0z" fill="#E8483B"/><path d="M8 70h84v14a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="#fff" stroke="#1D2342" stroke-width="3"/><rect x="6" y="66" width="88" height="7" fill="#1D2342"/><circle cx="50" cy="70" r="10" fill="#fff" stroke="#1D2342" stroke-width="4"/>'],
    'm-akvarium': [20, '<rect x="6" y="20" width="88" height="64" rx="6" fill="#BFE3F5" stroke="#5A6180" stroke-width="4"/><path d="M6 70h88" stroke="#E0C88A" stroke-width="10"/><ellipse cx="40" cy="46" rx="10" ry="6" fill="#F2A93B"/><path d="M50 46l8-6v12z" fill="#F2A93B"/><path d="M70 66c0-12 6-18 4-30" stroke="#5FAE48" stroke-width="4" fill="none"/><rect x="20" y="84" width="60" height="12" fill="#5A6180"/>'],
    'm-karpakvarium': [26, '<rect x="4" y="14" width="92" height="70" rx="8" fill="#9CD3F0" stroke="#E5B53A" stroke-width="5"/><path d="M4 70h92" stroke="#E0C88A" stroke-width="10"/><ellipse cx="46" cy="42" rx="18" ry="13" fill="#E8613B"/><path d="M62 42l14-10v20z" fill="#E8613B"/><path d="M38 30l4-10 6 9" fill="#F7D02C"/><circle cx="38" cy="40" r="4" fill="#fff"/><circle cx="38" cy="40" r="2" fill="#1D2342"/><rect x="16" y="84" width="68" height="12" fill="#E5B53A"/>'],
    'm-snacka': [8, '<path d="M50 30c22 0 38 18 38 40H12c0-22 16-40 38-40z" fill="#F4C7B0"/><path d="M50 30v40M30 38l14 32M70 38L56 70" stroke="#E8A48A" stroke-width="3"/><rect x="40" y="70" width="20" height="8" rx="3" fill="#E8A48A"/>'],
    'm-parasoll': [18, '<path d="M50 30V96" stroke="#8E6C4A" stroke-width="5"/><path d="M6 34a44 26 0 0 1 88 0z" fill="#E8483B"/><path d="M28 34a22 26 0 0 1 22-26 22 26 0 0 1 22 26" fill="#fff"/>'],
    'm-kristall': [10, '<path d="M50 6l18 26-18 50-18-50z" fill="#C9B6FF" stroke="#7B4FD6" stroke-width="3"/><path d="M32 32h36" stroke="#7B4FD6" stroke-width="3"/><rect x="38" y="82" width="24" height="14" rx="4" fill="#5A4E80"/>'],
    'm-stenmatta': [28, '<ellipse cx="50" cy="82" rx="48" ry="14" fill="#9A93A8"/><ellipse cx="34" cy="80" rx="10" ry="4" fill="#B7B0C4"/><ellipse cx="66" cy="84" rx="12" ry="4" fill="#B7B0C4"/>'],
    'm-spis': [22, '<rect x="8" y="20" width="84" height="76" rx="4" fill="#9E9C90"/><rect x="4" y="14" width="92" height="10" rx="3" fill="#6B6A62"/><path d="M26 96V58a24 20 0 0 1 48 0v38z" fill="#2B2B2B"/><path d="M50 92c-12 0-14-10-8-18 2 6 6 6 6 0 0-6 6-10 6-16 8 8 10 34-4 34z" fill="#FF8C42"/><path d="M50 92c-5 0-7-5-3-10 1 3 4 3 4-1 3 4 4 11-1 11z" fill="#FFE27A"/>'],
    'm-lampa': [9, '<path d="M30 10h40l10 30H20z" fill="#FFE27A" stroke="#E5B53A" stroke-width="3"/><path d="M50 40v46" stroke="#5A6180" stroke-width="5"/><ellipse cx="50" cy="92" rx="20" ry="6" fill="#5A6180"/>'],
    'm-snogubbe': [12, '<circle cx="50" cy="72" r="24" fill="#fff" stroke="#BFE3F5" stroke-width="3"/><circle cx="50" cy="34" r="17" fill="#fff" stroke="#BFE3F5" stroke-width="3"/><path d="M50 36l14 4-14 3z" fill="#FF8C42"/><circle cx="44" cy="30" r="2.5" fill="#1D2342"/><circle cx="56" cy="30" r="2.5" fill="#1D2342"/><rect x="36" y="10" width="28" height="10" fill="#2B2B2B"/><rect x="40" y="0" width="20" height="12" fill="#2B2B2B"/>'],
    'm-fall': [26, '<path d="M6 84c10-12 20-14 44-14s34 2 44 14c-10 10-30 12-44 12S16 94 6 84z" fill="#F4F2FA" stroke="#D5D8E0" stroke-width="3"/>'],
    'm-molnsang': [30, '<path d="M14 80c-12 0-12-20 2-20 0-14 20-16 24-6 6-12 28-10 30 2 14-4 24 10 16 20 10 4 6 18-6 18H18c-12 0-14-14-4-14z" fill="#fff" stroke="#C9D6F0" stroke-width="3"/><rect x="26" y="56" width="22" height="12" rx="6" fill="#BFD8FF"/>'],
    'm-stjarnlampa': [9, '<path d="M50 6l8 16 18 2-13 12 4 18-17-9-17 9 4-18-13-12 18-2z" fill="#FFE27A" stroke="#E5B53A" stroke-width="2"/><path d="M50 54v32" stroke="#7F9BE0" stroke-width="5"/><ellipse cx="50" cy="92" rx="18" ry="6" fill="#7F9BE0"/>'],
    'm-spoklykta': [9, '<path d="M38 10h24M50 10v8" stroke="#5A4E80" stroke-width="4"/><rect x="28" y="18" width="44" height="60" rx="10" fill="#3B2A5C"/><rect x="34" y="24" width="32" height="48" rx="6" fill="#C9B6FF"/><path d="M50 38c8 0 10 6 10 14v12l-4-3-3 3-3-3-3 3-3-3-4 3V52c0-8 2-14 10-14z" fill="#fff"/><rect x="34" y="78" width="32" height="8" rx="3" fill="#3B2A5C"/>'],
    'm-klocka': [11, '<rect x="24" y="6" width="52" height="88" rx="8" fill="#6B4423"/><circle cx="50" cy="32" r="18" fill="#F3E3B5" stroke="#3B2A5C" stroke-width="3"/><path d="M50 22v10l8 5" stroke="#1D2342" stroke-width="3" fill="none"/><path d="M50 52v26" stroke="#E5B53A" stroke-width="3"/><circle cx="50" cy="80" r="6" fill="#E5B53A"/>']
  };
  const furn = (id) => F[id] || F['m-matta'];
  const svgOf = (id) => `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${furn(id)[1]}</svg>`;
  const owned = () => PR.ITEMS.filter((it) => ['hem', 'tapet', 'golv'].includes(it.slot) && PR.owns(it.id));

  // Förhandsbild i byns affär
  const preview = (it) => it.slot === 'hem' ? `<span class="hus-prev">${svgOf(it.id)}</span>`
    : `<span class="hus-prev"><span class="hus-swatch" style="background:${it.slot === 'tapet' ? it.set.wall : it.set.floor}"></span></span>`;

  // ---------- Rummet ----------
  const roomHtml = (h, pets, edit) => `
    <div class="hus-room" id="room" style="--wall:${h.wall};--floor:${h.floor}">
      <span class="hus-wall"></span><span class="hus-floor"></span>
      <span class="hus-window"><span></span></span>
      ${h.items.filter((it) => F[it.id]).map((it, i) => `<span class="hus-item${edit ? ' drag' : ''}" data-i="${i}" style="left:${it.x}%;top:${it.y}%;width:${furn(it.id)[0]}%">${svgOf(it.id)}</span>`).join('')}
      ${pets.map((m, k) => { const pp = h.petPos[m.uid] || [30 + k * 22, 86 - (k % 2) * 6]; return `<button type="button" class="hus-pet${edit ? ' drag' : ''}" data-uid="${m.uid}" style="left:${pp[0]}%;top:${pp[1]}%" ${edit ? '' : 'disabled'}>
        <img src="${img(m.id)}" alt="${esc(BY_ID.get(m.id).name)}"><span class="hus-hearts">${'♥'.repeat(happyOf(h, m.uid))}${'♡'.repeat(5 - happyOf(h, m.uid))}</span></button>`; }).join('')}
    </div>`;

  const petsOf = (h, adv) => {
    const all = [...(adv.team || []), ...(adv.box || [])];
    return h.pets.map((uid) => all.find((m) => m.uid === uid)).filter((m) => m && BY_ID.has(m.id));
  };

  let sel = null;
  const render = () => {
    stopSpeaking();
    house = readHouse(KEY);
    const adv = advOf(PR.key('adventure'));
    const pets = petsOf(house, adv);
    const placed = new Set(house.items.map((it) => it.id));
    const free = owned().filter((it) => it.slot === 'hem' && !placed.has(it.id));
    const walls = owned().filter((it) => it.slot === 'tapet'), floors = owned().filter((it) => it.slot === 'golv');
    const others = (() => { try { return (JSON.parse(localStorage.getItem('svantedex-profiles') || '{}').list || []).filter((p) => p.id !== ME.id && String(p.id) !== String(PR.activeId())); } catch (e) { return []; } })();
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#">${I.back}Hem</a>
        <div class="adv-foot-btns">${others.map((p) => `<button type="button" class="btn" data-visit="${esc(String(p.id))}">${PR.face(p.look, 30)}Hälsa på ${esc(p.name)}</button>`).join('')}
        <a class="btn" href="#byn">${SD.coinIcon(24)}${PR.wallet().coins} mynt</a></div></div>
      <div class="hus-head"><h1>${esc(PR.genitive(ME.name))} hus</h1>
        <button type="button" class="btn round" id="sayH" aria-label="Läs upp">${I.speaker}</button></div>
      ${roomHtml(house, pets, true)}
      <p class="hus-tip">Dra möblerna och Pokémon dit du vill. Tryck på en Pokémon för att ta hand om den.</p>
      <div class="hus-tools">
        <div class="hus-row" id="selRow" ${sel === null ? 'hidden' : ''}><span>Vald möbel</span><button type="button" class="btn" id="putAway">Lägg undan</button><button type="button" class="btn" id="unsel">Klar</button></div>
        <div class="hus-row"><span>Möbler</span><div class="hus-inv">${free.length ? free.map((it) => `<button type="button" class="hus-inv-btn" data-add="${it.id}">${svgOf(it.id)}<b>${esc(it.name)}</b></button>`).join('') : '<p class="hint">Alla dina möbler står i rummet. Köp fler under Hem i byarna!</p>'}</div></div>
        ${walls.length || floors.length ? `<div class="hus-row"><span>Tapet och golv</span><div class="hus-inv">
          <button type="button" class="hus-col" data-wall="${DEF.wall}" style="background:${DEF.wall}" aria-label="Vanlig tapet"></button>
          ${walls.map((it) => `<button type="button" class="hus-col" data-wall="${it.set.wall}" style="background:${it.set.wall}" aria-label="${esc(it.name)}"></button>`).join('')}
          <span class="gap"></span>
          <button type="button" class="hus-col" data-floor="${DEF.floor}" style="background:${DEF.floor}" aria-label="Vanligt golv"></button>
          ${floors.map((it) => `<button type="button" class="hus-col" data-floor="${it.set.floor}" style="background:${it.set.floor}" aria-label="${esc(it.name)}"></button>`).join('')}
        </div></div>` : ''}
        <div class="hus-row"><span>Pokémon</span><div class="hus-inv">
          <button type="button" class="btn" id="choosePets">${pets.length ? 'Byt Pokémon som bor här' : 'Välj Pokémon som bor här'}</button>
          <p class="hint">Tryck på en Pokémon i rummet för att mata, leka eller borsta. Glada Pokémon (tre hjärtan eller fler) får extra erfarenhet i äventyret.</p>
        </div></div>
      </div>`;
    $('#sayH', view).addEventListener('click', () => speak(`${PR.genitive(ME.name)} hus. Dra möblerna dit du vill. Tryck på en Pokémon för att ta hand om den.`));
    view.querySelectorAll('[data-visit]').forEach((b) => b.addEventListener('click', () => renderVisit(b.dataset.visit)));
    view.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => { house.items.push({ id: b.dataset.add, x: 15 + (house.items.length * 17) % 70, y: 78 + (house.items.length % 3) * 7 }); save(); sel = house.items.length - 1; render(); }));
    view.querySelectorAll('[data-wall]').forEach((b) => b.addEventListener('click', () => { house.wall = b.dataset.wall; save(); render(); }));
    view.querySelectorAll('[data-floor]').forEach((b) => b.addEventListener('click', () => { house.floor = b.dataset.floor; save(); render(); }));
    $('#choosePets', view).addEventListener('click', () => renderPetPicker(adv));
    if ($('#putAway', view)) $('#putAway', view).addEventListener('click', () => { if (sel !== null) house.items.splice(sel, 1); sel = null; save(); render(); });
    if ($('#unsel', view)) $('#unsel', view).addEventListener('click', () => { sel = null; render(); });
    view.querySelectorAll('.hus-pet.drag').forEach((b) => bindPet(b, pets.find((m) => String(m.uid) === b.dataset.uid)));
    if (sel !== null) { const el = view.querySelector(`.hus-item[data-i="${sel}"]`); if (el) el.classList.add('sel'); }
    bindDrag();
  };

  // Pokémon går också att dra. Ett kort tryck öppnar omsorgen.
  const bindPet = (el, m) => {
    const room = $('#room', view);
    el.addEventListener('click', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const r = room.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
      const ox = parseFloat(el.style.left), oy = parseFloat(el.style.top);
      let moved = false;
      el.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
        if (!moved) return;
        el.style.left = Math.max(5, Math.min(95, ox + dx / r.width * 100)) + '%';
        el.style.top = Math.max(40, Math.min(100, oy + dy / r.height * 100)) + '%';
      };
      const up = () => {
        el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
        if (moved) { house.petPos[m.uid] = [Math.round(parseFloat(el.style.left) * 10) / 10, Math.round(parseFloat(el.style.top) * 10) / 10]; save(); }
        else renderCare(m);
      };
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  };

  // Dra möbler med fingret. Ett kort tryck väljer möbeln.
  const bindDrag = () => {
    const room = $('#room', view);
    view.querySelectorAll('.hus-item.drag').forEach((el) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const i = +el.dataset.i, r = room.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
        const ox = house.items[i].x, oy = house.items[i].y;
        let moved = false;
        el.setPointerCapture(e.pointerId);
        el.classList.add('moving');
        const move = (ev) => {
          const dx = ev.clientX - sx, dy = ev.clientY - sy;
          if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
          const x = Math.max(3, Math.min(97, ox + dx / r.width * 100)), y = Math.max(28, Math.min(100, oy + dy / r.height * 100));
          house.items[i].x = Math.round(x * 10) / 10; house.items[i].y = Math.round(y * 10) / 10;
          el.style.left = house.items[i].x + '%'; el.style.top = house.items[i].y + '%';
        };
        const up = () => {
          el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
          el.classList.remove('moving');
          // Den som dras sist hamnar längst fram
          const [it] = house.items.splice(i, 1); house.items.push(it);
          save();
          sel = moved ? null : house.items.length - 1;
          render();
        };
        el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      });
    });
  };

  const renderPetPicker = (adv) => {
    const all = [...(adv.team || []), ...(adv.box || [])].filter((m) => BY_ID.has(m.id));
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Huset</button></div>
      <div class="quiz"><h1>Vem ska bo i huset?</h1><p class="lead">Välj upp till tre Pokémon.</p>
        ${all.length ? `<div class="hus-pick">${all.map((m) => `<button type="button" class="hus-pick-btn${house.pets.includes(m.uid) ? ' on' : ''}" data-uid="${m.uid}" style="background:${tint(BY_ID.get(m.id).types[0], 30)}">
          <img src="${img(m.id)}" alt=""><b>${esc(BY_ID.get(m.id).name)}</b><span>Nivå ${m.lvl}</span></button>`).join('')}</div>`
        : '<p class="hint">Fånga Pokémon i äventyret först, så kan de flytta in.</p>'}
      </div>`;
    $('#back', view).addEventListener('click', render);
    view.querySelectorAll('.hus-pick-btn').forEach((b) => b.addEventListener('click', () => {
      const uid = +b.dataset.uid;
      if (house.pets.includes(uid)) house.pets = house.pets.filter((u) => u !== uid);
      else if (house.pets.length >= 3) { toast('Det får bara bo tre Pokémon i huset.'); speak('Det får bara bo tre Pokémon i huset.'); return; }
      else house.pets.push(uid);
      save(); renderPetPicker(adv);
    }));
  };

  const CARE = [['mata', 'Mata', 'Mums! Den tycker om maten.'], ['leka', 'Leka', 'Wiii! Vad roligt att leka.'], ['borsta', 'Borsta', 'Ahh, vad skönt att bli borstad.']];
  const renderCare = (m) => {
    if (!m) return;
    const p = BY_ID.get(m.id);
    const e = house.happy[m.uid] && house.happy[m.uid].day === today() ? house.happy[m.uid] : { v: happyOf(house, m.uid), day: today(), did: [] };
    const v = happyOf(house, m.uid);
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Huset</button></div>
      <div class="quiz hus-care">
        <div class="hus-care-pic" id="carePic" style="background:${tint(p.types[0], 30)}"><img src="${img(m.id)}" alt=""></div>
        <h1>${esc(p.name)}</h1>
        <p class="hus-hearts big">${'♥'.repeat(v)}${'♡'.repeat(5 - v)}</p>
        <p class="lead" id="careMsg">${v >= 3 ? `${esc(p.name)} är glad och får extra erfarenhet i äventyret!` : `Ta hand om ${esc(p.name)} så blir den gladare.`}</p>
        <div class="hus-care-btns">${CARE.map(([k, l]) => `<button type="button" class="btn big${(e.did || []).includes(k) ? '' : ' yellow'}" data-care="${k}">${l}</button>`).join('')}</div>
        <p class="hint">Man kan mata, leka och borsta en gång var per dag.</p>
      </div>`;
    $('#back', view).addEventListener('click', render);
    view.querySelectorAll('[data-care]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.care, [, , msg] = CARE.find((c) => c[0] === k);
      if ((e.did || []).includes(k)) { const t = 'Det har ni redan gjort idag. Kom tillbaka i morgon!'; $('#careMsg', view).textContent = t; speak(t); return; }
      e.did = [...(e.did || []), k]; e.v = Math.min(5, happyOf(house, m.uid) + 1); e.day = today();
      house.happy[m.uid] = e; save();
      const pic = $('#carePic', view); pic.classList.remove('hop'); void pic.offsetWidth; pic.classList.add('hop');
      speak(msg);
      setTimeout(() => renderCare(m), 700);
    }));
  };

  // Hälsa på syskonet: bara titta, inte ändra.
  const renderVisit = (pid) => {
    stopSpeaking();
    let prof = null;
    try { prof = (JSON.parse(localStorage.getItem('svantedex-profiles') || '{}').list || []).find((p) => String(p.id) === String(pid)); } catch (e) {}
    if (!prof) { render(); return; }
    const h = readHouse(`svantedex-p${pid}-house`), adv = advOf(`svantedex-p${pid}-adventure`);
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Mitt hus</button></div>
      <div class="hus-head"><h1>${esc(PR.genitive(prof.name))} hus</h1>${PR.face(prof.look, 44)}</div>
      ${roomHtml(h, petsOf(h, adv), false)}
      <p class="lead">Du hälsar på hos ${esc(prof.name)}. Här kan du titta, men bara ${esc(prof.name)} kan flytta sakerna.</p>`;
    speak(`Du hälsar på hos ${prof.name}.`);
    $('#back', view).addEventListener('click', render);
  };

  // Används av äventyret: vilka Pokémon är glada (minst tre hjärtan)?
  const happyUids = () => { const h = readHouse(KEY); return h.pets.filter((uid) => happyOf(h, uid) >= 3); };

  window.Hus = { render, preview, happyUids };
  if (location.hash === '#hus') render();
})();
