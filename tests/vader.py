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


def pos_in(p, area, pos, beaten=()):
    state(p, f"s.area = '{area}'; s.areas.{area} = {{ pos: {pos}, beaten: {json.dumps(list(beaten))}, opened: [2, 10] }}")


def side(p, sid):
    p.evaluate(f"document.querySelector('[data-side={sid}]').click()")


def svamp(b, s):
    """Svampskogen: Svamptrappan, kojan, syskonbesök, Slakoth, Leta Shroomish, fallet, ledaren och slutet."""
    d = fresh()
    d[h.P + 'morgon']['here'] = False
    d[K] = {**s, 'here': True}
    other = json.loads(json.dumps(d[K]).replace('"namn": "Droppe"', '"namn": "Tuss"'))
    other['extra'].update(koja=dict(ord=2, vagg=1, saker={'0': 'lykta', '4': 'finns-inte'}, hej={'1': dict(t=3, day='2026-12-20')}))
    other['extra']['beats']['ek'] = True
    P2 = 'svantedex-p2-'
    d[P2 + 'vader'] = other
    d[P2 + 'adventure'] = d[h.P + 'adventure']
    d[P2 + 'morgon'] = d[h.P + 'morgon']
    p = boot(b, d)
    p.wait_for_selector('#go')
    assert 'Svampskogen' in p.inner_text('#go')
    p.click('#go')
    assert 'PLOFF' in ' '.join(scenes(p, 'sv-hej'))
    shot(p, 'sv-karta')

    # trappan: lämna, fel, hjälp och ända upp
    pos_in(p, 'svamp', 5, [4])
    p.click('#go'); ok(p, 'ja')
    p.wait_for_selector('.va-trappa')
    shot(p, 'sv-trappa')
    p.click('#vaBack')
    p.click('#go'); ok(p, 'ja')
    p.locator('.va-svamp').nth((p.evaluate('Aventyr.trappa') + 1) % 3).click()
    p.wait_for_timeout(300)
    p.click('#trHelp')
    assert p.locator('.va-svamp.gone').count() == 1
    for _ in range(5):
        p.locator('.va-svamp').nth(p.evaluate('Aventyr.trappa')).click()
        p.wait_for_timeout(300)
    assert 'S + R' in ' '.join(scenes(p, 'sv-koja'))
    assert save(p)['extra']['beats']['ek']

    # kojan: lösenord, ställa in, köpa, flytta, byta färg
    side(p, 'svamp-koja')
    ok(p, '5', 'sv-ord'); ok(p)
    assert save(p)['extra']['koja']['ord'] == 5 and 'Du är bäst!' in p.inner_text('.va-hej')
    p.click('[data-p="0"]')
    shot(p, 'sv-saker')
    p.click('[data-t="lykta"]')
    p.click('[data-p="1"]'); p.click('[data-t="lykta"]')
    assert save(p)['extra']['koja']['saker'] == {'1': 'lykta'}
    p.evaluate("Profiles.earn(200, 'adv')")
    p.click('[data-p="2"]'); p.click('[data-t="tunna"]'); ok(p, 'ja')
    p.click('[data-p="4"]'); p.click('[data-t="pall"]')
    p.click('[data-p="5"]'); p.click('[data-t="medalj"]')
    assert p.locator('.va-saker').count()  # låst sak går inte att ställa dit
    p.click('#vaBack')
    p.click('#koVagg')
    k = save(p)['extra']['koja']
    assert k['saker'] == {'1': 'lykta', '2': 'tunna', '4': 'pall'} and k['kopt'] == ['tunna'] and k['vagg'] == 1
    shot(p, 'sv-minkoja')

    # besök hos syskonet: fel ord, rätt ord och en hälsning. Syskonets sparning ändras aldrig.
    sib = h.t.get(p, P2 + 'vader')
    p.click('[data-sib="2"]')
    p.locator('.adv-modal [data-k]:not([data-k="STÖVEL"]):not([data-k="nej"])').first.click()
    ok(p)
    p.click('[data-sib="2"]'); ok(p, 'STÖVEL', 'sv-losen'); ok(p)
    shot(p, 'sv-syskon')
    p.click('[data-h="2"]')
    assert save(p)['extra']['koja']['hej']['2']['t'] == 2 and h.t.get(p, P2 + 'vader') == sib
    p.click('#vaBack'); p.click('[data-sib="2"]')
    p.wait_for_selector('[data-h]')  # redan insläppt
    p.click('#vaBack'); p.click('#vaBack')

    # Slakoth: röra sig, sedan vinna
    side(p, 'svamp-slak'); ok(p, 'ja')
    p.evaluate("() => { window.NOW = 0; }")
    p.wait_for_timeout(1200)
    p.locator('.va-slak').click(position=dict(x=60, y=300), force=True)
    assert 'rörde dig' in ok(p, 'nej', 'sv-slakfel')
    p.evaluate("() => { const S = window.setInterval; window.setInterval = (f, ms, ...a) => S(f, 40, ...a); }")
    side(p, 'svamp-slak'); ok(p, 'ja')
    p.wait_for_timeout(260)
    shot(p, 'sv-slak')
    assert 'ingenting' in ok(p)
    s2 = save(p)['extra']['slak']
    assert s2 == {'n': 1, 'best': 20, 'day': '2026-12-23'}, s2

    # Leta Shroomish
    pos_in(p, 'svamp', 6, [4])
    side(p, 'svamp-leta'); ok(p, 'ja')
    shot(p, 'sv-leta')
    for i in (1, 2):
        p.locator('.va-ruta').nth((p.evaluate('Aventyr.leta') + i) % 9).click()
    assert p.locator('.va-ruta.lys').count() == 3
    for _ in range(5):
        p.locator('.va-ruta').nth(p.evaluate('Aventyr.leta')).click()
        p.wait_for_timeout(350)
    assert 'Alla fem' in ok(p)

    # fallet
    p.click('#vaBok'); p.click('[data-c="svamp"]')
    shot(p, 'sv-fall')
    for right in ('De var bästa vänner', 'De är vuxna', 'Solbritt och Regnar'):
        p.click(f'.pick[data-o="{right}"]')
        p.wait_for_timeout(700)
    ok(p); p.click('#vaBack')
    p.evaluate("document.querySelector('[data-side=svamp-bod]').click()")
    ok(p, 'prat'); ok(p); ok(p, 'nej')
    p.click('#vaKec'); ok(p)

    # ledaren och slutet med avbrott
    state(p, "s.team = [1, 2, 3, 4].map(() => A.make(257, 50))")
    pos_in(p, 'svamp', 11, [4, 8])
    p.click('#go'); fight(p)
    for _ in range(9):
        if 'Under eken' in ok(p):
            break
    p.reload(); p.evaluate(FAST)
    p.wait_for_selector('#go')
    assert 'Fortsätt' in p.inner_text('#go')
    p.click('#go')
    text = ' '.join(scenes(p, 'sv-slut'))
    assert 'hela havet' in text and save(p)['extra']['beats']['frans'] and 'svamp' in save(p)['badges']
    p.click('#vaQuest'); shot(p, 'sv-uppdrag'); p.click('#vaBack')
    assert not p.errors, p.errors
    done = save(p)

    # reglerna i Svamptrappan och ledtrådarna har alltid ett entydigt svar
    assert p.evaluate('''() => { const V = AventyrInre.vaSvamp;
      for (const lv of ['latt', 'mellan', 'svar']) for (let i = 0; i < 600; i++) { const s = V.makeStep(lv); if (s.opts.length !== 3 || s.opts.some((x) => !x) || s.opts.filter((x) => x === s.right).length !== 1) return 'trappa ' + JSON.stringify(s);
        const g = [...V.PLACES].sort(() => Math.random() - .5), c = V.makeClue(g, lv); if (!c.text || /undefined/.test(c.text)) return 'karta ' + lv; }
      return 'ok'; }''') == 'ok'
    p.context.close()

    # skadad koja och skadat syskon stoppar ingenting
    d[K]['extra'].update(koja='trasig', slak=[1], leta=3)
    d[K]['extra']['beats'].update({'ek': True, 'arrive-svamp': True})
    d[K]['area'] = 'svamp'
    d[K]['areas']['svamp'] = dict(pos=7, beaten=[4], opened=[2])
    d[P2 + 'vader'] = h.t.FEL
    for size in h.SIZES:
        p = boot(b, d, size)
        shot(p, f'sv-{size}-karta')
        side(p, 'svamp-koja'); ok(p, '0'); ok(p)
        assert 'ingen koja än' in p.inner_text('#view')
        shot(p, f'sv-{size}-koja')
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth') and h.t.get(p, P2 + 'vader') == h.t.FEL and not p.errors, p.errors
        p.context.close()
    return done


