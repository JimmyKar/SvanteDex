// Kontrollerar läsfrågorna i fragor.js mot texterna i data.js. Kör: node tests/fragor.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const ctx = {}; vm.createContext(ctx);
const rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
vm.runInContext(`${rd('data.js')}\n${rd('fragor.js')}\nthis.P = POKEMON; this.F = FRAGOR;`, ctx);
const errs = [];
let longest = 0;
for (const p of ctx.P) {
  const f = ctx.F.get(p.id);
  if (!f) { errs.push(`${p.name}: saknar fråga`); continue; }
  const sent = p.text.split(p.name).join('§').match(/[^.!?]+[.!?]/g) || [];
  if (!sent[f.mening - 1]) errs.push(`${p.name}: mening ${f.mening} finns inte`);
  for (const [k, n] of [['latt', 2], ['svar', 3]]) {
    const x = f[k], all = [x.right, ...x.wrong];
    if (!x.q || !x.q.trim().endsWith('?')) errs.push(`${p.name} ${k}: frågan saknar frågetecken`);
    if (x.wrong.length !== n || all.some((o) => !o || !o.trim())) errs.push(`${p.name} ${k}: fel antal svar`);
    if (new Set(all.map((o) => o.toLowerCase())).size !== all.length) errs.push(`${p.name} ${k}: samma svar två gånger`);
  }
  if (f.svar.wrong.every((w) => w.length < f.svar.right.length)) longest++;
}
if (ctx.F.size !== ctx.P.length) errs.push(`Antal frågor ${ctx.F.size}, antal Pokémon ${ctx.P.length}`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`Alla ${ctx.F.size} Pokémon har två läsfrågor OK (rätt svar är längst i ${longest} av de svåra)`);
