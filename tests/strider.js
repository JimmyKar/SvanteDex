// Simulerar striderna i Morgonlandet och Väderlandet. Kör: node tests/strider.js [omgångar per startvän]
// Reglerna kommer från regler.js och lagen från aventyr.js, så simulatorn följer spelet av sig själv.
// Siffrorna är en jämförelse mellan versioner, inte ett facit för hur det går för barnen.
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const src = read('aventyr.js'), cut = (re) => { const m = src.match(re); if (!m) throw Error('Hittar inte ' + re); return m[0]; };
const ctx = new Proxy({ Math, JSON, Object, Map }, { has: () => true, get: (t, k) => k in t ? t[k] : undefined });
vm.createContext(ctx);
const run = (code, name) => { vm.runInContext(code.replace(/^\s*const (\w+)/, '$1'), ctx); return ctx[name]; };
vm.runInContext(read('data.js').replace(/^const POKEMON/m, 'POKEMON'), ctx);
const BY = new Map(ctx.POKEMON.map((p) => [p.id, p]));
const { EVOLVE, maxHp, xpNeed: need, movesFor, damage, foeBoost, bestMove: best, foeMove, pairRound, potionHp, xpGain, matchLift, easedLift, leaderTrick } = require('../regler.js')(BY);
const AREAS = [...run(cut(/ {2}const MORGON = \[[\s\S]*?\n {2}\];/), 'MORGON'), run(cut(/ {2}const NATTBORG = \{[\s\S]*?\};/), 'NATTBORG')];
run(cut(/ {2}const SAM_START = .*;/), 'SAM_START');
const VADER = [...run(cut(/ {2}const VADER = \[[\s\S]*?\n {2}\];/), 'VADER').filter((a) => !a.soon), run(cut(/ {2}const TORN = \{[\s\S]*?\};\n/), 'TORN')]; // akt 3

