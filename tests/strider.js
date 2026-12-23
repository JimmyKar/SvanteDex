// Simulerar striderna i Morgonlandet med reglerna från aventyr-strid.js. Kör: node tests/strider.js [omgångar per startvän]
// Lag, nivåer och EVOLVE läses från aventyr.js. Ändras stridsreglerna i aventyr-strid.js måste battle() ändras här också.
// Siffrorna är en jämförelse mellan versioner, inte ett facit för hur det går för barnen.
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const src = read('aventyr.js'), cut = (re) => { const m = src.match(re); if (!m) throw Error('Hittar inte ' + re); return m[0]; };
const ctx = new Proxy({ Math, JSON, Object, Map }, { has: () => true, get: (t, k) => k in t ? t[k] : undefined });
vm.createContext(ctx);
const run = (code, name) => { vm.runInContext(code.replace(/^\s*const (\w+)/, '$1'), ctx); return ctx[name]; };
vm.runInContext(read('data.js').replace(/^const POKEMON/m, 'POKEMON'), ctx);
const BY = new Map(ctx.POKEMON.map((p) => [p.id, p]));
const SUPER = run(cut(/ {2}const SUPER = \{[\s\S]*?\n? *\};/), 'SUPER');
const EVOLVE = run(cut(/ {2}const EVOLVE = \{[\s\S]*?\n? *\};/), 'EVOLVE');
vm.runInContext(cut(/ {2}Object\.assign\(EVOLVE, \{[\s\S]*?\}\);/), ctx); // akt 2
const AREAS = [...run(cut(/ {2}const MORGON = \[[\s\S]*?\n {2}\];/), 'MORGON'), run(cut(/ {2}const NATTBORG = \{[\s\S]*?\};/), 'NATTBORG')];