def torr(b, s):
    """Torrhavet: Wailmer-rullen, Krabbornas kö, Fula fisken i fyra dagar, fallet, Sam, ledaren och brevlådan."""
    def start(s, day=(2026, 12, 23, 12)):
        d = fresh()
        d[h.P + 'morgon']['here'] = False
        d[K] = {**s, 'here': True, 'area': 'torr'}
        p = h.start(b, d, 'aventyr', 'liggande', day, akt3=True)
        p.clock.resume(); p.emulate_media(reduced_motion='reduce'); p.evaluate(FAST)
        return p
    p = start(s)
    assert 'inget hav' in ' '.join(scenes(p, 'to-hej'))
    shot(p, 'to-karta')
    pos_in(p, 'torr', 5, [4])
    p.click('#go'); ok(p, 'ja')
    p.wait_for_selector('.va-rulle')
    shot(p, 'to-rulle')
    p.click('#ruGo')  # banan är aldrig löst från början
    p.wait_for_timeout(300)
    assert 'PLASK!' not in p.inner_text('#ruMsg')
    p.wait_for_selector('#ruHelp'); p.wait_for_timeout(300)
    p.click('#ruHelp')
    shot(p, 'to-rulle-hjalp')
    solve = """() => { const b = Aventyr.rulle, out = []; for (const [r, c, d] of b.sol) if (b.dirs[r][c] !== d) out.push([r, c]); return out; }"""
    def rulla():
        for _ in range(3):
            for r, c in p.evaluate(solve):
                p.click(f'button.va-planka[data-r="{r}"][data-c="{c}"]')
            p.click('#ruGo')
            p.wait_for_timeout(500)
    rulla()
    text = ' '.join(scenes(p, 'to-lapp'))
    assert 'bästa vän' in text and save(p)['extra']['bitar'] == ['b1', 'b2'] and save(p)['extra']['beats']['wailmer']

    pos_in(p, 'torr', 8, [4])
    shot(p, 'to-karta2')
    side(p, 'torr-rulle'); ok(p, 'ja'); rulla()
    assert 'mynt' in ok(p) and save(p)['extra']['rulle'] == {'n': 1, 'day': '2026-12-23'}

    # kön: fel ordning, hjälp och tre köer
    side(p, 'torr-ko'); ok(p, 'ja')
    shot(p, 'to-ko')
    for x in reversed(p.evaluate('Aventyr.ko')):
        p.click(f'[data-in="{x}"]')
    assert 'knuffas' in p.inner_text('#koMsg') and p.locator('.va-minns .bad').count() == 1
    shot(p, 'to-ko-fel')
    p.click('#koHelp')
    for _ in range(3):
        while p.locator('[data-ut]').count():
            p.locator('[data-ut]').first.click()
        for x in p.evaluate('Aventyr.ko'):
            p.click(f'[data-in="{x}"]')
        p.wait_for_timeout(300)
    assert 'Tre köer' in ok(p)

    # Fula fisken: fel svar, en gång om dagen, fyra dagar
    side(p, 'torr-fula')
    ok(p, 'Att bli lämnad ensam', 'to-fula')
    assert 'skakar' in ok(p, 'Att någon är snäll'); ok(p)
    side(p, 'torr-fula'); assert 'sover' in ok(p)
    assert save(p)['extra']['fula'] == {'n': 1, 'day': '2026-12-23'}
    p.click('#vaBok'); p.click('[data-c="torr"]')
    for right in ('Det blev till ånga', 'Båda gängen tillsammans', 'I ett jättestort moln'):
        p.click(f'.pick[data-o="{right}"]'); p.wait_for_timeout(700)
    ok(p); shot(p, 'to-bok'); p.click('#vaBack')
    p.click('#vaKec'); ok(p)
    side(p, 'torr-bod'); ok(p, 'prat'); ok(p); ok(p, 'nej')

    # Sam, ledaren och avbrott
    state(p, "s.team = [1, 2, 3, 4, 5].map(() => A.make(257, 60)); s.areas.torr = { pos: 8, beaten: [4], opened: [2, 10] }")
    p.click('#go'); fight(p)
    assert 'Morgonlandet' in ' '.join(scenes(p, 'to-sam'))
    pos_in(p, 'torr', 11, [4, 8])
    p.click('#go'); fight(p)
    for _ in range(9):
        if 'bryggan' in ok(p):
            break
    p.reload(); p.evaluate(FAST); p.wait_for_selector('#go')
    assert 'Fortsätt' in p.inner_text('#go')
    p.click('#go')
    assert 'brevlåda' in ' '.join(scenes(p, 'to-slut')) and 'Åskstaden' in p.inner_text('#go')
    s = save(p)
    assert s['extra']['beats']['ylva'] and 'torr' in s['badges'] and not p.errors, p.errors
    p.click('#vaQuest'); shot(p, 'to-uppdrag')
    # generatorerna: alltid en lösning, aldrig löst från början, och bara en kö som stämmer
    assert p.evaluate("""() => { const V = AventyrInre.vaTorr;
      for (let st = 0; st <= 5; st++) for (let i = 0; i < 300; i++) { const b = V.makeBoard(st, i % 3), won = (x) => x.end === b.goal && (b.need === null || x.sum === b.need);
        if (won(V.roll(b.cells, b.dirs))) return 'löst'; for (const [r, c, d] of b.sol) b.dirs[r][c] = d; if (!won(V.roll(b.cells, b.dirs))) return 'olöslig'; }
      for (const lv of ['latt', 'mellan', 'svar']) for (let i = 0; i < 300; i++) { const q = V.makeQueue(lv), l = V.perms(q.names).filter((o) => q.clues.every(([, t]) => t(o))); if (l.length !== 1 || l[0].join() !== q.order.join() || q.clues.length > 5) return 'kö ' + JSON.stringify(q); }
      return 'ok'; }""") == 'ok'
    p.context.close()

    for n, right in enumerate(['En stor balja', 'Sitt still och vänta', 'Du duger som du är']):
        p = start(s, (2026, 12, 24 + n, 12))
        p.wait_for_selector('#go')
        p.evaluate("AventyrInre.state.area = 'torr'; AventyrInre.renderMap()")
        side(p, 'torr-fula'); ok(p, right)
        scenes(p, f'to-fula{n}')
        s = save(p)
        p.context.close()
    assert s['extra']['fula']['klar'] and {349, 350} <= set(s['caught']) and 350 in [m['id'] for m in s['team'] + s['box']]
    return s


