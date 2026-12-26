// Byarna: klädaffären och garderoben. Lövbyn är öppen från början.
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return;
  const { ME, PR, BY_ID, img, esc, speak, stopSpeaking, view, $, I } = SD;

  const VILLAGES = [
    { id: 'mode', name: 'Modehuset', keeper: 'Yvette', bg: '#FCEBF3', need: null,
      look: { skin: '#B97C55', hairStyle: 'bullar', hair: '#2B2B2B', head: null, shirt: '#7B4FD6', shirtPattern: 'stjarnor', shirtStyle: 'klanning', pants: '#2B2B2B', face: 'glasogon', smycke: 'orhangen' } },
    { id: 'skog', name: 'Lövbyn', keeper: 'Bertil', bg: '#E9F3DE', need: null,
      look: { skin: '#E3B08B', hairStyle: 'kort', hair: '#2B2B2B', head: 'solhatt', headColor: '#F6E7B8', shirt: '#5FAE48', pants: '#6B4423' } },
    { id: 'strand', name: 'Strandbyn', keeper: 'Sally', bg: '#FFF1CF', need: ['skog', 'Lövmärket'],
      look: { skin: '#F6D2B8', hairStyle: 'lockigt', hair: '#E0A43A', head: 'harband', headColor: '#2EC4B6', face: 'solglas', shirt: '#FFFFFF', shirtPattern: 'randbla', pants: '#2EC4B6', pantsStyle: 'shorts' } },
    { id: 'grotta', name: 'Grottbyn', keeper: 'Gruvis', bg: '#ECE6F5', need: ['strand', 'Vågmärket'],
      look: { skin: '#B97C55', hairStyle: 'kort', hair: '#6B4423', head: 'hjalm', headColor: '#F2C318', shirt: '#8E6C4A', shirtPattern: 'zigzag', pants: '#6B5A30', neck: '#E8483B' } },
    { id: 'vulkan', name: 'Eldbyn', keeper: 'Glöd', bg: '#FDE6DA', need: ['grotta', 'Stenmärket'],
      look: { skin: '#FBE0CC', hairStyle: 'flator', hair: '#C8553D', head: null, shirt: '#E8483B', shirtPattern: 'flammor', pants: '#2B2B2B', back: '#7B4FD6', backType: 'cape' } },
    { id: 'sno', name: 'Snöbyn', keeper: 'Frost', bg: '#E6F3FB', need: ['vulkan', 'Eldmärket'],
      look: { skin: '#F6D2B8', hairStyle: 'kort', hair: '#D5D8E0', head: 'mossa', headColor: '#5BA8D9', shirt: '#FFFFFF', shirtPattern: 'zigzag', pants: '#3D5A8A', neck: '#5BA8D9' } },
    { id: 'himmel', name: 'Molnbyn', keeper: 'Fjäder', bg: '#EEF3FF', need: ['sno', 'Ismärket'],
      look: { skin: '#E3B08B', hairStyle: 'langlockigt', hair: '#FFFFFF', head: 'harband', headColor: '#7F9BE0', shirt: '#FFFFFF', pants: '#7F9BE0', back: '#FFFFFF', backType: 'vingar' } },
    { id: 'spok', name: 'Spökbyn', keeper: 'Viskan', bg: '#ECE8F7', need: ['himmel', 'Molnmärket'],
      look: { skin: '#F4F2FA', hairStyle: 'langt', hair: '#2B2240', head: 'mossa', headColor: '#3B2A5C', face: 'glasogon', shirt: '#9B7FE6', pants: '#3B2A5C', back: '#3B2A5C', backType: 'cape' } }
  ];
  // Väderboden syns bara för den som har kommit till Väderlandet (PR.vaderOpen). Varorna öppnas av märkena där.
  if (PR.vaderOpen()) VILLAGES.push({ id: 'vader', name: 'Väderboden', keeper: 'Rolle', bg: 'linear-gradient(100deg,#CFE3F5 50%,#FFE9B0 50%)', need: null,
    look: { skin: '#F1C7A8', hairStyle: 'kort', hair: '#2B2B2B', mustache: '#2B2B2B', head: 'solhatt', headColor: '#FFC93C', shirt: '#FFC93C', pants: '#3D5A8A', tall: true } });
  const markOk = (it) => { if (!it.mark) return true; try { return ((JSON.parse(localStorage.getItem(PR.key('vader')) || 'null') || {}).badges || []).includes(it.mark); } catch (e) { return false; } };
  const CATS = [['klanning', 'Klänningar'], ['head', 'Huvud'], ['hair', 'Hår'], ['ansikte', 'Ansikte'], ['shirt', 'Tröjor'], ['pants', 'Byxor, kjolar'], ['feet', 'Skor'], ['smycke', 'Halsdukar och smycken'], ['hand', 'I handen'], ['back', 'Ryggen'], ['drakt', 'Dräkter'], ['pet', 'Följeslagare'], ['hem', 'Hem'], ['lyx', 'Lyxhyllan']];
  const CAT = { hairColor: 'hair', face: 'ansikte', eyes: 'ansikte', smink: 'ansikte', neck: 'smycke' };
  const isHome = (it) => ['hem', 'tapet', 'golv'].includes(it.slot);
  const inCat = (it, cat) => cat === 'hem' ? isHome(it) : !isHome(it) && (it.cat || CAT[it.slot] || it.slot) === cat;
  // Ögon, ansiktsmålning och smycken är små och visas på nära håll
  const narbild = (it) => ['face', 'eyes', 'smink', 'smycke'].includes(it.slot);
  const coinIcon = (s = 24) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#F6C443" stroke="#B8861B" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#B8861B" stroke-width="1.5"/></svg>`;
  const adventure = () => { try { return JSON.parse(localStorage.getItem(PR.key('adventure')) || 'null') || {}; } catch (e) { return {}; } };
  const badges = () => adventure().badges || [];
  const open = (v) => !v.need || badges().includes(v.need[0]);

  // Flikarna som finns i garderob.js. Där är man i sin egen garderob, inte i en by.
  const OWN = { farga: 'Färgverkstaden', rita: 'Rita ett märke', outfits: 'Mina outfits', foto: 'Fotoautomaten', rosett: 'Rosetter' };
  const ui = { tab: 'shop', cat: 'klanning', pick: null, village: 'mode', back: '#spel' };

  const render = (back) => {
    if (back) ui.back = back;
    stopSpeaking();
    const look = ME.look;
    const w = PR.wallet();
    const v = VILLAGES.find((x) => x.id === ui.village);
    const newRewards = PR.checkRewards();
    if (newRewards.length) { SD.toast(`Belöning: ${newRewards.join(' och ')}!`); speak(`Grattis! Du fick ${newRewards.join(' och ')}!`); }
    // Bara de flikar som har något i sig visas. Lyxhyllan visar också belöningarna och finns därför alltid i affären.
    const listFor = (cat) => PR.ITEMS.filter((it) => ui.tab === 'shop'
      ? it.village === ui.village && it.price > 0 && markOk(it) && (cat === 'lyx' ? it.lyx : !it.lyx && inCat(it, cat))
      : PR.owns(it.id) && it.set && it.slot !== 'farg' && inCat(it, cat));
    const cats = CATS.filter(([k]) => ui.tab === 'shop' ? k === 'lyx' || listFor(k).length : k === 'pet' ? PR.owns('x-foljeslagare') : k !== 'lyx' && k !== 'hem' && listFor(k).length);
    if (!cats.some(([k]) => k === ui.cat)) ui.cat = (cats.find(([k]) => k === 'head') || cats[0])[0];
    const items = listFor(ui.cat);
    const rewards = PR.ITEMS.filter((it) => it.reward && (!it.sen || PR.vaderOpen()) && !['hem', 'tapet', 'golv'].includes(it.slot));
    const gd = PR.garderob(), own = OWN[ui.tab] && window.Garderob ? window.Garderob : null, dy = (it) => PR.dyed(it, gd);
    const picked = ui.pick ? PR.ITEM[ui.pick] : null;
    const preview = own ? own.preview(look) : picked && picked.set ? PR.wear(look, dy(picked)) : look;
    const hasPet = PR.owns('x-foljeslagare');
    const caught = (adventure().caught || []).filter((id) => BY_ID.has(id));

    let say = `Hej ${ME.name}! Jag heter ${v.keeper}. Välkommen till ${v.name}! Tryck på något för att prova.`;
    if (v.id === 'vader') { const n = PR.ITEMS.filter((it) => it.village === 'vader' && !markOk(it)).length; say = `Hej ${ME.name}! Här säljer jag saker från hela Väderlandet.${n ? ' Varje märke du vinner där ger nya varor!' : ' Nu har du alla märken, så allt är framme!'}`; }
    if (ui.tab === 'wardrobe') say = 'Tryck på det du vill ha på dig.';
    if (own) say = own.say(ui.tab);
    if (picked && ui.tab === 'shop') {
      if (PR.owns(picked.id)) say = `Den där har du redan, ${ME.name}!`;
      else if (w.coins >= picked.price) say = `${picked.name} passar dig! Den kostar ${picked.price} mynt.`;
      else say = `${picked.name} kostar ${picked.price} mynt. Du behöver ${picked.price - w.coins} mynt till. Spela och samla mer!`;
    }

    const cards = items.map((it) => {
      const on = it.set && PR.isOn(look, dy(it));
      const owned = PR.owns(it.id);
      const prev = it.id === 'x-foljeslagare'
        ? `<img src="${img(caught[0] || 25)}" alt="" class="shop-pet">`
        : isHome(it) && window.Hus ? window.Hus.preview(it) : narbild(it) ? `<span class="by-nara">${PR.avatar(on ? look : PR.wear(look, dy(it)), 120)}</span>` : PR.avatar(on ? look : PR.wear(look, dy(it)), 68);
      return `<button type="button" class="shop-item${ui.pick === it.id ? ' picked' : ''}${on ? ' on' : ''}" data-id="${it.id}">
          <span class="shop-prev">${prev}</span>
          <span class="shop-name">${esc(it.name)}</span>
          ${ui.tab === 'shop'
            ? (owned ? '<span class="shop-owned">Har redan</span>' : `<span class="shop-price">${coinIcon(18)}${it.price}</span>`)
            : (on ? '<span class="shop-owned">På dig</span>' : '<span class="shop-wear">Ta på</span>')}
        </button>`;
    }).join('');

    let action = '';
    if (ui.tab === 'shop' && picked) {
      if (PR.owns(picked.id)) action = isHome(picked) ? '<a class="btn big" href="#hus">Till mitt hus</a>' : `<button type="button" class="btn big" id="wearNow">Ta på ${esc(picked.name)}</button>`;
      else if (w.coins >= picked.price) action = `<button type="button" class="btn yellow big" id="buy">${coinIcon(26)} Köp ${esc(picked.name)} för ${picked.price}</button>`;
      else action = `<button type="button" class="btn big" disabled>Du behöver ${picked.price - w.coins} mynt till</button>`;
    }

    const rewardSection = ui.tab === 'shop' && ui.cat === 'lyx' ? `
      <h2 class="shop-h2">Belöningar som inte går att köpa</h2>
      <div class="shop-grid">
        ${rewards.map((it) => `<div class="shop-item reward${PR.owns(it.id) ? ' got' : ''}">
          <span class="shop-prev">${PR.avatar(PR.wear(look, it), 64)}</span>
          <span class="shop-name">${esc(it.name)}</span>
          <span class="${PR.owns(it.id) ? 'shop-owned' : 'shop-wear'}">${PR.owns(it.id) ? 'Din!' : esc(it.reward)}</span></div>`).join('')}
      </div>` : '';
    const petSection = ui.tab === 'wardrobe' && ui.cat === 'pet' && hasPet ? `
      <h2 class="shop-h2">Följeslagare</h2>
      <div class="shop-grid">
        <button type="button" class="shop-item${!look.companion ? ' on' : ''}" data-pet="0"><span class="shop-prev"><span class="nopet">Ingen</span></span><span class="shop-name">Ingen</span></button>
        ${caught.map((id) => `<button type="button" class="shop-item${look.companion === id ? ' on' : ''}" data-pet="${id}">
          <span class="shop-prev"><img src="${img(id)}" alt="" class="shop-pet"></span><span class="shop-name">${esc(BY_ID.get(id).name)}</span></button>`).join('')}
      </div>
      ${caught.length ? '' : '<p class="hint">Fånga Pokémon i äventyret så kan de följa med dig.</p>'}` : '';

    view.innerHTML = `
      <div class="bar">
        <a class="btn" href="${ui.back}">${I.back}Tillbaka</a>
        <span class="adv-pill">${coinIcon(26)}<span id="coins">${w.coins}</span> mynt</span>
      </div>
      <div class="village">
        <div class="village-left">
          <div class="adv-head"><h1>${esc(own ? OWN[ui.tab] : ui.tab === 'wardrobe' ? 'Min garderob' : v.name)}</h1></div>
          <div class="bubble"><span class="keeper">${PR.face(v.look, 52)}<b>${esc(v.keeper)}</b></span><p>${esc(say)}</p><button type="button" class="btn round" id="sayB" aria-label="Läs högt">${I.speaker}</button></div>
          <div class="mirror" id="mirror" style="background:${v.bg}">
            ${PR.avatar(preview, 210)}
            ${look.companion ? `<span class="mirror-pet"><img src="${img(look.companion)}" alt="">${window.Foto ? window.Foto.med(look.companion) : ''}</span>` : ''}
          </div>
          <span class="mirror-name display">${esc(ME.name)}</span>
        </div>
        <div class="village-right">
          <div class="vtabs" ${ui.tab === 'shop' ? '' : 'hidden'}>
            ${VILLAGES.map((x) => `<button type="button" class="chip${x.id === ui.village ? ' on' : ''}" data-v="${x.id}" ${open(x) ? '' : 'aria-disabled="true"'}>${esc(x.name)}${open(x) ? '' : ' (låst)'}</button>`).join('')}
          </div>
          <div class="tabs2">
            <button type="button" class="btn${ui.tab === 'shop' ? ' on' : ''}" data-tab="shop">Affären</button>
            <button type="button" class="btn${ui.tab === 'wardrobe' ? ' on' : ''}" data-tab="wardrobe">Min garderob</button>
            ${window.Garderob ? [['farga', 'Färga'], ['rita', 'Rita'], ['outfits', 'Outfits'], ['foto', 'Foto'], ['rosett', 'Rosetter']].map(([k, l]) => `<button type="button" class="btn${ui.tab === k ? ' on' : ''}" data-tab="${k}">${l}</button>`).join('') : ''}
          </div>
          ${own ? own.html(ui.tab) : ''}
          <div class="chips by-cats" ${own ? 'hidden' : ''}>
            ${cats
              .map(([k, l]) => [k, k !== 'smycke' ? l : listFor(k).every((it) => it.slot === 'smycke') ? 'Smycken' : listFor(k).every((it) => it.slot === 'neck') ? 'Halsdukar' : l])
              .map(([k, l]) => `<button type="button" class="chip${k === ui.cat ? ' on' : ''}" data-cat="${k}">${l}</button>`).join('')}
          </div>
          ${own || ui.cat === 'pet' || (ui.cat === 'lyx' && !items.length) ? '' : items.length ? `<div class="shop-grid">${cards}</div>` : `<p class="hint">${ui.tab === 'shop' ? ('Här finns inget just nu.') : 'Här har du inget än. Köp något i affären!'}</p>`}
          ${rewardSection}
          ${petSection}
          <div class="shop-action">${action}</div>
        </div>
      </div>`;

    $('#sayB', view).addEventListener('click', () => speak(say));
    if (own) own.bind(ui.tab, render);
    view.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
      const x = VILLAGES.find((y) => y.id === b.dataset.v);
      if (!open(x)) { speak(`${x.name} öppnas när du har vunnit ${x.need[1]} i äventyret.`); SD.toast(`${x.name} öppnas med ${x.need[1]}`); return; }
      ui.village = x.id; ui.pick = null; render();
    }));
    view.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { ui.tab = b.dataset.tab; ui.pick = null; if (window.Garderob) window.Garderob.enter(ui.tab); render(); }));
    view.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { ui.cat = b.dataset.cat; ui.pick = null; render(); }));
    view.querySelectorAll('.shop-item[data-id]').forEach((b) => b.addEventListener('click', () => {
      const it = PR.ITEM[b.dataset.id];
      speak(it.name);
      if (ui.tab === 'wardrobe') { PR.setLook(PR.wear(ME.look, dy(it))); render(); return; }
      ui.pick = it.id; render();
    }));
    view.querySelectorAll('[data-pet]').forEach((b) => b.addEventListener('click', () => {
      const id = +b.dataset.pet;
      PR.setLook({ ...ME.look, companion: id || null });
      if (id) speak(`${BY_ID.get(id).name} följer med dig!`);
      render();
    }));
    const buyBtn = $('#buy', view);
    if (buyBtn) buyBtn.addEventListener('click', () => {
      const it = picked;
      if (!PR.buy(it.id)) return;
      if (it.set) PR.setLook(PR.wear(ME.look, it));
      speak(`Tack! Nu är ${it.name} din.`);
      SD.toast(`Du köpte ${it.name}!`);
      if (it.id === 'x-foljeslagare') { ui.tab = 'wardrobe'; ui.cat = 'pet'; }
      ui.pick = null; render();
    });
    const wearBtn = $('#wearNow', view);
    if (wearBtn) wearBtn.addEventListener('click', () => {
      if (picked.set) PR.setLook(PR.wear(ME.look, dy(picked)));
      else { ui.tab = 'wardrobe'; ui.cat = 'pet'; }
      ui.pick = null; render();
    });
  };

  window.Byn = { render };
  if (location.hash === '#byn') render('#spel');
})();
