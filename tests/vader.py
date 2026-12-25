"""Kör python3 -B tests/vader.py [mapp för skärmbilder]. Spelar akt 3 från vykortet: Pölbyn med alla sidospel, scener och avbrott."""
import json
import sys
from pathlib import Path
import hjalp as h

K = h.P + 'vader'
SHOTS = Path(sys.argv[1]) if len(sys.argv) > 1 else None
FAST = "() => { const S = window.setTimeout; window.setTimeout = (f, ms, ...a) => S(f, Math.min(ms || 0, 20), ...a); }"


def shot(p, name):
    if SHOTS:
        SHOTS.mkdir(parents=True, exist_ok=True)
        p.wait_for_timeout(120)
        p.screenshot(path=SHOTS / f'{name}.png')


def boot(b, data, size='liggande', level=None):
    if level:
        for x in data['svantedex-profiles']['list']:
            x['level'] = level
        data.pop(h.P + 'skill', None)
    p = h.start(b, data, 'aventyr', size, akt3=True)
    p.clock.resume()
    p.emulate_media(reduced_motion='reduce')
    p.evaluate(FAST)
    return p


def ok(p, key=None, name=None):
    """Tryck i rutan och ge tillbaka texten."""
    p.wait_for_selector('.adv-modal [data-k]')
    if name:
        shot(p, name)
    text = p.inner_text('.adv-modal')
    (p.locator(f'.adv-modal [data-k="{key}"]') if key else p.locator('.adv-modal .btn').last).first.click()
    p.wait_for_timeout(60)
    return text


def scenes(p, prefix=None):
    out = []
    while True:
        p.wait_for_timeout(150)
        if not p.locator('.adv-modal [data-k]').count():
            return out
        out.append(ok(p, name=f'{prefix}-{len(out)}' if prefix else None))


def save(p):
    return h.read(p)[K]


def state(p, js):
    p.evaluate(f"() => {{ const A = AventyrInre, s = A.state; {js}; A.save(); Aventyr.render(); }}")
    p.wait_for_timeout(100)


def at(p, pos, beaten=()):
    state(p, f"s.areas.pol = {{ pos: {pos}, beaten: {json.dumps(list(beaten))}, opened: [2, 10] }}")


def fight(p):
    for _ in range(400):
        if not p.locator('.move').count() or p.locator('.adv-modal').count():
            return
        if p.locator('.move').first.is_enabled():
            p.locator('.move').first.click()
        p.wait_for_timeout(25)
    raise AssertionError('striden tog aldrig slut')


def fresh():
    d = h.saving('morgon')
    d[h.P + 'morgon']['here'] = False
    d[h.P + 'morgon']['extra']['beats']['slut'] = True
    return d


