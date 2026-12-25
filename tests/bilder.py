"""Kör python3 -B tests/bilder.py. En bild som inte kommer fram hämtas igen, och till sist visas reservbilden."""
import hjalp as h

PNG = bytes.fromhex('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360f8cfc0f01f0005000201a5f645400000000049454e44ae426082')


def case(b, ok, day=(2026, 12, 25, 12)):
    p = h.start(b, h.saving('mastare'), 'aventyr')
    asked = []

    def pic(r):
        url = r.request.url
        if '/199.png' in url:
            asked.append(url.split('/other/')[1])
            if not ok(url):
                return r.abort()
        r.fulfill(content_type='image/png', headers={'access-control-allow-origin': '*'}, body=PNG)
    p.route('**/sprites/**', pic)
    p.clock.resume()
    p.evaluate("location.hash = '#p-199'")
    p.wait_for_timeout(8500)
    im = p.evaluate("() => { const h = document.getElementById('hero'), i = h.querySelector('img'); return [i.naturalWidth > 0 && i.getBoundingClientRect().width > 0, h.classList.contains('broken')]; }")
    assert not p.errors, p.errors
    p.context.close()
    return im, asked


if __name__ == '__main__':
    with h.chrome() as b:
        im, asked = case(b, lambda u: '?ny=' in u)
        assert im == [True, False] and any('?ny=1' in a for a in asked), (im, asked)
        im, asked = case(b, lambda u: '/home/' in u)
        assert im == [True, False] and asked[-1].startswith('home/'), (im, asked)
        im, asked = case(b, lambda u: False)
        assert im == [False, True] and len(asked) <= 16, (im, asked)  # ger upp i lugn och ro
        print('Nya försök och reservbild OK')
