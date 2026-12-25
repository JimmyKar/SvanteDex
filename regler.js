// Äventyrets regler utan skärm och sparning: attacker, utveckling, liv, skada, erfarenhet och ledarnas knep.
// Både spelet (aventyr.js, aventyr-strid.js) och simulatorn (tests/strider.js) läser den här filen, så att de alltid är lika.
// Regler(BY_ID) får tabellen med alla Pokémon. rnd är Math.random i spelet och ett bestämt slumptal i simulatorn.
const Regler = (BY_ID) => {
  // ---------- Attacker och typer ----------
  const MOVE = {
    normal: 'Tackla', fire: 'Eldslunga', water: 'Vattenstråle', grass: 'Bladvirvel', electric: 'Blixt',
    bug: 'Insektsbett', flying: 'Vindpust', poison: 'Giftsprut', ground: 'Jordskalv', rock: 'Stenkast',
    psychic: 'Tankevåg', fighting: 'Karateslag', ice: 'Isvind', ghost: 'Skuggslag', dragon: 'Drakklo',
    fairy: 'Feglitter', steel: 'Stålslag', dark: 'Mörkerbett'
  };
  const SUPER = {
    fire: ['grass', 'bug', 'ice', 'steel'], water: ['fire', 'rock', 'ground'], grass: ['water', 'rock', 'ground'],
    electric: ['water', 'flying'], ice: ['grass', 'flying', 'dragon', 'ground'], fighting: ['rock', 'ice', 'steel', 'dark'],
    poison: ['grass', 'fairy'], ground: ['fire', 'electric', 'rock', 'poison', 'steel'], flying: ['grass', 'bug', 'fighting'],
    psychic: ['fighting', 'poison'], bug: ['grass', 'psychic', 'dark'], rock: ['fire', 'flying', 'bug', 'ice'],
    ghost: ['psychic', 'ghost'], dragon: ['dragon'], fairy: ['dragon', 'fighting', 'dark'], steel: ['rock', 'ice', 'fairy'],
    dark: ['psychic', 'ghost']
  };
  const effect = (moveType, targetTypes) => {
    let m = 1;
    for (const t of targetTypes) {
      if (SUPER[moveType] && SUPER[moveType].includes(t)) m *= 2;
      else if (moveType !== 'normal' && SUPER[t] && SUPER[t].includes(moveType)) m *= 0.5;
    }
    return Math.min(2, Math.max(0.5, m));
  };
  const movesFor = (id) => {
    const p = BY_ID.get(id);
    const list = p.types.map((t) => ({ name: MOVE[t], type: t, power: t === 'normal' ? 1 : 1.2 }));
    if (list.length === 1) list.push(p.types[0] === 'normal' ? { name: 'Snabbattack', type: 'normal', power: 1 } : { name: 'Tackla', type: 'normal', power: 1 });
    return list;
  };

  // ---------- Utveckling (nivåer anpassade för SvanteDex, snabbare än i spelen) ----------
  const EVOLVE = {"1":[[2,10]],"2":[[3,20]],"4":[[5,10]],"5":[[6,22]],"7":[[8,10]],"8":[[9,22]],"10":[[11,4]],"11":[[12,6]],"13":[[14,4]],"14":[[15,6]],"16":[[17,11]],"17":[[18,22]],"19":[[20,12]],"21":[[22,12]],"23":[[24,14]],"25":[[26,15]],"27":[[28,14]],"29":[[30,10]],"30":[[31,15]],"32":[[33,10]],"33":[[34,15]],"35":[[36,15]],"37":[[38,15]],"39":[[40,15]],"41":[[42,14]],"43":[[44,13]],"44":[[45,15]],"46":[[47,15]],"48":[[49,19]],"50":[[51,16]],"52":[[53,15]],"54":[[55,20]],"56":[[57,17]],"58":[[59,15]],"60":[[61,16]],"61":[[62,15]],"63":[[64,10]],"64":[[65,15]],"66":[[67,17]],"67":[[68,15]],"69":[[70,13]],"70":[[71,15]],"72":[[73,19]],"74":[[75,16]],"75":[[76,15]],"77":[[78,25]],"79":[[80,15]],"81":[[82,19]],"84":[[85,19]],"86":[[87,21]],"88":[[89,24]],"90":[[91,15]],"92":[[93,16]],"93":[[94,15]],"96":[[97,16]],"98":[[99,17]],"100":[[101,15]],"102":[[103,15]],"104":[[105,17]],"109":[[110,22]],"111":[[112,26]],"116":[[117,20]],"118":[[119,20]],"120":[[121,15]],"129":[[130,12]],"133":[[134,15],[135,15],[136,15]],"138":[[139,25]],"140":[[141,25]],"147":[[148,19]],"148":[[149,34]]};
  // Akt 2 (Morgonlandet). Bara nya Pokémon läggs till, så att inget i Kanto ändras.
  Object.assign(EVOLVE, {"152":[[153,10]],"153":[[154,22]],"155":[[156,10]],"156":[[157,22]],"158":[[159,10]],"159":[[160,22]],"161":[[162,12]],"163":[[164,14]],
    "165":[[166,12]],"167":[[168,14]],"170":[[171,19]],"172":[[25,8]],"173":[[35,8]],"174":[[39,8]],"175":[[176,14]],"177":[[178,16]],"179":[[180,10]],"180":[[181,22]],
    "183":[[184,14]],"187":[[188,10]],"188":[[189,17]],"191":[[192,14]],"194":[[195,14]],"204":[[205,20]],"209":[[210,16]],"216":[[217,22]],"218":[[219,24]],
    "220":[[221,22]],"223":[[224,18]],"228":[[229,18]],"231":[[232,18]],"236":[[106,15],[107,15],[237,15]],"238":[[124,20]],"239":[[125,20]],"240":[[126,20]],
    "246":[[247,22]],"247":[[248,38]]});
  // Akt 3 (Väderlandet). Feebas (349) saknas med flit: den blir Milotic när man tar hand om den (Plan 24).
  Object.assign(EVOLVE, {"252":[[253,10]],"253":[[254,22]],"255":[[256,10]],"256":[[257,22]],"258":[[259,10]],"259":[[260,22]],"261":[[262,12]],"263":[[264,12]],
    "265":[[266,5],[268,5]],"266":[[267,10]],"268":[[269,10]],"270":[[271,10]],"271":[[272,20]],"273":[[274,10]],"274":[[275,20]],"276":[[277,16]],
    "278":[[279,17]],"280":[[281,14]],"281":[[282,24]],"283":[[284,16]],"285":[[286,16]],"287":[[288,14]],"288":[[289,26]],"290":[[291,16],[292,16]],
    "293":[[294,14]],"294":[[295,28]],"296":[[297,18]],"298":[[183,8]],"300":[[301,18]],"304":[[305,22]],"305":[[306,34]],"307":[[308,24]],
    "309":[[310,20]],"316":[[317,20]],"318":[[319,24]],"320":[[321,30]],"322":[[323,26]],"325":[[326,26]],"328":[[329,26]],"329":[[330,36]],
    "331":[[332,26]],"333":[[334,28]],"339":[[340,26]],"341":[[342,26]],"343":[[344,28]],"345":[[346,30]],"347":[[348,30]],"353":[[354,28]],
    "355":[[356,28]],"360":[[202,15]],"361":[[362,32]],"363":[[364,26]],"364":[[365,36]],"366":[[367,32],[368,32]],"371":[[372,26]],"372":[[373,42]],
    "374":[[375,22]],"375":[[376,42]]});
  // Nästa steg ska alltid komma minst fem nivåer efter det förra.
  for (const list of Object.values(EVOLVE)) for (const [to, lvl] of list) {
    if (EVOLVE[to]) EVOLVE[to] = EVOLVE[to].map(([t, l]) => [t, Math.max(l, lvl + 5)]);
  }

  // ---------- Liv, styrka och erfarenhet ----------
  const maxHp = (m) => Math.round(12 + m.lvl * 3 + BY_ID.get(m.id).hp * m.lvl / 40);
  const atkStat = (m) => { const p = BY_ID.get(m.id); return Math.max(p.atk, p.spa); };
  const defStat = (m) => { const p = BY_ID.get(m.id); return (p.df + p.spd) / 2; };
  // Erfarenhet till nästa nivå. Samma som förut (8 × nivå) upp till nivå 30, sedan gradvis brantare (v105):
  // nivå 50 kräver 1,5 gånger så mycket, nivå 70 dubbelt. Ingen Pokémon tappar nivåer; de går bara upp långsammare.
  const xpNeed = (m) => Math.round(m.lvl * 8 * (1 + Math.max(0, m.lvl - 30) / 40));
  // Mot en mycket svagare motståndare ger striden mindre erfarenhet (v105): full upp till 5 nivåer under,
  // sedan 5 procentenheter mindre per nivå ner till en fjärdedel vid 20 nivåer under.
  const weakXp = (myLvl, foeLvl) => { const d = myLvl - foeLvl; return d <= 5 ? 1 : d >= 20 ? 0.25 : 1 - (d - 5) * 0.05; };

  // ---------- Strid ----------
  const isBig = (kind) => kind === 'leader' || kind === 'boss' || kind === 'mewtwo';
  const typesOf = (m) => BY_ID.get(m.id).types;
  // Motståndaren slår lite hårdare i strider mot tränare (1,35) och ledare (1,2), men inte vilda.
  const foeBoost = (kind) => kind === 'wild' ? 1 : isBig(kind) ? 1.2 : 1.35;
  // Väder i strider (akt 3). Inget väder ger 1. Texten visas och läses upp när striden börjar.
  const WEATHER = {
    regn: { name: 'Regn', mul: { water: 1.3, fire: 0.7 }, text: 'Det regnar! Vatten blir starkare och eld blir svagare.' },
    sol: { name: 'Stark sol', mul: { fire: 1.3, water: 0.7 }, text: 'Solen gassar! Eld blir starkare och vatten blir svagare.' }
  };
  const weatherMul = (weather, type) => (WEATHER[weather] && WEATHER[weather].mul[type]) || 1;
  const damage = (att, def, mv, boost, rnd, weather) => Math.max(2, Math.round((4 + att.lvl * 1.2) * mv.power * effect(mv.type, typesOf(def)) * weatherMul(weather, mv.type) * boost * Math.sqrt(atkStat(att) / defStat(def)) * (0.85 + rnd() * 0.15)));
  const bestMove = (a, b, weather) => movesFor(a.id).map((m) => ({ m, v: effect(m.type, typesOf(b)) * m.power * weatherMul(weather, m.type) })).sort((x, y) => y.v - x.v)[0].m;
  const bestEff = (a, b) => Math.max(...movesFor(a.id).map((m) => effect(m.type, typesOf(b))));
  const foeMove = (foe, me, kind, rnd, weather) => {
    if (kind !== 'wild' && rnd() < (isBig(kind) ? 0.75 : 0.6)) return bestMove(foe, me, weather);
    const l = movesFor(foe.id);
    return l[Math.floor(rnd() * l.length)];
  };
  const potionHp = (m) => Math.min(maxHp(m), m.hp + 15 + m.lvl * 2);
  // Erfarenhet när foe har fällts: den som fällde får allt, pigga i laget hälften och den som blev trött i striden en fjärdedel.
  const xpGain = (m, foe, role) => {
    const g = Math.max(1, Math.round(foe.lvl * 7 * weakXp(m.lvl, foe.lvl)));
    return role === 'tired' ? Math.ceil(g / 4) : role === 'active' ? g : Math.ceil(g / 2);
  };
  // Hur många nivåer motståndaren på stigen i Morgonlandet höjs för att passa laget (v115). Aldrig sänkt, högst 20.
  // Laget räknas som sex platser, så ett ojämnt eller litet lag möter nästan samma nivåer som förut.
  // Ledarens starkaste hamnar ungefär tre nivåer över lagets medel, tränarnas starkaste på lagets medel.
  const matchLift = (spec, team, kind) => {
    const mean = team.map((m) => m.lvl).sort((a, b) => b - a).slice(0, 6).reduce((s, l) => s + l, 0) / 6;
    return Math.max(0, Math.min(20, Math.round(mean + (isBig(kind) ? 3 : 0) - Math.max(...spec.map(([, l]) => l)))));
  };
  // Från andra förlusten mot samma ledare sjunker höjningen med tre nivåer per förlust, så att ingen fastnar.
  const easedLift = (lift, losses) => Math.max(0, lift - 3 * Math.max(0, losses - 1));
  // Ledarna i Morgonlandet (v111): ett byte och en dryck per strid. Båda kostar ledarens tur.
  // Svaret är { swap: nästa Pokémon }, { drink: nya liv } eller null. left = { swap, drink } räknas ner här.
  const leaderTrick = (left, foes, fi, me) => {
    const foe = foes[fi];
    if (left.swap && bestEff(me, foe) >= 2) {
      // Byt till den som tål barnets Pokémon bäst. Den starkaste sparas till sist.
      const rank = (f) => bestEff(me, f) / bestEff(f, me);
      const next = foes.slice(fi + 1, -1).filter((f) => bestEff(me, f) < 2).sort((x, y) => rank(x) - rank(y))[0];
      if (next) { left.swap--; return { swap: next }; }
    }
    if (left.drink && foe.hp < maxHp(foe) * 0.35) { left.drink--; return { drink: Math.min(maxHp(foe), foe.hp + Math.round(maxHp(foe) / 2)) }; }
    return null;
  };

  // ---------- Två mot två (akt 3): barnet och Sam mot två åt gången ----------
  // st = { team, me, sam, pal, foes, on: [de två som är ute], weather }. act = { mv, target } eller {} när barnet bytte eller drack.
  // Räknar en hel omgång och ger en lista med händelser som skärmen spelar upp: hit, faint, in, win eller lose.
  // Sam attackerar alltid samma som barnet. Gör båda det blir Sams slag starkare (samarbete).
  const PAIR = { together: 1.25, foe: 1.35 };
  const pairRound = (st, act, rnd) => {
    const ev = [], up = (m) => !!m && m.hp > 0;
    const hit = (att, def, mv, boost, who) => {
      def.hp = Math.max(0, def.hp - damage(att, def, mv, boost, rnd, st.weather));
      ev.push({ t: 'hit', att, def, mv, who, eff: effect(mv.type, typesOf(def)), hp: def.hp, together: who === 'pal' && boost > 1 });
      if (!up(def)) ev.push({ t: 'faint', m: def, foe: who !== 'foe' });
    };
    const target = up(act.target) ? act.target : st.on.find(up);
    if (act.mv) hit(st.me, target, act.mv, 1, 'me');
    const next = up(target) ? target : st.on.find(up);
    if (up(st.pal) && next) hit(st.pal, next, bestMove(st.pal, next, st.weather), act.mv && next === target ? PAIR.together : 1, 'pal');
    for (const f of st.on) {
      const ours = [st.me, st.pal].filter(up);
      if (!up(f) || !ours.length) continue;
      const d = ours[Math.floor(rnd() * ours.length)];
      hit(f, d, foeMove(f, d, 'trainer', rnd, st.weather), PAIR.foe, 'foe');
    }
    // De som är trötta byts ut när omgången är slut
    if (!st.foes.some(up)) { ev.push({ t: 'win' }); return ev; }
    st.on = st.on.map((f) => { if (up(f)) return f; const n = st.foes.find((x) => up(x) && !st.on.includes(x)); if (n) { ev.push({ t: 'in', m: n, side: 'foe' }); st.on = st.on.map((x) => (x === f ? n : x)); } return n; }).filter(Boolean);
    if (!up(st.me)) { const n = st.team.find(up); if (!n) { ev.push({ t: 'lose' }); return ev; } st.me = n; ev.push({ t: 'in', m: n, side: 'me' }); }
    if (!up(st.pal)) { const n = st.sam.find(up) || null; if (n || st.pal) ev.push(n ? { t: 'in', m: n, side: 'pal' } : { t: 'palOut' }); st.pal = n; }
    return ev;
  };

  return { pairRound, SUPER, effect, movesFor, EVOLVE, maxHp, atkStat, defStat, xpNeed, weakXp, isBig, foeBoost, WEATHER, weatherMul, damage, bestMove, bestEff, foeMove, potionHp, xpGain, matchLift, easedLift, leaderTrick };
};
if (typeof module !== 'undefined') module.exports = Regler; else window.Regler = Regler;
