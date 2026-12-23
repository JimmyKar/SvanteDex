"""Kör python3 -B tests/trygg.py med Playwright och Chromium. Skadade sparningar, börja om, kopia och julklapp. Bara påhittade data."""
import datetime
import json
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'http://svantedex.test/'
P = 'svantedex-p1-'
FEL = '{"trasig'
player = dict(id='1', name='Test', look={}, level='latt', created=1)
two = dict(seq=2, list=[player, dict(player, id='2', name='Syskon')])
mon = dict(uid=1, id=25, lvl=8, xp=2, hp=17)
kanto = dict(v=2, uid=3, team=[mon], box=[], balls=4, potions=1, badges=['skog', 'drak'], caught=[1, 4, 25], area='skog',
             areas={}, extra=dict(master=dict(champ=1, visited='2026-12-01'), puzzle=dict(done=True)))
morgon = dict(kanto, area='farje', land='morgon', here=True, caught=[152], badges=['farje'], extra=dict(beats={}, intro=True))
base = {'svantedex-profiles': two, P + 'adventure': kanto, P + 'morgon': morgon, P + 'wallet': dict(coins=50, owned=['r-solhatt']),
        P + 'house': dict(items=[], pets=[]), 'svantedex-p2-adventure': kanto}


def route(r):
    url = r.request.url.split('?')[0]
    name = url[len(URL):] or 'index.html'
    if not url.startswith(URL) or not (ROOT / name).is_file():
        return r.abort()
    if name == 'tranare.js':  # testet kan inte lösenordet: godta "test"
        src = (ROOT / name).read_text()
        check = "ok = (await sha256('svantedex:' + pw)) === PARENT_HASH;"
        assert check in src
        return r.fulfill(content_type='application/javascript', body=src.replace(check, "ok = pw === 'test';"))
    return r.fulfill(path=ROOT / name)


def start(browser, data, hash_='', active='1', day=(2026, 12, 24, 9)):
    ctx = browser.new_context(service_workers='block', viewport={'width': 1024, 'height': 768}, has_touch=True)
    page = ctx.new_page()
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    page.route('**/*', route)
    page.clock.set_fixed_time(datetime.datetime(*day))
    page.goto(URL + 'manifest.webmanifest')
    raw = {k: v if isinstance(v, str) else json.dumps(v) for k, v in data.items()}
    page.evaluate('([d, a]) => { localStorage.clear(); Object.assign(localStorage, d); a && sessionStorage.setItem("svantedex-active", a) }', [raw, active])
    page.goto(URL + 'index.html' + hash_)
    page.wait_for_timeout(400)
    return page


def get(page, key):
    return page.evaluate('k => localStorage.getItem(k)', key)


def parent(page):
    page.click('#parents')
    page.fill('#pw', 'test')
    page.click('#pwf button')
    page.wait_for_selector('.parent-row, #rebuild')


