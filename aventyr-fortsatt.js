// Äventyret: fortsätt berättelsen efter ett avbrott i Morgonlandet (GRANSKNING-AKT-2.md, del 1).
// En vinst sparas innan scenen efter den visas. Om iPaden stängs mitt i scenen kan berättelsen stanna.
// Här tittar vi på det som redan är sparat och ser om något saknas. Då blir den gula knappen på kartan
// "Fortsätt berättelsen" och scenen visas igen. Inget nytt sparfält behövs för det här (finalen använder
// beats.vakt, beats.lon och beats.fest i aventyr-nattborgen.js). Kanto rörs aldrig.
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const { PR, state, save, modal, inMorgon, MO, MORGON, AREA, TRAINER_LOOK } = AV;
  const fwd = (n) => (...x) => AV[n](...x);
  const renderMap = fwd('renderMap');

  // Vilken händelse varje ledarvinst ska följas av (beats). Visas bara en gång.
  const LEADER_BEAT = { farje: 'fyren', bar: 'ivar', ruin: 'greta', lykt: 'linh', klock: 'holger', virvel: 'nora', is: 'tove', stal: 'rune' };
  const beaten = (id) => { const p = state.areas && state.areas[id]; return p && Array.isArray(p.beaten) ? p.beaten : []; };
  const samStop = () => AV.stopsOf(AREA.is).findIndex((s) => s.kind === 'trainer' && s.who === 'Sam');

  // Det första som saknas, eller null.
  const pending = () => {
    if (!inMorgon() || !state.team.length) return null;
    const e = MO(), b = e.beats, got = e.karta.got;
    for (const a of MORGON) {
      if (!state.badges.includes(a.id)) continue;
      if (!got.includes(a.id) || (LEADER_BEAT[a.id] && !b[LEADER_BEAT[a.id]])) return { kind: 'leader', a };
    }
    if (beaten('is').includes(samStop()) && !b.sam) return { kind: 'sam' };
    if (b.rune && AV.kartaHelReady && AV.kartaHelReady()) return { kind: 'hel' };
    const f = AV.finaleStep ? AV.finaleStep() : null;
    if (f) return { kind: f };
    return null;
  };

  const resume = async (p) => {
    const e = MO();
    if (p.kind === 'leader') {
      const a = p.a, who = a.leader[0];
      if (!e.karta.got.includes(a.id)) {
        e.karta.got.push(a.id); save();
        await modal({ title: 'En kartbit!', fig: PR.avatar(TRAINER_LOOK[who] || {}, 120),
          text: `${who} ger dig en kartbit. Nu har du ${e.karta.got.length - (e.karta.stolen ? 1 : 0)} av ${MORGON.length} bitar.` });
      }
      await AV.morgonLeaderStory(a);
    } else if (p.kind === 'sam') {
      await AV.MO_TRAINER.Sam();
    } else if (p.kind === 'hel') {
      await AV.kartaHel();
    } else {
      await AV.finaleResume(); // finalen ritar egna skärmar
      return;
    }
    renderMap();
  };

  const storyPending = () => pending();
  const storyHint = 'Berättelsen tog en paus mitt i. Tryck på Fortsätt berättelsen.';
  let busy = false;
  const storyResume = async (p) => {
    if (busy) return;
    busy = true;
    try { const q = p || pending(); if (q) await resume(q); else renderMap(); } finally { busy = false; }
  };

  Object.assign(AV, { storyPending, storyResume, storyHint });
})();
