// Äventyret: Professor Carl och Var finns den?
// Del av äventyret. Delar på saker med de andra aventyr-filerna via window.AventyrInre (se aventyr.js).
(() => {
  const AV = window.AventyrInre;
  if (!AV) return; // ingen spelare vald än
  const {
    ME, PR, BY_ID, TYPES, img, tint, esc, stopSpeaking, shuffle, view, SUPER, effect, movesFor, EVOLVE, maxHp,
    name, AREAS, allBadges, DEEP, EX, FISH_POOLS, FISH_PLACE, NIGHT_FISH, dailyOpen, SAFARI, state, area,
    prog, isNight, NIGHT, isFight, isBig, caughtCount, doorOpen, modal, TYPE_ROWS, save, unlocked, puzzleDone, inMorgon, landAreas
  } = AV;
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const stopsOf = fwd('stopsOf');

  // ---------- Professor Carl: tips anpassade efter hur långt man har kommit ----------
  const CARL_LOOK = { skin: '#F6D2B8', hairStyle: 'kort', hair: '#B8B8B8', head: null, face: 'glasogon', shirt: '#F4F4F4', pants: '#5A6180', neck: '#3D8BEA' };
  const typeList = (types) => { const n = types.map((t) => TYPES[t][0]); return n.length <= 1 ? (n[0] || '') : `${n.slice(0, -1).join(', ')} och ${n[n.length - 1]}`; };
  const strongAgainst = (types) => Object.keys(SUPER).filter((atk) => atk !== 'dark' || PR.dexMax() > 151).filter((atk) => types.some((t) => SUPER[atk].includes(t)));
  const bestMove = (m, foe) => {
    const ms = movesFor(m.id).map((mv) => ({ mv, e: effect(mv.type, BY_ID.get(foe.id).types) * mv.power }));
    ms.sort((a, b) => b.e - a.e);
    return ms[0];
  };
  const typeBadge = (t) => `<span class="badge" style="background:${tint(t, 26)}"><span class="dot" style="background:${TYPES[t][1]}"></span>${TYPES[t][0]}</span>`;

  const tipNow = () => {
    const a = area(), STOPS = stopsOf(a), P = prog(), pos = P.pos;
    const lines = [];
    // Ett moment på stigen i Morgonlandet kommer först, med samma ord som på knappen.
    if (a.land && AV.moBlocked && AV.moBlocked(a, pos)) { const b = AV.MO_BLOCK[a.id]; lines.push(`${b.hint || ''} Tryck på ${b.label || 'den gula knappen'}!`.trim()); }
    const tired = state.team.filter((m) => m.hp <= maxHp(m) * 0.3).length;
    const centerPassed = STOPS.some((st, i) => st.kind === 'center' && i <= pos);
    if (state.caught.length <= 1) lines.push(`Gå till ${a.wildLabel.toLowerCase()} och fånga din första Pokémon! Läs frågan noga och svara rätt, så får du kasta en stjärnboll.`);
    if (tired >= Math.ceil(state.team.length / 2)) lines.push(centerPassed ? 'Ditt lag är trött. Tryck på Center på stigen så blir alla pigga igen.' : (state.potions > 0 ? 'Ditt lag är trött. Tryck på Laget och ge dem en dryck, eller gå till Center längre fram på stigen.' : 'Ditt lag är trött. Det finns ett Center längre fram på stigen.'));
    if (state.balls === 0) lines.push('Du har inga stjärnbollar. Kistor och tränare ger fler, och på ett Center får du alltid minst tre.');
    const sideLeft = (a.sides || []).find((sd) => pos >= sd.from && (['trail', 'sleeper', 'dig', 'quiz', 'nest', 'house'].includes(sd.type) ? !(EX().trail || {})[sd.id] && !(sd.night && !isNight()) : sd.type === 'fish' ? !(EX().quest.fabbe || {}).rod : sd.type === 'collect' ? !(EX().quest.signe || {}).done : !sd.type && !(EX().quest.lotta || {}).done));
    if (a.deep) lines.push('Du är i Mörka djupet! Utgången är längst bort på stigen. Vinn mot den som vaktar den, så kommer du upp.');
    const nextFight = STOPS.findIndex((st, i) => i >= pos && isFight(st.kind) && !P.beaten.includes(i));
    if (nextFight >= 0) {
      const st = STOPS[nextFight], match = AV.matched(a, nextFight, st, false);
      const foeMax = Math.max(...match.team.map(([, l]) => l));
      const train = !match.lift || match.locked; // annars följer nivån laget, och då hjälper det inte att träna först
      const myBest = Math.max(...state.team.map((m) => m.lvl));
      const foeTypes = [...new Set(st.team.flatMap(([id]) => BY_ID.get(id).types))];
      const good = strongAgainst(foeTypes).filter((t) => t !== 'normal');
      const fit = state.team.find((m) => movesFor(m.id).some((mv) => good.includes(mv.type)));
      if (isBig(st.kind) || myBest < foeMax) {
        let t = `${st.who} har Pokémon av typen ${typeList(foeTypes)}, upp till nivå ${foeMax}.`;
        if (train && myBest < foeMax) t += ` Träna först! Tryck på Kämpa i stället när en vild Pokémon dyker upp, tills din bästa Pokémon är nivå ${foeMax}.`;
        if (good.length) t += fit ? ` ${name(fit)} är bra mot dem. Sätt den först i laget!` : ` ${typeList(good.slice(0, 2))} är bra mot dem. Försök fånga en sådan Pokémon.`;
        lines.push(t);
      }
    }
    if (!a.deep && pos === STOPS.length - 1 && P.beaten.includes(pos)) {
      const LA = landAreas(), next = LA[LA.indexOf(a) + 1];
      const beats = (state.extra && state.extra.beats) || {};
      if (a.id === 'torn') lines.push(beats.fest ? 'Du räddade vädret! Titta i Stjärnkikaren för att hitta de legendariska.' : 'Himlens väktare väntar högst upp. Du klarar det!');
      else if (a.castle) lines.push(beats.morgon ? 'Du räddade morgonen! Ho-Oh, Lugia och Celebi har vaknat någonstans i Morgonlandet.' : 'Nattskuggan väntar längst bort på stigen. Du klarar det!');
      else if (a.land && !next) lines.push(AV.morgonEndHint ? AV.morgonEndHint() : '');
      else if (a.land) lines.push(next && unlocked(next) ? `Du har klarat ${a.name}! Tryck på Till ${next.name} för att fortsätta.` : next ? `Bron till ${next.name} lagas just nu. Fånga fler Pokémon här så länge!` : '');
      else lines.push(next && unlocked(next) ? `Du har klarat ${a.name}! Tryck på Till ${next.name} för att fortsätta.` : `Du har alla ${state.badges.includes('drak') ? 'åtta' : allBadges()} märken! Nu kan du försöka fånga alla 151. Du har ${state.caught.length}.`);
    }
    const evo = state.team.map((m) => ({ m, l: (EVOLVE[m.id] || []).map(([, l]) => l)[0] })).filter((x) => x.l).sort((x, y) => (x.l - x.m.lvl) - (y.l - y.m.lvl))[0];
    if (evo && evo.l - evo.m.lvl <= 3) lines.push(`${name(evo.m)} utvecklas snart! Bara ${evo.l - evo.m.lvl} ${evo.l - evo.m.lvl === 1 ? 'nivå' : 'nivåer'} kvar.`);
    const w = PR.wallet();
    if (w.coins >= 20 && !w.owned.some((id) => !PR.ITEM[id] || PR.ITEM[id].price > 0)) lines.push(`Du har ${w.coins} mynt! Tryck på Byn och köp något nytt att ha på dig.`);
    if (sideLeft) lines.push('Titta vid sidan av stigen! Där finns en prickad väg till något spännande.');
    if (isNight() && !a.deep) lines.push(a.land ? 'Det är kväll! Nu är andra Pokémon ute, till exempel Hoothoot och Spinarak.' : 'Det är kväll! Nu är andra Pokémon ute, till exempel Zubat, Gastly och Clefairy.');
    if (dailyOpen(a)) lines.push(caughtCount() >= 145 && !state.caught.includes(151) ? 'Någon har sett en rosa Pokémon! Tryck på Dagens spår och följ Morfar Anders.' : 'Morfar Anders har gömt ett spår åt dig idag. Tryck på Dagens spår!');
    if (doorOpen() && (a.id === 'grotta' || a.deep)) lines.push('Det sägs att det finns en hemlig dörr långt nere i Mörka djupet. Där bor den starkaste Pokémon av alla.');
    if (!lines.length) lines.push(`Gå vidare på stigen! Du kan också trycka på ${a.wildLabel.toLowerCase()} som du har gått förbi för att fånga fler Pokémon.`);
    return lines.slice(0, 3).join(' ');
  };

  const tipHere = () => {
    const a = area();
    const ids = a.wild.map(([id]) => id);
    const have = ids.filter((id) => state.caught.includes(id)).length;
    const html = `<div class="carl-grid">${a.wild.map(([id, w]) => {
      const got = state.caught.includes(id);
      return `<span class="carl-mon${got ? '' : ' unknown'}"><img src="${img(id)}" alt=""><span>${got ? esc(BY_ID.get(id).name) : '?'}</span>${w <= 2 ? '<em>Supersällsynt</em>' : ''}</span>`;
    }).join('')}</div>`;
    const left = ids.length - have;
    return { text: `Här i ${a.name} finns ${ids.length} sorters Pokémon. Du har fångat ${have}. ${left ? `${left} kvar att hitta!` : 'Du har fångat alla här!'}`, html };
  };
  const tipTypes = () => ({
    text: 'Vissa typer är superbra mot andra. Titta på färgen under attacken!',
    html: `<div class="carl-types">${TYPE_ROWS.map(([a, b]) => `<span class="carl-row">${typeBadge(a)}<span class="carl-beats">slår</span>${typeBadge(b)}</span>`).join('')}</div>`
  });

  const tipAttack = (me, foe) => {
    const best = bestMove(me, foe);
    const foeTypes = BY_ID.get(foe.id).types;
    const e = effect(best.mv.type, foeTypes);
    if (e > 1) return { text: `Använd ${best.mv.name}! ${TYPES[best.mv.type][0]} är superbra mot ${typeList(foeTypes)}.`, move: best.mv.name };
    const other = state.team.filter((m) => m !== me && m.hp > 0).map((m) => ({ m, b: bestMove(m, foe) })).filter((x) => effect(x.b.mv.type, foeTypes) > 1)[0];
    if (e < 1) return { text: other ? `${name(me)} har inga bra attacker mot ${name(foe)}. Byt till ${name(other.m)} och använd ${other.b.mv.name}!` : `Ingen attack är superbra här. ${best.mv.name} är bäst just nu.`, move: other ? null : best.mv.name };
    return { text: other ? `${best.mv.name} fungerar bra. Men ${name(other.m)} har ${other.b.mv.name}, som är superbra mot ${name(foe)}!` : `Använd ${best.mv.name}. Den är starkast just nu.`, move: best.mv.name };
  };

  const tipBattleNow = (me, foe) => {
    if (me.hp <= maxHp(me) * 0.3) return state.potions > 0 ? `${name(me)} är nästan trött. Ge den en dryck, eller byt till en piggare Pokémon!` : `${name(me)} är nästan trött. Byt till en piggare Pokémon!`;
    return tipAttack(me, foe).text;
  };

  // ---------- Bananer till Carl ----------
  // Första bananen: välj Carls labbrock eller Bananhatten. Andra bananen: det andra priset. Sedan: tre stjärnbollar.
  const PRIZES = [['r-labbrock', 'Carls labbrock'], ['r-bananhatt', 'Bananhatten']];
  const giveBanana = async (fig) => {
    const n = window.Tradgard.takeBanana();
    if (!n) return;
    const left = PRIZES.filter(([id]) => !PR.owns(id));
    if (left.length === 2) {
      const prev = (id) => PR.avatar(Object.assign({}, ME.look, PR.ITEM[id].set), 90);
      const k = await modal({ title: 'Tack, tack, TACK!', fig, cls: 'carl', big: true,
        text: 'Mums! Det här är den godaste bananen jag har ätit. Du får välja ett pris av mig. Vad vill du ha?',
        html: `<div class="carl-prizes">${PRIZES.map(([id, nm]) => `<div>${prev(id)}<b>${nm}</b></div>`).join('')}</div>`,
        buttons: PRIZES.map(([id, nm]) => [id, nm, 'yellow']) });
      PR.buy(k);
      await modal({ title: 'Professor Carl', fig, cls: 'carl', text: `${PR.ITEM[k].name} är din! Du hittar den i garderoben. Om du ger mig en banan till får du det andra priset också.`, buttons: [['ok', 'Tack, Carl!', 'yellow']] });
    } else if (left.length === 1) {
      PR.buy(left[0][0]);
      await modal({ title: 'Professor Carl', fig, cls: 'carl', text: `En banan till! Då får du ${left[0][1].toLowerCase()} också. Nu ser du ut precis som en riktig bananprofessor!`, buttons: [['ok', 'Tack, Carl!', 'yellow']] });
    } else {
      state.balls += 3; save();
      await modal({ title: 'Professor Carl', fig, cls: 'carl', text: 'Mmm, ännu en banan! Här får du tre stjärnbollar av mig. Tack!', buttons: [['ok', 'Tack, Carl!', 'yellow']] });
    }
  };
  // Tips om bananer innan man har hittat ett bananfrö
  const bananaHint = () => {
    const found = (EX().palm && EX().palm.done) || (EX().fish && EX().fish.bottle) || (window.Tradgard && (window.Tradgard.read().seeds.banan > 0 || window.Tradgard.read().kinds.includes('banan')));
    if (found || !state.badges.length) return '';
    return ' Förresten, jag drömmer om bananer! Det sägs att en busig Mankey på Stranden har bananfrön. Och ibland flyter det flaskpost i vattnet där man fiskar.';
  };

  const Carl = {
    open: async (ctx) => {
      stopSpeaking();
      const fig = PR.avatar(CARL_LOOK, 110);
      // En banan i korgen från Lillemors trädgård? Carl älskar bananer.
      if (ctx.where === 'map' && window.Tradgard && window.Tradgard.bananas() > 0) {
        const before = window.Tradgard.read().carl;
        const g = await modal({ title: 'Professor Carl', fig, cls: 'carl',
          text: before ? 'Mmm, har du en banan till? Bananer är det bästa jag vet!' : `Vänta lite, ${ME.name} … är det en BANAN i din korg? Det är min absoluta favorit!`,
          buttons: [['give', 'Ge Carl en banan', 'yellow'], ['no', 'Inte nu']] });
        if (g === 'give') return giveBanana(fig);
      }
      const opts = [];
      if (ctx.where === 'map') {
        opts.push(['now', 'Vad ska jag göra nu?']);
        if (state.caught.length > 1) opts.push(['here', 'Vilka Pokémon finns här?']);
        if (Object.values(state.areas).some((p) => p.beaten && p.beaten.length)) opts.push(['types', 'Hur funkar typerna?']);
      } else if (ctx.where === 'battle') {
        opts.push(['attack', 'Vilken attack är bäst?'], ['bnow', 'Vad ska jag göra nu?'], ['types', 'Hur funkar typerna?']);
      } else if (ctx.where === 'wild') {
        opts.push(['help', `Hjälp med frågan (5 mynt)`], ['here', 'Vilka Pokémon finns här?']);
      }
      const ans = await modal({ title: 'Professor Carl', fig, cls: 'carl',
        text: `Hej ${ME.name}! Vad vill du veta?`,
        buttons: [...opts.map(([k, l]) => [k, esc(l), 'carl-opt']), ['x', 'Tack, Carl!']] });
      if (ans === 'x') return;
      let out = { text: '' };
      if (ans === 'now') out.text = tipNow() + (AV.inVader() ? AV.vaderHint() : inMorgon() ? AV.morgonHint() : (AV.puzzleHint ? AV.puzzleHint() : '') + (AV.drakHint ? AV.drakHint() : '') + (AV.masterHint ? AV.masterHint() : '') + bananaHint());
      if (ans === 'here') out = tipHere();
      if (ans === 'types') out = tipTypes();
      if (ans === 'bnow') out.text = tipBattleNow(ctx.me, ctx.foe);
      if (ans === 'attack') {
        out = tipAttack(ctx.me, ctx.foe);
        if (out.move) view.querySelectorAll('.move').forEach((b) => b.classList.toggle('tip-glow', b.querySelector('.display').textContent === out.move));
      }
      if (ans === 'help') {
        if (ctx.helped()) out.text = 'Jag har redan hjälpt dig med den här frågan. Läs texten en gång till, du klarar det!';
        else if (PR.wallet().coins < 5) out.text = 'Hjälpen kostar 5 mynt, och du har inte så många just nu. Läs texten igen och tryck på orden du inte kan!';
        else {
          PR.spend(5); ctx.onHelp();
          const q = ctx.question;
          const left = [...view.querySelectorAll('.ask-opts .pick:not(:disabled)')];
          if (left.length > 2) {
            const wrongBtn = shuffle(left.filter((b) => b.dataset.o !== q.answer))[0];
            wrongBtn.disabled = true; wrongBtn.classList.add('gone');
            out.text = `Jag tog bort ${wrongBtn.dataset.o}. Det är inte rätt svar. Nu är det lite lättare!`;
          } else {
            // Två svar kvar: visa meningen där svaret finns, annars så många ord att svaren går att skilja åt.
            const other = (left.find((b) => b.dataset.o !== q.answer) || { dataset: { o: '' } }).dataset.o.split(' '), w = q.answer.split(' ');
            let n = 0; while (n < w.length - 1 && w[n] === other[n]) n++;
            out.text = q.help ? `Läs den här meningen en gång till: ${q.help}` : w.length > 1 ? `Rätt svar börjar så här: ${w.slice(0, n + 1).join(' ')} …` : `Rätt svar börjar på ${q.answer[0].toUpperCase()}. Läs texten igen!`;
          }
        }
      }
      const again = await modal({ title: 'Professor Carl', fig, cls: 'carl', text: out.text, html: out.html,
        buttons: [['more', 'Fler tips'], ['ok', 'Tack, Carl!', 'yellow']] });
      if (again === 'more') Carl.open(ctx);
    }
  };

  // Var finns den? Används av Pokémon-sidan i uppslagsverket.
  const SIDE_NAME = { 'skog-pika': 'Gula spår', 'skog-snorlax': 'Snorlax på stigen', 'strand-lapras': 'Båten till ön', 'grotta-clefairy': 'Kristallerna', 'himmel-ballong': 'Luftballongen', 'spok-lykta': 'Lyktspåret' };
  const whereIs = (id) => {
    const out = [], add = (t) => { if (!out.includes(t)) out.push(t); };
    const tag = (w) => w <= 2 ? ' (supersällsynt)' : w <= 8 ? ' (ovanlig)' : '';
    for (const a of [...AREAS, DEEP, SAFARI]) {
      const hit = a.wild.find(([x]) => x === id);
      if (hit) add(`${a.secret && !puzzleDone() ? 'En hemlig plats' : a.name}${tag(hit[1])}`);
      for (const sd of a.sides || []) {
        const an = a.secret && !puzzleDone() ? 'En hemlig plats' : a.name;
        if (sd.prize && sd.prize[0] === id) add(`${an}: ${sd.label || SIDE_NAME[sd.id] || 'en sidostig'}`);
        if (sd.dig && sd.dig.choices.some(([c]) => c === id)) add(`${an}: ${sd.dig.label}`);
        if (sd.type === 'egg' && id === 147) add(`${an}: Drakboet`);
        if (sd.type === 'sky' && [144, 145, 146].includes(id)) add(`${an}: ${{ 144: 'Istoppen', 145: 'Åsktoppen', 146: 'Eldtoppen' }[id]} ovanför molnen`);
      }
    }
    if (id === 138 || id === 140) add('Grottan: Gruvhyddan (fossil)');
    if (id === 133) add('Vulkanen: Varma källan');
    if (id === 93) add('Spökskogen: Hemsökta huset');
    if (window.Tradgard && window.Tradgard.VISITORS.includes(id)) add('Skogen: på besök i Lillemors trädgård');
    if (NIGHT.some(([x]) => x === id)) add('Alla områden på kvällen');
    const placeName = (pl) => pl === 'drak' && !puzzleDone() ? 'En hemlig plats' : FISH_PLACE[pl];
    // Morgonlandet (akt 2) visas bara för den som är Mästare
    const champ = PR.dexMax() > 151, mo = (pl) => !!(AV.AREA[pl] && AV.AREA[pl].land);
    for (const [pl, list] of Object.entries(FISH_POOLS)) if ((champ || !mo(pl)) && list.some(([x]) => x === id)) add(`Fiske: ${placeName(pl)}${mo(pl) ? ' (Morgonlandet)' : ''}`);
    for (const [pl, list] of Object.entries(NIGHT_FISH)) if ((champ || !mo(pl)) && list.some(([x]) => x === id)) add(`Kvällsfiske: ${placeName(pl)}${mo(pl) ? ' (Morgonlandet)' : ''}`);
    if (champ) {
      for (const a of AV.MORGON.filter((x) => !x.soon)) {
        const hit = a.wild.find(([x]) => x === id), nh = (a.night || []).find(([x]) => x === id);
        if (hit) add(`Morgonlandet: ${a.name}${tag(hit[1])}`);
        if (nh) add(`Morgonlandet: ${a.name} på kvällen${tag(nh[1])}`);
      }
      const nb = AV.NATTBORG, nbW = nb.wild.find(([x]) => x === id);
      if (nbW) add(`Morgonlandet: ${nb.name}${tag(nbW[1])}`);
      for (const [ids, where] of AV.MO_CATCH || []) if (ids.includes(id)) add(`Morgonlandet: ${where}`);
      if (PR.vaderOpen()) {
        for (const a of AV.VADER.filter((x) => !x.soon)) {
          const hit = a.wild.find(([x]) => x === id), nh = (a.night || []).find(([x]) => x === id);
          if (hit) add(`Väderlandet: ${a.name}${tag(hit[1])}`);
          if (nh) add(`Väderlandet: ${a.name} på kvällen${tag(nh[1])}`);
        }
        for (const [ids, where] of AV.VA_CATCH || []) if (ids.includes(id)) add(`Väderlandet: ${where}`);
        if ([252, 255, 258].includes(id)) add('Välj den som första Pokémon i Väderlandet');
      }
      if ([152, 155, 158].includes(id)) add('Välj den som första Pokémon i Morgonlandet');
      for (const [f, l] of Object.entries(EVOLVE)) if (+f > 151 && +f <= PR.dexMax()) for (const [t, lv] of l) if (t === id) add(`Utvecklas från ${BY_ID.get(+f).name} på nivå ${lv}`);
    }
    if ([1, 4, 7].includes(id)) add('Välj den som första Pokémon i äventyret');
    if (id === 150) add('Mörka djupet: Den hemliga dörren, när du har fem märken');
    if (id === 151) add('Morfars Dagens spår, när du har fångat 145 olika');
    for (const [f, l] of Object.entries(EVOLVE)) if (+f <= 151) for (const [t, lv] of l) if (t === id) add(`Utvecklas från ${BY_ID.get(+f).name} på nivå ${lv}`);
    return out;
  };

  Object.assign(AV, {
    CARL_LOOK, Carl, whereIs
  });
})();
