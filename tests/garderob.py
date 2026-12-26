"""Garderoben: färga, rita och outfits. Köpta saker, äldre utseenden och skadade nycklar får aldrig ändras.
Kör: python3 -B tests/garderob.py [bildmapp]"""
import copy, json, sys, pathlib
import hjalp as h

G = h.P + 'garderob'
SHOTS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None


def shot(p, n):
    if SHOTS:
        SHOTS.mkdir(parents=True, exist_ok=True); p.wait_for_timeout(200); p.screenshot(path=str(SHOTS / f'{n}.png'))


def data(coins=1500):
    d = h.saving('morgon')
    w = d[h.P + 'wallet']; w['coins'] = coins
    w['owned'] = sorted(set(w['owned']) | {'x-lyscape', 'n-halsduklila', 'h-vintermossa', 'r-morgonmantel', 's-stjarna'})
    return d


def look(p, i=0):
    return h.read(p)['svantedex-profiles']['list'][i]['look']


def draw(p, cells):
    b = p.locator('#gdRut').bounding_box(); s = b['width'] / 12
    for k, (x, y) in enumerate(cells):
        p.mouse.move(b['x'] + (x + .5) * s, b['y'] + (y + .5) * s)
        if k == 0: p.mouse.down()
    p.mouse.up()


