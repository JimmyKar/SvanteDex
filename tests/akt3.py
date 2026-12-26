"""Sista steget i akt 3: boken om Väderlandet, gissningen om brevet, albumet, Väderboden och belöningen för alla 386.
Kör: python3 -B tests/akt3.py [bildmapp]"""
import copy, pathlib, sys
import hjalp as h

V, CH, AL, W = (h.P + k for k in ('vader', 'chapters', 'album', 'wallet'))
SHOTS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
VIN = ['tora', 'frans', 'ylva', 'volta', 'ingeborg', 'mira', 'marina', 'idun']
OMR = ['pol', 'svamp', 'torr', 'ask', 'snovul', 'blom', 'korall', 'moln']


def shot(p, n):
    if SHOTS:
        SHOTS.mkdir(parents=True, exist_ok=True); p.wait_for_timeout(300); p.screenshot(path=str(SHOTS / f'{n}.png'), full_page=True)


def data(n=0, extra=None, caught=(), here=True, plufs='Tuss'):
    """n = antal klara områden i Väderlandet."""
    d = h.saving('morgon')
    d[h.P + 'adventure'].setdefault('extra', {}).setdefault('master', {})['champ'] = 1
    d[h.P + 'morgon']['extra'].setdefault('beats', {}).update(slut=True, fest=True, lon=True); d[h.P + 'morgon']['here'] = False
    m = {'id': 254, 'lvl': 50, 'xp': 0, 'hp': 999, 'uid': 1}
    beats = {b: True for b in VIN[:n]} | {f'arrive-{a}': True for a in OMR[:n + 1]} | {'zigzag': True, 'ek': n > 0, 'halva': n > 3, 'samPol': True}
    d[V] = {'v': 2, 'land': 'vader', 'here': here, 'uid': 2, 'team': [m], 'box': [], 'caught': sorted({252, 253, 254} | set(caught)), 'balls': 5, 'potions': 2, 'badges': OMR[:n], 'area': 'pol',
            'areas': {'pol': {'pos': 0, 'beaten': [], 'opened': []}}, 'extra': {'intro': True, 'start': 252, 'plufs': {'namn': plufs}, 'bitar': ['b1', 'b2', 'b3'][:0 if n < 1 else 1 if n < 3 else 2 if n < 5 else 3], 'beats': beats, **(extra or {})}}
    d[W]['coins'] = 1000
    return d


def read_chapter(p, svar=True):
    p.wait_for_selector('.read-text'); t = []
    while p.locator('#next').count():
        t.append(p.inner_text('.read-text')); p.click('#next')
    for _ in range(2):
        rätt = p.evaluate("() => null")
        for i in range(3):
            o = p.locator('.pick:not([disabled])')
            if not o.count(): break
            o.first.click(); p.wait_for_timeout(60)
            if 'good' in (p.get_attribute('#fb', 'class') or ''): break
        p.wait_for_timeout(1150)
    return ' '.join(t)


def ok(p, key='ok'):
    p.wait_for_selector('.adv-modal .btn'); b = p.locator('.adv-modal .btn'); (b.filter(has_text=key).first if key != 'ok' else b.last).click(); p.wait_for_timeout(260)


