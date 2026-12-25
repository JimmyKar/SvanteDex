"""Kör python3 -B tests/dagens.py. Lotta och Stefans Dagens uppdrag går att få, visa upp och avsluta i alla områden i Morgonlandet."""
import hjalp as h
from skarmar import ids

K = h.P + 'morgon'


def main():
    with h.chrome() as b:
        for a in ids('MORGON') + ['natt']:
            data = h.saving('morgon')
            m = data[K]
            m['badges'] = ids('MORGON')
            m['area'] = a
            m['areas'][a] = dict(pos=1, beaten=[], opened=[])
            m['extra'].pop('dag', None)
            m['extra']['beats'].update({f'arrive-{a}': True, 'helpers': True})
            m['extra']['hgift'] = '2026-12-23'
            p = h.start(b, data, 'aventyr')
            p.click('#dagBtn')
            text = p.inner_text('.adv-modal')
            d = h.read(p)[K]['extra']['dag']
            here = p.evaluate("([a, id]) => { const x = AventyrInre.AREA[a]; return [...x.wild, ...(x.night || [])].some(([i]) => i === id); }", [a, d['id']])
            assert here and 'Den finns här i ' in text, (a, d, text)
            p.click('.adv-modal [data-k="ok"]')
            p.evaluate("id => { const A = AventyrInre; A.state.box.push(A.make(id, 5)); A.save(); Aventyr.render(); }", d['id'])
            assert 'Visa Lotta' in p.inner_text('#dagBtn')
            balls = h.read(p)[K]['balls']
            p.click('#dagBtn')
            p.click('.adv-modal [data-k="ok"]')
            s = h.read(p)[K]
            assert s['extra']['dag']['done'] and s['balls'] == balls + 3 and not p.locator('#dagBtn').count(), a
            assert not p.errors, p.errors
            p.context.close()
        # ett uppdrag som redan är på gång följer med till ett annat område
        data = h.saving('morgon')
        data[K]['area'] = 'bar'
        data[K]['extra']['dag'] = dict(day='2026-12-23', id=179, uid0=999, done=False)
        p = h.start(b, data, 'aventyr')
        p.click('#dagBtn')
        assert 'Mareep' in p.inner_text('.adv-modal') and 'Den finns i Färjestad' in p.inner_text('.adv-modal'), p.inner_text('.adv-modal')
        p.context.close()
        p = h.start(b, h.saving('mastare'), 'aventyr')
        assert not p.locator('#dagBtn').count()  # Kanto har Morfar Anders Dagens spår
        p.context.close()
    print('Dagens uppdrag i alla områden OK')


if __name__ == '__main__':
    main()