def ask(b, s):
    """Åskstaden: Mellan blixtarna, halva brevet, showen, dansen, lampan, fallet, ledaren och molnet."""
    d = fresh()
    d[h.P + 'morgon']['here'] = False
    d[K] = {**s, 'here': True, 'area': 'ask'}
    p = boot(b, d)
    assert 'hela himlen' in ' '.join(scenes(p, 'as-hej'))
    pos_in(p, 'ask', 5, [4])
    shot(p, 'as-karta')
    p.click('#go'); ok(p, 'ja')
    shot(p, 'as-blixt')
    p.locator('.va-vag').evaluate_all('l => l.find((x) => +x.dataset.m !== Aventyr.blixt.right).click()')
    p.wait_for_timeout(400)
    shot(p, 'as-zap')
    p.click('#blHelp')
    for _ in range(4):
        p.locator('.va-vag').evaluate_all('l => l.find((x) => +x.dataset.m === Aventyr.blixt.right).click()')
        p.wait_for_timeout(350)
    text = ' '.join(scenes(p, 'as-halva'))
    assert 'Kom inte till tornet' in text and save(p)['extra']['beats']['halva']
    p.click('#vaBok'); shot(p, 'as-brev')
    assert p.locator('.va-hela .va-none').count() == 1
    p.click('[data-c="halva"]'); shot(p, 'as-fall')
    for right in ('Att en vän var arg på henne', 'bråka med dig', 'Att de skulle bli sams'):
        p.click(f'.pick[data-o="{right}"]'); p.wait_for_timeout(700)
    ok(p); shot(p, 'as-bok'); p.click('#vaBack')

    pos_in(p, 'ask', 7, [4])
    shot(p, 'as-karta2')
    # showen: alla fem band, ett misslyckat försök först
    side(p, 'ask-show'); shot(p, 'as-show')
    bands = ['rolig', 'rolig', 'stilla', 'cool', 'vacker', 'smart']
    for i, band in enumerate(bands):
        p.click(f'[data-b="{band}"]')
        for _ in range(4):
            p.locator('.pick').evaluate_all("(l, bad) => l.find((x) => (x.dataset.o === Aventyr.show) !== bad).click()", i == 0)
            if i == 1 and _ == 0: shot(p, 'as-scen')
            p.wait_for_timeout(350)
        if i == 1: shot(p, 'as-final')
        p.evaluate("() => new Promise((r) => { const t = setInterval(() => { if (Math.abs(Aventyr.ljus - 50) < 8) { clearInterval(t); document.getElementById('shNu').click(); r(); } }, 5); })")
        text = ok(p, 'ja', f'as-pris{i}')
        assert ('fyra hjärtan' in text) == (i == 0)
    assert 'alla fem' in text and sorted(save(p)['extra']['show']['band']) == sorted(set(bands)) and save(p)['extra']['show']['n'] == 6
    p.click('#vaBack')

    # dansen: tre fel (kortare och synligt), sedan rätt
    side(p, 'ask-dans'); ok(p, 'ja')
    def wait_turn(): p.wait_for_function("document.getElementById('daMsg') && document.getElementById('daMsg').textContent.startsWith('Din tur')", timeout=15000)
    wait_turn(); shot(p, 'as-dans')
    for _ in range(3):
        p.locator('.va-steg').evaluate_all('l => l.find((x) => x.dataset.s !== Aventyr.dans[0]).click()')
        p.wait_for_timeout(100); wait_turn()
    for i in range(4):
        wait_turn()
        if i == 1: shot(p, 'as-yr')
        for k in p.evaluate('Aventyr.dans'):
            p.click(f'.va-steg[data-s="{k}"]')
        p.wait_for_timeout(200)
    assert 'bugar' in ok(p) and save(p)['extra']['dans']['day'] == '2026-12-23'

    # lampan: fel, tips och rätt
    side(p, 'ask-lampa'); ok(p, 'ja', 'as-lampa0')
    p.locator('.va-ladd').first.click(); p.click('#laGo'); p.wait_for_timeout(300)
    shot(p, 'as-lampa')
    for _ in range(4):
        for _ in p.evaluate('Aventyr.lampa'):
            p.click('#laHelp')
        p.click('#laGo'); p.wait_for_timeout(300)
    assert 'high five' in ok(p) and save(p)['extra']['lampa'] == {'n': 1, 'day': '2026-12-23'}
    side(p, 'ask-bod'); ok(p, 'prat'); ok(p); ok(p, 'nej')
    p.click('#vaKec'); ok(p)

    state(p, "s.team = [1, 2, 3, 4, 5].map(() => A.make(260, 70))")
    pos_in(p, 'ask', 11, [4, 8])
    p.click('#go'); fight(p)
    for _ in range(9):
        if 'jättemolnet' in ok(p):
            break
    p.reload(); p.evaluate(FAST); p.wait_for_selector('#go')
    p.click('#go')
    assert 'gråter' in ' '.join(scenes(p, 'as-slut'))
    s = save(p)
    done = json.loads(json.dumps(s))
    assert s['extra']['beats']['volta'] and 'ask' in s['badges'] and 'Snövulkanen' in p.inner_text('#go')
    shot(p, 'as-karta3')
    p.click('#vaQuest'); shot(p, 'as-uppdrag'); p.click('#vaBack')
    pos_in(p, 'torr', 8, [4, 8]); shot(p, 'to-hav')
    state(p, "s.area = 'svamp'"); side(p, 'svamp-koja'); p.wait_for_selector('[data-p]'); p.locator('[data-p="5"]').click()
    assert not p.locator('.va-sak.locked[data-t="rosett"]').count() and not p.locator('.va-sak.locked[data-t="snacka"]').count()
    assert p.evaluate("""() => { const V = AventyrInre.vaAsk;
      for (let st = 0; st <= 5; st++) for (let i = 0; i < 400; i++) { const b = V.makeBlixt(st); if (b.mins.filter((m) => m < b.left).length !== 1 || b.mins.includes(b.left) || new Set(b.mins).size !== 3 || b.right < 1) return 'blixt ' + JSON.stringify(b);
        const l = V.makeLampa(st); if (l.sol.reduce((t, k) => t + l.c[k], 0) !== l.goal || l.goal < 2) return 'lampa'; }
      return V.SHOW.every(([, , , a]) => a.length === 4 && a.every((x) => x.length === 4 && new Set(x).size === 4)) ? 'ok' : 'show'; }""") == 'ok'
    assert not p.errors, p.errors
    p.context.close()

    # skadade fält och alla storlekar och läsnivåer
    s['extra'].update(show='x', dans=[1], lampa=4, rulle=None, ko='y', fula=[2])
    for size in h.SIZES:
        for level in ('latt', 'svar'):
            d[K] = json.loads(json.dumps({**s, 'here': True, 'area': 'ask'}))
            p = boot(b, d, size, level)
            p.wait_for_selector('#go')
            def fits(name):
                shot(p, f'{size}-{level}-{name}')
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth') and not p.errors, (size, level, name, p.errors)
            side(p, 'ask-lampa'); ok(p, 'ja'); fits('lampa'); p.click('#vaBack')
            side(p, 'ask-show'); fits('show'); p.click('[data-b="cool"]'); fits('scen'); p.click('#vaBack'); p.click('#vaBack')
            side(p, 'ask-dans'); ok(p, 'ja'); fits('dans'); p.click('#vaBack')
            pos_in(p, 'torr', 11, [4, 8]); fits('torr')
            side(p, 'torr-ko'); ok(p, 'ja'); fits('ko'); p.click('#vaBack')
            side(p, 'torr-rulle'); ok(p, 'ja'); fits('rulle')
            p.context.close()
    return done


