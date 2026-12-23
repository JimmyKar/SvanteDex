"""Kör python3 -B tests/ledare.py. Ledaren i Bärskogen dricker en gång och byter en gång, men inte efter två förluster."""
import json
from shutil import which
from playwright.sync_api import sync_playwright
import trygg as t


def fight(browser, forlust, lvl, pick, mon=155):
    mo = {**t.morgon, 'area': 'bar', 'team': [dict(uid=1, id=mon, lvl=lvl, xp=0, hp=999)], 'badges': ['farje'],
          'areas': {'farje': dict(pos=11, beaten=[4, 8, 11], opened=[2, 10]), 'bar': dict(pos=10, beaten=[4, 8], opened=[2, 10])},
          'extra': dict(beats=dict(barspar=True), intro=True, forlust=dict(bar=forlust), karta=dict(got=['farje']))}
    page = t.start(browser, {**t.base, t.P + 'morgon': mo}, '#aventyr')
    page.clock.resume()
    page.emulate_media(reduced_motion='reduce')
    page.evaluate("""() => { window.LOG = []; new MutationObserver(() => { const m = document.getElementById('msg'), s = m && m.textContent;
      if (s && LOG[LOG.length - 1] !== s) LOG.push(s); }).observe(document.body, { childList: true, subtree: true, characterData: true }); }""")
    page.evaluate("() => { const S = window.setTimeout; window.setTimeout = (f, ms, ...a) => S(f, Math.min(ms || 0, 15), ...a); }")
    for _ in range(12):  # gå till ledaren och börja striden
        if page.locator('.move').count():
            break
        b = page.locator('dialog button.yellow:visible, .adv-modal button.yellow:visible, #view button.yellow:visible').last
        b.click()
        page.wait_for_timeout(120)
    assert page.locator('.move').count(), page.inner_text('body')[:500]
    for _ in range(80):
        if not page.locator('.move').count() or page.locator('.adv-modal:visible, dialog[open]').count():
            break
        if page.locator('.move').first.is_enabled():
            page.locator('.move').nth(pick).click()
        page.wait_for_timeout(60)
    page.wait_for_timeout(300)
    text = page.inner_text('body')
    if 'laget är trötta' in text:  # nästa ruta är ledarens tips
        page.locator('button:visible', has_text='Okej').last.click()
        page.wait_for_timeout(300)
        text += page.inner_text('body')
    log = page.evaluate('LOG')
    assert not page.errors, page.errors
    data = json.loads(t.get(page, t.P + 'morgon'))
    page.context.close()
    return log, data, text


def count(log, s):
    return sum(s in x for x in log)


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'), args=['--no-sandbox'])
        drinks = swaps = 0
        for lvl in (26, 30, 30, 34):  # stark eld-Pokémon: vinner
            log, data, _ = fight(b, 0, lvl, 0)
            assert count(log, 'en dryck!') <= 1 and count(log, 'byter till') <= 1, log
            drinks += count(log, 'en dryck!')
            swaps += count(log, 'byter till')
            if 'bar' in data['badges']:
                assert count(log, 'är trött!') == 4, log  # alla fyra besegrade, ingen hoppades över
        for lvl in (14, 18):  # Mareep: övertag mot Ledyba men inte Pineco, så Ivar byter
            log, data, _ = fight(b, 0, lvl, 0, 179)
            assert count(log, 'byter till') == 1 and count(log, 'en dryck!') <= 1, log
            swaps += 1
            assert 'bar' not in data['badges'] or count(log, 'är trött!') == 4, log  # den som byttes ut kom tillbaka
        assert drinks and swaps, (drinks, swaps)
        print('Dryck och byte högst en gång OK', drinks, swaps)
        for lvl in (26, 30):
            log, *_ = fight(b, 2, lvl, 0, 179)
            assert not count(log, 'en dryck!') and not count(log, 'byter till'), log
        print('Lugnare efter två förluster OK')
        log, data, text = fight(b, 1, 6, 0)
        assert data['extra']['forlust']['bar'] == 2 and 'ingen dryck' in text and 'bar' not in data['badges'], text[:600]
        print('Förlust räknas och tipset visas OK')
        b.close()
