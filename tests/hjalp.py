"""Gemensamt för skarmar.py, slump.py och gamla.py. Sparningarna i sparningar.json är påhittade."""
import copy
import json
from contextlib import contextmanager
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import trygg as t

DATA = json.loads((Path(__file__).parent / 'sparningar.json').read_text())
P = t.P
SIZES = {'liggande': (1024, 768), 'stående': (768, 1024), 'mini': (744, 1133)}


def saving(name):
    return copy.deepcopy(DATA[name])


@contextmanager
def chrome():
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'), args=['--no-sandbox'])
        yield b
        b.close()


def start(browser, data, page='', size='liggande', day=(2026, 12, 23, 12), akt3=False):
    orig = t.route
    if akt3:  # öppna akt 3 även om AKT3 är false i tranare.js
        src = (t.ROOT / 'tranare.js').read_text().replace('AKT3 = false', 'AKT3 = true')
        t.route = lambda r: r.fulfill(content_type='application/javascript', body=src) if r.request.url.split('?')[0].endswith('/tranare.js') else orig(r)
    try:
        p = t.start(browser, data, f'#{page}', day=day)
    finally:
        t.route = orig
    p.set_viewport_size(dict(zip(('width', 'height'), SIZES[size])))
    return p


def read(page):
    return page.evaluate("() => Object.fromEntries(Object.entries(localStorage).map(([k, v]) => { try { return [k, JSON.parse(v)]; } catch { return [k, v]; } }))")