def run(browser):
    # 1. En skadad nyckel lämnas orörd, även när sidorna används
    use = """async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let i = 0; i < 12; i++) { const root = document.querySelector('.adv-modal') || document.getElementById('view');
        const b = [...root.querySelectorAll('button')].filter((e) => e.getBoundingClientRect().width && !e.disabled && !e.classList.contains('w'));
        if (!b.length) break; (document.getElementById('julOpen') || b[(i * 5) % b.length]).click(); await w(60); } }"""
    for name, h in [('house', '#hus'), ('tradgard', '#tradgard'), ('album', '#album'), ('jul', '#jul'), ('syskon', '#tillsammans'),
                    ('skill', '#matte'), ('matte', '#matte'), ('stories', '#berattelser'), ('chapters', '#berattelser'), ('seen', '#p-25'),
                    ('fav', '#p-25'), ('memory', '#memory'), ('wallet', '#byn'), ('adventure', '#aventyr'), ('morgon', '#aventyr')]:
        for bad in (FEL, 'null'):
            page = start(browser, {**base, P + name: bad}, h)
            page.evaluate(use)
            if name == 'fav':
                page.evaluate("() => document.querySelectorAll('[aria-label*=avorit]').forEach((b) => b.click())")
            page.wait_for_timeout(100)
            assert get(page, P + name) == bad, (name, bad, get(page, P + name))
            assert not page.errors, (name, page.errors)
            page.context.close()
    print('Skadade nycklar lämnas orörda OK')

    # 2. Börja om finns inte hos barnet. På föräldrarsidan går det att ångra, byte för byte.
    page = start(browser, {**base, P + 'morgon': {**morgon, 'here': False}}, '#aventyr')
    page.click('#teamBtn')
    assert not page.locator('#reset').count() and 'Börja om' not in page.inner_text('#view')
    page.context.close()
    page = start(browser, base, active=None)
    assert 'dags att spara en kopia' in page.inner_text('#parents')
    before = page.evaluate('({...localStorage})')
    parent(page)
    row = '.parent-row[data-id="1"] '
    page.click(row + '[data-restart]')
    assert page.evaluate('({...localStorage})') == before
    page.click(row + '[data-restart]')
    assert get(page, P + 'adventure') is None and json.loads(get(page, P + 'morgon')) == {**morgon, 'here': False}
    assert get(page, P + 'wallet') == before[P + 'wallet'] and get(page, 'svantedex-p2-adventure') == before['svantedex-p2-adventure']
    page.reload()
    page.click('.who-card[data-id="1"]')
    page.wait_for_timeout(400)
    page.evaluate("location.hash = '#aventyr'")
    page.wait_for_timeout(400)
    assert not page.errors, page.errors
    page.evaluate("() => { sessionStorage.setItem('svantedex-active', 'valj'); location.hash = ''; location.reload(); }")
    page.wait_for_selector('#parents')
    parent(page)
    page.click(row + '[data-undo]')
    page.click(row + '[data-undo]')
    after = page.evaluate('({...localStorage})')
    assert after[P + 'adventure'] == before[P + 'adventure'] and after[P + 'morgon'] == before[P + 'morgon']
    assert 'SvanteDex:angra-1' not in after
    page.context.close()
    print('Börja om och ångra OK')

    # 3. Kopians datum och påminnelsen
    page = start(browser, base, active=None)
    parent(page)
    assert 'Ingen kopia' in page.inner_text('.copy-age.due')
    with page.expect_download() as d:
        page.click('#exp')
    assert set(json.loads(d.value.path().read_text())['data']) == set(before)
    page.click('#back')
    assert page.inner_text('#parents').strip() == 'Föräldrar'
    page.clock.set_fixed_time(datetime.datetime(2027, 1, 8, 9))
    page.reload()
    assert 'dags att spara' in page.inner_text('#parents')
    parent(page)
    assert '15 dagar sedan' in page.inner_text('.copy-age')
    page.context.close()
    print('Påminnelse om kopia OK')

    # 4. Skadad eller försvunnen tränarlista: ingen ny tränare kan skriva över något
    for bad in (FEL, 'null', None):
        data = {**base, 'svantedex-profiles': bad}
        if bad is None:
            del data['svantedex-profiles']
        page = start(browser, data, active=None)
        assert 'Spelet vilar' in page.inner_text('#view, #home >> visible=true') and not page.locator('#nm').count()
        assert get(page, 'svantedex-profiles') == bad
        parent(page)
        page.click('#rebuild')
        now = page.evaluate('({...localStorage})')
        assert [p['id'] for p in json.loads(now['svantedex-profiles'])['list']] == ['1', '2']
        assert now.get('SvanteDex:trasig-lista') == bad
        assert all(now[k] == json.dumps(v) for k, v in base.items() if k != 'svantedex-profiles')
        page.reload()
        assert page.locator('.who-card[data-id]').count() == 2 and not page.errors
        page.context.close()
    page = start(browser, base, active=None)
    parent(page)
    with page.expect_download() as d:
        page.click('#exp')
    copy = d.value.path().read_bytes()
    page.context.close()
    page = start(browser, {**base, 'svantedex-profiles': FEL, P + 'wallet': FEL}, active=None)
    parent(page)
    page.set_input_files('#imp', dict(name='kopia.json', mimeType='application/json', buffer=copy))
    page.click('#impYes')
    page.wait_for_timeout(1500)
    assert get(page, 'svantedex-profiles') == json.dumps(two) and get(page, P + 'wallet') == json.dumps(base[P + 'wallet']), page.inner_text('body')[:400]
    page.context.close()
    page = start(browser, {'svantedex-sound': 'on'}, active=None)
    assert page.locator('#nm').count()  # helt ny iPad: skapa tränare som vanligt
    page.context.close()
    print('Skadad tränarlista OK')

    # 5. Julklappen: ges en gång, och ligger kvar om äventyret är pausat
    page = start(browser, base, '#jul')
    for _ in range(3):
        page.click('#julOpen')
    assert json.loads(get(page, P + 'jul'))['2026']['eve'] and len(json.loads(get(page, P + 'adventure'))['team']) == 2
    page.context.close()
    page = start(browser, base, '#jul')
    page.evaluate("k => { const a = JSON.parse(localStorage.getItem(k)); a.balls = 99; localStorage.setItem(k, JSON.stringify(a)); }", P + 'adventure')
    for _ in range(3):
        page.evaluate("document.getElementById('julOpen').click()")
    assert get(page, P + 'jul') is None and json.loads(get(page, P + 'wallet'))['coins'] == 50
    page.reload()
    page.wait_for_timeout(300)
    for _ in range(3):
        page.click('#julOpen')
    assert json.loads(get(page, P + 'jul'))['2026']['got']['pk'] and json.loads(get(page, P + 'adventure'))['balls'] == 99
    assert not page.errors, page.errors
    page.context.close()
    print('Julklapp i pausat äventyr OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'), args=['--no-sandbox'])
        run(b)
        b.close()
