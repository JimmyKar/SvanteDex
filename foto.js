// Fotoautomaten (flik i garderoben): en remsa med tre bilder på tränaren, en Pokémon och syskonet, med olika miner och bakgrunder.
// Rosetterna (flik i garderoben): en liten sak att fästa på en Pokémon. Varje rosett kräver att något särskilt har klarats av.
// Sparas i svantedex-p<id>-foto: { remsor: [{ id, day, bg, pk, look, sys, min: [ögon, ögon, ögon] }], rosett: { <rosett-id>: Pokémon-nummer } }, standard {}.
// Bilderna sparas som en beskrivning och ritas på nytt, så de tar nästan ingen plats. Läser de andra nycklarna men ändrar dem aldrig.
// Laddas före äventyret, som visar rosetterna på kartan och i laget med Foto.med(nummer).
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return;
  const { ME, PR, BY_ID, img, esc, speak, view, $, toast } = SD;
  const KEY = PR.key('foto'), MAX = 20;
  const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), arr = (x) => (Array.isArray(x) ? x : []);
  const rd = (k) => { try { return obj(JSON.parse(localStorage.getItem(k) || 'null')); } catch (e) { return {}; } };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const read = () => {
    const o = rd(KEY);
    return { ...o, remsor: arr(o.remsor).filter((r) => r && typeof r === 'object' && r.look && typeof r.look === 'object' && Array.isArray(r.min)), rosett: obj(o.rosett) };
  };
  const save = (o) => PR.saveJSON(KEY, o);
  const beats = (land) => obj(obj(rd(PR.key(land)).extra).beats);
  const caughtSet = () => { const s = new Set(); for (const k of ['adventure', 'morgon', 'vader']) for (const id of arr(rd(PR.key(k)).caught)) if (BY_ID.has(id)) s.add(id); return s; };
  const others = () => arr(rd('svantedex-profiles').list).filter((p) => p && p.look && String(p.id) !== String(PR.activeId()));

  // ---------- Rosetter ----------
  // [id, namn, hur man får den, bild i rutan 24 × 24, villkor]. Byt aldrig ett id: det står i sparningarna.
  const band = (c, m) => `<path d="M8 13l-3 10 4-2 3 3 1-9M16 13l3 10-4-2-3 3-1-9" fill="${c}"/><circle cx="12" cy="9" r="8" fill="${c}"/><circle cx="12" cy="9" r="8" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="2.2 1.6"/><circle cx="12" cy="9" r="4.6" fill="#fff"/>${m}`;
  const stj = (c, r = 3.6) => `<path transform="translate(12 9) scale(${r / 10})" d="M0-10L3-3l7 .6-5.4 4.7L6.3 9 0 5.2-6.3 9l1.7-6.7L-10-2.4-3-3z" fill="${c}"/>`;
  const all = (from, to) => { const s = caughtSet(); for (let i = from; i <= to; i++) if (!s.has(i)) return false; return true; };
  const ROSETTER = [
    ['marken', 'Blå rosett', 'Vinn alla sju märken i Kanto.', band('#3D8BEA', stj('#3D8BEA')), () => ['skog', 'strand', 'grotta', 'vulkan', 'sno', 'himmel', 'spok'].every((a) => arr(rd(PR.key('adventure')).badges).includes(a))],
    ['skord', 'Blomman', 'Skörda alla sex sorterna hos Lillemor.', [0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="12" cy="6" rx="3.6" ry="5" fill="#F08CB8" stroke="#fff" stroke-width=".7" transform="rotate(${a} 12 12)"/>`).join('') + '<circle cx="12" cy="12" r="4" fill="#FFC93C"/>', () => arr(rd(PR.key('tradgard')).kinds).length >= 6],
    ['mastare', 'Guldkronan', 'Bli Mästare på Mästarön.', '<path d="M3 20L1.5 7l6 5L12 3l4.5 9 6-5L21 20z" fill="#FFC93C" stroke="#B07F12" stroke-width="1.3" stroke-linejoin="round"/><circle cx="12" cy="16" r="2" fill="#E8483B"/><circle cx="6.5" cy="16.5" r="1.3" fill="#3D8BEA"/><circle cx="17.5" cy="16.5" r="1.3" fill="#3FA34D"/>', () => +obj(obj(rd(PR.key('adventure')).extra).master).champ > 0],
    ['k151', 'Stjärnan', 'Fånga alla 151 Pokémon i Kanto.', '<path d="M12 1l3.2 7.2 7.8.7-5.9 5.2 1.8 7.7L12 17.7 5.1 21.8l1.8-7.7L1 8.9l7.8-.7z" fill="#FFE27A" stroke="#C9901A" stroke-width="1.3" stroke-linejoin="round"/>', () => all(1, 151)],
    ['morgon', 'Lilla solen', 'Rädda morgonen i Morgonlandet.', `<g fill="#F28C28">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M10 5l2-5 2 5z" transform="rotate(${a} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="6.5" fill="#FFC93C" stroke="#fff" stroke-width="1"/><path d="M9.5 13q2.5 2.5 5 0" stroke="#1D2342" stroke-width="1.2" fill="none"/><circle cx="10" cy="10.8" r=".9" fill="#1D2342"/><circle cx="14" cy="10.8" r=".9" fill="#1D2342"/>`, () => !!beats('morgon').slut],
    ['vader', 'Regnbågsrosetten', 'Rädda vädret i Väderlandet.', '<path d="M12 12L2 5v14zM12 12l10-7v14z" fill="#E8483B"/><path d="M12 12L4.5 7v10zM12 12l7.5-5v10z" fill="#FFC93C"/><path d="M12 12L7 9v6zM12 12l5-3v6z" fill="#3D8BEA"/><circle cx="12" cy="12" r="3.2" fill="#fff" stroke="#7B4FD6" stroke-width="1.5"/>', () => !!beats('vader').slut],
    ['k386', 'Guldrosetten', 'Fånga alla 386 Pokémon.', band('#E5B53A', stj('#E8483B', 4)), () => all(1, 386)]
  ];
  const RO = Object.fromEntries(ROSETTER.map((r) => [r[0], r]));
  const svg = (id, s = 24) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${RO[id][3]}</svg>`;
  // Rosetten på en viss Pokémon, som en liten bild i hörnet. Behållaren ska ha position: relative.
  let cache = null;
  const pinned = () => cache || (cache = read().rosett);
  const onPk = (pk) => Object.keys(RO).find((id) => +pinned()[id] === +pk);
  const med = (pk) => { const id = onPk(pk); return id ? `<i class="pk-med">${svg(id, '100%')}</i>` : ''; };
  // Villkoren för 251–386 gäller bara den som har kommit dit, så att inget avslöjas i förväg
  const shown = () => ROSETTER.filter(([id]) => id === 'morgon' ? PR.dexMax() > 151 : id === 'vader' || id === 'k386' ? PR.dexMax() > 251 : true);

  // ---------- Välj en Pokémon ----------
  const pickList = (sel, attr) => {
    const c = [...caughtSet()].sort((a, b) => a - b);
    return c.length ? `<div class="fo-val">${c.map((id) => `<button type="button" class="fo-pk${sel === id ? ' on' : ''}" ${attr}="${id}" aria-label="${esc(BY_ID.get(id).name)}"><img src="${img(id)}" alt="" loading="lazy">${med(id)}</button>`).join('')}</div>` : '<p class="hint">Fånga Pokémon i äventyret först.</p>';
  };

  const st = { bg: 'strand', pk: null, sys: null, take: null, ros: null, sure: null, big: null, busy: false };
  const rosettHtml = () => {
    const pins = read().rosett;
    return `<div class="fo-ros">${shown().map(([id, n, how, , ok]) => { const got = ok(), pk = +pins[id];
      return `<button type="button" class="fo-rosett${got ? '' : ' las'}${st.ros === id ? ' on' : ''}" data-ros="${id}"><span class="fo-rbild">${svg(id, 62)}${got && BY_ID.has(pk) ? `<img src="${img(pk)}" alt="">` : ''}</span><b>${esc(n)}</b><small>${got ? (BY_ID.has(pk) ? `Sitter på ${esc(BY_ID.get(pk).name)}` : 'Tryck för att sätta på') : esc(how)}</small></button>`; }).join('')}</div>
      ${st.ros ? `<h2 class="shop-h2">Vem ska få ${esc(RO[st.ros][1])}?</h2>${BY_ID.has(+pins[st.ros]) ? '<div class="gd-knappar"><button type="button" class="btn" id="foAv">Ta av den</button></div>' : ''}${pickList(+pins[st.ros], 'data-rp')}` : ''}`;
  };
  const rosettBind = (render) => {
    const put = (id, pk) => {
      const o = read(), r = { ...o.rosett };
      for (const k of Object.keys(r)) if (+r[k] === pk) delete r[k]; // en rosett i taget på varje Pokémon
      if (pk) r[id] = pk; else delete r[id];
      if (!save({ ...o, rosett: r })) return false;
      cache = null; return true;
    };
    view.querySelectorAll('[data-ros]').forEach((b) => b.addEventListener('click', () => {
      const r = RO[b.dataset.ros];
      if (!r[4]()) { speak(`${r[1]}. ${r[2]}`); toast(r[2]); return; }
      st.ros = st.ros === r[0] ? null : r[0]; speak(r[1]); render();
    }));
    view.querySelectorAll('[data-rp]').forEach((b) => b.addEventListener('click', () => {
      const pk = +b.dataset.rp, r = RO[st.ros];
      if (!r || !r[4]() || !put(r[0], pk)) return;
      const n = BY_ID.get(pk).name;
      if (window.Sfx) window.Sfx.play('catch');
      toast(`${n} fick ${r[1]}!`); speak(`${n} fick ${r[1]}. Så stolt den ser ut!`); st.ros = null; render();
    }));
    const av = $('#foAv', view); if (av) av.addEventListener('click', () => { if (put(st.ros, 0)) st.ros = null; render(); });
  };

  // ---------- Bakgrunder: [id, namn, hur man får den eller null, bild 200 × 150] ----------
  const kulle = (c, y) => `<path d="M0 ${y}q50-22 100 0t100 0v60H0z" fill="${c}"/>`;
  const stars = [[20, 20], [55, 42], [90, 14], [130, 34], [170, 18], [185, 60], [12, 70], [150, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('');
  const BG = [
    ['strand', 'Stranden', null, '<rect width="200" height="150" fill="#BFE9F7"/><circle cx="166" cy="26" r="15" fill="#FFD84D"/><rect y="68" width="200" height="40" fill="#4FB6D8"/><path d="M0 74q12-6 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><path d="M0 104q100-14 200 0v46H0z" fill="#F6E2A8"/>'],
    ['skog', 'Skogen', null, `<rect width="200" height="150" fill="#CDEBD6"/><g fill="#3F8A3A">${[14, 52, 150, 188].map((x, i) => `<path d="M${x - 24} 104L${x} ${26 + (i % 2) * 14}l24 78z"/>`).join('')}</g>${kulle('#8CC56A', 106)}`],
    ['disco', 'Discot', null, `<rect width="200" height="150" fill="#3B1F5C"/><path d="M100 0L10 150h50zM100 0l90 150h-50z" fill="#F08CB8" opacity=".35"/><path d="M100 0L70 150h60z" fill="#2EC4B6" opacity=".3"/><circle cx="100" cy="14" r="13" fill="#D5D8E0"/><path d="M88 14h24M100 2v24M91 6q9 8 18 0M91 22q9-8 18 0" stroke="#8A90A8" fill="none"/><g>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 25}" y="118" width="25" height="32" fill="${['#E8483B', '#FFC93C', '#3FA34D', '#3D8BEA'][i % 4]}"/>`).join('')}</g>`],
    ['rymd', 'Rymden', null, `<rect width="200" height="150" fill="#1B1E4B"/>${stars}<circle cx="160" cy="44" r="18" fill="#F2A65A"/><ellipse cx="160" cy="44" rx="30" ry="6" fill="none" stroke="#FFE0A8" stroke-width="3" transform="rotate(-18 160 44)"/><path d="M0 116q100-26 200 0v34H0z" fill="#A9B0C3"/><circle cx="40" cy="126" r="7" fill="#8A90A8"/><circle cx="150" cy="130" r="9" fill="#8A90A8"/>`],
    ['slott', 'Slottet', 'Vinn fyra märken i Kanto.', '<rect width="200" height="150" fill="#FBD9E8"/><g fill="#C9B6E8"><rect x="50" y="50" width="100" height="66"/><rect x="36" y="34" width="24" height="82"/><rect x="140" y="34" width="24" height="82"/></g><path d="M32 34l16-26 16 26zM136 34l16-26 16 26z" fill="#E8679E"/><path d="M50 50v-8h12v8h12v-8h12v8h12v-8h12v8h12v-8h12v8h16v-8" fill="#C9B6E8"/><path d="M0 114q100-12 200 0v36H0z" fill="#A6D48A"/>', () => arr(rd(PR.key('adventure')).badges).length >= 4],
    ['hall', 'Mästarhallen', 'Bli Mästare på Mästarön.', '<rect width="200" height="150" fill="#7A2233"/><path d="M0 0h200v18q-25 14-50 0-25 14-50 0-25 14-50 0-25 14-50 0z" fill="#C9A227"/><g fill="#F3E3B5"><rect x="14" y="24" width="16" height="96"/><rect x="170" y="24" width="16" height="96"/></g><path d="M82 34h36v18q-3 18-18 18T82 52z" fill="#FFC93C"/><rect x="92" y="70" width="16" height="14" fill="#C9A227"/><path d="M0 118h200v32H0z" fill="#E8483B"/>', () => +obj(obj(rd(PR.key('adventure')).extra).master).champ > 0, 0],
    ['lyktor', 'Lyktfesten', 'Vinn Lyktmärket i Morgonlandet.', `<rect width="200" height="150" fill="#2A2350"/>${stars}<path d="M0 20q50 26 100 6t100 6" stroke="#8E6C4A" stroke-width="2" fill="none"/>${[[22, 34, '#E8483B'], [62, 40, '#FFC93C'], [104, 32, '#E8679E'], [146, 34, '#E8483B'], [182, 38, '#FFC93C']].map(([x, y, c]) => `<circle cx="${x}" cy="${y + 6}" r="16" fill="${c}" opacity=".25"/><ellipse cx="${x}" cy="${y + 6}" rx="10" ry="9" fill="${c}"/>`).join('')}<path d="M0 116h200v34H0z" fill="#4A3B6B"/>`, () => arr(rd(PR.key('morgon')).badges).includes('lykt'), 151],
    ['svampar', 'Svampregnet', 'Vinn Svampmärket i Väderlandet.', `<rect width="200" height="150" fill="#EADCEB"/>${[[24, 24], [70, 46], [120, 20], [168, 44], [44, 76], [152, 86]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 25 - 50})"><path d="M-12 0q0-13 12-13T12 0z" fill="#E8483B"/><rect x="-4" y="0" width="8" height="10" rx="3" fill="#FFF6E0"/><circle cx="-4" cy="-6" r="2" fill="#fff"/><circle cx="4" cy="-5" r="2" fill="#fff"/></g>`).join('')}${kulle('#9CC58A', 112)}`, () => arr(rd(PR.key('vader')).badges).includes('svamp'), 251],
    ['bubbla', 'Under havet', 'Vinn Pärlmärket i Väderlandet.', `<rect width="200" height="150" fill="#2E86B8"/><g fill="none" stroke="#CFF1FB" stroke-width="2">${[[20, 30, 7], [44, 60, 4], [164, 24, 9], [184, 70, 5], [96, 14, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><path d="M14 130V92M14 108l-10-12M14 100l10-12M184 130V84M184 104l-11-12M184 96l10-10" stroke="#F08CB8" stroke-width="7" stroke-linecap="round"/><path d="M0 120q100-14 200 0v30H0z" fill="#F0DDA6"/>`, () => arr(rd(PR.key('vader')).badges).includes('korall'), 251],
    ['regnbage', 'Regnbågen', 'Rädda vädret i Väderlandet.', `<rect width="200" height="150" fill="#CFEAFB"/>${['#E8483B', '#F28C28', '#FFC93C', '#3FA34D', '#3D8BEA', '#7B4FD6'].map((c, i) => `<path d="M${14 + i * 8} 122a${86 - i * 8} ${96 - i * 8} 0 0 1 ${172 - i * 16} 0" fill="none" stroke="${c}" stroke-width="8"/>`).join('')}<g fill="#fff"><circle cx="16" cy="118" r="16"/><circle cx="36" cy="124" r="13"/><circle cx="184" cy="118" r="16"/><circle cx="164" cy="124" r="13"/></g><path d="M0 126q100-10 200 0v24H0z" fill="#A6D48A"/>`, () => !!beats('vader').slut, 251]
  ];
  const BGID = Object.fromEntries(BG.map((b) => [b[0], b]));
  const bgOpen = (b) => !b[4] || b[4]();

  // En bild. n = 0–2 ger lite olika rörelser. Ansiktet byts mellan bilderna.
  const place = (s, x, y, w, rot = 0) => `<g transform="rotate(${rot} ${x + w / 2} ${y + w})">${s.replace('<svg ', `<svg x="${x}" y="${y}" `)}</g>`;
  const ruta = (r, n) => {
    const bg = BGID[r.bg] || BG[0], sys = r.sys && typeof r.sys === 'object' ? r.sys : null, pk = BY_ID.has(+r.pk) ? +r.pk : 0, id = pk && onPk(pk);
    const eyes = r.min[n], look = { ...r.look, ...(eyes === '' || eyes === undefined ? {} : { eyes: eyes || null }) };
    const jump = [0, 10, 4][n], mx = sys ? (pk ? 4 : 34) : pk ? 26 : 62;
    return `<svg viewBox="0 0 200 150" class="fo-ruta" aria-hidden="true">${bg[3]}
      ${sys ? place(PR.avatar(sys, 78), pk ? 62 : 94, 36 - [6, 0, 8][n], 78, [4, -5, 0][n]) : ''}
      ${pk ? `<image href="${img(pk)}" x="${sys ? 128 : 112}" y="${(sys ? 74 : 62) - jump}" width="${sys ? 68 : 78}" height="${sys ? 68 : 78}"/>${id ? `<svg x="${sys ? 172 : 164}" y="${(sys ? 74 : 62) - jump}" width="24" height="24" viewBox="0 0 24 24">${RO[id][3]}</svg>` : ''}` : ''}
      ${place(PR.avatar(look, 80), mx, 36 - [0, 6, 0][n], 80, [0, 5, -5][n])}</svg>`;
  };
  const remsa = (r) => `<div class="fo-remsa">${[0, 1, 2].map((n) => ruta(r, n)).join('')}<small>${esc(r.day || '')}</small></div>`;

  const MINER = ['glada', 'blink', 'hjartan', 'stjarnor', 'trott', 'katt', 'fransar'];
  const snap = () => {
    const l = SD.shuffle(MINER), s = others().find((p) => String(p.id) === String(st.sys));
    return { day: today(), bg: st.bg, pk: st.pk || null, look: { ...ME.look }, sys: s ? { ...s.look } : null, min: ['', l[0], l[1]] };
  };
  const fotoHtml = () => {
    const o = read(), prev = { bg: st.bg, pk: st.pk, look: ME.look, sys: (others().find((p) => String(p.id) === String(st.sys)) || {}).look, min: ['', '', ''] };
    if (st.take) return `<div class="fo-klar">${remsa(st.take)}<div><h2 class="shop-h2">Klick, klick, klick!</h2><p class="hint">Blev det en bra remsa?</p><div class="gd-knappar"><button type="button" class="btn yellow big" id="foSpara">Spara i albumet</button><button type="button" class="btn big" id="foOm">Ta en ny</button></div></div></div>`;
    const big = st.big !== null && o.remsor.find((r) => String(r.id) === st.big);
    if (big) return `<div class="fo-klar">${remsa(big)}<div><div class="gd-knappar"><button type="button" class="btn yellow big" id="foStang">Tillbaka</button><button type="button" class="btn" id="foBort">${st.sure ? 'Säker? Ta bort' : 'Ta bort'}</button></div></div></div>`;
    return `<div class="fo-kamera" id="foKam">${ruta(prev, 0)}<span id="foNed" aria-live="assertive"></span></div>
      <button type="button" class="btn yellow big" id="foTa">Ta kort!</button>
      <h2 class="shop-h2">Bakgrund</h2>
      <div class="fo-bgs">${BG.filter((b) => PR.dexMax() > (b[5] || 0)).map((b) => `<button type="button" class="fo-bg${st.bg === b[0] ? ' on' : ''}${bgOpen(b) ? '' : ' las'}" data-bg="${b[0]}"><svg viewBox="0 0 200 150" aria-hidden="true">${b[3]}</svg><b>${esc(b[1])}</b></button>`).join('')}</div>
      ${others().length ? `<h2 class="shop-h2">Vem är med?</h2><div class="gd-knappar">${others().map((p) => `<button type="button" class="btn${String(st.sys) === String(p.id) ? ' on' : ''}" data-sys="${esc(String(p.id))}" aria-pressed="${String(st.sys) === String(p.id)}">${PR.face(p.look, 34)}${esc(p.name)}</button>`).join('')}</div>` : ''}
      <h2 class="shop-h2">Vilken Pokémon är med?</h2>${pickList(st.pk, 'data-fp')}
      <h2 class="shop-h2">Mitt fotoalbum (${o.remsor.length} av ${MAX})</h2>
      <div class="fo-album">${[...o.remsor].reverse().map((r) => `<button type="button" data-fr="${esc(String(r.id))}" aria-label="Visa bilden">${remsa(r)}</button>`).join('') || '<p class="hint">Här hamnar bilderna du sparar.</p>'}</div>`;
  };
  const fotoBind = (render) => {
    const on = (id, fn) => { const b = $(id, view); if (b) b.addEventListener('click', fn); };
    view.querySelectorAll('[data-bg]').forEach((b) => b.addEventListener('click', () => { const x = BGID[b.dataset.bg]; if (!bgOpen(x)) { toast(x[2]); speak(`${x[1]}. ${x[2]}`); return; } st.bg = x[0]; speak(x[1]); render(); }));
    view.querySelectorAll('[data-sys]').forEach((b) => b.addEventListener('click', () => { st.sys = String(st.sys) === b.dataset.sys ? null : b.dataset.sys; render(); }));
    view.querySelectorAll('[data-fp]').forEach((b) => b.addEventListener('click', () => {
      const pk = +b.dataset.fp, y = b.parentNode.scrollTop; st.pk = st.pk === pk ? null : pk; if (st.pk) speak(BY_ID.get(pk).name);
      render(); const v = $('.fo-val', view); if (v) v.scrollTop = y;
    }));
    view.querySelectorAll('[data-fr]').forEach((b) => b.addEventListener('click', () => { st.big = b.dataset.fr; st.sure = null; render(); scrollTo(0, 0); }));
    on('#foTa', async () => {
      if (st.busy) return;
      st.busy = true;
      const kam = $('#foKam', view), ned = $('#foNed', view), snabb = matchMedia('(prefers-reduced-motion: reduce)').matches;
      kam.scrollIntoView({ block: 'center' });
      try {
        for (const t of ['3', '2', '1', 'Le!']) { ned.textContent = t; speak(t); await new Promise((r) => setTimeout(r, snabb ? 150 : 750)); if (!kam.isConnected) return; }
        ned.textContent = ''; if (!snabb) kam.classList.add('blixt');
        if (window.Sfx) window.Sfx.play('right');
        await new Promise((r) => setTimeout(r, snabb ? 50 : 350));
        if (!kam.isConnected) return; // barnet har bytt sida
        st.take = snap(); render(); scrollTo(0, 0);
      } finally { st.busy = false; }
    });
    on('#foOm', () => { st.take = null; render(); });
    on('#foSpara', () => {
      const o = read();
      if (o.remsor.length >= MAX) { toast('Albumet är fullt. Ta bort en bild först.'); speak('Albumet är fullt. Ta bort en bild först.'); return; }
      const id = o.remsor.reduce((m, r) => Math.max(m, +r.id || 0), 0) + 1;
      if (!save({ ...o, remsor: [...o.remsor, { id, ...st.take }] })) return;
      st.take = null; toast('Bilden är sparad i albumet!'); speak('Bilden är sparad i albumet!'); render();
    });
    on('#foStang', () => { st.big = null; render(); });
    on('#foBort', () => {
      if (!st.sure) { st.sure = true; render(); return; }
      const o = read(); if (save({ ...o, remsor: o.remsor.filter((r) => String(r.id) !== st.big) })) st.big = null; st.sure = null; render();
    });
  };
  const enter = () => { st.take = null; st.big = null; st.sure = null; st.ros = null; if (st.pk === null && ME.look.companion && caughtSet().has(ME.look.companion)) st.pk = ME.look.companion; };

  window.Foto = { med, svg, caughtSet, enter, count: () => read().remsor.length, ros: () => Object.keys(read().rosett).length,
    earned: () => shown().filter((r) => r[4]()).map((r) => r[0]), T: {
      foto: [fotoHtml, fotoBind, 'Välkommen till fotoautomaten! Välj bakgrund och vem som är med. Tryck sedan på Ta kort.'],
      rosett: [rosettHtml, rosettBind, 'Här är dina rosetter. Klarar du något riktigt svårt får du en, och den får sitta på en Pokémon.'] } };
})();