let R = Math.random;
const seed = (s) => { R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const types = (m) => BY.get(m.id).types;
const effect = (mt, tt) => { let m = 1; for (const t of tt) { if (SUPER[mt] && SUPER[mt].includes(t)) m *= 2; else if (mt !== 'normal' && SUPER[t] && SUPER[t].includes(mt)) m *= 0.5; } return Math.min(2, Math.max(0.5, m)); };
const moves = (m) => { const l = types(m).map((t) => ({ type: t, power: t === 'normal' ? 1 : 1.2 })); if (l.length === 1) l.push({ type: 'normal', power: 1 }); return l; };
const maxHp = (m) => Math.round(12 + m.lvl * 3 + BY.get(m.id).hp * m.lvl / 40);
const need = (m) => Math.round(m.lvl * 8 * (1 + Math.max(0, m.lvl - 30) / 40));
const weak = (a, b) => { const d = a - b; return d <= 5 ? 1 : d >= 20 ? 0.25 : 1 - (d - 5) * 0.05; };
const make = (id, lvl) => { const m = { id, lvl, xp: 0 }; m.hp = maxHp(m); return m; };
const healAll = (s) => s.team.forEach((m) => { m.hp = maxHp(m); });
const best = (a, b) => moves(a).map((m) => ({ m, v: effect(m.type, types(b)) * m.power })).sort((x, y) => y.v - x.v)[0].m;
const bestEff = (a, b) => Math.max(...moves(a).map((m) => effect(m.type, types(b))));
const any = (l) => l[Math.floor(R() * l.length)];

function battle(s, spec, kind, good, clever) {
  const foes = spec.map(([id, l]) => make(id, l)), wild = kind === 'wild', big = kind === 'leader', took = new Set();
  let fi = 0, drink = clever ? 1 : 0, swap = drink, me = s.team.find((m) => m.hp > 0);
  if (!me) { healAll(s); me = s.team[0]; }
  const hit = (a, d, mv, enemy) => {
    const pa = BY.get(a.id), pd = BY.get(d.id), boost = enemy && !wild ? (big ? 1.2 : 1.35) : 1;
    d.hp = Math.max(0, d.hp - Math.max(2, Math.round((4 + a.lvl * 1.2) * mv.power * effect(mv.type, pd.types) * boost * Math.sqrt(Math.max(pa.atk, pa.spa) / ((pd.df + pd.spd) / 2)) * (0.85 + R() * 0.15))));
  };
  const enemy = () => {
    const foe = foes[fi];
    if (swap && bestEff(me, foe) >= 2) {
      const rank = (f) => bestEff(me, f) / bestEff(f, me);
      const next = foes.slice(fi + 1, -1).filter((f) => bestEff(me, f) < 2).sort((a, b) => rank(a) - rank(b))[0];
      if (next) { swap--; foes[foes.indexOf(next)] = foe; foes[fi] = next; return true; }
    }
    if (drink && foe.hp < maxHp(foe) * 0.35) { drink--; foe.hp = Math.min(maxHp(foe), foe.hp + Math.round(maxHp(foe) / 2)); return true; }
    hit(foe, me, !wild && R() < (big ? 0.75 : 0.6) ? best(foe, me) : any(moves(foe)), true);
    if (me.hp <= 0) me = s.team.find((m) => m.hp > 0);
    return !!me;
  };
  for (let n = 0; n < 500; n++) {
    took.add(me);
    if (s.potions > 0 && me.hp < maxHp(me) * 0.3) { s.potions--; me.hp = Math.min(maxHp(me), me.hp + 15 + me.lvl * 2); if (!enemy()) return false; continue; }
    const foe = foes[fi];
    hit(me, foe, R() < good ? best(me, foe) : any(moves(me)), false);
    if (foe.hp > 0) { if (!enemy()) return false; continue; }
    for (const m of s.team) {
      const tired = m.hp <= 0;
      if (tired && !took.has(m)) continue;
      const g = Math.max(1, Math.round(foe.lvl * 7 * weak(m.lvl, foe.lvl)));
      m.xp += tired ? Math.ceil(g / 4) : m === me ? g : Math.ceil(g / 2);
      while (m.xp >= need(m)) { m.xp -= need(m); const b = maxHp(m); m.lvl++; if (!tired) m.hp = Math.min(maxHp(m), m.hp + maxHp(m) - b + 3); }
    }
    if (++fi >= foes.length) {
      for (const m of s.team) { const o = (EVOLVE[m.id] || []).find(([, l]) => m.lvl >= l); if (o) { const b = maxHp(m); m.id = o[0]; if (m.hp > 0) m.hp = Math.min(maxHp(m), m.hp + maxHp(m) - b); } }
      return true;
    }
  }
  return false;
}

const STOPS = ['start', 'grass', 'chest', 'grass', 'trainer', 'grass', 'center', 'grass', 'trainer', 'grass', 'chest', 'leader'];
function play(start, o) {
  const s = { team: [make(start, 5)], box: [], caught: new Set([start]), balls: 5, potions: 1 };
  return AREAS.map((a) => {
    const r = { id: a.id, tr: 0, ld: 0 }, chest = new Set();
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
        const boss = k === 'leader', won = battle(s, boss ? a.leader[1] : a.trainers[pos === 4 ? 0 : 1][1], k, o.good, boss && r.ld < 2);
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
for (const [label, o] of [['Bästa draget, starkaste först', { good: 1, train: 0.3 }], ['Bästa draget varannan gång', { good: 0.5, train: 0.3 }], ['Slumpat drag, startvännen först', { good: 0, train: 0.3, starter: true }]]) {
  const sum = {};
  for (const st of [152, 155, 158]) for (let i = 0; i < N; i++) { seed(st * 999 + i * 7); for (const r of play(st, o)) { const g = sum[r.id] = sum[r.id] || { ld: 0, tr: 0, many: 0 }; g.ld += r.ld; g.tr += r.tr; g.many += r.ld >= 4; } }
  console.log(`\n${label}\nområde  förluster ledare  förluster tränare  minst 4 mot ledaren`);
  for (const [id, g] of Object.entries(sum)) console.log(`${id.padEnd(8)}${(g.ld / N / 3).toFixed(1).padEnd(18)}${(g.tr / N / 3).toFixed(1).padEnd(19)}${Math.round(100 * g.many / N / 3)} %`);
}
