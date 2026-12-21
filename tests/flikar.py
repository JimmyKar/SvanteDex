"""Kör python3 tests/flikar.py. Testar samma och olika tränare med delad lokal lagring."""
from kopia import URL, PROFILES, KANTO, game, json, players, route, sync_playwright, which

MKEY = 'svantedex-p1-morgon'
bar = dict(game, area='bar', land='morgon', here=True, badges=['farje'],
           areas={'bar': dict(pos=1, beaten=[], opened=[])},
           extra=dict(intro=True, karta=dict(got=['farje']), beats={'helpers': True, 'fyren': True, 'arrive-bar': True}))


def run(browser):
    context = browser.new_context(service_workers='block', has_touch=True, viewport={'width': 768, 'height': 1024})
    context.route('**/*', route)
    context.set_default_timeout(5000)
    errors = []

    def tab(pid):
        p = context.new_page()
        p.on('pageerror', lambda error: errors.append(str(error)))
        p.goto(URL + 'test')
        p.evaluate("id=>sessionStorage['svantedex-active']=id", pid)
        return p

    def start(p):
        p.goto(URL + 'index.html#aventyr')
        p.wait_for_selector('#go')

    def get(key=MKEY):
        return a.evaluate('k=>JSON.parse(localStorage[k])', key)

    a = tab('1')
    a.evaluate('data=>Object.assign(localStorage,data)', {
        PROFILES: json.dumps(dict(seq=2, list=players)), MKEY: json.dumps(bar),
        KANTO: json.dumps(game), 'svantedex-p2-adventure': json.dumps(game)})
    start(a)
    b, c = tab('1'), tab('2')
    start(b)
    start(c)
    b.tap('#worldBtn')
    a.tap('#go')
    a.wait_for_selector('.adv-modal')
    latest = get()
    assert latest['areas']['bar']['opened'] == [2]
    assert (latest['balls'], latest['potions']) in [(7, 1), (4, 2)]
    b.wait_for_selector('.adv-paused')
    assert b.evaluate('!AventyrInre.save() && !AventyrInre.goLand("kanto")')
    assert not c.locator('.adv-paused').count()
    assert c.evaluate('AventyrInre.state.balls++;AventyrInre.save()')
    assert get() == latest and get('svantedex-p2-adventure')['balls'] == 5
    b.keyboard.press('Escape')
    with b.expect_navigation():
        b.tap('.adv-paused .yellow')
    b.tap('#worldBtn')
    b.tap('[data-a=farje]')
    assert get()['area'] == 'farje' and get()['areas']['bar'] == latest['areas']['bar']
    assert get()['balls'] == latest['balls'] and get()['potions'] == latest['potions']
    assert not b.locator('.adv-paused').count()
    a.close()
    a = b
    print('Kistan, två flikar, omladdning och separat tränare OK')

    # Ändring i samma dokument skickar ingen storage-händelse. Kontrollera precis före skrivning.
    assert not a.evaluate("""()=>{let A=AventyrInre;let m=JSON.parse(localStorage[A.MKEY]);
      m.balls=55; localStorage[A.MKEY]=JSON.stringify(m);return A.save()}""")
    assert get()['balls'] == 55
    a.reload()
    assert a.evaluate('Aventyr.edit(k=>++k.balls)') == 5
    assert a.evaluate("AventyrInre.goLand('kanto')")
    assert a.evaluate('AventyrInre.state.balls') == 5
    before = get()
    assert not a.evaluate("""()=>{let read=Storage.prototype.getItem;Storage.prototype.getItem=function(k){
      if(k.endsWith('-morgon')) throw Error('read');return read.call(this,k)};
      try{return AventyrInre.goLand('morgon')}finally{Storage.prototype.getItem=read}}""")
    assert get() == before and not a.evaluate('AventyrInre.inMorgon()')
    print('Skrivspärr utan händelse, egen ändring och läsfel under resan OK')

    for value in ['null', '{"v":2}', '{"v":3}', '{oops']:
        a.evaluate('([k,v])=>localStorage.setItem(k,v)', [KANTO, value])
        a.reload()
        a.wait_for_selector('.adv-locked')
        assert a.evaluate('key=>localStorage[key]', KANTO) == value
    a.evaluate('([k,v])=>localStorage.setItem(k,v)', [KANTO, json.dumps(game)])
    a.reload()
    a.evaluate("""()=>{let A=AventyrInre;localStorage.removeItem(A.KEY);window.dispatchEvent(new Event('pageshow'))}""")
    assert a.locator('.adv-paused').count() and not a.evaluate('AventyrInre.save()')
    assert get() == before and not a.evaluate('key=>localStorage.getItem(key)', KANTO)
    assert not errors, errors
    print('Oläsbara sparningar och uppvaknande OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        run(browser)
        browser.close()
