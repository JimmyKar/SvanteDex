// Äventyret: platserna på Drakfjället (PLAN.md Plan 21, steg 4 och senare steg 5).
// Drakboet: ett drakägg som man värmer en gång om dagen i tre dagar. Sedan kläcks en Dratini.
// Sparas i state.extra.egg: { taken: dag, warm: [dagar], hatched }. Standard tomt.
// Fossilklippan och Vattenfallet använder de vanliga sidostigarna (dig och spot) i aventyr-sidostigar.js och aventyr-fiske.js.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { ME, PR, BY_ID, esc, speak, markSeen, EX, state, save, make, modal, todayStr, OLOF_LOOK } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');

  const DRAKBO = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24"><path d="M3 14c2 5 16 5 18 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M5 13c1 2 13 2 14 0" fill="none" stroke="#fff" stroke-width="1.6"/><ellipse cx="12" cy="10" rx="4" ry="5" fill="#fff"/></svg>';
  const eggSvg = (warm, size = 120, cracked = false) => `<svg class="egg-svg${warm ? ` warm${warm}` : ''}" viewBox="0 0 100 120" width="${size}" height="${size * 1.2}" aria-hidden="true">
    <path d="M10 98c10 16 70 16 80 0" fill="none" stroke="#8E6C4A" stroke-width="8" stroke-linecap="round"/><path d="M14 96c12 10 60 10 72 0" fill="none" stroke="#B5651D" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 10C30 10 18 44 18 66c0 20 14 32 32 32s32-12 32-32C82 44 70 10 50 10z" fill="#EAF2FF" stroke="#9FB6E0" stroke-width="3"/>
    <circle cx="40" cy="46" r="7" fill="#7FB6E8"/><circle cx="62" cy="62" r="9" fill="#7FB6E8"/><circle cx="42" cy="78" r="6" fill="#7FB6E8"/><circle cx="60" cy="32" r="5" fill="#7FB6E8"/>
    ${cracked ? '<path d="M24 58l10 6 8-8 8 8 8-8 8 8 10-6" fill="none" stroke="#1D2342" stroke-width="3" stroke-linejoin="round"/>' : ''}
  </svg>`;
  const EGG = () => { const e = EX().egg = EX().egg || {}; e.warm = Array.isArray(e.warm) ? e.warm : []; return e; };
  const DAYS = 3;
  const dots = (n) => `<div class="egg-dots">${Array.from({ length: DAYS }, (_, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</div>`;

  const visitEgg = async () => {
    const e = EGG(), fig = PR.avatar(OLOF_LOOK, 110), day = todayStr();
    if (e.hatched) {
      await modal({ title: 'Drakboet', fig, text: `Boet är tomt nu. Här kläcktes din Dratini, ${ME.name}. Ta väl hand om den!` });
      return;
    }
    if (!e.taken) {
      const a = await modal({ title: 'Ett drakbo!', fig, html: `<div class="egg-box">${eggSvg(0)}</div>`,
        text: 'Morbror Olof viskar: Titta, ett drakbo med ett ägg! Ägget behöver någon som värmer det. Om du värmer det en gång om dagen i tre dagar, så kläcks det. Vill du ta hand om ägget?',
        buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag tar hand om det!', 'yellow']] });
      if (a !== 'ja') return;
      e.taken = day; save();
    }
    if (e.warm.includes(day)) {
      await modal({ title: 'Drakägget', html: `<div class="egg-box">${eggSvg(e.warm.length)}</div>${dots(e.warm.length)}`,
        text: `Du har redan värmt ägget i dag. ${DAYS - e.warm.length === 1 ? 'En dag kvar' : `${DAYS - e.warm.length} dagar kvar`}. Kom tillbaka i morgon!` });
      return;
    }
    const left = DAYS - e.warm.length;
    const a = await modal({ title: 'Drakägget', html: `<div class="egg-box">${eggSvg(e.warm.length)}</div>${dots(e.warm.length)}`,
      text: left === 1 ? 'Det knackar inifrån ägget! Värm det en sista gång.' : e.warm.length ? 'Ägget är lite varmare än i går. Värm det igen!' : 'Ägget är kallt. Lägg händerna runt det och värm det.',
      buttons: [['nej', 'Inte nu'], ['ja', 'Värm ägget', 'yellow']] });
    if (a !== 'ja') return;
    e.warm.push(day); save();
    if (e.warm.length < DAYS) {
      await modal({ title: 'Varmt och skönt', html: `<div class="egg-box">${eggSvg(e.warm.length)}</div>${dots(e.warm.length)}`,
        text: `Ägget blir varmt och rör sig lite. ${DAYS - e.warm.length === 1 ? 'En dag kvar!' : `${DAYS - e.warm.length} dagar kvar!`} Kom tillbaka i morgon och värm det igen.` });
      renderMap();
      return;
    }
    // Kläcks!
    await modal({ title: 'Krack!', html: `<div class="egg-box">${eggSvg(DAYS, 120, true)}</div>`, text: 'Ägget spricker … något tittar ut!', buttons: [['ok', 'Vad är det?', 'yellow']] });
    const m = make(147, 20), toTeam = state.team.length < 6;
    (toTeam ? state.team : state.box).push(m);
    if (!state.caught.includes(147)) state.caught.push(147);
    e.hatched = true; save(); markSeen(147);
    if (window.Sfx) window.Sfx.play('catch');
    await modal({ title: 'En Dratini!', pic: 147, big: true,
      text: `Det är en liten Dratini! Den tittar på dig och tror att du är dess mamma eller pappa. ${toTeam ? 'Den är nu med i ditt lag.' : 'Laget är fullt, så den vilar i lådan.'}`,
      buttons: [['ok', 'Hej, Dratini!', 'yellow']] });
    await modal({ title: 'Morbror Olof', fig, text: `Bra jobbat, ${ME.name}! Du tog hand om ägget så fint. Dratini kommer att bli en stark drake.`, buttons: [['ok', 'Tack, Morbror Olof!', 'yellow']] });
    renderMap();
  };
  const eggLabel = () => { const e = EGG(); return e.hatched ? 'Boet' : e.taken ? `Ägget ${e.warm.length}/${DAYS}` : 'Drakboet'; };

  // Berg, moln och vattenfall på kartan över Drakfjället
  const DRAK_DECO = `<svg class="drak-deco" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 40L14 12l14 28z" fill="#B9C6D6"/><path d="M10 20l4-8 4 8-2 2-2-1-2 1z" fill="#fff"/>
    <path d="M60 30L78 0l18 30z" fill="#C3CEDD"/><path d="M73 8l5-8 5 8-2 2-3-1-3 1z" fill="#fff"/>
    <path d="M86 100V70c4 10 4 20 2 30z" fill="#BFE3F5"/><path d="M74 26c1 10 2 20 1 30" stroke="#BFE3F5" stroke-width="2.6"/>
    <ellipse cx="74" cy="58" rx="6" ry="2.2" fill="#BFE3F5"/>
    <g fill="#fff" opacity=".8"><ellipse cx="30" cy="6" rx="10" ry="3"/><ellipse cx="52" cy="10" rx="8" ry="2.5"/></g>
  </svg>`;

  Object.assign(AV, { DRAKBO, visitEgg, eggLabel, DRAK_DECO });
})();
