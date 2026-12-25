"""Kör python3 -B tests/skarmar.py [mapp för skärmbilder]. Alla skärmar och kartor i tre storlekar (några minuter)."""
import json
import re
import sys
from pathlib import Path
import hjalp as h

PAGES = ['', 'spel', 'storst', 'memory', 'bokstav', 'sant', 'byn', 'aventyr', 'gissa', 'matte', 'hus', 'tillsammans', 'tradgard', 'album', 'jul', 'berattelser', 'p-25']
SCREEN = r"""() => { const out = [], vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'; };
  const root = document.querySelector('.adv-modal') || document.body, name = (e) => (e.getAttribute('aria-label') || e.textContent || e.title || '').trim();
  if (document.documentElement.scrollWidth > innerWidth) out.push('för bred');
  for (const e of [...root.querySelectorAll('button, a[href]')].filter(vis)) if (!name(e) && !e.querySelector('img[alt]:not([alt=""])')) out.push('knapp utan namn: ' + e.outerHTML.slice(0, 80));
  for (const e of [...root.querySelectorAll('.read-text .w')].filter(vis)) if (e.getClientRects()[0].height < 43.5) { out.push('lågt ord: ' + name(e)); break; }
  const m = root.innerText.match(/.{0,20}(undefined|NaN|\[object|\$\{).{0,20}/); if (m) out.push('konstig text: ' + m[0]);
  return out; }"""
MAP = r"""() => { const out = [], map = document.querySelector('.adv-map'); if (!map) return ['kartan saknas']; const box = (e) => e.getBoundingClientRect(), M = box(map);
  const name = (e) => (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 24), cross = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6;
  const dots = [...document.querySelectorAll('.stop, .deep-spot')].map((e) => [name(e), box(e.querySelector('.dotbig') || e)]).filter((x) => x[1].width);
  dots.forEach(([n, a], i) => dots.slice(i + 1).forEach(([k, b]) => { if (cross(a, b)) out.push(`${n} krockar med ${k}`); }));
  for (const e of [...document.querySelectorAll('.stop-label, .me-name, .me svg')]) { const r = box(e); if (r.width && (r.top < M.top - 1 || r.left < M.left - 1 || r.right > M.right + 1 || r.bottom > M.bottom + 1)) out.push('utanför kartan: ' + name(e)); }
  const go = document.getElementById('go'); if (go && box(go).bottom + scrollY > innerHeight) out.push('gula knappen syns inte');
  return out; }"""


def ids(name):
    src = (h.t.ROOT / 'aventyr.js').read_text()
    rows = re.search(rf'  const {name} = \[.*?\n  \];', src, re.S).group(0)
    return [i for i, rest in re.findall(r"^    \{ id: '(\w+)'(.*)", rows, re.M) if 'soon: true' not in rest]


def vader():
    """En tränare som är klar med akt 2 och mitt i Väderlandet."""
    d = h.saving('morgon')
    m = d[h.P + 'morgon']
    m['here'] = False
    m['extra'].setdefault('beats', {})['slut'] = True
    s = json.loads(json.dumps(m))
    beats = {k: True for k in ['ulla', 'ek', 'brev', 'tora', 'idun', 'torn', 'syskon', 'flojt', 'regnbage', 'plufsfri', 'lon', 'slut', 'fest'] + ['arrive-' + a for a in ids('VADER')]}
    s.update(land='vader', here=True, area='pol', areas={}, badges=[], extra=dict(intro=True, start=252, plufs=dict(namn='Plufs'), bitar=[], beats=beats))
    s['team'] = [dict(s['team'][0], id=253, lvl=30)]
    d[h.P + 'vader'] = s
    return d


def main():
    shots = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)
    bad, n = [], 0
    with h.chrome() as b:
        for size in h.SIZES:
            for name in ('ny', 'kanto', 'mastare', 'morgon', 'vader'):
                p = h.start(b, vader() if name == 'vader' else h.saving(name), '', size, (2026, 12, 24, 8))
                for where in PAGES:
                    p.evaluate('w => { location.hash = w; }', where)
                    p.wait_for_timeout(300)
                    n += 1
                    bad += [f'{size} {name} #{where}: {x}' for x in p.evaluate(SCREEN)]
                    if shots:
                        p.screenshot(path=shots / f'{size}-{name}-{where or "hem"}.png')
                bad += [f'{size} {name}: {e}' for e in p.errors]
                p.context.close()
            for land, areas in (('adventure', ids('AREAS') + ['djupet', 'safari', 'mastar']), ('morgon', ids('MORGON') + ['natt']), ('vader', ids('VADER') + ['torn'])):
                for a in areas:
                    # först i området, mitt på stigen och framme hos ledaren
                    for pos in ((3,) if a in ('djupet', 'safari') else (4,) if a == 'mastar' else (0, 5, 11)):
                        data = vader() if land == 'vader' else h.saving('morgon' if land == 'morgon' else 'mastare')
                        s = data[h.P + land]
                        s['area'] = a
                        s['areas'][a] = dict(pos=pos, beaten=[x for x in (3, 4, 7, 8, 11) if x <= pos] if pos else [], opened=[2])
                        p = h.start(b, data, 'aventyr', size)
                        p.wait_for_timeout(150)
                        for _ in range(4):
                            if not p.locator('.adv-modal [data-k]').count():
                                break
                            p.locator('.adv-modal [data-k]').first.evaluate('e => e.click()')
                            p.wait_for_timeout(250)
                        n += 1
                        bad += [f'{size} {a} steg {pos}: {x}' for x in p.evaluate(MAP) + p.errors]
                        if shots:
                            p.screenshot(path=shots / f'karta-{size}-{a}-{pos}.png')
                        p.context.close()
            print(size, 'klar', flush=True)
    print('\n'.join(bad) or f'{n} skärmar OK')
    return bool(bad)


if __name__ == '__main__':
    sys.exit(main())
