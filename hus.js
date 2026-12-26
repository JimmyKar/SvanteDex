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
  const save = () => { PR.saveJSON(KEY, house); };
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
  // Nya möbler (julpynt, leksaker och trädgård)
  Object.assign(F, {
    // Lyktstaden (akt 2)
    'm-lykta': [12, '<path d="M50 4v8" stroke="#3B2A1E" stroke-width="3"/><rect x="40" y="11" width="20" height="6" rx="2" fill="#C9A227"/><ellipse cx="50" cy="42" rx="24" ry="27" fill="#E8483B"/><path d="M34 28q16 14 32 0M28 42h44M34 56q16-14 32 0" stroke="#B0322A" stroke-width="2" fill="none"/><ellipse cx="50" cy="42" rx="11" ry="17" fill="#FFB347" opacity=".6"/><rect x="40" y="67" width="20" height="6" rx="2" fill="#C9A227"/><path d="M45 73v16M50 73v19M55 73v16" stroke="#F2C318" stroke-width="2.5"/>'],
    'm-lyktslinga': [24, '<path d="M2 12q48 34 96 0" stroke="#3B2A1E" stroke-width="2" fill="none"/>' + [[14, 22, '#E8483B'], [32, 29, '#F2C318'], [50, 31, '#3D8BEA'], [68, 29, '#E8483B'], [86, 22, '#F2C318']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y + 8}" rx="7" ry="9" fill="${c}"/><ellipse cx="${x}" cy="${y + 8}" rx="3" ry="5" fill="#FFE9A8" opacity=".7"/>`).join('')],
    'm-rismatta': [30, '<ellipse cx="50" cy="82" rx="48" ry="14" fill="#E3C77A"/><ellipse cx="50" cy="82" rx="40" ry="10" fill="none" stroke="#C9A24D" stroke-width="2"/><ellipse cx="50" cy="82" rx="28" ry="6" fill="none" stroke="#C9A24D" stroke-width="2"/><path d="M2 82h96" stroke="#B88A3A" stroke-width="1.5" opacity=".5"/>'],
    'm-nattlykta': [10, '<path d="M50 6v8" stroke="#3B2A1E" stroke-width="3"/><path d="M36 14h28l-4 8H40z" fill="#2B2B3A"/><rect x="34" y="22" width="32" height="50" rx="4" fill="#FFE9A8" stroke="#2B2B3A" stroke-width="4"/><path d="M50 22v50M34 47h32" stroke="#2B2B3A" stroke-width="2"/><ellipse cx="50" cy="50" rx="7" ry="10" fill="#F7B733"/><path d="M30 72h40l-4 8H34z" fill="#2B2B3A"/><path d="M36 80h28v12H36z" fill="#3B2A1E"/>'],
    'm-ledarpokal': [10, '<path d="M30 12h40v20c0 16-10 26-20 26S30 48 30 32z" fill="#C9D3E0" stroke="#7E8AA0" stroke-width="3"/><path d="M30 18H18c0 14 6 20 14 22M70 18h12c0 14-6 20-14 22" fill="none" stroke="#7E8AA0" stroke-width="4"/><path d="M44 58h12v16H44z" fill="#7E8AA0"/><rect x="30" y="74" width="40" height="18" rx="3" fill="#5A4E80"/><path d="M50 22l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z" fill="#F5A04A"/>'],
    // Från Lillemors trädgård, frön från Lyktstaden
    'g-drakfrukt': [12, '<path d="M32 76h36l-4 20H36z" fill="#B5651D"/><path d="M50 76V40M50 56L34 46V30M50 50l16-10V26" stroke="#5FAE48" stroke-width="8" stroke-linecap="round" fill="none"/><ellipse cx="34" cy="26" rx="7" ry="9" fill="#E8679E"/><ellipse cx="66" cy="22" rx="7" ry="9" fill="#E8679E"/><path d="M28 24l-4-3M40 24l4-3M60 20l-4-3M72 20l4-3" stroke="#5FAE48" stroke-width="2"/>'],
    // Mästarpokalen (aventyr-mastar.js)
    'm-mastarpokal': [10, '<path d="M30 14h40v18c0 16-10 26-20 26S30 48 30 32z" fill="#F7C72C" stroke="#C9A227" stroke-width="3"/><path d="M30 20H18c0 14 6 20 14 20M70 20h12c0 14-6 20-14 20" fill="none" stroke="#C9A227" stroke-width="4"/><rect x="44" y="58" width="12" height="16" fill="#C9A227"/><rect x="30" y="74" width="40" height="12" rx="3" fill="#6B4423"/><path d="M50 22l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff"/>'],
    // Från Lillemors trädgård (tradgard.js)
    'g-tulpaner': [10, '<path d="M38 62h24l-4 32H42z" fill="#BFE3F5" stroke="#7FB6D6" stroke-width="2"/><path d="M50 62V30M42 62L36 36M58 62l6-26" stroke="#4E9A3B" stroke-width="3"/><path d="M42 30c0-8 4-12 8-12s8 4 8 12c-3 3-13 3-16 0z" fill="#E8679E"/><path d="M30 36c0-7 3-10 6-10s7 3 7 10c-3 2-11 2-13 0z" fill="#E8483B"/><path d="M57 36c0-7 4-10 7-10s6 3 6 10c-2 2-10 2-13 0z" fill="#F7C72C"/>'],
    'g-solros': [12, '<rect x="30" y="80" width="40" height="16" rx="4" fill="#B5651D"/><path d="M42 80V30M60 80V44" stroke="#4E9A3B" stroke-width="4"/><path d="M42 60c-10 0-14-6-14-10 8 0 12 4 14 10zM60 66c10 0 14-6 14-10-8 0-12 4-14 10z" fill="#5FAE48"/>' + Array.from({ length: 10 }, (_, k) => `<ellipse cx="42" cy="18" rx="4" ry="8" fill="#F7C72C" transform="rotate(${k * 36} 42 28)"/>`).join('') + '<circle cx="42" cy="28" r="7" fill="#6B4423"/>' + Array.from({ length: 10 }, (_, k) => `<ellipse cx="60" cy="35" rx="3.5" ry="7" fill="#F7C72C" transform="rotate(${k * 36} 60 44)"/>`).join('') + '<circle cx="60" cy="44" r="6" fill="#6B4423"/>'],
    'g-pumpa': [12, '<ellipse cx="50" cy="78" rx="40" ry="20" fill="#F28C28"/><path d="M30 62v32M70 62v32M50 58v40" stroke="#D86E12" stroke-width="3"/><rect x="46" y="50" width="8" height="12" rx="3" fill="#6B4423"/><path d="M54 54c8-6 14-2 16 2" stroke="#4E9A3B" stroke-width="3" fill="none"/>'],
    'm-julgran': [16, '<path d="M50 4l10 8-4 2 14 18h-8l16 22H66l18 24H16l18-24H22l16-22h-8l14-18-4-2z" fill="#2F6E22"/><rect x="44" y="78" width="12" height="16" fill="#6B4423"/><path d="M50 2l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#FFE27A"/><circle cx="40" cy="40" r="4" fill="#E8483B"/><circle cx="60" cy="52" r="4" fill="#3D8BEA"/><circle cx="36" cy="64" r="4" fill="#F7D02C"/><circle cx="64" cy="70" r="4" fill="#E8483B"/><circle cx="52" cy="28" r="3.5" fill="#F7D02C"/>'],
    'm-julstjarna': [9, '<path d="M50 4l11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z" fill="#FFE27A" stroke="#E5B53A" stroke-width="3"/>'],
    'm-tv': [16, '<rect x="6" y="14" width="88" height="62" rx="8" fill="#2B2B2B"/><rect x="12" y="20" width="76" height="50" rx="4" fill="#5BA8D9"/><path d="M44 34l16 11-16 11z" fill="#fff"/><rect x="40" y="76" width="20" height="10" fill="#2B2B2B"/><rect x="26" y="86" width="48" height="8" rx="3" fill="#2B2B2B"/>'],
    'm-boll': [7, '<circle cx="50" cy="66" r="30" fill="#fff" stroke="#1D2342" stroke-width="3"/><path d="M50 36a30 30 0 0 1 28 20L50 66z" fill="#E8483B"/><path d="M22 56a30 30 0 0 1 28-20v30z" fill="#3D8BEA"/><path d="M50 96a30 30 0 0 1-28-20l28-10z" fill="#F7D02C"/>'],
    'm-kudde': [9, '<ellipse cx="50" cy="72" rx="42" ry="24" fill="#E8483B"/><path d="M8 72h84a42 24 0 0 1-84 0z" fill="#fff"/><rect x="8" y="69" width="84" height="6" fill="#1D2342"/><circle cx="50" cy="72" r="9" fill="#fff" stroke="#1D2342" stroke-width="3"/>'],
    'm-piano': [24, '<rect x="6" y="18" width="88" height="56" rx="6" fill="#2B2B2B"/><rect x="10" y="50" width="80" height="14" fill="#fff"/><path d="M18 50v8M28 50v8M42 50v8M52 50v8M62 50v8M76 50v8" stroke="#2B2B2B" stroke-width="5"/><rect x="12" y="74" width="8" height="22" fill="#2B2B2B"/><rect x="80" y="74" width="8" height="22" fill="#2B2B2B"/><path d="M30 30c4-6 10-6 12 0M58 26v12" stroke="#FFE27A" stroke-width="3" fill="none"/>'],
    'u-trad': [26, '<rect x="44" y="56" width="12" height="40" fill="#8E6C4A"/><circle cx="50" cy="36" r="30" fill="#5FAE48"/><circle cx="30" cy="48" r="16" fill="#4E9A3B"/><circle cx="70" cy="46" r="17" fill="#4E9A3B"/><circle cx="38" cy="30" r="5" fill="#E8483B"/><circle cx="62" cy="38" r="5" fill="#E8483B"/>'],
    'u-buske': [16, '<circle cx="30" cy="70" r="22" fill="#5FAE48"/><circle cx="62" cy="64" r="28" fill="#4E9A3B"/><circle cx="82" cy="76" r="16" fill="#5FAE48"/><circle cx="50" cy="58" r="4" fill="#F4A6C8"/><circle cx="72" cy="70" r="4" fill="#F4A6C8"/>'],
    'u-blommor': [14, '<path d="M20 96V70M40 96V62M60 96V66M80 96V72" stroke="#2F6E22" stroke-width="4"/><circle cx="20" cy="66" r="8" fill="#E8483B"/><circle cx="40" cy="58" r="9" fill="#F7D02C"/><circle cx="60" cy="62" r="8" fill="#E8679E"/><circle cx="80" cy="68" r="8" fill="#7B4FD6"/>'],
    'u-staket': [26, '<path d="M4 60h92M4 80h92" stroke="#F3E3B5" stroke-width="7"/><path d="M14 96V44l6-8 6 8v52M38 96V44l6-8 6 8v52M62 96V44l6-8 6 8v52M86 96V44l6-8 6 8v52" fill="#FFF6DC" stroke="#E0C88A" stroke-width="2"/>'],
    'u-bank': [20, '<rect x="6" y="40" width="88" height="10" rx="3" fill="#A86B3C"/><rect x="6" y="58" width="88" height="10" rx="3" fill="#A86B3C"/><rect x="12" y="68" width="8" height="28" fill="#6B4423"/><rect x="80" y="68" width="8" height="28" fill="#6B4423"/>'],
    'm-soffa': [28, '<rect x="4" y="40" width="92" height="40" rx="12" fill="#E8483B"/><rect x="14" y="52" width="72" height="18" rx="6" fill="#F07B6E"/><rect x="2" y="50" width="14" height="34" rx="6" fill="#C0392B"/><rect x="84" y="50" width="14" height="34" rx="6" fill="#C0392B"/><rect x="10" y="84" width="8" height="10" fill="#6B4423"/><rect x="82" y="84" width="8" height="10" fill="#6B4423"/>'],
    'm-badkar': [24, '<path d="M4 50h92v14a26 26 0 0 1-26 26H30A26 26 0 0 1 4 64z" fill="#fff" stroke="#9DB7D5" stroke-width="3"/><path d="M10 50h80" stroke="#BFE3F5" stroke-width="8"/><circle cx="30" cy="40" r="7" fill="#BFE3F5"/><circle cx="44" cy="34" r="5" fill="#BFE3F5"/><circle cx="58" cy="42" r="6" fill="#BFE3F5"/><path d="M88 50V26a6 6 0 0 0-12 0" stroke="#9DB7D5" stroke-width="4" fill="none"/>'],
    'm-skrivbord': [20, '<rect x="4" y="44" width="92" height="10" rx="3" fill="#8E6C4A"/><rect x="62" y="54" width="30" height="42" fill="#A86B3C"/><rect x="66" y="62" width="22" height="10" rx="2" fill="#8E6C4A"/><rect x="8" y="54" width="8" height="42" fill="#6B4423"/><rect x="26" y="26" width="26" height="18" rx="2" fill="#F3E3B5"/><path d="M30 32h18M30 37h12" stroke="#8E6C4A" stroke-width="2"/>'],
    'm-trumma': [10, '<ellipse cx="50" cy="40" rx="36" ry="12" fill="#F3E3B5"/><path d="M14 40v40a36 12 0 0 0 72 0V40" fill="#E8483B"/><path d="M14 52l20 30M34 52l20 30M54 52l20 30M74 52l12 18" stroke="#FFE27A" stroke-width="3"/><path d="M60 10l-10 26M80 14L56 36" stroke="#8E6C4A" stroke-width="4"/>'],
    'm-skidor': [8, '<path d="M38 4c-6 0-6 8-4 14l4 78h8L42 18c0-6 2-14-4-14zM62 4c6 0 6 8 4 14l-4 78h-8l4-78c0-6-2-14 4-14z" fill="#3D8BEA"/><rect x="30" y="50" width="40" height="6" rx="2" fill="#2B2B2B"/>'],
    'm-regnbage': [22, '<path d="M6 80a44 44 0 0 1 88 0" fill="none" stroke="#E8483B" stroke-width="7"/><path d="M14 80a36 36 0 0 1 72 0" fill="none" stroke="#F7D02C" stroke-width="7"/><path d="M22 80a28 28 0 0 1 56 0" fill="none" stroke="#5FAE48" stroke-width="7"/><path d="M30 80a20 20 0 0 1 40 0" fill="none" stroke="#3D8BEA" stroke-width="7"/><ellipse cx="12" cy="82" rx="12" ry="7" fill="#fff"/><ellipse cx="88" cy="82" rx="12" ry="7" fill="#fff"/>'],
    'm-spegel': [11, '<ellipse cx="50" cy="40" rx="30" ry="36" fill="#3B2A5C"/><ellipse cx="50" cy="40" rx="24" ry="30" fill="#DCE7FF"/><path d="M36 26c4-8 10-10 16-10" stroke="#fff" stroke-width="4" fill="none"/><rect x="44" y="76" width="12" height="16" fill="#3B2A5C"/><ellipse cx="50" cy="94" rx="20" ry="5" fill="#3B2A5C"/>'],
    'u-gunga': [22, '<path d="M10 96L22 6h56l12 90" fill="none" stroke="#8E6C4A" stroke-width="6"/><path d="M14 8h72" stroke="#6B4423" stroke-width="7"/><path d="M38 10v58M62 10v58" stroke="#5A6180" stroke-width="2.5"/><rect x="32" y="66" width="36" height="8" rx="3" fill="#E8483B"/>'],
    'u-sandlada': [26, '<rect x="4" y="66" width="92" height="28" rx="4" fill="#A86B3C"/><rect x="10" y="62" width="80" height="12" rx="6" fill="#F3DFA2"/><path d="M30 64l10-14 10 14z" fill="#F3DFA2"/><path d="M70 50v14M64 48h12" stroke="#E8483B" stroke-width="4"/>'],
    'm-kylskap': [12, '<rect x="18" y="4" width="64" height="92" rx="8" fill="#F4F4F4" stroke="#BFC6D6" stroke-width="3"/><path d="M18 38h64" stroke="#BFC6D6" stroke-width="3"/><rect x="70" y="14" width="5" height="16" rx="2" fill="#9DA6B8"/><rect x="70" y="46" width="5" height="22" rx="2" fill="#9DA6B8"/><circle cx="34" cy="20" r="5" fill="#E8483B"/><rect x="42" y="56" width="14" height="10" rx="2" fill="#F7D02C"/>'],
    'm-koksspis': [16, '<rect x="8" y="30" width="84" height="66" rx="6" fill="#F4F4F4" stroke="#BFC6D6" stroke-width="3"/><circle cx="30" cy="40" r="7" fill="#2B2B2B"/><circle cx="70" cy="40" r="7" fill="#2B2B2B"/><rect x="18" y="54" width="64" height="34" rx="4" fill="#2B2B2B"/><rect x="24" y="60" width="52" height="22" rx="3" fill="#FF8C42" opacity=".5"/><path d="M58 22c8-6 14-2 18-8" stroke="#E8483B" stroke-width="4" fill="none"/><rect x="50" y="22" width="30" height="10" rx="3" fill="#E8483B"/>'],
    'm-matbord': [24, '<rect x="6" y="46" width="88" height="10" rx="4" fill="#C8553D"/><path d="M6 46h88" stroke="#fff" stroke-width="2" stroke-dasharray="6 6"/><rect x="14" y="56" width="8" height="40" fill="#8E6C4A"/><rect x="78" y="56" width="8" height="40" fill="#8E6C4A"/><ellipse cx="34" cy="42" rx="10" ry="4" fill="#fff"/><ellipse cx="66" cy="42" rx="10" ry="4" fill="#fff"/><path d="M50 20v20" stroke="#F7D02C" stroke-width="4"/><path d="M50 14c3 2 3 6 0 7-3-1-3-5 0-7z" fill="#FF8C42"/>'],
    'm-fruktskal': [9, '<path d="M8 60h84a42 30 0 0 1-84 0z" fill="#3D8BEA"/><circle cx="34" cy="52" r="12" fill="#E8483B"/><circle cx="56" cy="50" r="12" fill="#F7D02C"/><circle cx="72" cy="56" r="9" fill="#FF8C42"/><path d="M34 40l2-6M56 38l3-6" stroke="#2F6E22" stroke-width="3"/>'],
    'm-bollampa': [12, '<path d="M50 6a32 32 0 0 1 32 32H18A32 32 0 0 1 50 6z" fill="#E8483B"/><path d="M18 38h64a32 32 0 0 1-64 0z" fill="#fff"/><rect x="16" y="35" width="68" height="6" fill="#1D2342"/><circle cx="50" cy="38" r="9" fill="#FFF3A0" stroke="#1D2342" stroke-width="4"/><path d="M50 70v20" stroke="#5A6180" stroke-width="5"/><ellipse cx="50" cy="94" rx="18" ry="5" fill="#5A6180"/>'],
    'm-markeshylla': [20, '<rect x="4" y="30" width="92" height="44" rx="4" fill="#8E6C4A"/><rect x="10" y="36" width="80" height="32" fill="#F3E3B5"/><rect x="4" y="74" width="92" height="6" fill="#6B4423"/>'],
    'm-pokematta': [28, '<ellipse cx="50" cy="80" rx="48" ry="16" fill="#E8483B"/><path d="M2 80h96a48 16 0 0 1-96 0z" fill="#fff"/><rect x="2" y="78" width="96" height="4" fill="#1D2342"/><ellipse cx="50" cy="80" rx="9" ry="4" fill="#fff" stroke="#1D2342" stroke-width="2.5"/>'],
    'm-trampolin': [24, '<ellipse cx="50" cy="62" rx="44" ry="12" fill="#1D2342"/><ellipse cx="50" cy="60" rx="38" ry="9" fill="#3D8BEA"/><path d="M14 66l-4 28M86 66l4 28M34 72l-2 22M66 72l2 22" stroke="#5A6180" stroke-width="4"/><ellipse cx="50" cy="60" rx="44" ry="12" fill="none" stroke="#F7D02C" stroke-width="4"/>'],
    'm-rutschkana': [26, '<path d="M14 96V20h14v76" fill="none" stroke="#E8483B" stroke-width="5"/><path d="M14 34h14M14 50h14M14 66h14M14 82h14" stroke="#E8483B" stroke-width="3"/><path d="M28 20c18 0 22 20 34 40s20 34 34 34" fill="none" stroke="#F7D02C" stroke-width="10" stroke-linecap="round"/><rect x="10" y="14" width="22" height="8" rx="3" fill="#3D8BEA"/>'],
    'm-discokula': [9, '<path d="M50 2v18" stroke="#5A6180" stroke-width="3"/><circle cx="50" cy="44" r="24" fill="#D5D8E0"/><path d="M26 44h48M50 20v48M30 30h40M30 58h40M38 22c-6 14-6 30 0 44M62 22c6 14 6 30 0 44" stroke="#9DA6B8" stroke-width="2" fill="none"/><circle cx="42" cy="36" r="4" fill="#fff"/><circle cx="60" cy="50" r="3" fill="#E8679E"/><circle cx="44" cy="56" r="3" fill="#5BA8D9"/>'],
    'm-godisautomat': [12, '<circle cx="50" cy="32" r="28" fill="#BFE3F5" stroke="#E8483B" stroke-width="4"/><circle cx="38" cy="28" r="6" fill="#E8483B"/><circle cx="54" cy="22" r="6" fill="#F7D02C"/><circle cx="60" cy="38" r="6" fill="#5FAE48"/><circle cx="44" cy="42" r="6" fill="#7B4FD6"/><path d="M28 60h44l6 36H22z" fill="#E8483B"/><rect x="40" y="70" width="20" height="10" rx="3" fill="#F7D02C"/>'],
    'm-raket': [12, '<path d="M50 4c16 12 20 34 16 62H34C30 38 34 16 50 4z" fill="#F4F4F4" stroke="#BFC6D6" stroke-width="3"/><circle cx="50" cy="32" r="8" fill="#5BA8D9" stroke="#3D5A8A" stroke-width="3"/><path d="M34 52L20 72h14zM66 52l14 20H66z" fill="#E8483B"/><path d="M40 66h20l-4 14h-12z" fill="#5A6180"/><path d="M44 82c2 8 10 8 12 0" fill="#FF8C42"/>'],
    'u-fontan': [22, '<ellipse cx="50" cy="84" rx="44" ry="12" fill="#9E9C90"/><ellipse cx="50" cy="82" rx="38" ry="8" fill="#5BA8D9"/><rect x="44" y="44" width="12" height="38" fill="#9E9C90"/><ellipse cx="50" cy="44" rx="18" ry="5" fill="#9E9C90"/><path d="M50 40c0-14-10-18-18-6M50 40c0-14 10-18 18-6M50 40V18" stroke="#9CD3F0" stroke-width="4" fill="none" stroke-linecap="round"/>'],
    'u-pool': [30, '<ellipse cx="50" cy="80" rx="48" ry="16" fill="#E8679E"/><ellipse cx="50" cy="80" rx="40" ry="11" fill="#5BA8D9"/><path d="M26 80c6-4 10 4 16 0s10 4 16 0 10 4 16 0" stroke="#fff" stroke-width="2.5" fill="none"/><circle cx="74" cy="74" r="6" fill="none" stroke="#F7D02C" stroke-width="4"/>'],
    'u-slott': [30, '<rect x="14" y="40" width="72" height="56" fill="#F4C7B0"/><rect x="6" y="26" width="20" height="70" fill="#F4A6C8"/><rect x="74" y="26" width="20" height="70" fill="#F4A6C8"/><path d="M6 26l10-16 10 16zM74 26l10-16 10 16z" fill="#7B4FD6"/><path d="M14 40h72v-8h-8v6h-10v-6h-8v6H50v-6h-8v6H32v-6h-8v6h-10z" fill="#F4A6C8"/><path d="M40 96V74a10 10 0 0 1 20 0v22z" fill="#8E6C4A"/><path d="M16 10V2l8 3-8 3" fill="#F7D02C"/><path d="M84 10V2l8 3-8 3" fill="#F7D02C"/>'],
    'u-damm': [30, '<ellipse cx="50" cy="80" rx="48" ry="16" fill="#8E8A80"/><ellipse cx="50" cy="80" rx="42" ry="12" fill="#5BA8D9"/><ellipse cx="34" cy="78" rx="8" ry="3" fill="#5FAE48"/><path d="M68 76c4-6 10-6 14 0" stroke="#fff" stroke-width="2" fill="none"/>']
  });
  // Väderboden och belöningarna i akt 3
  Object.assign(F, {
    'm-regnmoln': [16, '<path d="M20 42a15 15 0 0 1 4-29 20 20 0 0 1 38-3 17 17 0 0 1 18 32z" fill="#9FB4CC"/><circle cx="42" cy="28" r="2.5" fill="#1D2342"/><circle cx="58" cy="28" r="2.5" fill="#1D2342"/><path d="M45 34q5 4 10 0" stroke="#1D2342" stroke-width="2" fill="none"/><path d="M26 50l-4 12M44 50l-4 12M62 50l-4 12M78 50l-4 12M34 68l-4 12M52 68l-4 12M70 68l-4 12" stroke="#3D8BEA" stroke-width="4" stroke-linecap="round"/><ellipse cx="50" cy="92" rx="36" ry="6" fill="#7FC1D6"/>'],
    'm-svampbord': [16, '<path d="M4 54Q6 24 50 24t46 30q-46 14-92 0z" fill="#E8483B"/><g fill="#fff"><circle cx="30" cy="42" r="6"/><circle cx="54" cy="34" r="6"/><circle cx="76" cy="46" r="6"/></g><path d="M40 58h20l6 36H34z" fill="#FFF3DC"/>'],
    'm-snackfatolj': [17, '<path d="M50 6C22 8 10 34 12 66h76C90 34 78 8 50 6z" fill="#F9C6DC"/><path d="M50 8v58M50 8L28 66M50 8l22 58M50 8L16 52M50 8l34 44" stroke="#E8679E" stroke-width="3"/><rect x="8" y="60" width="84" height="22" rx="11" fill="#E8679E"/><rect x="18" y="82" width="10" height="13" rx="3" fill="#C98BA8"/><rect x="72" y="82" width="10" height="13" rx="3" fill="#C98BA8"/>'],
    'm-blixtlampa': [10, '<path d="M60 4L24 50h22L36 84l40-48H52z" fill="#FFD23F" stroke="#E08A00" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="92" rx="24" ry="6" fill="#4A3FA0"/>'],
    'm-lavalampa': [9, '<path d="M34 12h32l8 58H26z" fill="#FFB057" opacity=".55"/><circle cx="46" cy="58" r="10" fill="#E8483B"/><circle cx="56" cy="38" r="7" fill="#E8483B"/><circle cx="46" cy="24" r="4.5" fill="#E8483B"/><path d="M36 4h28l3 10H33zM24 70h52l6 24H18z" fill="#5C6478"/>'],
    'm-kaktus': [11, '<path d="M32 72h36l-5 24H37z" fill="#C8693A"/><rect x="40" y="18" width="20" height="58" rx="10" fill="#4E9A3B"/><path d="M42 54H28V38M58 46h14V30" stroke="#4E9A3B" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/><g fill="#F08CB8"><circle cx="50" cy="16" r="8"/><circle cx="28" cy="33" r="6"/><circle cx="72" cy="25" r="6"/></g><circle cx="50" cy="16" r="3" fill="#FFD23F"/>'],
    'm-korallvarium': [22, '<rect x="5" y="18" width="90" height="68" rx="8" fill="#2E86B8" stroke="#1D3E5C" stroke-width="4"/><path d="M22 80V52M22 62l-8-9M22 58l9-10M74 80V46M74 60l-10-9M74 54l9-9" stroke="#F08CB8" stroke-width="6" stroke-linecap="round"/><path d="M7 74q43-8 86 0v10H7z" fill="#F0DDA6"/><ellipse cx="48" cy="42" rx="10" ry="6.5" fill="#FFC93C"/><path d="M57 42l9-6v12z" fill="#FFC93C"/><circle cx="43" cy="40" r="1.5" fill="#1D2342"/><circle cx="38" cy="28" r="3" fill="none" stroke="#fff" stroke-width="1.5"/>'],
    'm-flojel': [12, '<path d="M50 40v54" stroke="#5C6478" stroke-width="5"/><path d="M14 40h64l-8-9M78 40l-8 9M14 40l8-9M14 40l8 9" stroke="#5C6478" stroke-width="4" fill="none"/><path d="M34 36q-4-18 8-22l4 7q12-4 18 2 10-2 10-12 8 14-4 25z" fill="#E8483B"/><path d="M40 14l-3-6 6 2 3-6 3 7z" fill="#FFC93C"/><path d="M36 20l-8 3 7 3z" fill="#FFC93C"/><ellipse cx="50" cy="94" rx="18" ry="4" fill="#5C6478"/>'],
    'm-brevtavla': [16, '<rect x="6" y="16" width="88" height="70" rx="4" fill="#C89B3C"/><rect x="13" y="23" width="74" height="56" fill="#FFFDF2"/><path d="M50 23l-3 9 5 8-5 9 5 9-4 10 3 11" stroke="#C9CFDF" stroke-width="2.5" fill="none"/><path d="M20 36h22M20 48h20M20 60h22" stroke="#A34A1E" stroke-width="3.5" stroke-linecap="round"/><path d="M58 36h20M57 48h22M58 60h16" stroke="#23418A" stroke-width="3.5" stroke-linecap="round"/><path d="M50 74c-6-5-5-9-2-9 1 0 2 1 2 2 0-1 1-2 2-2 3 0 4 4-2 9z" fill="#E8483B"/>'],
    'm-dexpokal': [13, '<path d="M28 8h44v22c0 18-12 28-22 28S28 48 28 30z" fill="#FFD84D" stroke="#B07F12" stroke-width="3"/><path d="M28 16H14c0 16 8 22 16 24M72 16h14c0 16-8 22-16 24" fill="none" stroke="#B07F12" stroke-width="5"/><path d="M50 16l4 8 9 1-6.5 6 1.5 9-8-4-8 4 1.5-9-6.5-6 9-1z" fill="#E8483B"/><path d="M44 58h12v12H44z" fill="#B07F12"/><path d="M20 72q15-6 30 2 15-8 30-2v20q-15-6-30 2-15-8-30-2z" fill="#fff" stroke="#3D8BEA" stroke-width="3"/><path d="M50 74v20" stroke="#3D8BEA" stroke-width="2"/>']
  });
  const TAVLA = (pk) => `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><rect x="8" y="14" width="84" height="80" rx="4" fill="#C89B3C"/><rect x="15" y="21" width="70" height="66" fill="#FFF6DC"/><image href="${img(pk)}" x="17" y="23" width="66" height="62" preserveAspectRatio="xMidYMid meet"/></svg>`;
  const SANTA = '<svg class="hus-santa" viewBox="0 0 60 50" aria-hidden="true"><path d="M6 40c4-22 18-34 36-30 8 2 12 10 10 18-4-6-8-8-12-6z" fill="#E8483B"/><rect x="2" y="36" width="44" height="10" rx="5" fill="#fff"/><circle cx="52" cy="30" r="6" fill="#fff"/></svg>';
  const STICKERS = { hjarta: ['Ett hjärta', '#E8483B', '<path d="M12 21l-8-8a5 5 0 0 1 8-6 5 5 0 0 1 8 6z"/>'], stjarna: ['En stjärna', '#F2C318', '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>'], blomma: ['En blomma', '#E8679E', '<circle cx="12" cy="6" r="4"/><circle cx="18" cy="12" r="4"/><circle cx="12" cy="18" r="4"/><circle cx="6" cy="12" r="4"/><circle cx="12" cy="12" r="3" fill="#F7D02C"/>'], boll: ['En Pokéboll', '#E8483B', '<path d="M2 12a10 10 0 0 1 20 0z"/><path d="M2 12a10 10 0 0 0 20 0z" fill="#fff" stroke="#1D2342"/><circle cx="12" cy="12" r="3" fill="#fff" stroke="#1D2342" stroke-width="1.5"/>'] };
  const sticker = (k, s = 34) => { const [, c, d] = STICKERS[k] || STICKERS.hjarta; return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${c}" aria-hidden="true">${d}</svg>`; };
  const isNight = () => { const hh = new Date().getHours(); return hh >= 18 || hh < 6; };
  const isXmas = () => { const d = new Date(); return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6); };

  // Två rum: inne (fälten direkt i house) och ute (house.garden). Möbler kan stå i båda.
  const GARDEN = { items: [{ id: 'u-trad', x: 18, y: 72 }], pets: [], petPos: {} };
  const roomOf = (h, which) => {
    if (ROOM[which]) return extraRoom(h, which);
    if (which !== 'ute') return h;
    const g = h.garden && typeof h.garden === 'object' ? h.garden : JSON.parse(JSON.stringify(GARDEN));
    g.items = Array.isArray(g.items) ? g.items : []; g.pets = Array.isArray(g.pets) ? g.pets : []; g.petPos = g.petPos && typeof g.petPos === 'object' ? g.petPos : {};
    h.garden = g;
    return g;
  };
  // Rum som man bygger till med mynt (house.built) och deras innehåll (house.rooms[id])
  const ROOMS = [
    { id: 'kok', name: 'Köket', price: 150, wall: '#FBE7C6', floor: '#D9C3A0', text: 'Här kan Pokémon äta middag tillsammans en gång om dagen.' },
    { id: 'akva', name: 'Akvarierummet', price: 200, wall: '#2E6FB0', floor: '#E6D3A3', text: 'En stor vägg med alla fiskar du har fångat.' },
    { id: 'trofe', name: 'Troférummet', price: 200, wall: '#7A4E2D', floor: '#B98A5A', text: 'Här syns dina märken, din rekordfisk och dina priser.' },
    { id: 'lek', name: 'Lekrummet', price: 250, wall: '#CDEBC4', floor: '#F2C1D6', text: 'Här kan Pokémon leka kurragömma bakom möblerna.' },
    { id: 'kallare', name: 'Hemliga källaren', price: 0, secret: true, wall: '#3A3550', floor: '#4E4338', text: 'En hemlig källare med en skattkista.' }
  ];
  const ROOM = Object.fromEntries(ROOMS.map((r) => [r.id, r]));
  const builtOf = (h) => (Array.isArray(h.built) ? h.built : []).filter((id) => ROOM[id]);
  const extraRoom = (h, id) => {
    h.rooms = h.rooms && typeof h.rooms === 'object' ? h.rooms : {};
    const r = h.rooms[id] && typeof h.rooms[id] === 'object' ? h.rooms[id] : {};
    r.items = Array.isArray(r.items) ? r.items : []; r.pets = Array.isArray(r.pets) ? r.pets : []; r.petPos = r.petPos && typeof r.petPos === 'object' ? r.petPos : {};
    r.wall = r.wall || ROOM[id].wall; r.floor = r.floor || ROOM[id].floor;
    h.rooms[id] = r;
    return r;
  };
  const roomIds = (h) => { const b = builtOf(h); return ['inne', 'ute', ...ROOMS.filter((r) => b.includes(r.id)).map((r) => r.id)]; };
  const roomName = (id) => id === 'inne' ? 'Rummet' : id === 'ute' ? 'Trädgården' : ROOM[id].name;
  const allPets = (h) => roomIds(h).flatMap((id) => roomOf(h, id).pets);
  const MAXP = 3;
  // Möbelset: den som har alla delar framme får en present en gång (house.sets)
  const SETS = [
    ['kok', 'Köket', ['m-kylskap', 'm-koksspis', 'm-matbord', 'm-fruktskal'], 30, 'Alla Pokémon äter middag tillsammans i det nya köket!'],
    ['lek', 'Lekplatsen', ['m-trampolin', 'm-rutschkana', 'u-gunga', 'u-sandlada'], 40, 'Vilken lekplats! Pokémon leker hela dagen.'],
    ['fest', 'Festen', ['m-discokula', 'm-godisautomat', 'm-piano', 'm-trumma'], 50, 'Nu blir det fest i huset! Alla dansar.'],
    ['vader', 'Vädret', ['m-regnmoln', 'm-blixtlampa', 'm-lavalampa', 'm-flojel'], 60, 'Regn, blixt, värme och vind i samma hus. Bäst att ta med paraply!']
  ];
  const MAXCOPY = 2;

  const owned = () => PR.ITEMS.filter((it) => ['hem', 'tapet', 'golv'].includes(it.slot) && PR.owns(it.id));

  // Förhandsbild i byns affär
  const preview = (it) => it.slot === 'hem' ? `<span class="hus-prev">${svgOf(it.id)}</span>`
    : `<span class="hus-prev"><span class="hus-swatch" style="background:${it.slot === 'tapet' ? it.set.wall : it.set.floor}"></span></span>`;

  // ---------- Rummet ----------
  // Akvarierna visar fiskar man har fångat (fiskeboken i äventyret)
  let fishIds = [];
  const AQ = { 'm-akvarium': [[18, 30], [50, 46], [30, 56]], 'm-karpakvarium': [[14, 22], [56, 26], [36, 48]] };
  const aquarium = (id) => {
    const spots = AQ[id], list = fishIds.slice(-spots.length);
    if (!list.length) return svgOf(id);
    const fish = list.map((fid, k) => `<image href="${img(fid)}" x="${spots[k][0]}" y="${spots[k][1]}" width="30" height="26" preserveAspectRatio="xMidYMid meet"/>`).join('');
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${furn(id)[1]}${fish}</svg>`;
  };
  let badgeCount = 0;
  const badgeShelf = () => {
    const medals = Array.from({ length: Math.min(7, badgeCount) }, (_, k) => `<circle cx="${18 + k * 11}" cy="52" r="5" fill="#E5B53A" stroke="#C9A227" stroke-width="1.5"/>`).join('');
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${furn('m-markeshylla')[1]}${medals}</svg>`;
  };
  const itemHtml = (it, i, edit) => {
    const w = it.id === 'tavla' ? 10 : furn(it.id)[0];
    const inner = it.id === 'tavla' ? TAVLA(it.pk) : AQ[it.id] ? aquarium(it.id) : it.id === 'm-markeshylla' ? badgeShelf() : svgOf(it.id);
    return `<span class="hus-item${edit ? ' drag' : ''}${it.flip ? ' flip' : ''}" data-i="${i}" style="left:${it.x}%;top:${it.y}%;width:${w}%">${inner}</span>`;
  };
  // Jul (jul.js): en klapp vid julgranen när det finns en julklapp att öppna.
  const julGift = (R) => {
    const t = window.Jul && window.Jul.waiting() ? R.items.find((it) => it.id === 'm-julgran') : null;
    return t ? `<a class="jul-hus" href="#jul" style="left:${t.x + 7}%;top:${t.y}%" aria-label="En julklapp">${window.Jul.giftSvg(44)}</a>` : '';
  };
  const roomHtml = (h, which, pets, edit, extra = '') => {
    const R = roomOf(h, which), night = isNight() && which !== 'kallare', santa = isXmas() && h.xmas !== false;
    const gifts = edit && h.gifts && h.gifts.day === today() ? h.gifts : { day: today(), got: [] };
    return `
    <div class="hus-room${which === 'ute' ? ' ute' : ''} rum-${which}${night ? ' night' : ''}" id="room" style="--wall:${R.wall || h.wall};--floor:${R.floor || h.floor}">
      <span class="hus-wall"></span><span class="hus-floor"></span>
      ${which === 'ute' ? `<span class="hus-sun">${night ? '' : ''}</span>` : ['inne', 'kok', 'lek'].includes(which) ? '<span class="hus-window"><span></span></span>' : ''}
      ${extra}
      ${R.items.filter((it) => it.id === 'tavla' ? BY_ID.has(it.pk) : F[it.id]).map((it, i) => itemHtml(it, R.items.indexOf(it), edit)).join('')}
      ${edit ? julGift(R) : ''}
      ${pets.map((m, k) => {
        const pp = R.petPos[m.uid] || [30 + k * 22, 86 - (k % 2) * 6], hv = happyOf(h, m.uid);
        const gift = edit && hv >= 3 && !gifts.got.includes(m.uid) && ([...(today() + m.uid)].reduce((a, c) => a + c.charCodeAt(0), 0) % 2 === 0);
        return `<button type="button" class="hus-pet${edit ? ' drag' : ''}" data-uid="${m.uid}" style="left:${pp[0]}%;top:${pp[1]}%" ${edit ? '' : 'disabled'}>
          ${santa ? SANTA : ''}${night ? '<span class="hus-zzz">Zzz</span>' : ''}
          <img src="${img(m.id)}" alt="${esc(BY_ID.get(m.id).name)}">${h === house && window.Foto ? window.Foto.med(m.id) : ''}<span class="hus-hearts">${'♥'.repeat(hv)}${'♡'.repeat(5 - hv)}</span></button>
          ${gift ? `<button type="button" class="hus-gift" data-gift="${m.uid}" style="left:${pp[0] + 6}%;top:${pp[1] - 4}%" aria-label="En present">${sticker('stjarna', 30)}</button>` : ''}`;
      }).join('')}
    </div>`;
  };

  const petsOf = (h, which, adv) => {
    const all = [...(adv.team || []), ...(adv.box || [])];
    return roomOf(h, which).pets.map((uid) => all.find((m) => m.uid === uid)).filter((m) => m && BY_ID.has(m.id));
  };

  let sel = null, which = 'inne';
  const render = () => {
    stopSpeaking();
    house = readHouse(KEY);
    const R = roomOf(house, which);
    const adv = advOf(PR.key('adventure'));
    const pets = petsOf(house, which, adv);
    fishIds = Object.keys(((adv.extra || {}).fish || {}).book || {}).map(Number).filter((id) => BY_ID.has(id));
    badgeCount = (adv.badges || []).length;
    const count = {};
    roomIds(house).forEach((id) => roomOf(house, id).items.forEach((it) => { count[it.id] = (count[it.id] || 0) + 1; }));
    if (!roomIds(house).includes(which)) which = 'inne';
    const free = owned().filter((it) => it.slot === 'hem' && (count[it.id] || 0) < MAXCOPY && (!it.season || isXmas() || count[it.id]));
    const walls = owned().filter((it) => it.slot === 'tapet'), floors = owned().filter((it) => it.slot === 'golv');
    const others = (() => { try { return (JSON.parse(localStorage.getItem('svantedex-profiles') || '{}').list || []).filter((p) => String(p.id) !== String(PR.activeId())); } catch (e) { return []; } })();
    const notes = Array.isArray(house.notes) ? house.notes : [];
    house.sets = Array.isArray(house.sets) ? house.sets : [];
    const setDone = SETS.find(([sid, , parts]) => !house.sets.includes(sid) && parts.every((pid) => count[pid]));
    if (setDone) {
      house.sets.push(setDone[0]);
      const c = PR.saveJSON(KEY, house) ? SD.earn(setDone[3], 'adv') : 0; // mynten sparas direkt, rutan visas strax efteråt
      if (c) setTimeout(() => { const t = `${setDone[1]} är klar! ${setDone[4]} Du fick ${c} mynt.`; toast(t); speak(t); }, 400);
    }
    const caught = (adv.caught || []).filter((id) => BY_ID.has(id));
    const selIt = sel !== null ? R.items[sel] : null;
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#">${I.back}Hem</a>
        <div class="adv-foot-btns">${others.map((p) => `<button type="button" class="btn" data-visit="${esc(String(p.id))}">${PR.face(p.look, 30)}Hälsa på ${esc(p.name)}</button>`).join('')}
        ${window.Tradgard && window.Tradgard.met() ? '<a class="btn" href="#tradgard">Lillemors trädgård</a>' : ''}
        <a class="btn" href="#byn">${SD.coinIcon(24)}${PR.wallet().coins} mynt</a></div></div>
      <div class="hus-head"><h1>${esc(PR.genitive(ME.name))} hus</h1>
        <button type="button" class="btn round" id="sayH" aria-label="Läs upp">${I.speaker}</button>
        <span class="hus-tabs">${roomIds(house).map((id) => `<button type="button" class="btn${which === id ? ' on' : ''}" data-room="${id}">${roomName(id)}</button>`).join('')}<button type="button" class="btn yellow" id="build">Bygg ut</button></span></div>
      ${window.Tradgard && window.Tradgard.houseGreeting() ? `<div class="hus-lm">${window.Tradgard.lillemor(80)}<p>${esc(window.Tradgard.houseGreeting())}</p><button type="button" class="btn round" id="lmSay" aria-label="Läs upp">${I.speaker}</button><button type="button" class="btn yellow" id="lmThanks">Tack, Lillemor!</button></div>` : ''}
      ${notes.length ? `<div class="hus-notes">${notes.map((n) => `<span class="hus-note">${sticker(n.s, 28)}<b>${esc(n.from)}</b></span>`).join('')}<span>har hälsat på hos dig!</span><button type="button" class="btn" id="thanks">Tack!</button></div>` : ''}
      ${seek ? seekRoom(pets) : roomHtml(house, which, pets, true, specialHtml(adv, house, which))}
      ${specialBar(pets)}
      <p class="hus-tip">Dra möblerna och Pokémon dit du vill. Tryck på en Pokémon för att ta hand om den.${isNight() ? ' Det är kväll, så Pokémon sover.' : ''}</p>
      <div class="hus-tools">
        ${selIt ? `<div class="hus-row"><span>Vald sak</span><div class="hus-inv"><button type="button" class="btn" id="flip">Vänd</button><button type="button" class="btn" id="putAway">Lägg undan</button><button type="button" class="btn" id="unsel">Klar</button></div></div>` : ''}
        <div class="hus-row"><span>Möbler</span><div class="hus-inv">${free.length ? free.map((it) => `<button type="button" class="hus-inv-btn" data-add="${it.id}">${svgOf(it.id)}<b>${esc(it.name)}</b>${count[it.id] ? '<i>en till</i>' : ''}</button>`).join('') : '<p class="hint">Alla dina möbler står ute. Köp fler under Hem i byarna!</p>'}</div></div>
        <div class="hus-row"><span>Möbelset</span><div class="hus-inv">${SETS.filter(([sid]) => sid !== 'vader' || PR.vaderOpen()).map(([sid, nm, parts, coins]) => { const n = parts.filter((pid) => count[pid]).length; return `<span class="hus-set${house.sets.includes(sid) ? ' done' : ''}"><b>${nm}</b> ${house.sets.includes(sid) ? 'Klar!' : `${n} av ${parts.length} · ${coins} mynt`}</span>`; }).join('')}</div></div>
        <div class="hus-row"><span>Tavlor</span><div class="hus-inv">${caught.length ? `<button type="button" class="btn" id="addTavla">Sätt upp en tavla</button><p class="hint">En tavla med en Pokémon du har fångat.</p>` : '<p class="hint">Fånga Pokémon i äventyret, så kan du sätta upp tavlor.</p>'}</div></div>
        ${which !== 'ute' && (walls.length || floors.length) ? `<div class="hus-row"><span>Tapet och golv</span><div class="hus-inv">
          <button type="button" class="hus-col" data-wall="${ROOM[which] ? ROOM[which].wall : DEF.wall}" style="background:${ROOM[which] ? ROOM[which].wall : DEF.wall}" aria-label="Vanlig tapet"></button>
          ${walls.map((it) => `<button type="button" class="hus-col" data-wall="${it.set.wall}" style="background:${it.set.wall}" aria-label="${esc(it.name)}"></button>`).join('')}
          <span class="gap"></span>
          <button type="button" class="hus-col" data-floor="${ROOM[which] ? ROOM[which].floor : DEF.floor}" style="background:${ROOM[which] ? ROOM[which].floor : DEF.floor}" aria-label="Vanligt golv"></button>
          ${floors.map((it) => `<button type="button" class="hus-col" data-floor="${it.set.floor}" style="background:${it.set.floor}" aria-label="${esc(it.name)}"></button>`).join('')}
        </div></div>` : ''}
        <div class="hus-row"><span>Pokémon</span><div class="hus-inv">
          <button type="button" class="btn" id="choosePets">${pets.length ? `Byt Pokémon i ${roomName(which).toLowerCase()}` : `Välj Pokémon till ${roomName(which).toLowerCase()}`}</button>
          ${isXmas() ? `<button type="button" class="btn" id="xmas">${house.xmas === false ? 'Sätt på tomteluvor' : 'Ta av tomteluvor'}</button>` : ''}
          <p class="hint">Tre Pokémon får bo i varje rum. Bygg ut huset så får fler plats. Glada Pokémon (tre hjärtan eller fler) får extra erfarenhet i äventyret och hittar ibland en present åt dig.</p>
        </div></div>
      </div>`;
    $('#sayH', view).addEventListener('click', () => speak(`${PR.genitive(ME.name)} hus. Dra möblerna dit du vill. Tryck på en Pokémon för att ta hand om den.`));
    view.querySelectorAll('[data-room]').forEach((b) => b.addEventListener('click', () => { which = b.dataset.room; sel = null; seek = null; render(); }));
    $('#build', view).addEventListener('click', renderBuild);
    bindSpecial(pets, adv);
    view.querySelectorAll('[data-visit]').forEach((b) => b.addEventListener('click', () => renderVisit(b.dataset.visit)));
    view.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => { R.items.push({ id: b.dataset.add, x: 15 + (R.items.length * 17) % 70, y: 78 + (R.items.length % 3) * 7 }); save(); sel = R.items.length - 1; render(); }));
    view.querySelectorAll('[data-wall]').forEach((b) => b.addEventListener('click', () => { R.wall = b.dataset.wall; save(); render(); }));
    view.querySelectorAll('[data-floor]').forEach((b) => b.addEventListener('click', () => { R.floor = b.dataset.floor; save(); render(); }));
    $('#choosePets', view).addEventListener('click', () => renderPetPicker(adv));
    if ($('#addTavla', view)) $('#addTavla', view).addEventListener('click', () => renderTavlaPicker(caught));
    if ($('#xmas', view)) $('#xmas', view).addEventListener('click', () => { house.xmas = house.xmas === false; save(); render(); });
    if ($('#thanks', view)) $('#thanks', view).addEventListener('click', () => { house.notes = []; save(); speak('Tack för besöket!'); render(); });
    if ($('#flip', view)) $('#flip', view).addEventListener('click', () => { if (selIt) { selIt.flip = !selIt.flip; save(); render(); } });
    if ($('#putAway', view)) $('#putAway', view).addEventListener('click', () => { if (sel !== null) R.items.splice(sel, 1); sel = null; save(); render(); });
    if ($('#unsel', view)) $('#unsel', view).addEventListener('click', () => { sel = null; render(); });
    view.querySelectorAll('.hus-pet.drag').forEach((b) => bindPet(b, pets.find((m) => String(m.uid) === b.dataset.uid), R));
    view.querySelectorAll('[data-gift]').forEach((b) => b.addEventListener('click', () => {
      const uid = +b.dataset.gift, m = pets.find((x) => x.uid === uid);
      house.gifts = house.gifts && house.gifts.day === today() ? house.gifts : { day: today(), got: [] };
      house.gifts.got.push(uid); save();
      const c = SD.earn(5, 'adv');
      const t = `${BY_ID.get(m.id).name} hittade en present åt dig! Du fick ${c} mynt.`;
      toast(t); speak(t); render();
    }));
    if (sel !== null) { const el = view.querySelector(`.hus-item[data-i="${sel}"]`); if (el) el.classList.add('sel'); }
    if (!seek) bindDrag(R);
  };

  // ---------- Det som är speciellt i varje rum ----------
  let seek = null, luckaTaps = 0, visitPid = null;
  const specialHtml = (adv, h, which, visit = null) => {
    if (which === 'inne' && !visit && !builtOf(h).includes('kallare')) return '<button type="button" class="hus-lucka" id="lucka" aria-label="En lös golvbräda"></button>';
    if (which === 'akva') {
      const list = fishIds.slice(0, 18);
      return `<div class="hus-bigaq">${list.length ? list.map((id, k) => `<img src="${img(id)}" alt="" style="left:${6 + (k * 23) % 84}%;top:${8 + (k * 37) % 70}%;animation-delay:-${k * 1.3}s">`).join('')
        : '<p>Fiska i äventyret, så simmar fiskarna här!</p>'}<span class="hus-bubbles"></span></div>`;
    }
    if (which === 'trofe') {
      const f = (adv.extra || {}).fish || {}, rec = f.record && BY_ID.has(f.record.id) ? f.record : null;
      const own = visit ? (() => { try { return JSON.parse(localStorage.getItem(`svantedex-p${visitPid}-wallet`) || '{}').owned || []; } catch (e) { return []; } })() : PR.wallet().owned;
      const prizes = PR.ITEMS.filter((it) => it.reward && !['hem', 'tapet', 'golv'].includes(it.slot) && own.includes(it.id));
      const badges = (adv.badges || []).length;
      return `<div class="hus-trophy">
        <div class="hus-tr-badges">${Array.from({ length: Math.max(7, badges) }, (_, k) => `<span class="${k < badges ? 'on' : ''}"></span>`).join('')}</div>
        <div class="hus-tr-row">
          ${rec ? `<span class="hus-tr-card"><img src="${img(rec.id)}" alt=""><b>Rekordfisk</b>${esc(BY_ID.get(rec.id).name)} ${String(rec.kg).replace('.', ',')} kg</span>` : ''}
          <span class="hus-tr-card"><b>${new Set((adv.caught || []).filter((x) => x >= 1 && x <= 151)).size}</b>av 151 fångade</span>
          <span class="hus-tr-card"><b>${prizes.length}</b>${prizes.length === 1 ? 'pris' : 'priser'}</span>
        </div></div>`;
    }
    if (which === 'kallare') {
      const open = h.chest === today();
      if (visit) return `<span class="hus-chest open">${CHEST(true)}</span>`;
      return `<button type="button" class="hus-chest${open ? ' open' : ''}" id="chest" aria-label="Skattkista">${CHEST(open)}</button>`;
    }
    return '';
  };
  const CHEST = (open) => `<svg viewBox="0 0 100 90" aria-hidden="true">${open ? '<path d="M14 30L20 6h60l6 24z" fill="#8E5A2B"/><circle cx="35" cy="34" r="8" fill="#F7D02C"/><circle cx="55" cy="30" r="8" fill="#F7D02C"/><circle cx="66" cy="38" r="7" fill="#F7D02C"/>' : '<path d="M10 40a40 24 0 0 1 80 0z" fill="#8E5A2B"/>'}<rect x="10" y="38" width="80" height="48" rx="6" fill="#A86B3C"/><path d="M10 50h80" stroke="#6B4423" stroke-width="5"/><rect x="44" y="44" width="12" height="16" rx="3" fill="#F7D02C"/></svg>`;
  const specialBar = (pets) => {
    if (which === 'kok') return `<div class="hus-special"><button type="button" class="btn yellow" id="dinner">Ät middag</button><span>${house.dinner === today() ? 'Ni har ätit middag i dag. Mätta och glada!' : (window.Tradgard && window.Tradgard.veggies() ? `Alla Pokémon i köket får två hjärtan, för du har ${window.Tradgard.veggies()} grönsaker från Lillemor.` : 'Alla Pokémon i köket får ett hjärta.')}</span></div>`;
    if (which === 'lek') return `<div class="hus-special">${seek ? `<span>Hitta ${pets.length - seek.found.length} Pokémon! Tryck på möblerna.</span><button type="button" class="btn" id="seekStop">Sluta leta</button>`
      : `<button type="button" class="btn yellow" id="seekGo">Kurragömma</button><span>Pokémon gömmer sig bakom möblerna. Kan du hitta dem?</span>`}</div>`;
    if (which === 'kallare') return `<div class="hus-special"><span>${house.chest === today() ? 'Kistan är tom. Kom tillbaka i morgon!' : 'Tryck på skattkistan!'}</span></div>`;
    return '';
  };
  // Kurragömma: varje Pokémon gömmer sig bakom en möbel
  const seekRoom = (pets) => {
    const R = roomOf(house, which);
    const found = pets.filter((m) => seek.found.includes(m.uid));
    return roomHtml(house, which, found, false).replace('class="hus-room', 'class="hus-room seek');
  };
  const bindSpecial = (pets, adv) => {
    const R = roomOf(house, which);
    if ($('#lucka', view)) $('#lucka', view).addEventListener('click', () => {
      luckaTaps += 1;
      if (luckaTaps < 3) { const t = luckaTaps === 1 ? 'Knack! Den här golvbrädan låter konstigt.' : 'Knack, knack! Den sitter lös...'; toast(t); speak(t); return; }
      house.built = [...builtOf(house), 'kallare']; save();
      which = 'kallare'; SFX('catch');
      const t = 'Du hittade en hemlig lucka! Under golvet finns en källare med en skattkista.';
      render(); toast(t); speak(t);
    });
    if ($('#lmThanks', view)) $('#lmThanks', view).addEventListener('click', () => { window.Tradgard.houseGreeted(); render(); });
    if ($('#lmSay', view)) $('#lmSay', view).addEventListener('click', () => speak(window.Tradgard.houseGreeting() || ''));
    if ($('#dinner', view)) $('#dinner', view).addEventListener('click', () => {
      if (house.dinner === today()) { speak('Ni har redan ätit middag i dag.'); return; }
      if (!pets.length) { const t = 'Välj Pokémon som bor i köket först.'; toast(t); speak(t); return; }
      house.dinner = today();
      const veg = window.Tradgard ? window.Tradgard.useVeggie() : null, plus = veg ? 2 : 1;
      pets.forEach((m) => { const e = house.happy[m.uid] && house.happy[m.uid].day === today() ? house.happy[m.uid] : { v: happyOf(house, m.uid), day: today(), did: [] }; e.v = Math.min(5, happyOf(house, m.uid) + plus); e.day = today(); house.happy[m.uid] = e; });
      save(); SFX('coin');
      const t = veg ? `Mums! ${pets.map((m) => BY_ID.get(m.id).name).join(' och ')} åt middag med ${veg} från Lillemors trädgård. Alla fick två hjärtan!` : `Mums! ${pets.map((m) => BY_ID.get(m.id).name).join(' och ')} åt middag. Alla fick ett hjärta.`;
      render(); toast(t); speak(t);
    });
    if ($('#seekGo', view)) $('#seekGo', view).addEventListener('click', () => {
      const spots = R.items.map((it, i) => i).filter((i) => R.items[i].id !== 'tavla');
      if (!pets.length) { const t = 'Välj Pokémon som bor i lekrummet först.'; toast(t); speak(t); return; }
      if (spots.length < pets.length + 1) { const t = 'Ställ in fler möbler i lekrummet, så finns det fler gömställen.'; toast(t); speak(t); return; }
      const sh = SD.shuffle(spots), hid = {};
      pets.forEach((m, k) => { hid[sh[k]] = m.uid; });
      seek = { hid, found: [], tries: 0 }; sel = null;
      speak('Blunda! Pokémon gömmer sig. Nu kan du leta!'); render();
    });
    if ($('#seekStop', view)) $('#seekStop', view).addEventListener('click', () => { seek = null; render(); });
    if (seek) view.querySelectorAll('.hus-room.seek .hus-item').forEach((el) => el.addEventListener('click', () => {
      const uid = seek.hid[+el.dataset.i];
      seek.tries += 1;
      if (uid === undefined || seek.found.includes(uid)) { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); speak('Ingen där!'); return; }
      seek.found.push(uid);
      const m = pets.find((x) => x.uid === uid);
      R.petPos[uid] = [R.items[+el.dataset.i].x, Math.min(100, R.items[+el.dataset.i].y)];
      save();
      if (seek.found.length >= pets.length) {
        const first = house.seekDay !== today();
        house.seekDay = today(); save();
        const c = first ? SD.earn(5, 'mini') : 0;
        const t = `Du hittade alla! ${c ? `Du fick ${c} mynt.` : 'Bra letat!'}`;
        seek = null; render(); toast(t); speak(t); SFX('catch'); return;
      }
      render(); speak(`Där var ${BY_ID.get(m.id).name}!`); SFX('catch');
    }));
    if ($('#chest', view)) $('#chest', view).addEventListener('click', () => {
      if (house.chest === today()) { speak('Kistan är tom. Kom tillbaka i morgon!'); return; }
      house.chest = today(); save();
      const c = SD.earn(3 + Math.floor(Math.random() * 8), 'adv');
      const t = `Skatt! Du hittade ${c} mynt i kistan.`;
      render(); toast(t); speak(t);
    });
  };

  // Bygga till nya rum
  const renderBuild = () => {
    stopSpeaking();
    const built = builtOf(house), coins = PR.wallet().coins;
    const list = ROOMS.filter((r) => !r.secret || built.includes(r.id));
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Huset</button><a class="btn" href="#byn">${SD.coinIcon(24)}${coins} mynt</a></div>
      <div class="quiz"><h1>Bygg ut huset</h1><p class="lead">Varje nytt rum har plats för tre Pokémon till.</p>
        <div class="hus-buildlist">${list.map((r) => `<div class="hus-buildrow">
          <span class="hus-buildpic" style="--wall:${r.wall};--floor:${r.floor}"></span>
          <div><b>${r.name}</b><p>${r.text}</p></div>
          ${built.includes(r.id) ? '<span class="hus-set done">Byggt!</span>'
            : `<button type="button" class="btn yellow" data-buy="${r.id}" ${coins < r.price ? 'disabled' : ''}>${SD.coinIcon(22)}${r.price}</button>`}</div>`).join('')}
        ${built.includes('kallare') ? '' : '<p class="hint">Det finns ett hemligt rum också. Kan du hitta det?</p>'}</div>
      </div>`;
    $('#back', view).addEventListener('click', render);
    speak('Bygg ut huset. Varje nytt rum har plats för tre Pokémon till.');
    view.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', () => {
      const r = ROOM[b.dataset.buy];
      if (!r || builtOf(house).includes(r.id) || !confirm(`Vill du bygga ${r.name} för ${r.price} mynt?`)) return;
      if (!PR.spend(r.price)) { speak('Du har inte tillräckligt med mynt än.'); return; }
      house.built = [...builtOf(house), r.id]; extraRoom(house, r.id); save();
      which = r.id; sel = null; SFX('coin');
      const t = `Hurra! Nu har du ${r.name.toLowerCase()}. ${r.text}`;
      render(); toast(t); speak(t);
    }));
  };

  // Effekter för roliga möbler
  const FUN = {
    'm-discokula': () => { const r = $('#room', view); r.classList.add('disco'); SFX('catch'); setTimeout(() => r.classList.remove('disco'), 3000); return 'Disco! Alla Pokémon dansar!'; },
    'm-trampolin': () => { view.querySelectorAll('.hus-pet').forEach((p) => { p.classList.add('bounce'); setTimeout(() => p.classList.remove('bounce'), 2400); }); SFX('throw'); return 'Boing, boing! Pokémon hoppar studsmatta.'; },
    'm-rutschkana': () => { SFX('throw'); return 'Wiiii! Ner för rutschkanan.'; },
    'm-raket': (el) => { if (!el) return ''; el.classList.add('launch'); SFX('throw'); setTimeout(() => el.classList.remove('launch'), 2200); return '3, 2, 1, start! Raketen åker till månen och tillbaka.'; },
    'u-pool': () => { SFX('splash'); return 'Plask! Vattnet är skönt.'; },
    'u-fontan': () => { SFX('splash'); return 'Fontänen sprutar vatten högt upp!'; },
    'm-trumma': () => { SFX('wrong'); return 'Bom, bom, bom!'; },
    'm-piano': () => { SFX('catch'); return 'Pling plong! En fin melodi.'; },
    'm-godisautomat': () => {
      const R = roomOf(house, which);
      if (house.candy === today()) return 'Automaten är tom. Kom tillbaka i morgon!';
      house.candy = today();
      R.pets.forEach((uid) => { const e = house.happy[uid] && house.happy[uid].day === today() ? house.happy[uid] : { v: happyOf(house, uid), day: today(), did: [] }; e.v = Math.min(5, happyOf(house, uid) + 1); e.day = today(); house.happy[uid] = e; });
      save(); SFX('coin'); setTimeout(render, 900);
      return R.pets.length ? 'Godis till alla! Alla Pokémon här får ett hjärta.' : 'Ett godis! Det smakar gott, men inga Pokémon bor här än.';
    }
  };
  const SFX = (n) => { if (window.Sfx) window.Sfx.play(n); };
  const fun = (it) => {
    const f = FUN[it.id]; if (!f) return;
    const el = view.querySelector('.hus-item.sel');
    const t = f(el); if (t) { toast(t); speak(t); }
  };

  // Pokémon går också att dra. Ett kort tryck öppnar omsorgen.
  const bindPet = (el, m, R) => {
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
        if (moved) { R.petPos[m.uid] = [Math.round(parseFloat(el.style.left) * 10) / 10, Math.round(parseFloat(el.style.top) * 10) / 10]; save(); render(); }
        else renderCare(m);
      };
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  };

  // Dra möbler med fingret. Ett kort tryck väljer möbeln.
  const bindDrag = (R) => {
    const room = $('#room', view);
    view.querySelectorAll('.hus-item.drag').forEach((el) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const i = +el.dataset.i, r = room.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
        const ox = R.items[i].x, oy = R.items[i].y;
        let moved = false;
        el.setPointerCapture(e.pointerId);
        el.classList.add('moving');
        const move = (ev) => {
          const dx = ev.clientX - sx, dy = ev.clientY - sy;
          if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
          const x = Math.max(3, Math.min(97, ox + dx / r.width * 100)), y = Math.max(28, Math.min(100, oy + dy / r.height * 100));
          R.items[i].x = Math.round(x * 10) / 10; R.items[i].y = Math.round(y * 10) / 10;
          el.style.left = R.items[i].x + '%'; el.style.top = R.items[i].y + '%';
        };
        const up = () => {
          el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
          el.classList.remove('moving');
          const [it] = R.items.splice(i, 1); R.items.push(it);
          save();
          sel = moved ? null : R.items.length - 1;
          render();
          if (!moved) setTimeout(() => fun(it), 50);
        };
        el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      });
    });
  };

  const renderTavlaPicker = (caught) => {
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Huset</button></div>
      <div class="quiz"><h1>Vilken Pokémon ska vara på tavlan?</h1>
        <div class="hus-pick">${caught.map((id) => `<button type="button" class="hus-pick-btn" data-pk="${id}" style="background:${tint(BY_ID.get(id).types[0], 30)}"><img src="${img(id)}" alt=""><b>${esc(BY_ID.get(id).name)}</b></button>`).join('')}</div></div>`;
    $('#back', view).addEventListener('click', render);
    view.querySelectorAll('[data-pk]').forEach((b) => b.addEventListener('click', () => {
      const R = roomOf(house, which);
      if (R.items.filter((it) => it.id === 'tavla').length >= 6) { toast('Det får plats sex tavlor.'); speak('Det får plats sex tavlor.'); return; }
      R.items.push({ id: 'tavla', pk: +b.dataset.pk, x: 20 + (R.items.length * 13) % 60, y: 45 });
      save(); sel = R.items.length - 1; render();
    }));
  };

  const renderPetPicker = (adv) => {
    const R = roomOf(house, which), others = roomIds(house).filter((id) => id !== which);
    const livesIn = (uid) => others.find((id) => roomOf(house, id).pets.includes(uid));
    const all = [...(adv.team || []), ...(adv.box || [])].filter((m) => BY_ID.has(m.id));
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Huset</button></div>
      <div class="quiz"><h1>Vem ska bo i ${roomName(which).toLowerCase()}?</h1><p class="lead">Välj upp till tre Pokémon.</p>
        ${all.length ? `<div class="hus-pick">${all.map((m) => `<button type="button" class="hus-pick-btn${R.pets.includes(m.uid) ? ' on' : ''}" data-uid="${m.uid}" style="background:${tint(BY_ID.get(m.id).types[0], 30)}">
          <img src="${img(m.id)}" alt=""><b>${esc(BY_ID.get(m.id).name)}</b><span>${livesIn(m.uid) ? `Bor i ${roomName(livesIn(m.uid)).toLowerCase()}` : `Nivå ${m.lvl}`}</span></button>`).join('')}</div>`
        : '<p class="hint">Fånga Pokémon i äventyret först, så kan de flytta in.</p>'}
      </div>`;
    $('#back', view).addEventListener('click', render);
    view.querySelectorAll('.hus-pick-btn').forEach((b) => b.addEventListener('click', () => {
      const uid = +b.dataset.uid;
      if (R.pets.includes(uid)) R.pets = R.pets.filter((u) => u !== uid);
      else if (R.pets.length >= MAXP) { toast('Det får bara bo tre Pokémon här.'); speak('Det får bara bo tre Pokémon här.'); return; }
      else { others.forEach((id) => { const o = roomOf(house, id); o.pets = o.pets.filter((u) => u !== uid); }); R.pets.push(uid); }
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
        <p class="lead" id="careMsg">${isNight() ? `${esc(p.name)} är sömnig, men vill gärna bli borstad. ` : ''}${v >= 3 ? `${esc(p.name)} är glad och får extra erfarenhet i äventyret!` : `Ta hand om ${esc(p.name)} så blir den gladare.`}</p>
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

  // Hälsa på syskonet: titta och lämna en hälsning, men inte ändra något.
  const renderVisit = (pid, room = 'inne') => {
    stopSpeaking();
    let prof = null;
    try { prof = (JSON.parse(localStorage.getItem('svantedex-profiles') || '{}').list || []).find((p) => String(p.id) === String(pid)); } catch (e) {}
    if (!prof) { render(); return; }
    const hk = `svantedex-p${pid}-house`;
    const h = readHouse(hk), adv = advOf(`svantedex-p${pid}-adventure`);
    if (!roomIds(h).includes(room)) room = 'inne';
    badgeCount = (adv.badges || []).length;
    fishIds = Object.keys(((adv.extra || {}).fish || {}).book || {}).map(Number).filter((id) => BY_ID.has(id));
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Mitt hus</button></div>
      <div class="hus-head"><h1>${esc(PR.genitive(prof.name))} hus</h1>${PR.face(prof.look, 44)}
        <span class="hus-tabs">${roomIds(h).map((id) => `<button type="button" class="btn${room === id ? ' on' : ''}" data-vroom="${id}">${roomName(id)}</button>`).join('')}</span></div>
      ${roomHtml(h, room, petsOf(h, room, adv), false, (visitPid = pid, specialHtml(adv, h, room, room)))}
      <p class="lead">Du hälsar på hos ${esc(prof.name)}. Lämna en hälsning, så ser ${esc(prof.name)} den nästa gång!</p>
      <div class="hus-stickers">${Object.keys(STICKERS).map((k) => `<button type="button" class="hus-sticker" data-st="${k}" aria-label="${STICKERS[k][0]}">${sticker(k, 44)}</button>`).join('')}</div>`;
    speak(`Du hälsar på hos ${prof.name}. Lämna gärna en hälsning!`);
    $('#back', view).addEventListener('click', render);
    view.querySelectorAll('[data-vroom]').forEach((b) => b.addEventListener('click', () => renderVisit(pid, b.dataset.vroom)));
    view.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => {
      const hh = readHouse(hk);
      hh.notes = (Array.isArray(hh.notes) ? hh.notes : []).concat([{ from: ME.name, s: b.dataset.st, day: today() }]).slice(-8);
      if (!PR.saveJSON(hk, hh)) return;
      const t = `Du lämnade ${STICKERS[b.dataset.st][0].toLowerCase()} till ${prof.name}!`;
      toast(t); speak(t);
      b.classList.add('sent');
    }));
  };

  // Används av äventyret: vilka Pokémon är glada (minst tre hjärtan)?
  const happyUids = () => { const h = readHouse(KEY); return allPets(h).filter((uid) => happyOf(h, uid) >= 3); };

  window.Hus = { render, preview, happyUids };
  if (location.hash === '#hus') render();
})();
