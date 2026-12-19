// Ljudeffekter, gjorda med Web Audio (inga ljudfiler). Kan stängas av under Spel.
// Inställningen sparas i svantedex-sound ('on' eller 'off') och gäller hela iPaden.
(() => {
  const KEY = 'svantedex-sound';
  let ctx = null;
  const on = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } };
  const ac = () => {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const tone = (f, t0, dur, type = 'sine', vol = 0.15, f2) => {
    const c = ctx, t = c.currentTime + t0, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  };
  const noise = (t0, dur, vol, freq) => {
    const c = ctx, t = c.currentTime + t0, len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(c.destination); s.start(t);
  };
  const SOUNDS = {
    right: () => { tone(660, 0, 0.12, 'triangle'); tone(880, 0.1, 0.18, 'triangle'); },
    wrong: () => tone(260, 0, 0.22, 'sine', 0.12, 180),
    coin: () => { tone(988, 0, 0.08, 'square', 0.05); tone(1319, 0.08, 0.2, 'square', 0.05); },
    throw: () => tone(320, 0, 0.3, 'sine', 0.1, 900),
    catch: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.2, 'triangle', 0.12)),
    splash: () => noise(0, 0.4, 0.3, 1400)
  };
  let last = {};
  const play = (n) => {
    if (!on() || !SOUNDS[n]) return;
    const now = Date.now();
    if (last[n] && now - last[n] < 200) return;
    last[n] = now;
    try { if (ac()) SOUNDS[n](); } catch (e) {}
  };
  // iPaden kräver ett tryck innan ljud får spelas
  addEventListener('pointerdown', () => { if (on()) ac(); }, { once: true });

  // Lyssna på klasser som appen redan sätter: rätt, fel, kast, fångad, plask och mynt.
  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'childList') { m.addedNodes.forEach((n) => { if (n.nodeType === 1 && n.classList.contains('coinpop')) play('coin'); }); continue; }
      const el = m.target, cl = el.classList, prev = (m.oldValue || '').split(/\s+/);
      const added = (c) => cl.contains(c) && !prev.includes(c);
      if (added('right') || (cl.contains('feedback') && added('good'))) play('right');
      else if (added('wrong')) play('wrong');
      else if (added('caught')) play('catch');
      else if (added('throw')) play('throw');
      else if (cl.contains('fish-splash') && added('go')) play('splash');
    }
  });
  const start = () => obs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
  window.Sfx = { play, on, set: (v) => { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {} } };
})();