def main():
    with h.chrome() as b:
        # boken: ett kapitel per dag, bara så långt man har kommit, Plufs namn, belöning på slutet
        p = h.start(b, data(1), 'berattelser'); assert p.locator('[data-book=vader]').count() == 1
        p.click('[data-book=vader]'); t = read_chapter(p); assert 'Tuss' in t and '{' not in t
        assert h.read(p)[CH]['vader']['n'] == 1; p.click('#more'); assert 'i morgon' in p.inner_text('[data-book=vader]')
        p.click('[data-book=vader]'); assert p.locator('.story-list').count() and not p.errors; p.context.close()
        d = data(1); d[CH] = {'resa': {'n': 5, 'day': 'x'}, 'morgon': {'n': 3, 'day': 'y'}, 'vader': {'n': 2, 'day': '2026-12-1'}}
        p = h.start(b, d, 'berattelser'); assert 'rest vidare' in p.inner_text('[data-book=vader]'); p.context.close()
        d = data(8); d[V]['extra']['beats']['slut'] = True; d[CH] = {'resa': {'n': 5, 'day': 'x'}, 'vader': {'n': 8, 'day': '2026-12-1'}}
        p = h.start(b, d, 'berattelser'); p.click('[data-book=vader]'); read_chapter(p); shot(p, 'bok-slut')
        x = h.read(p); assert x[CH]['vader']['n'] == 9 and x[CH]['resa'] == d[CH]['resa'] and 'm-brevtavla' in x[W]['owned'] and 'ram' in p.inner_text('.story-end') and not p.errors
        p.context.close()
        txt = [h.start(b, {**h.saving('ny')}, 'berattelser')]; assert txt[0].locator('[data-book]').count() == 0; txt[0].context.close()

        # gissningen: fel, en gång om dagen, rätt, och utantill för den som har hela brevet
        def bok(d):
            p = h.start(b, d, 'aventyr'); p.wait_for_selector('#vaBok'); p.wait_for_timeout(500)
            while p.locator('.adv-modal').count(): ok(p)
            p.click('#vaBok'); return p
        p = bok(data(3)); assert p.locator('#vaGissa').count() == 0; p.context.close()
        p = bok(data(4)); shot(p, 'bok-gissa'); p.click('#vaGissa'); shot(p, 'gissa'); ok(p, 'för jag är arg'); ok(p); p.click('#vaGissa'); assert 'i morgon' in p.inner_text('.adv-modal'); ok(p)
        g = h.read(p)[V]['extra']['gissa']; assert g['day'] and not g.get('ok') and not p.errors; p.context.close()
        p = bok(data(4)); p.click('#vaGissa'); ok(p, 'utan vår flöjt'); ok(p); assert p.locator('#vaGissa').count() == 0 and h.read(p)[V]['extra']['gissa']['ok'] is True and h.read(p)[W]['coins'] == 1030 and not p.errors
        p.goto(p.url.split('#')[0] + '#album'); p.wait_for_selector('#albPaste, .alb-grid'); assert 'v-hemlig' in h.read(p)[AL]['got']; p.context.close()
        p = bok(data(5)); p.click('#vaGissa'); ok(p, 'flöjt'); ok(p); p.click('#vaGissa'); ok(p, 'bråka'); ok(p, 'bästa vän'); ok(p, 'flöjt'); ok(p); assert h.read(p)[V]['extra']['gissa']['ok'] is True and not p.errors; p.context.close()

        # albumet: sidorna syns bara när Väderlandet är öppet, inget skrivs i äventyret
        d = data(8, {'kecleon': OMR, 'show': {'band': [1, 2, 3, 4, 5]}, 'fula': {'klar': True}, 'gissa': {'ok': True}}, range(252, 387)); d[V]['extra']['beats']['slut'] = True; d[CH] = {'vader': {'n': 9, 'day': 'x'}}
        d[AL] = {'got': {'f-1': '2026-12-1'}, 'seen': ['f-1'], 'pages': []}
        p = h.start(b, d, 'album'); p.click('#albPaste'); a = h.read(p)[AL]
        assert all(f'v-{x}' in a['got'] for x in ('resa', 'lapp', 'koja', 'kecleon', 'show', 'fula', 'marken', 'slut', 'bok', 'hemlig')) and 'vader' in a['pages'] and a['got']['f-1'] == '2026-12-1'
        assert 'k-100' in a['got'] and 'k-386' not in a['got'] and 'k-foto' not in a['got']; shot(p, 'album')
        p.get_by_role('tab', name='Storsamlaren').click(); shot(p, 'album2'); assert h.read(p)[V] == d[V] and not p.errors; p.context.close()
        p = h.start(b, h.saving('mastare'), 'album'); 
        if p.locator('#albPaste').count(): p.click('#albPaste')
        assert 'Väderlandet' not in p.inner_text('.alb-tabs') and 'Storsamlaren' not in p.inner_text('.alb-tabs'); p.context.close()

        # Väderboden: varorna öppnas av märkena, möbler går att ställa ut och ger möbelsetet en gång
        p = h.start(b, data(1), 'byn'); p.click('[data-v=vader]'); assert p.locator('.shop-item[data-id="k-v-droppar"]').count() + p.locator('[data-cat=smycke]').count() and p.locator('[data-cat=drakt]').count() == 0
        assert p.evaluate("[...document.querySelectorAll('[data-cat]')].map(b => b.dataset.cat).join()") == 'smycke,hem,lyx'; p.context.close()
        d = data(8); d[W]['owned'] = sorted(set(d[W]['owned']) | {'m-blixtlampa', 'm-lavalampa', 'm-flojel'})
        p = h.start(b, d, 'byn'); p.click('[data-v=vader]'); p.click('[data-cat=hem]'); shot(p, 'bod-hem'); assert p.locator('.shop-item').count() == 8
        p.click('[data-id=m-regnmoln]'); p.click('#buy'); assert h.read(p)[W]['coins'] == 950
        for c in ('head', 'shirt', 'klanning', 'feet', 'smycke'): p.click(f'[data-cat={c}]'); shot(p, f'bod-{c}')
        p.click('[data-cat=lyx]'); assert 'Stjärnkappan' in p.inner_text('.village-right'); shot(p, 'bod-lyx')
        p.goto(p.url.split('#')[0] + '#hus'); p.wait_for_selector('[data-add=m-regnmoln]')
        for f in ('m-regnmoln', 'm-blixtlampa', 'm-lavalampa', 'm-flojel'): p.click(f'[data-add={f}]'); p.wait_for_timeout(100)
        shot(p, 'hus'); assert 'vader' in h.read(p)[h.P + 'house']['sets'] and h.read(p)[W]['coins'] >= 1010 and not p.errors, p.errors; p.context.close()
        p = h.start(b, h.saving('mastare'), 'byn'); assert p.locator('[data-v=vader]').count() == 0; p.click('[data-cat=lyx]'); assert '386' not in p.inner_text('.village-right') and 'Väderlandet' not in p.inner_text('.village-right'); p.context.close()

        # alla 386: en gång, i alla tre länderna, inte med 385
        for land, n in (('vader', 386), ('morgon', 386), ('kanto', 386), ('vader', 385)):
            d = data(8, None, range(252, n + 1), here=land == 'vader'); d[V]['extra']['beats'].update(slut=True, fest=True, torn=True, syskon=True, flojt=True, regnbage=True, plufsfri=True, lon=True)
            d[h.P + 'adventure']['caught'] = list(range(1, 152)); d[h.P + 'adventure']['extra']['all151'] = True; d[h.P + 'morgon']['caught'] = list(range(152, 252)); d[h.P + 'morgon']['here'] = land == 'morgon'
            d[W]['owned'] = sorted(set(d[W]['owned']) | {'r-celebikrans', 'r-regnbagsmantel'})
            p = h.start(b, d, 'aventyr'); p.wait_for_selector('.adv-map'); p.wait_for_timeout(700); sett = ''
            for _ in range(12):
                if not p.locator('.adv-modal').count(): break
                sett += p.inner_text('.adv-modal'); shot(p, f'fest-{_}') if land == 'vader' and n == 386 else None; ok(p)
            w = h.read(p)[W]
            if n == 386: assert 'ALLA 386' in sett and {'r-stjarnkappa', 'm-dexpokal'} <= set(w['owned']) and w['coins'] == 1386, (land, w['coins'], sett[:200])
            else: assert 'r-stjarnkappa' not in w['owned'] and 'ALLA 386' not in sett
            p.reload(); p.wait_for_selector('.adv-map'); p.wait_for_timeout(700); assert not p.locator('.adv-modal').count() or 'ALLA 386' not in p.inner_text('.adv-modal'); assert h.read(p)[W]['owned'].count('r-stjarnkappa') == (n == 386) and not p.errors, p.errors
            p.context.close()
    print('Akt 3, sista steget OK')


if __name__ == '__main__':
    main()