def pair_fight(p, name=None):
    """Två mot två: sikta på den andra ibland och slå tills striden är slut."""
    for n in range(600):
        if p.locator('.adv-modal [data-k]').count():
            if 'samarbete' in p.inner_text('.adv-modal'):
                ok(p); continue
            return
        if not p.locator('.pa-arena').count():
            return
        if p.locator('.move').first.is_enabled():
            if n % 3 == 0 and p.locator('.pa-foe').count() > 1:
                p.locator('.pa-foe:not(.mal)').first.click()
                assert p.locator('.pa-foe.mal').count() == 1
            if name and p.locator('.pa-foe').count() > 1:
                shot(p, name); name = None
            p.locator('.move').first.click()
        p.wait_for_timeout(25)
    raise AssertionError('parstriden tog aldrig slut')


def snovul(b, s):
    """Snövulkanen: skidliften, två mot två, Lavaskidor, Kakaoköket, Parstriden, fallet, ledaren och istappen."""
    d = fresh()
    d[h.P + 'morgon']['here'] = False
    d[K] = {**s, 'here': True, 'area': 'snovul'}
    p = boot(b, d)
    assert 'glassbil' in ' '.join(scenes(p, 'sn-hej'))
    pos_in(p, 'snovul', 5, [4])
    p.click('#go'); ok(p, 'ja')
    shot(p, 'sn-lift')
    p.click('[data-k="v"]'); shot(p, 'sn-lift-korg'); p.click('#liGo'); p.wait_for_timeout(300)  # då bråkar syskonen
    p.click('[data-k="s"]'); p.click('#liGo'); p.wait_for_timeout(300)  # då äter Regnar
    assert p.locator('.va-pass.lys').count() == 1  # hjälpen kommer av sig själv efter två missar
    for _ in range(7):
        k = p.evaluate('Aventyr.lift')
        if k != 'ensam':
            p.click(f'[data-k="{k}"]')
        p.click('#liGo'); p.wait_for_timeout(200)
    text = ' '.join(scenes(p, 'sn-lift-slut'))
    assert 'vantar' in text and save(p)['extra']['beats']['lift']
    p.click('#vaBok'); p.click('[data-c="sno"]'); shot(p, 'sn-fall')
    for right in ('Molnet på tummen', 'Mormor Molly', 'Syskon'):
        p.click(f'.pick[data-o="{right}"]'); p.wait_for_timeout(700)
    ok(p); p.click('#vaBack')

    # två mot två på stigen: förlust, sedan vinst och avbruten scen
    pos_in(p, 'snovul', 8, [4])
    state(p, "s.team = [1, 2].map(() => A.make(270, 5)); s.potions = 2")
    p.click('#go'); pair_fight(p, 'sn-par')
    assert 'trötta' in ok(p) and save(p)['areas']['snovul']['pos'] == 6
    pos_in(p, 'snovul', 8, [4])
    state(p, "s.team = [1, 2, 3, 4].map(() => A.make(260, 45)); s.team[0].hp = 10; s.potions = 3; s.extra.niva = {}")
    p.click('#go')
    p.wait_for_function("document.querySelector('.move') && !document.querySelector('.move').disabled")
    p.click('#potion'); p.wait_for_function("document.querySelector('.adv-modal') || (document.querySelector('.move') && !document.querySelector('.move').disabled)", timeout=20000)
    assert save(p)['potions'] == 2
    xp = [(m['lvl'], m['xp']) for m in save(p)['team']]
    p.click('#swap'); p.locator('.adv-modal [data-k]').first.click()
    pair_fight(p)
    text = ' '.join(scenes(p, 'sn-lagom'))
    now = save(p)
    assert 'Gänget Lagom' in text and now['extra']['beats']['lagom'] and 8 in now['areas']['snovul']['beaten'] and [(m['lvl'], m['xp']) for m in now['team']] != xp
    shot(p, 'sn-karta')

    # Lavaskidor: susa, ett fel åk och ett perfekt
    for kind in ('ord', 'tal'):
        side(p, 'sno-skidor'); ok(p, kind)
        for g in range(8):
            p.wait_for_selector('.va-port')
            p.evaluate("(bad) => [...document.querySelectorAll('.va-port')].find((x) => (x.dataset.o === Aventyr.skidor) !== bad).click()", kind == 'ord' and g > 2)
            if g == 1: p.wait_for_timeout(600); shot(p, f'sn-skidor-{kind}')
            old = p.inner_text('#skM'); p.click('#skF')
            p.wait_for_function('(o) => { const m = document.getElementById("skM"); return !m || document.querySelector(".adv-modal") || (m.textContent !== o && m.textContent.startsWith("Port")); }', arg=old, timeout=8000)
        assert ('Fem rätt' in ok(p, 'nej')) == (kind == 'ord')
    assert save(p)['extra']['skidor'] == {'n': 2, 'best': 8, 'day': '2026-12-23'}

    side(p, 'sno-kok'); ok(p, 'ja'); shot(p, 'sn-kok')
    p.click('#kaGo'); assert 'Blä' in p.inner_text('#kaMsg'); shot(p, 'sn-kok-fel')
    for _ in range(3):
        p.click('#kaHelp')
        for i, w in enumerate(p.evaluate('Aventyr.kakao')):
            for _ in range(int(w - int(p.locator('.va-kok strong').nth(i).inner_text()))):
                p.click(f'[data-p="{i}"]')
        p.click('#kaGo'); p.wait_for_timeout(300)
    assert 'mustasch' in ok(p) and save(p)['extra']['kakao'] == {'n': 1, 'day': '2026-12-23'}

    state(p, "s.team = [1, 2, 3, 4].map(() => A.make(260, 60))")
    side(p, 'sno-par'); ok(p, 'ja', 'sn-utmaning'); pair_fight(p, 'sn-par2')
    assert 'High five' in ok(p) and save(p)['extra']['par'] == {'n': 1, 'wins': 1, 'day': '2026-12-23'} and save(p)['areas']['snovul']['pos'] == 8
    side(p, 'sno-par'); assert 'vila' in ok(p)
    side(p, 'sno-stuga'); ok(p, 'prat'); ok(p); ok(p, 'nej')
    p.click('#vaKec'); ok(p)

    pos_in(p, 'snovul', 11, [4, 8])
    p.click('#go'); fight(p)
    for _ in range(9):
        if 'hoppat ur mössan' in ok(p):
            break
    p.reload(); p.evaluate(FAST); p.wait_for_selector('#go'); p.click('#go')
    assert 'utan vår flöjt' in ' '.join(scenes(p, 'sn-slut'))
    s = save(p)
    done = json.loads(json.dumps(s))
    assert s['extra']['bitar'] == ['b1', 'b2', 'b3'] and s['extra']['beats']['ingeborg'] and 'snovul' in s['badges']
    p.click('#vaQuest'); shot(p, 'sn-uppdrag'); p.click('#vaBack')
    assert p.evaluate("""() => { const V = AventyrInre.vaSno;
      let x = { me: 0, s: 0, r: 0, v: 0 }, n = 0; while (V.nextRide(x) && n < 20) { x = V.ride(x, V.nextRide(x).k); n++; if (V.trouble(x)) return 'bråk'; } if (n !== 7) return 'lift ' + n;
      for (const lv of ['latt', 'mellan', 'svar']) for (let i = 0; i < 100; i++) for (const g of V.wordGates(lv, 8)) if (new Set([g.right, ...g.wrong]).size !== 3) return 'ord ' + JSON.stringify(g);
      for (let st = 0; st <= 5; st++) for (let i = 0; i < 200; i++) { for (const g of V.numGates(st, 8)) if (new Set([g.right, ...g.wrong]).size !== 3) return 'tal ' + JSON.stringify(g); const r = V.makeRecept(st, i % 3); if (!Number.isInteger(r.guests) || r.want.some((w) => !Number.isInteger(w) || w < 1 || w > 60)) return 'recept ' + JSON.stringify(r); }
      return 'ok'; }""") == 'ok'
    assert not p.errors, p.errors
    p.context.close()
    s['extra'].update(skidor=[1], kakao='x', par=None)
    for size in h.SIZES:
        for level in ('latt', 'svar'):
            d[K] = json.loads(json.dumps({**s, 'here': True, 'area': 'snovul'}))
            d[K]['extra']['beats']['lift'] = False; d[K]['areas']['snovul'] = dict(pos=8, beaten=[4, 8], opened=[2])
            p = boot(b, d, size, level)
            p.wait_for_selector('#go')
            def fits(name):
                shot(p, f'{size}-{level}-{name}')
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth') and not p.errors, (size, level, name, p.errors)
            side(p, 'sno-kok'); ok(p, 'ja'); fits('kok'); p.click('#vaBack')
            side(p, 'sno-skidor'); ok(p, 'ord'); fits('skidor'); p.click('#vaBack')
            side(p, 'sno-par'); ok(p, 'ja'); p.wait_for_function("document.querySelector('.move') && !document.querySelector('.move').disabled"); fits('par')
            p.context.close()
    return done


