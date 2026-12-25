"""Kör python3 -B tests/lander.py. Resor mellan Kanto, Morgonlandet och Väderlandet: inget land får påverka ett annat."""
import json
import hjalp as h

KEYS = {'kanto': h.P + 'adventure', 'morgon': h.P + 'morgon', 'vader': h.P + 'vader'}
MARK = 'const VADER = ['
src = (h.t.ROOT / 'aventyr.js').read_text()
STUB = None if "land: 'vader', name" in src else "const VADER = [{ ...MORGON[0], id: 'pol', land: 'vader' }"  # innan första området är byggt
assert src.count(MARK) == 1


def start(b, data, page='aventyr'):
    if STUB:
        orig = h.t.route
        def route(r):
            if r.request.url.split('?')[0].endswith('/aventyr.js'):
                return r.fulfill(content_type='application/javascript', body=src.replace(MARK, STUB))
            return orig(r)
        h.t.route = route
        try:
            return h.start(b, data, page)
        finally:
            h.t.route = orig
    return h.start(b, data, page)


def saves(p):
    s = h.read(p)
    return {k: s.get(v) for k, v in KEYS.items()}


def go(p, land):
    return p.evaluate('l => AventyrInre.goLand(l)', land)


def noh(x):
    return {k: v for k, v in x.items() if k != 'here'}


def main():
    with h.chrome() as b:
        data = h.saving('morgon')
        p = start(b, data)
        p.evaluate('AventyrInre.save()')  # fält med standardvärden läggs till först
        first = saves(p)
        assert first['vader'] is None and first['morgon']['here']
        assert go(p, 'vader') and p.evaluate('AventyrInre.land()') == 'vader'
        now = saves(p)
        assert noh(now['morgon']) == noh(first['morgon']) and not now['morgon']['here'] and now['kanto'] == first['kanto']
        assert now['vader']['here'] and now['vader']['land'] == 'vader' and now['vader']['caught'] == []
        # spela lite och ge en gåva till Kanto medan man är borta
        p.evaluate("() => { const A = AventyrInre; A.state.team.push(A.make(152, 7)); A.state.caught.push(152); A.state.balls = 77; A.save(); }")
        assert p.evaluate("() => Aventyr.edit((s) => { s.balls += 3; return true; })")
        now = saves(p)
        assert now['kanto']['balls'] == first['kanto']['balls'] + 3 and now['vader']['balls'] == 77
        p.reload()
        p.wait_for_timeout(400)
        assert p.evaluate('AventyrInre.land()') == 'vader' and saves(p)['vader']['team'][0]['id'] == 152
        p.evaluate('AventyrInre.save()')
        now = saves(p)
        # runt alla länder och tillbaka
        for land in ('kanto', 'vader', 'morgon', 'kanto', 'morgon', 'vader', 'kanto'):
            assert go(p, land)
            s = saves(p)
            assert [k for k in ('morgon', 'vader') if s[k]['here']] == ([] if land == 'kanto' else [land]), land
        assert noh(s['morgon']) == noh(first['morgon']) and noh(s['vader']) == noh(now['vader']) and s['kanto'] == now['kanto']
        # skrivfel när man ska kliva på: tränaren är kvar där hen var
        assert go(p, 'morgon')
        p.evaluate("k => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (a, v) { if (a === k) throw Error('full'); return o.call(this, a, v); }; window.fix = () => { Storage.prototype.setItem = o; }; }", KEYS['vader'])
        assert not go(p, 'vader') and p.evaluate('AventyrInre.land()') == 'morgon' and saves(p)['morgon']['here']
        p.evaluate('fix()')
        assert go(p, 'vader') and not p.errors, p.errors
        p.context.close()
        print('Resor mellan tre länder OK')

        # oläsbart Väderland skrivs aldrig över och stoppar inte de andra
        for bad in (h.t.FEL, 'null', json.dumps(dict(v=9))):
            p = start(b, {**h.saving('morgon'), KEYS['vader']: bad})
            assert p.evaluate('AventyrInre.land()') == 'morgon'
            go(p, 'vader')
            p.evaluate('() => { AventyrInre.state.balls = 1; AventyrInre.save(); Aventyr.render(); }')
            assert h.t.get(p, KEYS['vader']) == bad and 'vilar' in p.inner_text('#view')
            p.click('#lockHome')
            assert p.evaluate('AventyrInre.land()') == 'kanto' and h.t.get(p, KEYS['vader']) == bad and not p.errors
            p.context.close()
        print('Skadat Väderland lämnas orört OK')

        # säkerhetskopia, börja om och ångra med ett sparat Väderland
        vader = {**now['vader'], 'here': True}
        data = {**h.saving('morgon'), KEYS['vader']: vader}
        data[KEYS['morgon']]['here'] = False
        p = h.t.start(b, data, active=None)
        before = p.evaluate('({...localStorage})')
        h.t.parent(p)
        with p.expect_download() as d:
            p.click('#exp')
        copy = d.value.path().read_bytes()
        row = '.parent-row[data-id="1"] '
        p.click(row + '[data-restart]')
        p.click(row + '[data-restart]')
        assert not json.loads(h.t.get(p, KEYS['vader']))['here'] and h.t.get(p, KEYS['kanto']) is None
        p.click(row + '[data-undo]')
        p.click(row + '[data-undo]')
        assert all(h.t.get(p, k) == before[k] for k in KEYS.values())
        p.evaluate('() => localStorage.clear()')
        p.evaluate("d => Object.assign(localStorage, d)", {'svantedex-profiles': before['svantedex-profiles']})
        p.reload()
        h.t.parent(p)
        p.set_input_files('#imp', dict(name='kopia.json', mimeType='application/json', buffer=copy))
        p.click('#impYes')
        p.wait_for_timeout(1200)
        assert all(h.t.get(p, k) == before[k] for k in KEYS.values())
        p.context.close()
        print('Kopia och börja om med Väderland OK')

        # Pokémon 252–386 syns bara när akt 3 är öppen och tränaren har klarat akt 2
        tr = (h.t.ROOT / 'tranare.js').read_text()
        opened = 'AKT3 = true' in tr
        for akt3, slut, top in ((False, True, 251), (True, False, 251), (True, True, 386)):
            if opened and not akt3:
                continue
            data = h.saving('morgon')
            data[KEYS['morgon']]['extra']['beats']['slut'] = slut
            orig = h.t.route
            h.t.route = lambda r: r.fulfill(content_type='application/javascript', body=tr.replace('AKT3 = false', f"AKT3 = {str(akt3).lower()}")) if r.request.url.split('?')[0].endswith('/tranare.js') else orig(r)
            try:
                p = h.start(b, data)
            finally:
                h.t.route = orig
            assert p.evaluate('[Profiles.dexMax(), SD.DEXMAX, Profiles.dexList().length]') == [top] * 3
            p.evaluate("location.hash = '#p-183'")
            p.wait_for_timeout(200)
            assert ('Azurill' in p.inner_html('#view')) == (top == 386)
            for i in range(252, 387, 1 if top == 386 else 40):
                p.evaluate('i => { location.hash = `#p-${i}`; }', i)
                p.wait_for_timeout(30)
                name = p.evaluate('i => SD.BY_ID.get(i).name', i)
                assert (name in p.inner_text('body')) == (top == 386), (i, name)
            assert not p.errors, p.errors
            p.context.close()
        print('Pokémon 252–386 syns bara när de ska OK')


if __name__ == '__main__':
    main()
