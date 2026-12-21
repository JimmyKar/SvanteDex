"""Prova slutbelöningen i Chromium med påhittade sparningar. Kör python3 -B tests/final.py."""
import json
from shutil import which
from playwright.sync_api import sync_playwright
from kopia import URL, PROFILES, KANTO, WALLET, game, players, route

MKEY = 'svantedex-p1-morgon'
MANTLE = 'r-morgonmantel'
before = dict(game, area='klock', land='morgon', here=True, extra=dict(
    intro=True, beats={'slut': True, 'morgon': True, 'arrive-klock': True},
    helpers=[dict(uid=55, id=26, lvl=24)]))
wallet = dict(coins=70, owned=['s-matta'], okant=7)


def run(page):
    errors = []
    page.route('**/*', route)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(5000)
    page.goto(URL + 'test')

    def reset(money=wallet):
        page.evaluate("""d=>{localStorage.clear();Object.assign(localStorage,d);
          let k='svantedex-p1-morgon',s=JSON.parse(d[k]),t=new Date();s.extra.hgift=[t.getFullYear(),t.getMonth()+1,t.getDate()].join('-');localStorage[k]=JSON.stringify(s);sessionStorage['svantedex-active']='1'}""", {
            PROFILES: json.dumps(dict(seq=2, list=players)), MKEY: json.dumps(before),
            KANTO: json.dumps(game), WALLET: json.dumps(money), 'svantedex-sound': 'off'})
        page.goto(URL + 'index.html#aventyr')
        page.reload()
        page.wait_for_selector('#go')

    def get(k):
        return page.evaluate('k=>JSON.parse(localStorage[k])', k)

    def play():
        page.click('#go')
        for _ in range(3):
            page.click('.adv-modal [data-k=ok]')

    def verify():
        assert get(MKEY)['balls'] == before['balls'] + 10
        assert get(MKEY)['extra']['joined'] == [55]
        assert get(MKEY)['extra']['beats']['lon']
        assert get(WALLET)['coins'] == 370 and get(WALLET)['morgonReward']
        assert get(WALLET)['owned'] == ['s-matta', MANTLE] and get(WALLET)['okant'] == 7
        assert get(KANTO) == game and not errors, errors

    reset()
    for invalid in ['null', '{oops', '{"owned":null,"coins":8}', '{}']:
        page.evaluate('([k,v])=>localStorage[k]=v', [WALLET, invalid])
        assert page.evaluate("Profiles.earn(10)") == 0
        assert not page.evaluate("Profiles.buyAt('s-loft',0)")
        assert page.evaluate("key=>localStorage[key]", WALLET) == invalid
    page.evaluate('key=>localStorage.removeItem(key)', WALLET)
    assert page.evaluate('Profiles.earn(15)') == 15
    page.evaluate('window.previous=Profiles.wallet();Profiles.earn(4)')
    assert not page.evaluate('Profiles.saveWallet(previous)')
    assert get(WALLET)['coins'] == 19
    print('Trasig, ny och inaktuell plånbok OK')

    for failure in [WALLET, MKEY, None]:
        reset()
        if failure:
            page.evaluate("""key=>{const set=Storage.prototype.setItem;
              Storage.prototype.setItem=function(k,v){
                if (k===key && (k.endsWith('wallet') || JSON.parse(v).extra.beats.lon)) {
                  Storage.prototype.setItem=set;throw new DOMException('full','QuotaExceededError');
                }
                set.call(this,k,v);
              }}""", failure)
        play()
        if failure:
            assert page.locator('.adv-modal h2').inner_text() == 'Vi behöver spara'
            assert get(WALLET)['coins'] == (70 if failure == WALLET else 370)
            assert not get(MKEY)['extra']['beats'].get('lon')
            assert get(MKEY)['balls'] == before['balls']
            page.reload()
            play()
        page.wait_for_selector('#nbNext')
        verify()
        page.reload()
        page.click('#go')
        page.click('#nbNext')
        page.click('#nbDone')
        page.reload()
        assert page.evaluate('AventyrInre.finaleStep()') is None
        verify()
        print('Belöningen precis en gång OK', failure)
    reset(dict(wallet, owned=[MANTLE]))
    assert page.evaluate('AventyrInre.finaleStep()') is None
    assert get(WALLET)['coins'] == 70 and get(MKEY)['balls'] == before['balls']
    assert not errors, errors
    print('Äldre sparning med mantel utan kvitto OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        run(browser.new_page(service_workers='block', has_touch=True, viewport={'width': 768, 'height': 1024}))
        browser.close()
