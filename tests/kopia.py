"""Kör python3 tests/kopia.py med Playwright och Chromium. Bara påhittade sparningar."""
import json
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'http://svantedex.test/'
JOURNAL = 'SvanteDex:import-v1'
PROFILES = 'svantedex-profiles'
KANTO = 'svantedex-p1-adventure'
MORGON = 'svantedex-p2-morgon'
WALLET = 'svantedex-p1-wallet'
players = [dict(id=str(i), name='Test ' + str(i), look={}, level='latt') for i in (1, 2)]
mon = dict(uid=1, id=25, lvl=8, xp=2, hp=17)
game = dict(v=2, uid=3, team=[mon], box=[dict(mon, uid=2, rest=dict(since=123, battles=2))],
            balls=4, potions=1, badges=[], caught=[25], area='skog', areas={}, extra={'okant': 42})
original = {
    PROFILES: json.dumps(dict(seq=2, list=players)),
    KANTO: json.dumps(game),
    MORGON: json.dumps(dict(game, area='farje', land='morgon', here=True)),
    WALLET: json.dumps(dict(coins=400, owned=['s-loft', 's-matta'])),
    'svantedex-p1-stuga': json.dumps(dict(guests=[25], fruit=3)),
    'svantedex-p2-album': json.dumps(dict(got={'a': '2026-12-21'})),
    'svantedex-sound': 'off',
}
old_game = dict(game, v=1, pos=7, opened=[2], beaten=[4], box=[])
del old_game['area'], old_game['areas'], old_game['extra']
old = {PROFILES: json.dumps(dict(seq=2, list=[dict(players[0], name='Förr'), players[1]])),
       KANTO: json.dumps(old_game), 'svantedex-p2-fav': '[25]'}


def route(request):
    url = request.request.url
    if not url.startswith(URL):
        return request.abort()
    name = url[len(URL):]
    if name == 'test':
        return request.fulfill(content_type='text/html', body='''
          <main id="home"></main><button id="exp">Spara</button><input type="file" id="imp">
          <p id="bmsg"></p><script src="data.js"></script><script src="klader.js"></script><script src="test.js"></script>''')
    if name == 'test.js':
        # Koppla bara kopieringsknapparna till testvyn. Ingen riktig iPad eller inloggning.
        src = (ROOT / 'tranare.js').read_text()
        src = src.replace('  window.Profiles = {', '  bindBackup(document);\n  window.Profiles = {')
        return request.fulfill(content_type='application/javascript', body=src)
    if name in {p.name for p in ROOT.iterdir() if p.is_file()}:
        return request.fulfill(path=ROOT / name)
    return request.abort()


def run(page):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', route)
    page.set_default_timeout(6000)
    page.goto(URL + 'test')

    def save(data):
        page.evaluate('data => { localStorage.clear(); Object.assign(localStorage, data, {other:"keep"}) }', data)

    def verify(data):
        now = page.evaluate('({...localStorage})')
        now.pop('SvanteDex:kopia', None)  # datumet för senaste kopian hör till iPaden
        assert now == {**data, 'other': 'keep'}
        assert not errors, errors

    def select(data, version=1):
        copy = dict(app='svantedex', v=version, data=data)
        page.set_input_files('#imp', dict(name='test.json', mimeType='application/json',
                                          buffer=json.dumps(copy).encode()))
        page.wait_for_function("document.querySelector('#bmsg').textContent.length > 0")

    def confirm_reload():
        with page.expect_navigation():
            page.click('#impYes')

    save(original)
    with page.expect_download() as download:
        page.click('#exp')
    exported = json.loads(download.value.path().read_text())
    assert exported['data'] == original
    for data, version in [({}, 1), (original, 2), ({PROFILES: '{"seq":0,"list":[]}'}, 1),
                          ({**original, KANTO: '{"v":2}'}, 1), ({**original, MORGON: '{oops'}, 1),
                          ({**original, WALLET: 'null'}, 1), ({**original, 'other': 'x'}, 1)]:
        select(data, version)
        assert not page.locator('#impYes').count()
        verify(original)
    select(old)
    page.click('#impNo')
    verify(original)
    select(old)
    page.evaluate("localStorage['svantedex-sound']='on'")
    page.click('#impYes')
    verify({**original, 'svantedex-sound': 'on'})
    save(original)
    print('Export, ogiltiga filer, avbrutet val och ändrat läge OK')

    huge = dict(game, extra=dict(test='x' * 5500000))
    select({**original, KANTO: json.dumps(huge)})
    page.click('#impYes')
    verify(original)
    print('Full lagring OK')

    # Ta ögonblicksbilder efter varje skrivning, även när en gammal nyckel har tagits bort.
    select(old)
    page.evaluate("""() => {
      let states = [];
      for (const method of ['setItem','removeItem']) {
        const fn = Storage.prototype[method];
        Storage.prototype[method] = function(...args) {
          fn.apply(this,args);
          if (this === localStorage) {
            states.push({...localStorage});
            sessionStorage.snapshots = JSON.stringify(states);
          }
        }
      }
    }""")
    confirm_reload()
    verify(old)
    states = page.evaluate('JSON.parse(sessionStorage.snapshots)')
    assert len(states) > 5 and JOURNAL not in states[-1]
    for state in states[:-1]:
        assert JOURNAL in state
        save(state)
        page.reload()
        verify(original)
    print('Omstart efter varje delsteg OK', len(states) - 1)

    # Ett fel mitt i importen ska gå att återställa direkt, även utan omladdning.
    for fail_at in range(1, len(states) + 1):
        select(old)
        page.evaluate("""n => {
          for (const method of ['setItem','removeItem']) {
            const fn = Storage.prototype[method];
            Storage.prototype[method] = function(...args) {
              if (this === localStorage && --n === 0) throw new DOMException('full', 'QuotaExceededError');
              fn.apply(this, args);
            };
          }
        }""", fail_at)
        page.click('#impYes')
        verify(original)
        page.reload()
    print('Skrivfel vid varje ändring OK', len(states))

    # Starta hela appen med ett avbrott och ett kvarstående skrivfel. Inget halvfärdigt läge får öppnas.
    save(states[-2])
    page.add_init_script("""if (sessionStorage.stop === 'yes') {
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function(k,v) {
        if (this === localStorage) throw new Error('full');
        write.call(this,k,v);
      };
    }""")
    page.evaluate("sessionStorage.stop='yes'")
    page.goto(URL + 'index.html')
    assert page.locator('#retryLoad').count() and page.evaluate('!window.SD')
    assert page.evaluate('k=>localStorage.getItem(k)!==null', JOURNAL)
    page.evaluate("sessionStorage.stop='no'")
    with page.expect_navigation():
        page.click('#retryLoad')
    verify(original)
    page.goto(URL + 'test')
    select(old)
    confirm_reload()
    verify(old)
    select(exported['data'])
    confirm_reload()
    verify(original)
    print('Startspärr, nytt försök, äldre Kanto och båda tränarna OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        run(browser.new_page(service_workers='block', has_touch=True, viewport={'width': 768, 'height': 1024}))
        browser.close()
