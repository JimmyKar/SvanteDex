"""Kör python3 -B tests/gamla.py. Öppnar äldre sparningar, besöker alla skärmar och kontrollerar att inget barnen har samlat försvinner."""
import sys
import hjalp as h
from skarmar import PAGES


def kept(before, after):
    bad = []
    for k, old in before.items():
        new = after.get(k)
        if new is None:
            bad.append(f'{k} saknas')
            continue
        if k.endswith(('-adventure', '-morgon')):
            mons = {m['uid']: m for m in new['team'] + new['box']}
            for m in old['team'] + old.get('box', []):
                if m['uid'] not in mons or mons[m['uid']]['lvl'] < m['lvl']:
                    bad.append(f'{k}: Pokémon {m} saknas eller har lägre nivå')
            for f in ('caught', 'badges'):
                if set(old.get(f, [])) - set(new[f]):
                    bad.append(f'{k}: {f} har minskat')
            for f in ('balls', 'potions'):
                if new[f] < old[f]:
                    bad.append(f'{k}: {f} har minskat')
            # den äldsta formen (v: 1) hade bara ett område, Skogen
            areas = old['areas'] if 'areas' in old else {'skog': {'pos': old['pos'], 'beaten': old['beaten'], 'opened': old['opened']}}
            for a, x in areas.items():
                if new['areas'][a]['pos'] < x['pos'] or set(x['beaten']) - set(new['areas'][a]['beaten']):
                    bad.append(f'{k}: vägen i {a} har ändrats')
            if set(old.get('extra', {})) - set(new.get('extra', {})):
                bad.append(f'{k}: extra har minskat')
        elif k.endswith('-wallet'):
            if new['coins'] < old['coins'] or set(old['owned']) - set(new['owned']):
                bad.append(f'{k} har minskat')
        elif isinstance(old, list) and [x for x in old if x not in new]:
            bad.append(f'{k} har minskat')
        elif k == 'svantedex-profiles' and new != old:
            bad.append('tränarlistan har ändrats')
    return bad


def main():
    fel = []
    with h.chrome() as b:
        for name in h.DATA:
            p = h.start(b, h.saving(name), 'aventyr')
            for where in PAGES + ['aventyr']:
                p.evaluate('w => { location.hash = w; }', where)
                p.wait_for_timeout(200)
            p.reload()
            p.wait_for_timeout(300)
            bad = kept(h.DATA[name], h.read(p)) + p.errors
            print(name, bad or 'OK', flush=True)
            fel += bad
            p.context.close()
    return bool(fel)


if __name__ == '__main__':
    sys.exit(main())