def main():
    with h.chrome() as b:
        d = data()
        p = h.start(b, d, 'byn')
        old, wallet = look(p), h.read(p)[h.P + 'wallet']
        p.click('[data-tab=wardrobe]'); shot(p, 'garderob')
        assert p.locator('.vtabs').is_hidden() and G not in h.read(p)

        # färga: tröjan, en specialfärg som köps, tillbaka till första färgen
        p.click('[data-tab=farga]'); shot(p, 'farga')
        p.click('[data-c="#7B4FD6"]'); assert look(p)['shirt'] == '#7B4FD6'
        item = list(h.read(p)[G]['farg'])[0]
        assert item.startswith('s-')
        p.click('[data-p="f-guld"]'); assert look(p)['shirt'] == '#7B4FD6' and 'fg' in p.inner_html('#mirror'); shot(p, 'farga-prova')
        p.click('#gdKop')
        w = h.read(p)[h.P + 'wallet']
        assert look(p)['shirt'] == 'farg:guld' and w['coins'] == wallet['coins'] - 200 and w['owned'] == wallet['owned'] + ['f-guld']
        # byt tröja och tillbaka: färgen sitter kvar på saken
        p.click('[data-tab=wardrobe]'); p.click('[data-cat=shirt]')
        other = next(x for x in ('s-rod', 's-bla') if x != item)
        p.click(f'.shop-item[data-id="{other}"]'); assert look(p)['shirt'] != 'farg:guld'
        p.click(f'.shop-item[data-id="{item}"]'); assert look(p)['shirt'] == 'farg:guld' and 'På dig' in p.inner_text(f'.shop-item[data-id="{item}"]')
        p.click('[data-tab=farga]'); p.click('#gdOrig')
        assert item not in h.read(p)[G]['farg'] and look(p)['shirt'] == p.evaluate('(i) => PR.ITEM[i].set.shirt'.replace('PR', 'Profiles'), item)
        # mantel: färga, ta av och på igen
        p.click('[data-tab=wardrobe]'); p.click('[data-cat=back]'); p.click('.shop-item[data-id="x-lyscape"]')
        p.click('[data-tab=farga]'); p.click('[data-del=back]'); p.click('[data-c="#E8483B"]')
        p.click('[data-tab=wardrobe]'); p.click('.shop-item[data-id="x-lyscape"]'); assert not look(p)['back']
        p.click('.shop-item[data-id="x-lyscape"]'); assert look(p)['back'] == '#E8483B' and look(p)['backType'] == 'lyscape'

        # Modehuset: varje nytt plagg går att köpa eller finns gratis, och syns på figuren
        assert p.evaluate('''() => { const P = Profiles, L = P.current().look, ut = new Set(), id = new Set();
            for (const it of Klader.ITEMS) {
              if (id.has(it.id) || !P.ITEM[it.id] || !P.SLOT_KEYS[it.slot]) return it.id;
              id.add(it.id);
              if (Object.keys(it.set).some((k) => !P.SLOT_KEYS[it.slot].includes(k))) return 'nyckel ' + it.id;
              const a = P.avatar({ ...P.wear({ ...L, eyes: null, print: null }, it) }); if (/undefined|NaN|null/.test(a)) return 'rita ' + it.id;
              ut.add(a.replace(/fg\\d+/g, ''));
              if (!it.reward && it.price > 0 && !['mode', 'vader'].includes(it.village)) return 'by ' + it.id;
            }
            return ut.size === Klader.ITEMS.length ? 'ok' : 'lika ' + ut.size; }''') == 'ok'
        p.click('[data-tab=shop]'); assert 'Modehuset' in p.inner_text('.adv-head h1') and p.locator('[data-cat=hem]').count() == 0
        shot(p, 'mode')
        kassa = h.read(p)[h.P + 'wallet']['coins']
        for cat, sak, pris in (('klanning', 'k-kl-stjarn', 90), ('feet', 'k-ft-rull', 80), ('hand', 'k-ha-trollstav', 80), ('hair', 'k-hs-vagor', 60)):
            p.click(f'[data-cat={cat}]'); p.click(f'[data-id={sak}]'); p.click('#buy'); kassa -= pris
            assert h.read(p)[h.P + 'wallet']['coins'] == kassa
        l = look(p); assert (l['shirtStyle'], l['shirtPattern'], l['feet'], l['hand'], l['hairStyle']) == ('klanning', 'stjarnor', 'rull', 'trollstav', 'vagor')
        for cat in p.eval_on_selector_all('[data-cat]', 'l => l.map(b => b.dataset.cat)'):
            p.click(f'[data-cat={cat}]'); shot(p, f'mode-{cat}'); assert p.locator('.shop-item').count()
        p.click('[data-tab=farga]'); p.click('[data-del=hair]'); p.click('[data-c="#D9267A"]'); p.click('[data-p="f-guld"]'); assert look(p)['hair'] == 'farg:guld'
        p.click('[data-del=feet]'); p.click('[data-c="#2EC4B6"]'); assert look(p)['feetColor'] == '#2EC4B6' and h.read(p)[G]['farg']['k-ft-rull'] == {'feetColor': '#2EC4B6'}
        shot(p, 'mode-farga')
        # gratis ögon tas på och av, en vanlig tröja tar bort klänningen
        p.click('[data-tab=wardrobe]'); p.click('[data-cat=ansikte]'); p.click('[data-id=k-ogon-bla]'); assert look(p)['eyes'] == 'bla'
        p.click('[data-id=k-ogon-bla]'); assert not look(p)['eyes']
        p.click('[data-cat=shirt]'); p.click(f'.shop-item[data-id="{item}"]'); assert not look(p)['shirtStyle'] and not look(p)['shirtPattern']

        # rita: tomt går inte, streck, spegling, ångra, spara, mall och ta bort
        p.click('[data-tab=rita]'); p.click('#gdSpara'); assert not look(p).get('print')
        draw(p, [(1, 1), (2, 1), (3, 1)]); p.click('#gdSym'); draw(p, [(0, 5)])
        shot(p, 'rita')
        p.click('#gdSpara'); px = look(p)['print']
        assert px[13:16] == '222' and px[60] == '2' and px[71] == '2' and px.count('2') == 5
        draw(p, [(5, 9)]); p.click('#gdUndo'); p.click('#gdSpara'); assert look(p)['print'] == px and len(h.read(p)[G]['tryck']) == 1
        p.click('#gdNy'); p.click('[data-m="2"]'); p.click('#gdSpara'); shot(p, 'rita-mall')
        assert len(h.read(p)[G]['tryck']) == 2 and look(p)['print'] != px
        p.click('[data-t="1"]'); assert look(p)['print'] == px
        p.click('[data-tb="2"]'); assert len(h.read(p)[G]['tryck']) == 2; p.click('[data-tb="2"]'); assert len(h.read(p)[G]['tryck']) == 1

        # outfits: spara, blanda, ångra, ta på, och en sak som har getts bort
        p.click('[data-tab=outfits]'); p.fill('#gdNamn', 'Min <b>hjälte</b>'); p.click('#gdSparaO')
        mine = look(p)
        o = h.read(p)[G]['outfits'][0]
        assert o['name'] == 'Min <b>hjälte</b>' and 'x-lyscape' in o['items'] and p.locator('.gd-kort b b').count() == 0
        for _ in range(12):
            p.click('#gdMix')
        assert look(p)['skin'] == mine['skin'] and look(p)['hair'] == mine['hair']; shot(p, 'outfits')
        p.click('#gdMixUndo'); assert look(p) == mine
        p.click('#gdMix'); p.click('[data-o="1"]'); assert {k: v for k, v in look(p).items() if v} == {k: v for k, v in mine.items() if v}
        p.evaluate("() => { const w = Profiles.wallet(); w.owned = w.owned.filter((x) => x !== 'x-lyscape'); Profiles.saveWallet(w); Profiles.setLook({ ...Profiles.current().look, back: null, backType: null }); }")
        p.click('[data-o="1"]'); assert not look(p)['back'] and look(p)['print'] == px
        for _ in range(12): p.click('#gdSparaO')
        assert len(h.read(p)[G]['outfits']) == 12
        # syns i äventyret, för syskonet och på startsidan efter omladdning
        p.goto(p.url.split('#')[0] + '#'); p.reload(); p.wait_for_selector('#whoBtn .avatar'); assert p.locator('#whoBtn .avatar rect').count() > 8
        allt = h.read(p); assert allt[h.P + 'adventure'] == d[h.P + 'adventure'] and allt[h.P + 'morgon'] == d[h.P + 'morgon']
        assert p.evaluate("""() => { const P = Profiles, ok = P.garderob(); return Garderob.MALLAR.every(([, x]) => P.okPrint(x)) && P.ITEMS.filter((i) => i.slot === 'farg').every((i) => P.okColor('farg:' + i.id.slice(2))) && !P.okColor('"><script>') && P.printSvg('"><script>') === '' && ok.outfits.length === 12; }""")
        assert not p.errors, p.errors
        p.context.close()

        # skadad nyckel lämnas orörd och spelet fungerar ändå
        d2 = {**data(), G: h.t.FEL}
        p = h.start(b, d2, 'byn'); p.click('[data-tab=farga]'); p.click('[data-c="#7B4FD6"]')
        assert h.t.get(p, G) == h.t.FEL and look(p) == old
        p.click('[data-tab=outfits]'); p.click('#gdSparaO'); assert h.t.get(p, G) == h.t.FEL and not p.errors, p.errors
        p.context.close()
        # konstiga värden inuti, och alla storlekar
        d2[G] = dict(farg={'s-bla': {'shirt': '"><x'}, 'finns-inte': 3}, tryck=[1, {'id': 1, 'px': 'x'}], outfits=[None, {'id': 1, 'name': 'A', 'look': {}}, {'id': 2, 'name': 3, 'look': {}}])
        for size in h.SIZES:
            p = h.start(b, copy.deepcopy(d2), 'byn', size)
            for tab in ('farga', 'rita', 'outfits', 'wardrobe', 'shop'):
                p.click(f'[data-tab={tab}]'); shot(p, f'{size}-{tab}')
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth') and not p.errors, (size, tab, p.errors)
            p.context.close()
        # utan klader.js (gammal index.html i cachen) startar spelet ändå och inget man har försvinner
        d4 = data(); d4[h.P + 'wallet']['owned'] = sorted(set(d4[h.P + 'wallet']['owned']) | {'k-kl-rod', 'k-ha-glass'})
        d4['svantedex-profiles']['list'][0]['look'].update(shirtStyle='klanning', shirtPattern='prickar', hand='glass', eyes='bla')
        orig = h.t.route
        h.t.route = lambda r: r.fulfill(content_type='application/javascript', body='') if r.request.url.split('?')[0].endswith('/klader.js') else orig(r)
        try:
            p = h.start(b, d4, 'byn'); p.click('[data-tab=wardrobe]'); p.click('[data-tab=outfits]')
            assert {'k-kl-rod', 'k-ha-glass'} <= set(h.read(p)[h.P + 'wallet']['owned']) and look(p) == d4['svantedex-profiles']['list'][0]['look'] and not p.errors, p.errors
            p.context.close()
        finally:
            h.t.route = orig
        # belöningar för märken i Väderlandet, en gång var. En skadad nyckel ger inget och rörs inte.
        for n, vill in ((0, []), (3, ['r-regnparaply', 'r-molnmantel']), (8, ['r-regnparaply', 'r-molnmantel', 'r-blixtstovlar', 'r-solkrona']), (None, [])):
            d3 = data(); d3[h.P + 'vader'] = h.t.FEL if n is None else {'v': 2, 'land': 'vader', 'badges': [str(i) for i in range(n)], 'team': [], 'box': [], 'caught': [], 'areas': {}, 'area': 'pol', 'extra': {}}
            p = h.start(b, d3, 'byn'); fick = [x for x in h.read(p)[h.P + 'wallet']['owned'] if x in ('r-regnparaply', 'r-molnmantel', 'r-blixtstovlar', 'r-solkrona')]
            assert fick == vill and not p.errors, (n, fick, p.errors)
            if n is None: assert h.t.get(p, h.P + 'vader') == h.t.FEL
            p.context.close()
    print('Garderoben: färga, rita och outfits OK')


if __name__ == '__main__':
    main()