def main():
    with h.chrome() as b:
        # 1. Kortet syns bara när akt 2 är klar
        d = fresh()
        d[h.P + 'morgon']['extra']['beats'].pop('slut')
        p = boot(b, d)
        p.click('#worldBtn')
        assert not p.locator('#vaderBtn').count()
        p.context.close()

        # 2. Vykortet, resan, valet och Plufs. Avbrott mitt i mötet med Plufs.
        d = fresh()
        before = {k: d[h.P + k] for k in ('adventure', 'morgon')}
        p = boot(b, d)
        p.click('#worldBtn')
        shot(p, 'kort')
        p.click('#vaderBtn')
        assert 'uppåt' in ok(p, name='vykort')
        ok(p); ok(p, 'ja'); ok(p)
        assert 'Malte' in ok(p, name='malte')
        ok(p)
        p.wait_for_selector('.starter')
        shot(p, 'val')
        p.click('.starter[data-id="255"]')
        ok(p, 'ja'); ok(p)
        assert 'Mudkip' in ok(p, name='samval')
        ok(p)
        p.reload()
        p.evaluate(FAST)
        p.wait_for_selector('#go')
        scenes(p)
        assert 'Fortsätt' in p.inner_text('#go')
        p.click('#go')
        ok(p); ok(p, name='castform')
        ok(p, 'Droppe'); ok(p)
        scenes(p)
        s = save(p)
        assert s['extra']['plufs'] == {'namn': 'Droppe'} and s['extra']['start'] == 255 and len(s['team']) == 1 and s['caught'] == [255]
        now = h.read(p)
        assert now[h.P + 'adventure']['team'] == before['adventure']['team'] and now[h.P + 'morgon']['team'] == before['morgon']['team']
        shot(p, 'karta')

        # 3. Sams lag beror på valet
        assert p.evaluate("AventyrInre.stopsOf(AventyrInre.AREA.pol)[8].team.at(-1)[0]") == 258

        # 4. Sicksackjakten: lämna, fel, hjälp och klar
        at(p, 5, [4])
        assert 'sicksack' in p.inner_text('#go')
        p.click('#go'); ok(p, 'ja')
        p.wait_for_selector('.va-spar')
        shot(p, 'sicksack')
        p.click('#vaBack')
        assert save(p)['areas']['pol']['pos'] == 5
        p.click('#go'); ok(p, 'ja')
        wrong = next(x for x in 'VRH' if x != p.evaluate('Aventyr.zigzag'))
        p.click(f'[data-d="{wrong}"]')
        p.wait_for_timeout(500)
        p.click('#zzHelp')
        for _ in range(3):
            p.click(f"[data-d=\"{p.evaluate('Aventyr.zigzag')}\"]")
            p.wait_for_timeout(500)
        text = ' '.join(scenes(p, 'lapp'))
        assert 'bråka med dig' in text and 'Droppe' in text
        assert save(p)['extra']['bitar'] == ['b1'] and save(p)['extra']['beats']['zigzag']

        # 5. Detektivboken: fel svar, rätt svar, belöning en gång
        p.click('#vaBok')
        shot(p, 'bok')
        p.click('[data-c="pol"]')
        p.wait_for_selector('.va-wit')
        shot(p, 'fall')
        for right in ('På stranden', 'Den blåste dit', 'Mannen i gula stövlar'):
            p.locator(f'.pick:not([data-o="{right}"])').first.click()
            assert p.inner_text('#fb')
            p.click(f'.pick[data-o="{right}"]')
            p.wait_for_timeout(700)
        coins = h.read(p)[h.P + 'wallet']['coins']
        assert 'löst' in ok(p)
        p.wait_for_selector('.va-miss')
        shot(p, 'bok2')
        assert save(p)['extra']['bok']['solved'] == ['pol'] and p.locator('.va-miss .out').count() == 1
        p.click('[data-c="pol"]')
        assert h.read(p)[h.P + 'wallet']['coins'] == coins and not p.locator('.pick').count()
        p.click('#vaBack')

        # 6. Maltes prognos: alla har ett rätt svar som går att trycka på, och bara en gång om dagen
        p.click('#vaPrognos')
        shot(p, 'prognos')
        bad = p.evaluate("() => { const [n, , ...l] = AventyrInre.VA_PROGNOS[0]; return l[n - 1].replace('*', ''); }")
        p.locator(f'.va-lines .pick:not([data-s="{bad}"])').first.click()
        p.click(f'.va-lines .pick[data-s="{bad}"]')
        p.wait_for_timeout(700)
        ok(p, 'nej')
        assert save(p)['extra']['prognos'] == {'day': '2026-12-23', 'n': 1} and not p.locator('#vaPrognos').count()
        assert p.evaluate("() => AventyrInre.VA_PROGNOS.every(([n, why, ...l]) => l[n - 1] && !l[n - 1].startsWith('*') && l.filter((x) => !x.startsWith('*')).length === 3 && why)")

        # 7. Pölhoppet: tre plask, sedan i mål, pris en gång om dagen
        at(p, 7, [4])
        for kind in ('ord', 'tal'):
            p.evaluate("document.querySelector('[data-side=pol-hopp]').click()")
            ok(p, kind)
            for _ in range(3):
                r = p.evaluate('Aventyr.hopp')
                p.locator('.va-pol').evaluate_all("(l, r) => l.find((x) => x.dataset.o !== r).click()", r)
                p.wait_for_timeout(450)
            assert 'Genomblöt' in ok(p, name=f'blot-{kind}')
            shot(p, f'hopp-{kind}')
            for _ in range(8):
                r = p.evaluate('Aventyr.hopp')
                assert p.locator('.va-pol').evaluate_all('l => new Set(l.map((x) => x.dataset.o)).size') == 3
                p.locator('.va-pol').evaluate_all("(l, r) => l.find((x) => x.dataset.o === r).click()", r)
                p.wait_for_timeout(300)
            assert ('mynt' in ok(p)) == (kind == 'ord')
            p.wait_for_timeout(100)
        assert save(p)['extra']['hopp'] == {'n': 2, 'best': 8, 'day': '2026-12-23'}

        # 8. Kecleon, boden och Uppdragsboken
        p.click('#vaKec')
        assert 'randen' in ok(p, name='kecleon')
        assert save(p)['extra']['kecleon'] == ['pol'] and not p.locator('#vaKec').count()
        balls = save(p)['balls']
        p.evaluate("Profiles.earn(500, 'adv'); document.querySelector('[data-side=pol-bod]').click()")
        shot(p, 'bod')
        ok(p, 'bollar'); ok(p); ok(p, 'klader', 'klader'); ok(p, 's-regnrock'); ok(p, name='regnrock'); ok(p, 'nej')
        assert save(p)['balls'] == balls + 5 and 's-regnrock' in h.read(p)[h.P + 'wallet']['owned']
        p.click('#vaQuest')
        shot(p, 'uppdrag')
        p.click('#vaBack')

        # 9. Sam, ledaren i regn och scenen på torget med ett avbrott
        state(p, "s.team = [1, 2, 3].map(() => A.make(257, 40)); s.areas.pol = { pos: 8, beaten: [4], opened: [2, 10] }")
        p.click('#go')
        fight(p)
        assert 'två gäng' in ' '.join(scenes(p, 'sam'))
        at(p, 11, [4, 8])
        p.click('#go')
        p.wait_for_selector('.va-wx-regn')
        shot(p, 'regnstrid')
        fight(p)
        for _ in range(9):
            if 'Bråk på torget' in ok(p):
                break
        ok(p)
        p.reload()
        p.evaluate(FAST)
        p.wait_for_selector('#go')
        assert 'pol' in save(p)['badges'] and not save(p)['extra']['beats'].get('tora') and 'Fortsätt' in p.inner_text('#go')
        p.click('#go')
        assert 'faller' not in (text := ' '.join(scenes(p, 'torg'))) and 'uppåt' in text
        assert save(p)['extra']['beats']['tora']
        shot(p, 'karta-efter')
        assert p.locator('#go').is_disabled() and p.locator('.va-regn.up').count() == 1

        # 10. Områden, tips, Var finns den? och hem
        p.click('#tipBtn')
        ok(p, 'now')
        shot(p, 'tips')
        scenes(p)
        p.click('#worldBtn')
        shot(p, 'omraden')
        p.click('#homeBtn')
        ok(p, 'morgon')
        p.wait_for_timeout(300)
        scenes(p)
        now = h.read(p)
        assert now[h.P + 'morgon']['here'] and not now[K]['here'] and p.evaluate('AventyrInre.land()') == 'morgon'
        assert any('Väderlandet: Pölbyn' in x for x in p.evaluate('Aventyr.whereIs(263)'))
        assert not p.errors, p.errors
        p.context.close()

        # 11. Alla lästa nivåer och storlekar: karta, fall och hopp får plats
        for size in h.SIZES:
            for level in ('latt', 'mellan', 'svar'):
                d = fresh()
                d[h.P + 'morgon']['here'] = False
                d[K] = {**s, 'here': True, 'areas': {'pol': dict(pos=7, beaten=[4], opened=[2])}, 'extra': {**s['extra'], 'beats': {**s['extra']['beats'], 'zigzag': True}, 'bitar': ['b1']}}
                p = boot(b, d, size, level)
                p.wait_for_selector('#go')
                shot(p, f'{size}-{level}-karta')
                p.click('#vaBok'); p.click('[data-c="pol"]')
                shot(p, f'{size}-{level}-fall')
                p.click('#vaBack'); p.click('#vaBack')
                p.evaluate("document.querySelector('[data-side=pol-hopp]').click()")
                ok(p, 'ord')
                shot(p, f'{size}-{level}-hopp')
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth') and not p.errors, p.errors
                p.context.close()
    print('Akt 3: Pölbyn från vykort till slut OK')


if __name__ == '__main__':
    main()