let R = Math.random;
const seed = (s) => { R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const make = (id, lvl) => { const m = { id, lvl, xp: 0 }; m.hp = maxHp(m); return m; };
const healAll = (s) => s.team.forEach((m) => { m.hp = maxHp(m); });
const any = (l) => l[Math.floor(R() * l.length)];

function battle(s, spec, kind, good, clever, weather) {
  const foes = spec.map(([id, l]) => make(id, l)), took = new Set(), left = { drink: clever ? 1 : 0, swap: clever ? 1 : 0 };
  let fi = 0, me = s.team.find((m) => m.hp > 0);
  if (!me) { healAll(s); me = s.team[0]; }
  const hit = (a, d, mv, boost) => { d.hp = Math.max(0, d.hp - damage(a, d, mv, boost, R, weather)); };
  const enemy = () => {
    const foe = foes[fi], t = leaderTrick(left, foes, fi, me);
    if (t && t.swap) { foes[foes.indexOf(t.swap)] = foe; foes[fi] = t.swap; return true; }
    if (t) { foe.hp = t.drink; return true; }
    hit(foe, me, foeMove(foe, me, kind, R, weather), foeBoost(kind));
    if (me.hp <= 0) me = s.team.find((m) => m.hp > 0);
    return !!me;
  };
  for (let n = 0; n < 500; n++) {
    took.add(me);
    if (s.potions > 0 && me.hp < maxHp(me) * 0.3) { s.potions--; me.hp = potionHp(me); if (!enemy()) return false; continue; }
    const foe = foes[fi];
    hit(me, foe, R() < good ? best(me, foe, weather) : any(movesFor(me.id)), 1);
    if (foe.hp > 0) { if (!enemy()) return false; continue; }
    for (const m of s.team) {
      const tired = m.hp <= 0;
      if (tired && !took.has(m)) continue;
      m.xp += xpGain(m, foe, tired ? 'tired' : m === me ? 'active' : 'team');
      while (m.xp >= need(m)) { m.xp -= need(m); const b = maxHp(m); m.lvl++; if (!tired) m.hp = Math.min(maxHp(m), m.hp + maxHp(m) - b + 3); }
    }
    if (++fi >= foes.length) {
      for (const m of s.team) { const o = (EVOLVE[m.id] || []).find(([, l]) => m.lvl >= l); if (o) { const b = maxHp(m); m.id = o[0]; if (m.hp > 0) m.hp = Math.min(maxHp(m), m.hp + maxHp(m) - b); } }
      return true;
    }
  }
  return false;
}

// Två mot två med Sam (akt 3). Samma regler som i aventyr-par.js.
function pair(s, spec, sam, good, weather) {
  const foes = spec.map(([id, l]) => make(id, l)), us = sam.map(([id, l]) => make(id, l)), took = new Set();
  if (!s.team.some((m) => m.hp > 0)) healAll(s);
  const st = { team: s.team, me: s.team.find((m) => m.hp > 0), sam: us, pal: us[0], foes, on: foes.slice(0, 2), weather };
  for (let n = 0; n < 300; n++) {
    took.add(st.me);
    let act = {};
    if (s.potions > 0 && st.me.hp < maxHp(st.me) * 0.3) { s.potions--; st.me.hp = potionHp(st.me); }
    else { const target = R() < good ? [...st.on].sort((a, b) => a.hp - b.hp)[0] : any(st.on); act = { target, mv: R() < good ? best(st.me, target, weather) : any(movesFor(st.me.id)) }; }
    const me = st.me;
    for (const e of pairRound(st, act, R)) {
      if (e.t === 'faint' && e.foe) for (const m of s.team) { const tired = m.hp <= 0; if (tired && !took.has(m)) continue; m.xp += xpGain(m, e.m, tired ? 'tired' : m === me ? 'active' : 'team'); while (m.xp >= need(m)) { m.xp -= need(m); const b = maxHp(m); m.lvl++; if (!tired) m.hp = Math.min(maxHp(m), m.hp + maxHp(m) - b + 3); } }
      if (e.t === 'win') return true;
      if (e.t === 'lose') return false;
    }
  }
  return false;
}

const STOPS = ['start', 'grass', 'chest', 'grass', 'trainer', 'grass', 'center', 'grass', 'trainer', 'grass', 'chest', 'leader'];
function play(start, o, areas = AREAS) {
  const s = { team: [make(start, 5)], box: [], caught: new Set([start]), balls: 5, potions: 1 };
  return areas.map((a) => {
    const r = { id: a.id, tr: 0, ld: 0 }, chest = new Set(), lift = {};
    // Ett lag som har tränat långt över områdets nivå (o.over från och med Isgrottan)
    if (o.over && ['is', 'stal', 'natt'].includes(a.id)) for (const m of s.team) {
      m.lvl = Math.max(m.lvl, o.over + Math.floor(R() * 4));
      for (let e; (e = (EVOLVE[m.id] || []).find(([, l]) => m.lvl >= l));) m.id = e[0];
      m.hp = maxHp(m);
    }
    for (let pos = 1, n = 0; pos < STOPS.length && n < 600; n++) {
      const k = STOPS[pos]; let step = 1;
      if (k === 'grass') {
        let x = R() * a.wild.reduce((t, [, w]) => t + w, 0), [id, w] = a.wild[0];
        for (const it of a.wild) { x -= it[1]; if (x <= 0) { [id, w] = it; break; } }
        const lvl = a.base + Math.floor(pos / 4) + Math.floor(R() * 2), rare = w >= 20 ? 1 : w >= 9 ? 0.85 : w >= 3 ? 0.65 : 0.4;
        let got = false;
        for (let wrong = 0; !got && !s.caught.has(id) && s.balls > 0 && wrong < 2;) { if (R() > 0.95) { wrong++; continue; } s.balls--; got = R() < rare; }
        if (got) { s.caught.add(id); (s.team.length < 6 ? s.team : s.box).push(make(id, lvl)); }
        else if (R() < o.train && !battle(s, [[id, lvl]], 'wild', o.good)) healAll(s);
        const first = o.starter ? [s.team[0]] : [], all = [...s.team, ...s.box].filter((m) => !first.includes(m)).sort((p, q) => q.lvl - p.lvl);
        s.team = [...first, ...all].slice(0, 6); s.box = all.slice(6 - first.length);
      } else if (k === 'chest') { if (!chest.has(pos)) { chest.add(pos); if (R() < 0.6) s.balls += 3; else s.potions++; } }
      else if (k === 'center') { healAll(s); s.balls = Math.max(s.balls, 3); }
      else {
        const boss = k === 'leader', team = boss ? a.leader[1] : a.trainers[pos === 4 ? 0 : 1][1], spec = typeof team === 'function' ? team({ start }) : team;
        if (!(pos in lift)) lift[pos] = matchLift(spec, s.team, k); // låses vid första mötet, som AV.matched
        if (boss) r.lift = lift[pos];
        const now = easedLift(lift[pos], boss ? r.ld : 0), won = (a.double || {})[pos] ? pair(s, spec.map(([id, l]) => [id, l + now]), a.double[pos].sam({ start }).map(([id, l]) => [id, l + now]), o.good, (a.weather || {})[pos]) : battle(s, spec.map(([id, l]) => [id, l + now]), k, o.good, boss && r.ld < 2, (a.weather || {})[pos]);
        if (!won) { r[boss ? 'ld' : 'tr']++; healAll(s); step = -1; }
        else if (boss) { s.balls += 4; healAll(s); }
        else { s.balls += 2; s.team.forEach((m) => { if (m.hp > 0) m.hp = Math.min(maxHp(m), m.hp + Math.round(maxHp(m) * 0.3)); }); }
      }
      pos += step;
    }
    return r;
  });
}

const N = +process.argv[2] || 200;
const table = (label, o, areas, starts) => {
  const sum = {};
  for (const st of starts) for (let i = 0; i < N; i++) { seed(st * 999 + i * 7); for (const r of play(st, o, areas)) { const g = sum[r.id] = sum[r.id] || { ld: 0, tr: 0, many: 0, lift: 0 }; g.ld += r.ld; g.tr += r.tr; g.many += r.ld >= 4; g.lift += r.lift; } }
  const T = N * starts.length;
  console.log(`\n${label}\nområde  förluster ledare  förluster tränare  minst 4 mot ledaren  höjning ledare`);
  for (const [id, g] of Object.entries(sum)) console.log(`${id.padEnd(8)}${(g.ld / T).toFixed(1).padEnd(18)}${(g.tr / T).toFixed(1).padEnd(19)}${`${Math.round(100 * g.many / T)} %`.padEnd(21)}+${(g.lift / T).toFixed(0)}`);
};
for (const [label, o] of [['Bästa draget, starkaste först', { good: 1, train: 0.3 }], ['Bästa draget varannan gång', { good: 0.5, train: 0.3 }], ['Slumpat drag, startvännen först', { good: 0, train: 0.3, starter: true }], ['Laget på nivå 50–53 från Isgrottan, bästa draget', { good: 1, train: 0.3, over: 50 }], ['Laget på nivå 60–63 från Isgrottan, bästa draget', { good: 1, train: 0.3, over: 60 }]]) {
  table(label, o, AREAS, [152, 155, 158]);
  if (VADER.length && !o.over) for (const st of [252, 255, 258]) table(`${label}, Väderlandet med ${BY.get(st).name}`, o, VADER, [st]);
}