def blom(b, s):
    """Blomöknen: fotot, Blomskrift, Fotosafari, Fossilverkstaden två dagar, fallet, Sam, ledaren och hörnet på fotot."""
    def start(s, day=(2026, 12, 23, 12), size='liggande', level=None):
        d = fresh()
        d[h.P + 'morgon']['here'] = False
        d[K] = {**s, 'here': True, 'area': 'blom'}
        if level:
            for x in d['svantedex-profiles']['list']:
                x['level'] = level
            d.pop(h.P + 'skill', None)
        p = h.start(b, d, 'aventyr', size, day, akt3=True)
        p.clock.resume(); p.emulate_media(reduced_motion='reduce'); p.evaluate(FAST)
        return p
    p = start(s)
    assert 'blommor' in ' '.join(scenes(p, 'bl-hej'))
    pos_in(p, 'blom', 5, [4])
    p.click('#go'); ok(p, 'ja')
    shot(p, 'bl-pussel')
    p.click('#puHelp')
    for _ in range(12):
        o = p.evaluate('Aventyr.pussel')
        i = next((k for k, n in enumerate(o) if n != k), None)
        if i is None:
            break
        p.click(f'.va-pbit[data-i="{i}"]'); p.click(f'.va-pbit[data-i="{o.index(i)}"]')
    p.wait_for_timeout(200)
    assert 'gula stövlar' in ' '.join(scenes(p, 'bl-foto')) and save(p)['extra']['beats']['foto']
    p.click('#vaBok'); p.click('[data-c="blom"]'); shot(p, 'bl-fall')
    for right in ('Vädret blev lagom', 'De har varsin halva', 'Deras lilla brevbärare'):
        p.click(f'.pick[data-o="{right}"]'); p.wait_for_timeout(700)
    ok(p); p.click('#vaBack')

    pos_in(p, 'blom', 7, [4]); shot(p, 'bl-karta')
    side(p, 'blom-kod'); ok(p, 'ja'); shot(p, 'bl-kod')
    p.locator('.va-nyckel button').evaluate_all('l => l.find((x) => x.dataset.c !== Aventyr.kod[0]).click()')
    assert 'färgen OCH formen' in p.inner_text('#koMsg')
    p.click('#kdHelp'); p.click('#kdUt')
    for _ in range(3):
        for c in p.evaluate('Aventyr.kod'):
            p.click(f'.va-nyckel [data-c="{c}"]')
        p.wait_for_timeout(250)
    assert 'blomma' in ok(p) and save(p)['extra']['kod'] == {'n': 1, 'day': '2026-12-23'}

    side(p, 'blom-foto'); ok(p, 'ja'); shot(p, 'bl-safari')
    for i in range(5):
        p.locator('.va-safari button').evaluate_all("(l, bad) => l.find((x) => (+x.dataset.id === Aventyr.foto) !== bad).click()", i == 0)
        if i == 0: shot(p, 'bl-safari-fel')
        p.wait_for_timeout(300)
    assert '4 av 5' in ok(p) and save(p)['extra']['foto'] == {'n': 1, 'day': '2026-12-23'}

    # gräv: slut på borsttag, sedan hjälp och alla fem
    side(p, 'blom-fossil'); ok(p, 'ja')
    while p.locator('.va-sand button:not(:disabled)').count() and not p.locator('.adv-modal').count():
        p.locator('.va-sand button:not(:disabled)').evaluate_all('l => l.find((x) => !Aventyr.ben.includes(+x.dataset.i)).click()')
    assert '0 av 5' in ok(p, 'ja')
    p.click('#foHelp'); assert p.locator('.va-sand .lys').count() == 3; shot(p, 'bl-sand')
    def grav():
        for i in p.evaluate('Aventyr.ben'):
            p.click(f'.va-sand [data-i="{i}"]')
        p.wait_for_timeout(300)
    grav(); ok(p, '347', 'bl-val'); assert 'Anorith' in ok(p)
    side(p, 'blom-fossil'); assert 'torka' in ok(p)
    side(p, 'blom-bod'); ok(p, 'prat'); ok(p); ok(p, 'nej')
    p.click('#vaKec'); ok(p)

    state(p, "s.team = [1, 2, 3, 4, 5].map(() => A.make(262, 70)); s.areas.blom = { pos: 8, beaten: [4], opened: [2, 10] }")
    p.click('#go'); fight(p)
    assert 'nyser' in ' '.join(scenes(p, 'bl-sam'))
    state(p, "s.team.forEach((m) => { m.lvl = 90; }); A.healAll()")
    pos_in(p, 'blom', 11, [4, 8]); p.click('#go'); fight(p)
    for _ in range(9):
        if 'drömde' in ok(p):
            break
    p.reload(); p.evaluate(FAST); p.wait_for_selector('#go'); p.click('#go')
    assert 'nickar' in ' '.join(scenes(p, 'bl-slut'))
    s = save(p)
    assert s['extra']['beats']['mira'] and 'blom' in s['badges'] and 'Korallstaden' in p.inner_text('#go')
    p.click('#vaBok'); shot(p, 'bl-bok'); p.click('#vaBack')
    r = p.evaluate("""() => { const V = AventyrInre.vaBlom, pool = V.safariPool();
      if (pool.length < 30) return 'få foton ' + pool.length;
      for (const q of pool) { const t = V.safariText(q); if (t.includes(q.name) || /[a-zåäö,] den här|[.!?] den här/.test(t) || !q.text.includes(q.name)) return 'text ' + t; }
      for (const lv of ['latt', 'mellan', 'svar']) for (const w of V.ORD[lv]) for (let i = 0; i < 30; i++) { const k = V.makeKod(lv, w); if (k.set.length > 10 || new Set(k.set).size !== k.set.length || [...w.replace(/ /g, '')].some((c) => !k.set.includes(c))) return 'kod ' + w; }
      for (let i = 0; i < 300; i++) { const d = V.makeDig(6, 5); if (new Set(d.bones).size !== 5 || d.bones.some((x) => d.steps(x) !== 0)) return 'ben'; }
      return 'ok ' + pool.map((q) => q.id + ' ' + V.safariText(q)).join(' | '); }""")
    assert r.startswith('ok'), r
    if SHOTS: (SHOTS / 'safari.txt').write_text(r)
    assert not p.errors, p.errors
    p.context.close()
    # nästa dag: det andra fossilet
    p = start(s, (2026, 12, 24, 12)); p.wait_for_selector('#go')
    side(p, 'blom-fossil'); ok(p, 'ja')
    for i in p.evaluate('Aventyr.ben'):
        p.click(f'.va-sand [data-i="{i}"]')
    p.wait_for_timeout(300)
    assert 'Lileep' in ok(p) and save(p)['extra']['fossil']['got'] == [347, 345] and {345, 347} <= set(save(p)['caught'])
    s = save(p); p.context.close()
    s2 = json.loads(json.dumps(s)); s2['extra'].update(kod='x', foto=[1], fossil=dict(got='nej'))
    for size in h.SIZES:
        for level in ('latt', 'svar'):
            p = start(json.loads(json.dumps(s2)), size=size, level=level); p.wait_for_selector('#go')
            def fits(name):
                shot(p, f'{size}-{level}-{name}')
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth') and not p.errors, (size, level, name, p.errors)
            side(p, 'blom-kod'); ok(p, 'ja'); fits('kod'); p.click('#vaBack')
            side(p, 'blom-foto'); ok(p, 'ja'); fits('safari'); p.click('#vaBack')
            side(p, 'blom-fossil'); ok(p, 'ja'); fits('fossil')
            p.context.close()
    return s


