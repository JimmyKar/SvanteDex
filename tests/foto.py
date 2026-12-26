"""Fotoautomaten och rosetterna: spara, visa, ta bort, villkor, syskonet och skadade nycklar.
Kör: python3 -B tests/foto.py [bildmapp]"""
import pathlib, sys
import hjalp as h

F = h.P + 'foto'
SHOTS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None


def shot(p, n):
    if SHOTS:
        SHOTS.mkdir(parents=True, exist_ok=True); p.wait_for_timeout(250); p.screenshot(path=str(SHOTS / f'{n}.png'), full_page=True)


def data(name='morgon'):
    d = h.saving(name)
    l = d['svantedex-profiles']['list']
    if len(l) < 2: l.append({**l[0], 'id': '2', 'name': 'Syskon'})
    l[1]['look'] = {'skin': '#F6D2B8', 'hairStyle': 'kort', 'hair': '#6B4423', 'head': None, 'shirt': 'farg:guld', 'pants': '#1D2342'}
    return d


def main():
    with h.chrome() as b:
        d = data(); p = h.start(b, d, 'byn')
        p.click('[data-tab=foto]'); assert F not in h.read(p) and p.locator('.fo-bg').count() == 7
        p.click('[data-bg=rymd]'); p.click('[data-sys]')
        pk = p.locator('[data-fp]').nth(2); pid = int(pk.get_attribute('data-fp')); pk.click(); shot(p, 'foto')
        p.click('[data-tab=foto] >> nth=0'); p.click('#foTa'); p.wait_for_selector('#foSpara'); shot(p, 'remsa')
        p.click('#foOm'); p.click('#foTa'); p.wait_for_selector('#foSpara'); p.click('#foSpara')
        r = h.read(p)[F]['remsor']
        assert len(r) == 1 and r[0]['bg'] == 'rymd' and r[0]['pk'] == pid and r[0]['sys']['shirt'] == 'farg:guld' and len(set(r[0]['min'])) == 3, r
        # avbrott mitt i nedräkningen: inget händer och inga fel
        p.click('#foTa'); p.click('[data-tab=rosett]'); p.wait_for_timeout(3600); assert p.locator('.fo-ros').count() and len(h.read(p)[F]['remsor']) == 1

        # rosetter: bara de som är klara går att sätta på, en per Pokémon
        got = p.evaluate('Foto.earned()'); assert 'mastare' in got and 'k386' not in got, got
        shot(p, 'rosetter')
        las = p.evaluate("[...document.querySelectorAll('.fo-rosett.las')].map(b => b.dataset.ros)"); assert not set(las) & set(got)
        p.click(f'[data-ros={las[0]}]'); assert not p.locator('[data-rp]').count()
        p.click('[data-ros=mastare]'); shot(p, 'rosett-val'); p.locator('[data-rp]').nth(2).click()
        assert h.read(p)[F]['rosett'] == {'mastare': pid} and len(h.read(p)[F]['remsor']) == 1
        if 'marken' in got:
            p.click('[data-ros=marken]'); p.click(f'[data-rp="{pid}"]'); assert h.read(p)[F]['rosett'] == {'marken': pid}
            p.click('[data-ros=mastare]'); p.click(f'[data-rp="{pid}"]')
        assert p.evaluate(f'Foto.med({pid})') and not p.evaluate(f'Foto.med({pid + 1})')
        # följeslagaren på kartan, i spegeln och i laget
        p.evaluate(f"() => Profiles.setLook({{ ...Profiles.current().look, companion: {pid} }})"); p.click('[data-tab=wardrobe]'); assert p.locator('.mirror-pet .pk-med svg').count() == 1; shot(p, 'spegel')
        p.goto(p.url.split('#')[0] + '#aventyr'); p.wait_for_selector('.adv-map'); assert p.locator('.me-med .pk-med').count() == 1; shot(p, 'karta')
        p.goto(p.url.split('#')[0] + '#byn'); p.reload(); p.click('[data-tab=rosett]'); p.click('[data-ros=mastare]'); p.click('#foAv'); assert h.read(p)[F]['rosett'] == {}
        # albumet: öppna, ta bort med säkerhetsfråga, fullt album
        p.click('[data-tab=foto]'); p.click('[data-fr="1"]'); shot(p, 'album'); p.click('#foBort'); assert len(h.read(p)[F]['remsor']) == 1; p.click('#foBort'); assert h.read(p)[F]['remsor'] == []
        now = h.read(p)
        for k in ('adventure', 'morgon', 'wallet'): assert now[h.P + k] == d[h.P + k] or k == 'wallet', k
        assert not p.errors, p.errors; p.context.close()

        full = {**data(), F: {'remsor': [{**r[0], 'id': i} for i in range(1, 21)], 'rosett': {}}}
        p = h.start(b, full, 'byn'); p.click('[data-tab=foto]'); p.click('#foTa'); p.wait_for_selector('#foSpara'); p.click('#foSpara'); assert len(h.read(p)[F]['remsor']) == 20 and not p.errors; p.context.close()
        # skadad nyckel lämnas orörd
        p = h.start(b, {**data(), F: h.t.FEL}, 'byn'); p.click('[data-tab=foto]'); p.click('#foTa'); p.wait_for_selector('#foSpara'); p.click('#foSpara')
        p.click('[data-tab=rosett]'); p.click('[data-ros=mastare]'); p.locator('[data-rp]').first.click(); assert h.t.get(p, F) == h.t.FEL and not p.errors, p.errors; p.context.close()
        # konstiga värden, ny spelare och alla storlekar
        bad = {'remsor': [None, 1, {'id': 1, 'look': {}, 'min': []}, {'id': 2, 'bg': 'x', 'pk': 'y', 'look': {'eyes': '"><b>'}, 'sys': 4, 'min': [1, 2]}], 'rosett': {'mastare': 'abc', 'finnsinte': 3}}
        for size in h.SIZES:
            for name in ('morgon', 'ny'):
                p = h.start(b, {**data(name), F: bad}, 'byn', size)
                for tab in ('foto', 'rosett'):
                    p.click(f'[data-tab={tab}]'); shot(p, f'{size}-{name}-{tab}')
                    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth') and not p.errors, (size, name, tab, p.errors)
                    if name == 'ny': assert 'landet' not in p.inner_text('.gd')
                p.context.close()
    print('Fotoautomaten och rosetterna OK')


if __name__ == '__main__':
    main()