def korall(b, s):
    """Korallstaden: fallet på posten, Plufs försvinner, spåren, pärlan, meningarna, ubåten, två mot två, ledaren och skuggan."""
    d = fresh(); d[h.P + 'morgon']['here'] = False
    d[K] = {**s, 'here': True, 'area': 'korall'}
    p = boot(b, d)
    assert 'luftbubbla' in ' '.join(scenes(p, 'ko-hej'))
    pos_in(p, 'korall', 5, [4])
    assert 'posten' in p.inner_text('#go')
    p.click('#go'); ok(p, 'ja')
    shot(p, 'ko-fall')
    for right in ('Lilla Molnet', 'Den blev rädd för åskan', 'Droppe'):
        p.click(f'.pick[data-o="{right}"]'); p.wait_for_timeout(700)
    ok(p)
    assert 'det var jag' in ' '.join(scenes(p, 'ko-borta'))
    s1 = save(p)
    assert s1['extra']['beats']['plufsborta'] and 'korall' in s1['extra']['bok']['solved'] and 'Leta efter Droppe' in p.inner_text('#go') and not p.locator('.va-plufs').count()
    p.reload(); p.evaluate(FAST); p.wait_for_selector('#go'); p.click('#go')
    p.wait_for_selector('.va-stad'); shot(p, 'ko-spar')
    p.locator('.va-stad button').evaluate_all('l => l.find((x) => x.dataset.o !== Aventyr.spar).click()')
    p.click('#spHelp'); assert p.locator('.va-stad button:not(:disabled)').count() <= 3
    p.locator('.va-stad button').evaluate_all('l => l.find((x) => x.dataset.o === Aventyr.spar).click()'); p.wait_for_timeout(300)
    p.click('#vaBack'); assert save(p)['extra']['plufsspar'] == 1
    p.click('#go')
    for _ in range(3):
        p.locator('.va-stad button').evaluate_all('l => l.find((x) => x.dataset.o === Aventyr.spar).click()'); p.wait_for_timeout(300)
    assert 'Alla gör fel' in ' '.join(scenes(p, 'ko-hittad')) and save(p)['extra']['beats']['erkant'] and p.locator('.va-plufs').count() == 1
    p.click('#vaBok'); assert p.locator('.va-miss > div:not(.out)').count() == 1; shot(p, 'ko-bok'); p.click('#vaBack')

    pos_in(p, 'korall', 7, [4]); shot(p, 'ko-karta')
    side(p, 'kor-parla'); ok(p, 'ja')
    turn = "() => { const m = document.getElementById('paMsg'); return document.querySelector('.adv-modal') || (m && m.textContent === 'Var är pärlan?'); }"
    for i in range(7):
        p.wait_for_function(turn, timeout=20000)
        if i == 1: shot(p, 'ko-parla')
        p.locator('.va-snacka').nth((p.evaluate('Aventyr.parla') + (i >= 5)) % 3).evaluate('e => e.click()'); p.wait_for_timeout(60)
    assert '5 gånger' in ok(p, 'nej') and save(p)['extra']['parla'] == {'n': 1, 'best': 5, 'day': '2026-12-23'}
    side(p, 'kor-ord'); ok(p, 'ja'); shot(p, 'ko-ord')
    p.locator('.va-bubb button').evaluate_all('l => l.find((x) => x.dataset.i === "1").click()'); assert 'stor bokstav' in p.inner_text('#boMsg')
    p.click('#boHelp'); p.click('#boUt')
    for _ in range(4):
        for i in range(len(p.evaluate('Aventyr.bubbel'))):
            p.locator(f'.va-bubb [data-i="{i}"]').evaluate('e => e.click()')
        p.wait_for_timeout(250)
    assert 'fiskspråk' in ok(p) and save(p)['extra']['bubbel'] == {'n': 1, 'day': '2026-12-23'}
    side(p, 'kor-ubat'); ok(p, 'ja'); shot(p, 'ko-ubat')
    p.click('#ubDyk'); assert 'Bara sand' in p.inner_text('#ubMsg'); p.click('#ubHelp'); shot(p, 'ko-ubat-hjalp')
    for _ in range(4):
        u = p.evaluate('Aventyr.ubat')
        (x, y), (gx, gy) = u['sub'], u['goal']
        for k, n in (('O', gx - x), ('V', x - gx), ('S', gy - y), ('N', y - gy)):
            for _ in range(max(0, n)):
                p.click(f'[data-d="{k}"]')
        p.click('#ubDyk'); p.wait_for_timeout(300)
    assert 'tårar' in ok(p) and save(p)['extra']['ubat'] == {'n': 1, 'day': '2026-12-23'}
    side(p, 'kor-bar'); ok(p, 'prat'); ok(p); ok(p, 'nej')
    p.click('#vaKec'); ok(p)

    pos_in(p, 'korall', 8, [4]); state(p, "s.team = [1, 2, 3, 4].map(() => A.make(310, 75))")
    p.click('#go'); pair_fight(p, 'ko-par'); scenes(p)
    state(p, "A.healAll()"); pos_in(p, 'korall', 11, [4, 8]); p.click('#go'); fight(p)
    for _ in range(9):
        if 'tio valar' in ok(p):
            break
    p.reload(); p.evaluate(FAST); p.wait_for_selector('#go'); p.click('#go')
    assert 'Kyogre' in ' '.join(scenes(p, 'ko-slut'))
    s = save(p)
    assert s['extra']['beats']['marina'] and 'korall' in s['badges'] and 'Molntoppen' in p.inner_text('#go')
    r = p.evaluate("""() => { const V = AventyrInre.vaKorall;
      for (const l of Object.values(V.MENING)) for (const m of l) if (!/^[A-ZÅÄÖ].*\\.$/.test(m)) return m;
      for (const lv of ['latt', 'mellan', 'svar']) for (let i = 0; i < 300; i++) { const c = Array.from({ length: 5 }, (_, k) => [k, (k * 2 + i) % 6]), marks = V.MARK.map(([name], k) => ({ name, at: c[k] })), k = V.makeKurs(lv, c[4], marks); if (k.goal.some((x) => x < 0 || x > 5) || c.some((q) => q[0] === k.goal[0] && q[1] === k.goal[1]) || !k.text) return JSON.stringify(k); }
      return 'ok'; }""")
    assert r == 'ok', r
    assert not p.errors, p.errors
    p.context.close()
    return s


def moln(b, s):
    """Molntoppen: vågen, tavlan, stjärnan, hoppet, kaptenerna två mot två, Kecleon, ledaren och tornet."""
    d = fresh(); d[h.P + 'morgon']['here'] = False
    s['extra']['kecleon'] = [a for a in ('pol', 'svamp', 'torr', 'ask', 'snovul', 'blom', 'korall')]
    d[K] = {**s, 'here': True, 'area': 'moln'}
    p = boot(b, d)
    assert 'hoppborg' in ' '.join(scenes(p, 'mo-hej'))
    pos_in(p, 'moln', 5, [4]); p.click('#go'); ok(p, 'ja'); shot(p, 'mo-vag')
    p.locator('.va-tyngd').first.click(); shot(p, 'mo-vag2'); p.click('#vgHelp')
    for _ in range(3):
        for _ in range(8):
            if p.locator('.adv-modal').count() or not p.locator('#vgHelp').count() or 'Pling' in p.inner_text('#vgMsg'):
                break
            p.click('#vgHelp')
        p.wait_for_timeout(300)
    assert 'Solmaskinen' in ' '.join(scenes(p, 'mo-maskin')) and save(p)['extra']['beats']['maskin']
    pos_in(p, 'moln', 7, [4]); shot(p, 'mo-karta')
    side(p, 'mol-karta'); ok(p, 'ja'); shot(p, 'mo-tavla')
    for i in range(5):
        if i == 0:
            p.locator('.pick').evaluate_all('l => l.find((x) => x.dataset.o !== Aventyr.tavla).click()'); assert 'staplarna' in p.inner_text('#fb')
        p.locator('.pick').evaluate_all('l => l.find((x) => x.dataset.o === Aventyr.tavla).click()'); p.wait_for_timeout(250)
    assert 'HÖGA' in ok(p) and save(p)['extra']['tavla'] == {'n': 1, 'day': '2026-12-23'}
    side(p, 'mol-stjarna'); shot(p, 'mo-stjarna'); p.locator('.adv-modal .btn.yellow').first.click(); p.wait_for_timeout(60); p.locator('.adv-modal .btn.yellow').first.click()
    assert 'Jag önskar att' in ok(p); side(p, 'mol-stjarna'); assert 'minns' in ok(p) and save(p)['extra']['onskan']['n'] == 1
    side(p, 'mol-hopp'); ok(p, 'ja')
    for i in range(9):
        p.evaluate("(bad) => new Promise((r) => { const t = setInterval(() => { const b = document.getElementById('mhGo'); if (!b || (bad ? Aventyr.moln > 2 : Aventyr.moln < .8)) { clearInterval(t); if (b) b.click(); r(); } }, 5); })", i >= 6)
        p.wait_for_timeout(120)
        if i == 2: shot(p, 'mo-hopp')
    assert '6 moln' in ok(p, 'nej') and save(p)['extra']['moln']['best'] == 6
    side(p, 'mol-bod'); ok(p, 'prat'); ok(p); ok(p, 'nej')
    p.click('#vaKec'); assert 'följer med' in ' '.join(scenes(p, 'mo-kec')) and 352 in save(p)['caught']

    pos_in(p, 'moln', 8, [4]); state(p, "s.team = [1, 2, 3, 4].map(() => A.make(260, 85))")
    p.click('#go'); pair_fight(p, 'mo-par')
    assert 'kämpade ju ihop' in ' '.join(scenes(p, 'mo-kapt')) and save(p)['extra']['beats']['kampat']
    state(p, "s.team = [1, 2, 3, 4].map(() => A.make(365, 95))"); pos_in(p, 'moln', 11, [4, 8]); p.click('#go'); fight(p)
    for _ in range(9):
        if 'eldröd' in ok(p):
            break
    p.reload(); p.evaluate(FAST); p.wait_for_selector('#go'); p.click('#go')
    assert 'Groudon' in ' '.join(scenes(p, 'mo-slut'))
    s = save(p)
    assert s['extra']['beats']['idun'] and len(s['badges']) == 8 and 'Himmelstornet' in p.inner_text('#go')
    shot(p, 'mo-karta2'); p.click('#vaQuest'); shot(p, 'mo-uppdrag'); p.click('#vaBack')
    p.click('#worldBtn'); shot(p, 'mo-omraden'); p.click('#toMap')
    r = p.evaluate("""() => { const V = AventyrInre.vaMoln;
      for (let st = 0; st <= 5; st++) for (let i = 0; i < 300; i++) { const k = V.makeVag(st), S = (x) => k.w.reduce((t, v, j) => t + (k.sol[j] === x ? v : 0), 0); if (S(0) !== S(1) || !S(0) || k.w.some((v) => v < 1)) return 'våg';
        const t = V.makeTavla(st); if (t.qs.length !== 5 || new Set(t.t).size !== 5 || t.qs.some((q) => new Set([q.right, ...q.wrong]).size !== 3)) return 'tavla ' + JSON.stringify(t.qs); }
      return 'ok'; }""")
    assert r == 'ok', r
    assert not p.errors, p.errors
    p.context.close()
    done = json.loads(json.dumps(s))
    s['extra'].update(parla='x', bubbel=[1], ubat=3, tavla=None, onskan='x', moln=[2], plufsspar='x')
    s['extra']['beats'].update(erkant=False)
    for size in h.SIZES:
        for level in ('latt', 'svar'):
            d[K] = json.loads(json.dumps({**s, 'here': True, 'area': 'moln'}))
            d[K]['areas']['korall'] = dict(pos=5, beaten=[4], opened=[2])
            p = boot(b, d, size, level); p.wait_for_selector('#go')
            def fits(name):
                shot(p, f'{size}-{level}-{name}')
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth') and not p.errors, (size, level, name, p.errors)
            side(p, 'mol-karta'); ok(p, 'ja'); fits('tavla'); p.click('#vaBack')
            side(p, 'mol-hopp'); ok(p, 'ja'); fits('hopp'); p.click('#vaBack')
            p.evaluate("AventyrInre.state.area = 'korall'; AventyrInre.renderMap()")
            p.click('#go'); p.wait_for_selector('.va-stad'); fits('spar'); p.click('#vaBack')
            side(p, 'kor-ord'); ok(p, 'ja'); fits('ord'); p.click('#vaBack')
            p.evaluate("AventyrInre.state.areas.korall.pos = 7; AventyrInre.renderMap()")
            side(p, 'kor-ubat'); ok(p, 'ja'); fits('ubat')
            p.context.close()
    return done


def torn(b, s):
    """Himmelstornet: resan dit, brevet, flöjten, slutstriden, avbrott i varje del av finalen, festen och Stjärnkikaren."""
    d = fresh(); d[h.P + 'morgon']['here'] = False
    s = json.loads(json.dumps(s))
    d[K] = {**s, 'here': True, 'area': 'moln'}
    p = boot(b, d); p.wait_for_selector('#go')
    assert 'Till Himmelstornet' in p.inner_text('#go') and p.locator('#go').is_enabled()
    p.click('#vaQuest'); assert 'Himmelstornet' in p.inner_text('.mo-next'); p.click('#vaBack')
    p.click('#worldBtn'); assert p.locator('#tornBtn').count() == 1; p.click('#toMap')
    p.click('#go')
    assert 'balkongen' in ' '.join(scenes(p, 'to2-hej')) and save(p)['area'] == 'torn'
    shot(p, 'to2-karta')
    pos_in(p, 'torn', 5, [4]); assert 'Läs brevet' in p.inner_text('#go')
    p.click('#go'); shot(p, 'to2-brev')
    pick = "(l, ok) => l.find((x) => !x.disabled && (x.dataset.o === Aventyr.brev) === ok).click()"
    p.locator('.pick').evaluate_all(pick, False); p.locator('.pick').evaluate_all(pick, False); assert p.locator('.va-tips').count() == 1
    p.click('#brSe'); ok(p)
    for i in range(6):
        p.locator('.pick').evaluate_all(pick, True); p.wait_for_timeout(200)
        if i == 3: shot(p, 'to2-brev2')
    assert 'bästa vän' in ' '.join(scenes(p, 'to2-sys')) and save(p)['extra']['beats']['syskon']
    pos_in(p, 'torn', 10, [4, 8]); assert 'flöjten' in p.inner_text('#go')
    p.click('#go')
    turn = "() => document.querySelector('.adv-modal') || (document.getElementById('flS') || {}).textContent === 'Nu spelar ni!'"
    for i in range(5):  # två fel först
        p.wait_for_function(turn, timeout=20000)
        song = p.evaluate('Aventyr.flojt')
        if i < 2:
            p.locator(f'[data-t="{(song[0] + 1) % 5}"]').click(); p.wait_for_timeout(300); continue
        if i == 2: shot(p, 'to2-flojt')
        for k in song:
            p.locator(f'[data-t="{k}"]').click()
        p.wait_for_timeout(300)
    p.wait_for_selector('.adv-modal', timeout=20000)
    assert 'väktare' in ' '.join(scenes(p, 'to2-ray')) and save(p)['extra']['beats']['flojt']
    state(p, "s.team = [1, 2, 3, 4, 5, 6].map(() => A.make(365, 95))"); pos_in(p, 'torn', 11, [4, 8])
    coins = h.read(p)[h.P + 'wallet']['coins']; balls = save(p)['balls']
    p.click('#go'); shot(p, 'to2-strid'); fight(p)
    for _ in range(9):
        if 'ännu svårare' in ok(p):
            break
    assert len(save(p)['badges']) == 8
    def again():
        p.reload(); p.evaluate(FAST); p.wait_for_selector('#go'); scenes(p); assert 'Fortsätt' in p.inner_text('#go'); p.click('#go')
    again(); ok(p); ok(p)  # avbrott före regnbågen
    p.wait_for_selector('.va-farg')
    p.click('[data-f="3"]')
    for i in range(6):
        p.click(f'[data-f="{i}"]')
        if i == 3: shot(p, 'to2-regnbage')
    p.wait_for_selector('.adv-modal'); assert save(p)['extra']['beats']['regnbage']
    again()  # avbrott före Plufs
    for _ in range(3): ok(p, name='to2-plufs')
    assert 'är din' in ok(p) and 351 in save(p)['caught']
    p.wait_for_selector('#toNext'); shot(p, 'to2-fest')
    w = h.read(p)[h.P + 'wallet']
    assert 'r-regnbagsmantel' in w['owned'] and w['coins'] >= coins + 300 and save(p)['balls'] >= balls + 10
    n, bb = w['coins'], save(p)['balls']
    again()  # avbrott i festen: inget ges två gånger
    p.wait_for_selector('#toNext'); p.click('#toNext'); shot(p, 'to2-slut'); p.click('#toNext'); p.wait_for_selector('#go')
    s1 = save(p)
    assert h.read(p)[h.P + 'wallet']['coins'] == n and s1['balls'] == bb and [m['id'] for m in s1['team'] + s1['box']].count(351) == 1 and s1['extra']['beats']['fest']
    assert p.locator('#go').is_disabled() and p.locator('.va-regnb').count() == 1
    shot(p, 'to2-karta2')

    # Stjärnkikaren: fel svar, lås, önskningar och alla tio
    order = [383, 382, 384, 377, 378, 379, 380, 381, 385, 386]
    for i, lid in enumerate(order):
        side(p, 'torn-kikare')
        if i in (0, 5): shot(p, f'to2-kikare{i}')
        if lid == 385:
            p.click('[data-l="385"]')
            if save(p)['extra']['onskan']['n'] < 3:
                assert 'önska' in ok(p); p.click('#vaBack'); state(p, "s.extra.onskan.n = 3"); side(p, 'torn-kikare'); p.click('[data-l="385"]')
        else:
            p.click(f'[data-l="{lid}"]')
        leg = p.evaluate('(id) => AventyrInre.vaHimmel.LEG.find((x) => x[0] === id)', lid)
        if i == 0:
            shot(p, 'to2-gata'); p.locator(f'.adv-modal [data-k]:not([data-k="{leg[1]}"]):not([data-k="nej"])').first.click(); p.wait_for_timeout(60)
        ok(p, leg[1]); ok(p)
        for q in (leg[6] if len(leg) > 6 else []):
            ok(p, q[1], 'to2-las' if i == 3 else None)
        if len(leg) > 6: ok(p)
        p.wait_for_selector('#ball')
        for _ in range(30):
            if p.locator('.adv-modal').count():
                break
            p.locator('.pick').evaluate_all('l => { const b = l.find((x) => x.dataset.o === Aventyr.question.answer); if (b && !b.classList.contains("right")) b.click(); }')
            p.wait_for_timeout(150)
        assert 'Hurra' in ok(p, 'ok'); p.wait_for_selector('#go')
    assert set(order) <= set(save(p)['caught'])
    side(p, 'torn-kikare'); assert 'alla tio' in p.inner_text('#view'); shot(p, 'to2-kikare-klar'); p.click('#vaBack')
    for i in range(252, 387):
        assert p.evaluate('(i) => Aventyr.whereIs(i).length', i), i
    p.click('#worldBtn'); p.click('.area[data-a="pol"]'); scenes(p); shot(p, 'to2-pol'); assert p.locator('.va-regnb').count() == 1 and not p.locator('.va-regn').count()
    p.click('#worldBtn'); p.click('#tornBtn'); ok(p); p.wait_for_selector('[data-side=torn-kikare]')
    assert not p.errors, p.errors
    s = save(p); p.context.close()
    for size in h.SIZES:
        for level in ('latt', 'svar'):
            d[K] = json.loads(json.dumps({**s, 'here': True, 'area': 'torn'}))
            d[K]['areas']['torn'] = dict(pos=5, beaten=[4], opened=[2]); d[K]['extra']['beats'].update(syskon=False, flojt=False)
            p = boot(b, d, size, level); p.wait_for_selector('#go')
            def fits(name):
                shot(p, f'{size}-{level}-{name}')
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth') and not p.errors, (size, level, name, p.errors)
            p.click('#go'); fits('brev'); p.click('#vaBack')
            state(p, "s.extra.beats.syskon = true; s.areas.torn = { pos: 10, beaten: [4, 8], opened: [2, 10] }")
            p.click('#go'); p.wait_for_selector('.va-flojt'); fits('flojt'); p.click('#vaBack')
            pos_in(p, 'torn', 11, [4, 8, 11]); side(p, 'torn-kikare'); fits('kikare')
            p.context.close()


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
        assert 'Svampskogen' in p.inner_text('#go') and p.locator('.va-regn.up').count() == 1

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

        torn(b, moln(b, korall(b, blom(b, snovul(b, ask(b, torr(b, svamp(b, now[K]))))))))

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
    print('Akt 3: hela vägen från vykort till slut OK')


if __name__ == '__main__':
    main()
