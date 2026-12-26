// Fler plagg till figuren (v126): klänningar, kjolar, frisyrer, ögon, ansiktsmålning, skor, smycken, saker i handen och dräkter.
// Laddas före tranare.js, som äger figuren, sakerna och sparningen. Här finns bara ritningar och listan på nya saker.
// Byt aldrig ett sak-id eller ett namn på en ritning: de står i barnens sparningar.
(() => {
  const INK = '#1D2342';
  const star = (x, y, r, c, extra = '') => `<path d="${[...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('')}z" fill="${c}" ${extra}/>`;
  const heart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 4C-6 0-5-5-2.5-5-1-5 0-4 0-3 0-4 1-5 2.5-5 5-5 6 0 0 4z" fill="${c}"/>`;
  const flower = (x, y, r, c, m = '#FFD456') => `<g fill="${c}">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + r * Math.sin(a * Math.PI / 180)).toFixed(1)}" cy="${(y - r * Math.cos(a * Math.PI / 180)).toFixed(1)}" r="${(r * 0.7).toFixed(1)}"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${(r * 0.6).toFixed(1)}" fill="${m}"/>`;
  const drop = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-8C5-2 6 1 6 4a6 6 0 0 1-12 0C-6 1-5-2 0-8z" fill="${c}"/>`;
  const flame = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-12c2 6 9 8 8 16-1 5-4 7-8 7s-8-2-8-7c0-4 3-5 3-9 2 1 3 2 3 4 2-3 2-7 2-11z" fill="#F2602B"/><path d="M0 0c1 3 4 4 4 7 0 3-2 4-4 4s-4-1-4-4 3-3 4-7z" fill="#FFD23F"/></g>`;
  const bolt = (x, y, s, c = '#FFC93C') => `<path transform="translate(${x} ${y}) scale(${s})" d="M3-10L-6 2h5l-3 9L7-2H1l5-8z" fill="${c}"/>`;
  const flake = (x, y, r, c) => `<path d="${[0, 60, 120].map((a) => { const u = r * Math.cos(a * Math.PI / 180), v = r * Math.sin(a * Math.PI / 180); return `M${(x - u).toFixed(1)} ${(y - v).toFixed(1)}L${(x + u).toFixed(1)} ${(y + v).toFixed(1)}`; }).join('')}" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`;

  // Märket på magen på dräkterna, och det som sitter på huvan
  const TYPER = {
    eld: ['Eld', '#E8483B', '#FFD9A0', () => flame(60, 101, 0.95), () => flame(60, 14, 1), '<path d="M80 122q24 4 26-18" fill="none" stroke="C" stroke-width="7" stroke-linecap="round"/>' + flame(106, 98, 0.8)],
    vatten: ['Vatten', '#3D8BEA', '#D6F0FF', () => drop(60, 101, 1.1, '#3D8BEA'), () => '<path d="M50 22Q52 4 68 4q-5 9 2 18z" fill="#9FD6F5"/><path d="M30 50L14 42q2 14 14 18zM90 50l16-8q-2 14-14 18z" fill="#9FD6F5"/>', '<path d="M78 124q16 6 22-4l12-8-2 13 6 11-14-5q-14 6-26-1z" fill="C"/>'],
    gras: ['Gräs', '#5FAE48', '#F0F6C9', () => '<path d="M60 110q-13-8-7-21 13 5 7 21zM60 110q13-6 9-16-10 4-9 16z" fill="#3F8A3A"/>', () => '<path d="M60 22V12" stroke="#3F8A3A" stroke-width="4" stroke-linecap="round"/><path d="M60 13Q44 14 40 2q17-2 20 11zM60 13q16 1 20-11-17-2-20 11z" fill="#A6D13B"/>', '<path d="M80 122q20 2 26-14 4 24-24 22z" fill="#A6D13B"/>'],
    el: ['El', '#FFC93C', '#FFF6D0', () => bolt(60, 101, 1.05, '#E08A00'), () => '<path d="M46 22l-4-9 8 1-5-12M74 22l4-9-8 1 5-12" fill="none" stroke="#E08A00" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>', '<path d="M80 122l14 2-4-14 16 2-5-17" fill="none" stroke="C" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>'],
    is: ['Is', '#8FD3EE', '#FFFFFF', () => flake(60, 101, 10, '#5BA8D9'), () => '<path d="M42 24l-3-15 11 11zM54 20l6-18 6 18zM70 20l11-11-3 15z" fill="#E3F6FF" stroke="#5BA8D9" stroke-width="1.5" stroke-linejoin="round"/>', '<path d="M80 124l22-3 12-14-3 17-13 10z" fill="#E3F6FF" stroke="#5BA8D9" stroke-width="1.5"/>'],
    spoke: ['Spöke', '#7B5BB5', '#E9DFFF', () => '<circle cx="54" cy="99" r="3.5" fill="#3B2A5C"/><circle cx="66" cy="99" r="3.5" fill="#3B2A5C"/><path d="M53 108q7 6 14 0" fill="none" stroke="#3B2A5C" stroke-width="2.5" stroke-linecap="round"/>', () => '<path d="M46 23Q44 8 60 3q14-2 14 7-8-4-9 2-1 6 9 11z" fill="C"/>', '<path d="M78 122q18 12 32-6-2 26-36 20z" fill="C" opacity=".85"/>'],
    drake: ['Drake', '#2E9E8F', '#F7E7B0', () => '<path d="M50 94h20M48 102h24M50 110h20" stroke="#C9A24B" stroke-width="2.5" stroke-linecap="round"/>', () => '<path d="M40 26L34 5l15 14zM80 26l6-21-15 14z" fill="#FFF3C4" stroke="#C9A227" stroke-width="1.5"/><path d="M53 19l7-11 7 11z" fill="#E8483B"/>', '<path d="M80 122q24 6 30-14" fill="none" stroke="C" stroke-width="8" stroke-linecap="round"/><path d="M103 108l8-12 6 13z" fill="#E8483B"/>'],
    psykisk: ['Psykisk', '#E8679E', '#FFE6F2', () => '<path d="M60 101m-1 0a3 3 0 1 1 3 3a6 6 0 1 1 5-6a10 10 0 1 1-10-9" fill="none" stroke="#A93A72" stroke-width="2.5" stroke-linecap="round"/>', () => `<path d="M60 22V12" stroke="#A93A72" stroke-width="3"/>${star(60, 8, 9, '#FFD23F')}`, '<path d="M80 122q22 6 24-10 0-10-9-8-6 3-1 8" fill="none" stroke="C" stroke-width="6" stroke-linecap="round"/>']
  };

  // Namnen på huvan och dräkten (Eldräkt och Elddräkt är för lika, så El heter Blixt)
  const NAMN = { eld: ['Eldhuva', 'Elddräkt'], vatten: ['Vattenhuva', 'Vattendräkt'], gras: ['Gräshuva', 'Gräsdräkt'], el: ['Blixthuva', 'Blixtdräkt'], is: ['Ishuva', 'Isdräkt'], spoke: ['Spökhuva', 'Spökdräkt'], drake: ['Grön drakhuva', 'Drakdräkt'], psykisk: ['Psykisk huva', 'Psykisk dräkt'] };
  // Huvor som håret får plats i, och saker i handen som ska synas framför långt hår
  const HUVOR = ['typhuva', 'ninja', 'riddar', 'dykare'], FRAM = ['trollstav', 'blommor', 'glass', 'hav', 'gitarr', 'mikrofon', 'nalle', 'lykta'];
  const HATTAR = ['pirat', 'trollkarl', 'typhuva', 'ninja', 'riddar', 'svamp', 'krabba', 'dykare'];
  // Huvud: L.headColor är färgen (kan vara en toning)
  const HEAD = {
    pirat: (c) => `<path d="M18 42Q24 14 60 12q36 2 42 30-20-10-42-10T18 42z" fill="${c}"/><path d="M20 41q18-9 40-9t40 9" fill="none" stroke="#FFE27A" stroke-width="3"/><circle cx="60" cy="21" r="5.5" fill="#fff"/><rect x="56.5" y="24" width="7" height="4.5" rx="1.5" fill="#fff"/><circle cx="58" cy="21" r="1.4" fill="${INK}"/><circle cx="62" cy="21" r="1.4" fill="${INK}"/>`,
    trollkarl: (c) => `<path d="M34 40Q50 22 62 2q6-3 12 4-6-1-6 5 4 18 18 29z" fill="${c}"/><ellipse cx="60" cy="41" rx="42" ry="8" fill="${c}"/><path d="M36 37q24 7 48 0" stroke="#FFE27A" stroke-width="4" fill="none"/>${star(62, 24, 5.5, '#FFE27A')}`,
    typhuva: (c, e) => { const t = TYPER[e] || TYPER.eld; return `<path fill-rule="evenodd" d="M60 17C38 17 27 33 27 54s13 32 33 32 33-11 33-32S82 17 60 17zM60 38c13 0 22 8 22 21S73 80 60 80 38 72 38 59s9-21 22-21z" fill="${c}"/>${t[4]().replace(/"C"/g, `"${c}"`)}`; },
    ninja: (c) => `<path fill-rule="evenodd" d="M60 18C40 18 29 33 29 54s12 30 31 30 31-9 31-30S80 18 60 18zM40 48h40q3 0 3 4v7q0 4-4 4H41q-4 0-4-4v-7q0-4 3-4z" fill="${c}"/><path d="M29 41q31-10 62 0" stroke="#E8483B" stroke-width="6" fill="none"/><path d="M90 40l16-7-4 9 7 6-18-1z" fill="#E8483B"/>`,
    riddar: (c) => `<path fill-rule="evenodd" d="M60 18C39 18 28 32 28 52v24q8 9 32 10 24-1 32-10V52C92 32 81 18 60 18zM39 47h42v18H39z" fill="${c}" stroke="#5C6478" stroke-width="1.5"/><path d="M60 65v20M46 73h7M46 78h7M67 73h7M67 78h7" stroke="#5C6478" stroke-width="2"/><path d="M59 19Q56 2 78 4q12 2 14 12-14-6-24 4z" fill="#E8483B"/>`,
    rosett: (c) => `<path d="M60 26L38 14v24zM60 26l22-12v24z" fill="${c}"/><circle cx="60" cy="26" r="6" fill="${c}" stroke="#fff" stroke-width="2"/>`,
    kattoron: (c) => `<path d="M33 38L31 12l22 14zM87 38l2-26-22 14z" fill="${c}"/><path d="M36 31l-1-12 11 7zM84 31l1-12-11 7z" fill="#FFC2DE"/><path d="M34 40Q60 18 86 40" fill="none" stroke="${c}" stroke-width="5"/>`,
    enhorn: (c) => `<path d="M53 29L62 0l7 28z" fill="${c}" stroke="#fff" stroke-width="1.5"/><path d="M57 20l9 2M59 11l6 2" stroke="#fff" stroke-width="2"/>${flower(46, 31, 4, '#F9A8CE')}${flower(74, 31, 4, '#B9A2F2')}${flower(36, 39, 3.4, '#9FD6F5')}${flower(84, 39, 3.4, '#F9A8CE')}`,
    blomkrans: () => [[33, 42, '#F08CB8'], [40, 33, '#FFFFFF'], [50, 28, '#FFC93C'], [60, 26, '#E8483B'], [70, 28, '#B9A2F2'], [80, 33, '#FFFFFF'], [87, 42, '#F08CB8']].map(([x, y, c]) => flower(x, y, 4.6, c, c === '#FFC93C' ? '#A76B21' : '#FFD456')).join(''),
    tiara: (c) => `<path d="M34 40q26-16 52 0l-3-11-10 4-5-12-8-7-8 7-5 12-10-4z" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><circle cx="60" cy="24" r="3.5" fill="#E8679E"/><circle cx="46" cy="33" r="2.2" fill="#9FE3F5"/><circle cx="74" cy="33" r="2.2" fill="#9FE3F5"/>`,
    horlurar: (c) => `<path d="M32 54Q30 20 60 20t28 34" fill="none" stroke="${c}" stroke-width="6"/><rect x="24" y="46" width="12" height="20" rx="6" fill="${c}"/><rect x="84" y="46" width="12" height="20" rx="6" fill="${c}"/><circle cx="30" cy="56" r="3" fill="#fff"/><circle cx="90" cy="56" r="3" fill="#fff"/>`,
    rymd: (c) => `<circle cx="60" cy="52" r="35" fill="#BFE9FF" opacity=".35"/><circle cx="60" cy="52" r="35" fill="none" stroke="${c}" stroke-width="5"/><path d="M36 40q6-14 18-17" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M90 26l8-12" stroke="${c}" stroke-width="3"/><circle cx="99" cy="12" r="4" fill="#E8483B"/>`,
    svamp: (c) => `<path d="M20 44Q20 6 60 6t40 38q-40 12-80 0z" fill="${c}"/><g fill="#fff"><circle cx="44" cy="26" r="6"/><circle cx="68" cy="18" r="5"/><circle cx="82" cy="35" r="5.5"/><circle cx="60" cy="37" r="4"/><circle cx="33" cy="39" r="3.5"/></g>`,
    krabba: (c) => `<path d="M34 34L22 22M86 34l12-12" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M22 24Q10 20 14 6q4 6 8 6 2-6 8-7 4 14-8 19zM98 24q12-4 8-18-4 6-8 6-2-6-8-7-4 14 8 19z" fill="${c}"/><ellipse cx="60" cy="34" rx="33" ry="13" fill="${c}"/><path d="M50 24v-10M70 24v-10" stroke="${c}" stroke-width="4"/><circle cx="50" cy="12" r="5" fill="#fff"/><circle cx="70" cy="12" r="5" fill="#fff"/><circle cx="51" cy="12" r="2.4" fill="${INK}"/><circle cx="69" cy="12" r="2.4" fill="${INK}"/>`,
    dykare: (c) => `<circle cx="60" cy="50" r="37" fill="#9FE0F5" opacity=".3"/><path fill-rule="evenodd" d="M60 12a39 39 0 1 0 0 78 39 39 0 0 0 0-78zM60 34a24 24 0 1 1 0 48 24 24 0 0 1 0-48z" fill="${c}"/><circle cx="60" cy="58" r="24" fill="none" stroke="#8A5F08" stroke-width="3"/><g fill="#8A5F08"><circle cx="60" cy="22" r="2.5"/><circle cx="30" cy="40" r="2.5"/><circle cx="90" cy="40" r="2.5"/><circle cx="27" cy="62" r="2.5"/><circle cx="93" cy="62" r="2.5"/></g><path d="M50 13h20" stroke="#8A5F08" stroke-width="5" stroke-linecap="round"/>`,
    sol: (c) => `<g fill="${c}">${[-70, -47, -24, 0, 24, 47, 70].map((a) => `<path transform="rotate(${a} 60 50)" d="M54 24l6-20 6 20z"/>`).join('')}</g><path d="M33 42q27-20 54 0" fill="none" stroke="#FFF1A8" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="31" r="5" fill="#F2602B" stroke="#fff" stroke-width="1.5"/>`
  };

  // Hår: ger [bakom, framför]. fringe är den vanliga luggen, hat är sant under mössor och hattar.
  const HAIR = {
    hastsvans: (h, fringe, hat) => [`<path d="M60 ${hat ? 30 : 20}c26-14 42 6 38 34-2 16-4 26-12 34 2-20 2-44-14-58z" fill="${h}"/>`, fringe + (hat ? '' : `<rect x="66" y="15" width="12" height="9" rx="4" fill="#F08CB8" transform="rotate(35 72 20)"/>`)],
    bullar: (h, fringe, hat) => [hat ? '' : `<circle cx="38" cy="24" r="11" fill="${h}"/><circle cx="82" cy="24" r="11" fill="${h}"/>`, fringe + (hat ? '' : '<path d="M31 32q8 3 15-2M89 32q-8 3-15-2" stroke="#F08CB8" stroke-width="4" fill="none" stroke-linecap="round"/>')],
    sidflata: (h, fringe) => ['', `${fringe}<g fill="${h}"><ellipse cx="84" cy="66" rx="8" ry="9"/><ellipse cx="86" cy="79" rx="8" ry="8"/><ellipse cx="86" cy="91" rx="7" ry="8"/><ellipse cx="85" cy="102" rx="6" ry="7"/><path d="M79 109h12l-3 12h-6z"/></g><path d="M78 72l8 4 7-4M79 84l7 4 7-4M80 96l6 3 6-3" stroke="#000" opacity=".18" stroke-width="2" fill="none"/><rect x="79" y="106" width="12" height="5" rx="2.5" fill="#2EC4B6"/>`],
    tuppkam: (h, fringe, hat) => ['', hat ? `<path d="M34 46c3-10 13-16 26-16s23 6 26 16c-8-5-16-7-26-7s-18 2-26 7z" fill="${h}" opacity=".6"/>` : `<path d="M35 46c2-11 12-18 25-18s23 7 25 18c-7-6-15-9-25-9s-18 3-25 9z" fill="${h}" opacity=".45"/><path d="M49 40L42 18l8 5 2-17 7 10 6-13 3 15 9-7-3 14 8 0-12 15z" fill="${h}"/>`],
    afro: (h, fringe, hat) => [hat ? `<circle cx="32" cy="56" r="15" fill="${h}"/><circle cx="88" cy="56" r="15" fill="${h}"/>` : `<circle cx="60" cy="42" r="38" fill="${h}"/><circle cx="30" cy="56" r="14" fill="${h}"/><circle cx="90" cy="56" r="14" fill="${h}"/>`, fringe],
    vagor: (h, fringe) => [`<path d="M60 21c-22 0-33 14-33 34 0 10-6 12-5 22s7 9 5 18 6 14 14 14V64h38v45c8 0 16-5 14-14s4-8 5-18-5-12-5-22c0-20-11-34-33-34z" fill="${h}"/>`, `<path d="M32 52c-1-20 12-30 30-30 17 0 28 11 27 28-6-10-14-12-22-11-4-3-6-5-7-9-3 12-16 14-28 22z" fill="${h}"/>`],
    sidlugg: (h) => [`<path d="M30 56c0-22 12-34 30-34s30 12 30 34v8H30z" fill="${h}"/>`, `<path d="M31 60C28 34 42 21 60 21s30 10 30 30c-8-4-13-10-16-16-6 10-22 14-33 15-5 2-8 5-10 10z" fill="${h}"/>`]
  };
  HAIR.superlangt = null; // ritas som 'rakt' i tranare.js

  const ring = (c) => [50, 70].map((x) => `<circle cx="${x}" cy="56" r="4.8" fill="${c}"/><circle cx="${x}" cy="56" r="2.5" fill="${INK}"/><circle cx="${x + 1.6}" cy="54.3" r="1.3" fill="#fff"/>`).join('');
  const dots = `<circle cx="50" cy="56" r="3.5" fill="${INK}"/><circle cx="70" cy="56" r="3.5" fill="${INK}"/>`;
  const EYES = {
    bla: ring('#3D8BEA'), gron: ring('#3FA34D'), brun: ring('#A0622D'), lila: ring('#9B5DE5'), guld: ring('#F2B21B'),
    fransar: `${dots}<path d="M45 53l-4-3M47 51l-3-4M50.5 50l-.5-4M75 53l4-3M73 51l3-4M69.5 50l.5-4" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><circle cx="51.2" cy="54.8" r="1.1" fill="#fff"/><circle cx="71.2" cy="54.8" r="1.1" fill="#fff"/>`,
    glada: `<path d="M44.5 58q5.5-8 11 0M64.5 58q5.5-8 11 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,
    blink: `<circle cx="50" cy="56" r="3.5" fill="${INK}"/><path d="M64.5 57q5.5-5 11 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,
    stjarnor: star(50, 56, 7, '#F2B21B', 'stroke="#A8760B" stroke-width=".8"') + star(70, 56, 7, '#F2B21B', 'stroke="#A8760B" stroke-width=".8"'),
    hjartan: heart(50, 57, 1.25, '#E8483B') + heart(70, 57, 1.25, '#E8483B'),
    katt: [50, 70].map((x) => `<ellipse cx="${x}" cy="56" rx="5.5" ry="4.6" fill="#C8E03A" stroke="${INK}" stroke-width="1"/><ellipse cx="${x}" cy="56" rx="1.3" ry="4" fill="${INK}"/>`).join(''),
    trott: `<path d="M44 55h12M64 55h12" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M46.5 55a3.5 3.5 0 0 0 7 0zM66.5 55a3.5 3.5 0 0 0 7 0z" fill="${INK}"/>`
  };
  const SMINK = {
    fraknar: '<g fill="#A0622D" opacity=".75"><circle cx="42" cy="61" r="1.2"/><circle cx="46" cy="63" r="1.2"/><circle cx="42.5" cy="66" r="1.2"/><circle cx="74" cy="63" r="1.2"/><circle cx="78" cy="61" r="1.2"/><circle cx="77.5" cy="66" r="1.2"/><circle cx="57" cy="61" r="1.1"/><circle cx="63" cy="61" r="1.1"/></g>',
    katt: `<path d="M57 61h6l-3 3.5z" fill="#E8679E"/><path d="M46 63l-13-3M46 66H33M46 69l-12 3M74 63l13-3M74 66h13M74 69l12 3" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
    tiger: '<path d="M34 50l9 3M33 58l8 1M34 66l8-1M86 50l-9 3M87 58l-8 1M86 66l-8-1M60 39v8M54 40l2 6M66 40l-2 6" stroke="#E0701A" stroke-width="3" stroke-linecap="round"/>',
    hjartan: heart(43, 65, 1, '#E8483B') + heart(77, 65, 1, '#E8483B'),
    stjarnor: star(43, 65, 5, '#FFC93C', 'stroke="#C9901A" stroke-width=".7"') + star(77, 65, 5, '#FFC93C', 'stroke="#C9901A" stroke-width=".7"'),
    regnbage: ['#E8483B', '#FFC93C', '#3FA34D', '#3D8BEA'].map((c, i) => `<path d="M${36 + i * 1.6} 69a${7.5 - i * 1.6} ${7.5 - i * 1.6} 0 0 1 ${15 - i * 3.2} 0M${69 + i * 1.6} 69a${7.5 - i * 1.6} ${7.5 - i * 1.6} 0 0 1 ${15 - i * 3.2} 0" stroke="${c}" stroke-width="1.7" fill="none"/>`).join(''),
    fjaril: '<g transform="translate(77 64)"><path d="M0 0C-3-8-10-7-9-1-9 3-3 3 0 0zM0 0c3-8 10-7 9-1C9 3 3 3 0 0z" fill="#7B4FD6"/><path d="M0 0c-6 1-7 7-3 7 2 0 3-3 3-7zM0 0c6 1 7 7 3 7-2 0-3-3-3-7z" fill="#F08CB8"/><path d="M0-3v9" stroke="#1D2342" stroke-width="1.5"/></g>',
    blixt: '<path d="M52 42l-9 13h6l-5 13 13-16h-6l7-10z" fill="#E8483B" stroke="#FFC93C" stroke-width="1.5" stroke-linejoin="round"/>'
  };
  const chain = '<path d="M45 80q15 13 30 0" fill="none" stroke="#D9A520" stroke-width="2"/>';
  const SMYCKE = {
    droppar: drop(33, 68, 0.75, '#3D8BEA') + drop(87, 68, 0.75, '#3D8BEA'),
    orhangen: '<circle cx="33.5" cy="63" r="3" fill="#F2B21B"/><circle cx="86.5" cy="63" r="3" fill="#F2B21B"/><path d="M33.5 66l-3 7h6zM86.5 66l-3 7h6z" fill="#E8679E"/>',
    stjarnhangen: star(33, 67, 5.5, '#F2B21B') + star(87, 67, 5.5, '#F2B21B'),
    hjarta: chain + heart(60, 89, 1.4, '#E8483B'),
    stjarna: chain + star(60, 89, 6, '#F2B21B'),
    parlor: [[45, 80], [49, 83], [54, 86], [60, 87], [66, 86], [71, 83], [75, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.9" fill="#FFF8F0" stroke="#C9B9A6" stroke-width=".8"/>`).join(''),
    armband: ['#E8483B', '#FFC93C', '#2EC4B6'].map((c, i) => `<rect x="24" y="${103 + i * 3}" width="14" height="3" fill="${c}"/><rect x="82" y="${103 + i * 3}" width="14" height="3" fill="${c}"/>`).join(''),
    medalj: '<path d="M46 79l14 16 14-16" fill="none" stroke="#3D8BEA" stroke-width="4"/><circle cx="60" cy="98" r="8" fill="#F2B21B" stroke="#B07F12" stroke-width="1.5"/><path d="M58 94.5l3-1.5v10" stroke="#8A5F08" stroke-width="2.2" fill="none"/>',
    fluga: '<path d="M60 82l-13-7v14zM60 82l13-7v14z" fill="#E8483B"/><circle cx="60" cy="82" r="3.5" fill="#B02A20"/>'
  };
  const sko = (f) => f(49) + f(71);
  const SKOR = {
    sneakers: (c) => sko((x) => `<path d="M${x - 7} 138h14v5q4 1 5 6h-22q0-7 3-11z" fill="${c}"/><rect x="${x - 11}" y="148" width="23" height="4" rx="2" fill="#fff" stroke="#A9B0C3" stroke-width=".8"/><path d="M${x - 3} 141h7M${x - 3} 144h8" stroke="#fff" stroke-width="1.5"/>`),
    lyssko: (c) => sko((x) => `<ellipse cx="${x}" cy="152" rx="15" ry="5" fill="#FFF3A0" opacity=".9"/><path d="M${x - 7} 138h14v5q4 1 5 6h-22q0-7 3-11z" fill="${c}"/><rect x="${x - 11}" y="148" width="23" height="4" rx="2" fill="#FFE94A"/>`) + '<path d="M33 143l-5-3M87 143l5-3M32 149h-6M88 149h6" stroke="#F2C318" stroke-width="2" stroke-linecap="round"/>',
    ballerina: (c) => sko((x) => `<ellipse cx="${x}" cy="149" rx="11" ry="5" fill="${c}"/><path d="M${x} 145l-5-3v6zM${x} 145l5-3v6z" fill="#fff"/>`),
    rull: (c) => sko((x) => `<path d="M${x - 7} 133h14v8q4 1 4 6h-20q0-6 2-7z" fill="${c}"/><rect x="${x - 9}" y="146" width="20" height="3" fill="#5C6478"/><circle cx="${x - 5}" cy="152" r="4" fill="#FFC93C" stroke="${INK}" stroke-width="1"/><circle cx="${x + 7}" cy="152" r="4" fill="#FFC93C" stroke="${INK}" stroke-width="1"/>`),
    cowboy: (c) => sko((x) => `<path d="M${x - 8} 127l8 4 8-4v15q5 2 6 9h-16l-1-3-1 3h-4z" fill="${c}"/>${star(x, 137, 3.5, '#FFE27A')}`),
    kanin: (c) => sko((x) => `<ellipse cx="${x - 4}" cy="139" rx="2.8" ry="7" fill="${c}"/><ellipse cx="${x + 4}" cy="139" rx="2.8" ry="7" fill="${c}"/><ellipse cx="${x}" cy="148" rx="12" ry="6" fill="${c}"/><circle cx="${x - 4}" cy="147" r="1.3" fill="${INK}"/><circle cx="${x + 4}" cy="147" r="1.3" fill="${INK}"/><circle cx="${x}" cy="149.5" r="1.3" fill="#E8483B"/>`),
    blixtstovlar: (c) => `<path d="M40 130h17v20H36q0-8 4-9zM63 130h17v11q4 1 4 9H63z" fill="${c}"/>${bolt(48.5, 139, 0.75)}${bolt(71.5, 139, 0.75)}`
  };
  // Saker i handen. Ritas framför tröjan men bakom huvudet. Handen sitter vid (89, 118).
  const HAND = {
    paraply: (c) => `<path d="M89 126V20" stroke="#6B4423" stroke-width="3" stroke-linecap="round"/><path d="M89 126q0 7 7 6" stroke="#6B4423" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M55 34Q58 4 87 4t32 30q-5-5-11 0-5-5-10 0-5-5-11 0-5-5-11 0-5-5-10 0-6-5-11 0z" fill="${c}"/><path d="M87 5q-10 12-11 28M87 5q10 12 11 28" stroke="#fff" stroke-width="1.5" fill="none" opacity=".6"/>`,
    ballong: (c) => `<path d="M89 118q14-22 14-52" stroke="#8A90A8" stroke-width="1.5" fill="none"/><ellipse cx="103" cy="46" rx="15" ry="19" fill="${c}"/><path d="M100 64h6l-3 5z" fill="${c}"/><ellipse cx="98" cy="39" rx="3.5" ry="6" fill="#fff" opacity=".6"/>`,
    trollstav: () => `<path d="M86 124L104 84" stroke="#8E5A2B" stroke-width="4" stroke-linecap="round"/>${star(106, 79, 11, '#FFC93C', 'stroke="#C9901A" stroke-width="1"')}<circle cx="92" cy="76" r="1.8" fill="#F08CB8"/><circle cx="114" cy="96" r="1.8" fill="#2EC4B6"/><circle cx="101" cy="62" r="1.5" fill="#7B4FD6"/>`,
    blommor: () => `<path d="M88 122L84 96M90 122l4-28M91 122l14-22" stroke="#3FA34D" stroke-width="2.5"/>${flower(83, 93, 5, '#F08CB8')}${flower(95, 88, 5.5, '#FFFFFF')}${flower(107, 97, 5, '#B9A2F2')}`,
    glass: () => '<path d="M84 100h14l-7 24z" fill="#E0A45C"/><path d="M87 104l7 10M95 104l-7 10" stroke="#B9782F" stroke-width="1"/><circle cx="91" cy="97" r="8" fill="#F9A8CE"/><circle cx="91" cy="86" r="7" fill="#FFF6E0"/><circle cx="91" cy="78" r="3" fill="#E8483B"/>',
    hav: () => '<path d="M86 128L104 78" stroke="#8E5A2B" stroke-width="4" stroke-linecap="round"/><path d="M91 72q-6 22 12 28 16-6 15-20z" fill="#E3F6FF" opacity=".75" stroke="#A9C4D6"/><ellipse cx="105" cy="74" rx="15" ry="6" fill="none" stroke="#3D8BEA" stroke-width="3" transform="rotate(14 105 74)"/>',
    gitarr: () => '<g transform="rotate(-38 66 112)"><rect x="82" y="107" width="38" height="6" fill="#6B4423"/><rect x="116" y="105" width="10" height="10" rx="2" fill="#2B2B2B"/><ellipse cx="56" cy="110" rx="14" ry="15" fill="#E8883A"/><ellipse cx="73" cy="110" rx="11" ry="12" fill="#E8883A"/><circle cx="68" cy="110" r="5" fill="#4A2A12"/><path d="M52 109h66M52 111h66" stroke="#FFF6E0" stroke-width=".8"/></g>',
    mikrofon: () => '<path d="M88 122l7-20" stroke="#2B2B2B" stroke-width="6" stroke-linecap="round"/><circle cx="97" cy="96" r="7.5" fill="#A9B0C3" stroke="#5C6478" stroke-width="1.5"/><path d="M107 88q4-3 3-8M105 82v10" stroke="#7B4FD6" stroke-width="2" fill="none"/><circle cx="103.5" cy="92" r="2.5" fill="#7B4FD6"/>',
    nalle: () => '<g fill="#B97C45"><circle cx="86" cy="93" r="4"/><circle cx="100" cy="93" r="4"/><circle cx="93" cy="99" r="9"/><ellipse cx="93" cy="115" rx="9" ry="10"/><circle cx="85" cy="125" r="4.5"/><circle cx="101" cy="125" r="4.5"/></g><ellipse cx="93" cy="102" rx="4" ry="3" fill="#F3DDBF"/><circle cx="90" cy="97" r="1.3" fill="#1D2342"/><circle cx="96" cy="97" r="1.3" fill="#1D2342"/><circle cx="93" cy="101" r="1.3" fill="#1D2342"/>',
    flagga: (c) => `<path d="M88 126L96 66" stroke="#8E5A2B" stroke-width="3" stroke-linecap="round"/><path d="M96 66q6-5 12 0t11 0l-3 18q-5 5-11 0t-12 0z" fill="${c}"/>`,
    lykta: () => '<path d="M89 116v6" stroke="#6B4423" stroke-width="2"/><circle cx="89" cy="132" r="14" fill="#FFE27A" opacity=".45"/><ellipse cx="89" cy="132" rx="9" ry="8" fill="#E8483B"/><path d="M84 125v14M89 124v16M94 125v14" stroke="#FFB057" stroke-width="1.2"/><rect x="85" y="122" width="8" height="3" fill="#C9A227"/><path d="M89 140v7" stroke="#C9A227" stroke-width="2"/>'
  };

  // Kjoldelen av klänningar och kjolar, över benen
  const KJOL = {
    klanning: (c) => `<path d="M39 106h42l14 32q-35 9-70 0z" fill="${c}"/><path d="M26.5 134q33.5 8 67 0" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>`,
    prinsess: (c) => `<path d="M38 104h44c4 14 20 26 22 43q-44 11-88 0c2-17 18-29 22-43z" fill="${c}"/><path d="M60 106q-4 22-14 44M60 106q4 22 14 44" stroke="#fff" stroke-width="2" fill="none" opacity=".4"/><path d="M17 143q7 6 14 2 7 6 14 2 7 6 15 1 8 5 15-1 7 4 14-2 7 4 14-2" fill="none" stroke="#fff" stroke-width="4" opacity=".85"/>`,
    kjol: (c) => `<path d="M41 112h38l10 24q-29 7-58 0z" fill="${c}"/><path d="M50 118l-5 18M60 118v20M70 118l5 18" stroke="#000" stroke-width="1.5" opacity=".15"/>`,
    tutu: (c) => `<path d="M40 112h40l18 12q-6 8-12 5-6 7-13 2-6 6-13 1-7 5-13-1-7 5-13-2-6 3-12-5z" fill="${c}"/><path d="M42 112h36l15 8q-33 12-66 0z" fill="#fff" opacity=".35"/>`,
    langkjol: (c) => `<path d="M41 112h38l12 33q-31 8-62 0z" fill="${c}"/><path d="M31 138q29 7 58 0" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/>`
  };
  const dressed = (L) => L.shirtStyle === 'klanning' || L.shirtStyle === 'prinsess';
  const skinLegs = (s) => `<rect x="44" y="118" width="11" height="30" rx="5" fill="${s}"/><rect x="65" y="118" width="11" height="30" rx="5" fill="${s}"/>`;
  const fullLegs = (c) => `<rect x="42" y="116" width="15" height="32" rx="6" fill="${c}"/><rect x="63" y="116" width="15" height="32" rx="6" fill="${c}"/>`;
  // Benen när plagget är ett av de nya, annars null (då ritar tranare.js som förut)
  const legs = (L) => {
    if (L.shirtStyle === 'drakt') return fullLegs(L.shirt);
    const bare = ['shorts', 'kjol', 'tutu', 'langkjol'].includes(L.pantsStyle);
    if (dressed(L)) return bare ? skinLegs(L.skin) : fullLegs(L.pants);
    if (KJOL[L.pantsStyle]) return skinLegs(L.skin);
    return null;
  };
  const DOTS = { klanning: [[48, 114], [70, 113], [40, 124], [58, 126], [78, 125], [34, 133], [50, 135], [68, 135], [86, 132]], prinsess: [[50, 114], [70, 114], [40, 126], [60, 128], [80, 126], [30, 138], [50, 141], [70, 141], [90, 138]] };
  const motif = { prickar: (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`, blommor: (x, y, i) => flower(x, y, 2.7, ['#FFFFFF', '#FFC93C', '#F08CB8'][i % 3], '#E0701A'), stjarnor: (x, y) => star(x, y, 3.8, '#FFE27A'), hjartan: (x, y) => heart(x, y, 0.75, '#fff') };
  // Kjol under händerna. Mönstret på en klänning fortsätter på kjolen.
  const skirt = (L) => {
    if (dressed(L)) { const m = motif[L.shirtPattern]; return KJOL[L.shirtStyle](L.shirt) + (m ? DOTS[L.shirtStyle].map(([x, y], i) => m(x, y, i)).join('') : ''); }
    return L.shirtStyle !== 'drakt' && KJOL[L.pantsStyle] ? KJOL[L.pantsStyle](L.pants) : '';
  };
  // Det som ligger ovanpå tröjan. Ger undefined om tröjan ska ritas som förut.
  const PATTERN = {
    prickar: () => [[44, 88], [60, 90], [76, 88], [50, 100], [70, 100]].map(([x, y], i) => motif.prickar(x, y, i)).join(''),
    blommor: () => [[44, 90], [60, 94], [76, 90], [50, 103], [71, 103]].map(([x, y], i) => motif.blommor(x, y, i)).join(''),
    stjarnor: () => [[44, 90], [60, 95], [76, 90], [50, 104], [71, 104]].map(([x, y]) => motif.stjarnor(x, y)).join(''),
    hjartan: () => [[44, 90], [60, 95], [76, 90], [50, 105], [71, 105]].map(([x, y]) => motif.hjartan(x, y)).join(''),
    hjarta: () => heart(60, 100, 2.4, '#fff'),
    rutor: () => '<path d="M46 79v45M60 82v42M74 79v45M34 92h52M34 106h52" stroke="#1D2342" stroke-width="4" opacity=".3"/>',
    skjorta: () => '<path d="M60 82v42" stroke="#1D2342" stroke-width="1.5" opacity=".35"/><path d="M50 78l10 8-7 7-7-11zM70 78l-10 8 7 7 7-11z" fill="#fff"/><g fill="#1D2342" opacity=".5"><circle cx="63" cy="98" r="1.5"/><circle cx="63" cy="107" r="1.5"/><circle cx="63" cy="116" r="1.5"/></g>',
    riddar: () => '<path d="M46 86h28v14q-2 12-14 17-12-5-14-17z" fill="#E8483B" stroke="#FFE27A" stroke-width="2"/><path d="M60 88v26M48 98h24" stroke="#FFE27A" stroke-width="3"/>',
    rymd: () => '<rect x="45" y="91" width="30" height="18" rx="4" fill="#C9D3E3"/><circle cx="52" cy="97" r="2.8" fill="#E8483B"/><circle cx="60" cy="97" r="2.8" fill="#FFC93C"/><circle cx="68" cy="97" r="2.8" fill="#3FA34D"/><rect x="50" y="103" width="20" height="3" rx="1.5" fill="#3D8BEA"/>',
    pirat: () => '<path d="M35 92h50M35 102h50M36 112h48" stroke="#fff" stroke-width="5" opacity=".85"/><path d="M34 90q0-12 14-12l6 46H42q-8-2-8-10zM86 90q0-12-14-12l-6 46h12q8-2 8-10z" fill="#1D2342"/>',
    huva: () => '<path d="M46 80q14 12 28 0" fill="none" stroke="#000" stroke-width="5" opacity=".18"/><path d="M53 85v12M67 85v12" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M45 122l4-13h22l4 13z" fill="#000" opacity=".13"/>',
    blixtar: () => bolt(46, 95, 0.9) + bolt(62, 106, 0.9) + bolt(76, 94, 0.9),
    moln: () => [[47, 94, 1], [71, 90, 0.8], [62, 110, 1.1]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-9 4a5 5 0 0 1 2-9 7 7 0 0 1 13-1 5 5 0 0 1 4 10z" fill="#fff"/>`).join(''),
    ingen: () => ''
  };
  const top = (L) => {
    let s;
    if (L.shirtStyle === 'drakt') { const t = TYPER[L.shirtPattern] || TYPER.eld; s = `<ellipse cx="60" cy="102" rx="17" ry="19" fill="${t[2]}"/>${t[3]()}`; }
    else if (PATTERN[L.shirtPattern]) s = PATTERN[L.shirtPattern]();
    if (dressed(L)) s = (s || '') + '<rect x="37" y="105" width="46" height="5" rx="2.5" fill="#fff" opacity=".75"/>';
    return s;
  };
  // Hängselbyxornas bröstlapp, ovanpå tröjan och dess mönster
  const bib = (L) => L.pantsStyle === 'snickar' && !dressed(L) && L.shirtStyle !== 'drakt' ? `<path d="M46 80v16M74 80v16" stroke="${L.pants}" stroke-width="5"/><rect x="43" y="94" width="34" height="30" rx="5" fill="${L.pants}"/><path d="M52 102h16v8q-8 5-16 0z" fill="#000" opacity=".15"/><circle cx="46" cy="97" r="2" fill="#FFE27A"/><circle cx="74" cy="97" r="2" fill="#FFE27A"/>` : '';
  // Svansen på en dräkt och moln på ryggen
  const behind = (L) => L.shirtStyle === 'drakt' ? (TYPER[L.shirtPattern] || TYPER.eld)[5].replace(/"C"/g, `"${L.shirt}"`) : '';
  const BACK = {
    moln: (c) => `<g fill="${c}" stroke="#A9C4E6" stroke-width="1.5"><path d="M38 80h44q16 6 10 20 14 6 6 20 10 10-2 20-10 10-22 3-12 8-26 0-14 6-22-4-12-10-2-20-8-14 6-20-6-14 8-19z"/></g><path d="M28 112q6-6 12-2M84 124q6-6 12-1" stroke="#A9C4E6" stroke-width="2" fill="none"/>`,
    fjaril: (c) => `<g fill="${c}" stroke="#1D2342" stroke-width="2"><path d="M52 98C40 62 4 62 6 86c1 16 22 20 46 14zM68 98c12-36 48-36 46-12-1 16-22 20-46 14z"/><path d="M52 100C30 100 14 118 24 132c10 10 26-6 28-28zM68 100c22 0 38 18 28 32-10 10-26-6-28-28z"/></g><g fill="#fff" opacity=".7"><circle cx="20" cy="84" r="5"/><circle cx="100" cy="84" r="5"/><circle cx="30" cy="124" r="4"/><circle cx="90" cy="124" r="4"/></g>`,
    stjarnkappa: (c) => `<path d="M38 80h44l17 63c-14 7-64 7-78 0z" fill="${c}" stroke="#FFE27A" stroke-width="2.5"/>${[[30, 132, 4], [90, 128, 5], [34, 112, 3], [87, 106, 3.5], [27, 146, 0]].filter(([, , r]) => r).map(([x, y, r]) => star(x, y, r, '#FFE27A')).join('')}<circle cx="14" cy="112" r="2" fill="#FFE27A"/><circle cx="107" cy="100" r="2" fill="#FFE27A"/><circle cx="110" cy="126" r="1.5" fill="#FFE27A"/>`,
    jetpack: (c) => `<path d="M86 128l5 18 5-18zM24 128l5 18 5-18z" fill="#F2602B"/><path d="M88 128l3 10 3-10zM26 128l3 10 3-10z" fill="#FFD23F"/><rect x="20" y="78" width="18" height="50" rx="9" fill="${c}"/><rect x="82" y="78" width="18" height="50" rx="9" fill="${c}"/>`
  };

  // ---------- Saker att köpa ----------
  // cat är fliken i affären. Allt med village 'mode' säljs i Modehuset, som är öppet från början. Det som kostar 0 har alla.
  const I = (id, name, slot, price, set, x) => ({ id: `k-${id}`, name, slot, price, ...(price ? { village: 'mode' } : {}), set, ...x });
  const kl = { cat: 'klanning' };
  const ITEMS = [
    I('kl-rod', 'Prickig klänning', 'shirt', 60, { shirt: '#E8483B', shirtPattern: 'prickar', shirtStyle: 'klanning' }, kl),
    I('kl-gul', 'Solklänning', 'shirt', 50, { shirt: '#FFC93C', shirtPattern: 'ingen', shirtStyle: 'klanning' }, kl),
    I('kl-blom', 'Blomklänning', 'shirt', 70, { shirt: '#5FAE48', shirtPattern: 'blommor', shirtStyle: 'klanning' }, kl),
    I('kl-hjarta', 'Hjärtklänning', 'shirt', 70, { shirt: '#E8679E', shirtPattern: 'hjartan', shirtStyle: 'klanning' }, kl),
    I('kl-stjarn', 'Stjärnklänning', 'shirt', 90, { shirt: '#1D2F6F', shirtPattern: 'stjarnor', shirtStyle: 'klanning' }, kl),
    I('kl-rosa', 'Rosa balklänning', 'shirt', 140, { shirt: '#F08CB8', shirtPattern: 'ingen', shirtStyle: 'prinsess' }, kl),
    I('kl-is', 'Isblå balklänning', 'shirt', 140, { shirt: '#8FD3EE', shirtPattern: 'stjarnor', shirtStyle: 'prinsess' }, kl),
    I('kl-natt', 'Lila balklänning', 'shirt', 160, { shirt: '#7B4FD6', shirtPattern: 'blommor', shirtStyle: 'prinsess' }, kl),

    I('huv-gra', 'Grå huvtröja', 'shirt', 45, { shirt: '#9AA3B5', shirtPattern: 'huva' }),
    I('huv-turkos', 'Turkos huvtröja', 'shirt', 45, { shirt: '#2EC4B6', shirtPattern: 'huva' }),
    I('hjarttroja', 'Hjärttröja', 'shirt', 40, { shirt: '#E8679E', shirtPattern: 'hjarta' }),
    I('rutig', 'Rutig skjorta', 'shirt', 45, { shirt: '#E8483B', shirtPattern: 'rutor' }),
    I('finskjorta', 'Finskjorta', 'shirt', 50, { shirt: '#9FD6F5', shirtPattern: 'skjorta' }),

    I('kjol-bla', 'Blå kjol', 'pants', 35, { pants: '#3D8BEA', pantsStyle: 'kjol' }),
    I('kjol-rod', 'Röd kjol', 'pants', 35, { pants: '#E8483B', pantsStyle: 'kjol' }),
    I('tutu', 'Rosa tyllkjol', 'pants', 60, { pants: '#F08CB8', pantsStyle: 'tutu' }),
    I('langkjol', 'Lång lila kjol', 'pants', 45, { pants: '#7B4FD6', pantsStyle: 'langkjol' }),
    I('snickar', 'Hängselbyxor', 'pants', 55, { pants: '#3D5A8A', pantsStyle: 'snickar' }),

    I('hs-superlangt', 'Jättelångt hår', 'hair', 50, { hairStyle: 'superlangt' }),
    I('hs-hastsvans', 'Hästsvans', 'hair', 40, { hairStyle: 'hastsvans' }),
    I('hs-bullar', 'Två bullar', 'hair', 40, { hairStyle: 'bullar' }),
    I('hs-sidflata', 'Fläta på sidan', 'hair', 50, { hairStyle: 'sidflata' }),
    I('hs-vagor', 'Långa vågor', 'hair', 60, { hairStyle: 'vagor' }),
    I('hs-sidlugg', 'Sidlugg', 'hair', 40, { hairStyle: 'sidlugg' }),
    I('hs-tuppkam', 'Tuppkam', 'hair', 50, { hairStyle: 'tuppkam' }),
    I('hs-afro', 'Stort lockigt hår', 'hair', 50, { hairStyle: 'afro' }),

    I('ogon-bla', 'Blå ögon', 'eyes', 0, { eyes: 'bla' }), I('ogon-gron', 'Gröna ögon', 'eyes', 0, { eyes: 'gron' }), I('ogon-brun', 'Bruna ögon', 'eyes', 0, { eyes: 'brun' }),
    I('ogon-glada', 'Skrattande ögon', 'eyes', 0, { eyes: 'glada' }), I('sm-fraknar', 'Fräknar', 'smink', 0, { smink: 'fraknar' }),
    I('ogon-lila', 'Lila ögon', 'eyes', 25, { eyes: 'lila' }),
    I('ogon-guld', 'Guldögon', 'eyes', 40, { eyes: 'guld' }),
    I('ogon-fransar', 'Långa ögonfransar', 'eyes', 25, { eyes: 'fransar' }),
    I('ogon-blink', 'Blinkande öga', 'eyes', 20, { eyes: 'blink' }),
    I('ogon-trott', 'Sömniga ögon', 'eyes', 20, { eyes: 'trott' }),
    I('ogon-katt', 'Kattögon', 'eyes', 35, { eyes: 'katt' }),
    I('ogon-stjarnor', 'Stjärnögon', 'eyes', 45, { eyes: 'stjarnor' }),
    I('ogon-hjartan', 'Hjärtögon', 'eyes', 45, { eyes: 'hjartan' }),
    I('sm-katt', 'Kattnos och morrhår', 'smink', 30, { smink: 'katt' }),
    I('sm-tiger', 'Tigerränder', 'smink', 30, { smink: 'tiger' }),
    I('sm-hjartan', 'Hjärtan på kinderna', 'smink', 25, { smink: 'hjartan' }),
    I('sm-stjarnor', 'Stjärnor på kinderna', 'smink', 25, { smink: 'stjarnor' }),
    I('sm-regnbage', 'Regnbågskinder', 'smink', 35, { smink: 'regnbage' }),
    I('sm-fjaril', 'Målad fjäril', 'smink', 30, { smink: 'fjaril' }),
    I('sm-blixt', 'Rockblixt', 'smink', 30, { smink: 'blixt' }),

    I('h-rosett', 'Stor rosett', 'head', 40, { head: 'rosett', headColor: '#E8679E' }),
    I('h-katt', 'Kattöron', 'head', 50, { head: 'kattoron', headColor: '#2B2B2B' }),
    I('h-blomkrans', 'Blomsterkrans', 'head', 50, { head: 'blomkrans' }),
    I('h-horlurar', 'Hörlurar', 'head', 60, { head: 'horlurar', headColor: '#2EC4B6' }),
    I('h-tiara', 'Tiara', 'head', 90, { head: 'tiara', headColor: '#F2B21B' }),
    I('h-enhorn', 'Enhörningshorn', 'head', 90, { head: 'enhorn', headColor: '#F2C94C' }),
    I('h-ninja', 'Ninjamask', 'head', 70, { head: 'ninja', headColor: '#2B2B2B' }),

    I('ft-sneakrod', 'Röda gympaskor', 'feet', 30, { feet: 'sneakers', feetColor: '#E8483B' }),
    I('ft-sneakbla', 'Blå gympaskor', 'feet', 30, { feet: 'sneakers', feetColor: '#3D8BEA' }),
    I('ft-ballerina', 'Ballerinaskor', 'feet', 35, { feet: 'ballerina', feetColor: '#E8679E' }),
    I('ft-kanin', 'Kanintofflor', 'feet', 45, { feet: 'kanin', feetColor: '#F9C6DC' }),
    I('ft-cowboy', 'Cowboystövlar', 'feet', 60, { feet: 'cowboy', feetColor: '#8E5A2B' }),
    I('ft-rull', 'Rullskridskor', 'feet', 80, { feet: 'rull', feetColor: '#7B4FD6' }),
    I('ft-lys', 'Skor som lyser', 'feet', 100, { feet: 'lyssko', feetColor: '#2B2B2B' }),

    I('sy-orhangen', 'Örhängen', 'smycke', 35, { smycke: 'orhangen' }),
    I('sy-stjarnhangen', 'Stjärnörhängen', 'smycke', 40, { smycke: 'stjarnhangen' }),
    I('sy-hjarta', 'Hjärthalsband', 'smycke', 45, { smycke: 'hjarta' }),
    I('sy-stjarna', 'Stjärnhalsband', 'smycke', 45, { smycke: 'stjarna' }),
    I('sy-parlor', 'Pärlhalsband', 'smycke', 60, { smycke: 'parlor' }),
    I('sy-armband', 'Vänskapsarmband', 'smycke', 25, { smycke: 'armband' }),
    I('sy-fluga', 'Röd fluga', 'smycke', 30, { smycke: 'fluga' }),
    I('sy-medalj', 'Guldmedalj', 'smycke', 80, { smycke: 'medalj' }),

    I('ha-paraply', 'Paraply', 'hand', 50, { hand: 'paraply', handColor: '#E8483B' }),
    I('ha-ballong', 'Ballong', 'hand', 25, { hand: 'ballong', handColor: '#E8483B' }),
    I('ha-flagga', 'Flagga', 'hand', 25, { hand: 'flagga', handColor: '#FFC93C' }),
    I('ha-trollstav', 'Trollstav', 'hand', 80, { hand: 'trollstav' }),
    I('ha-blommor', 'Blombukett', 'hand', 35, { hand: 'blommor' }),
    I('ha-glass', 'Glass', 'hand', 20, { hand: 'glass' }),
    I('ha-hav', 'Håv', 'hand', 40, { hand: 'hav' }),
    I('ha-mikrofon', 'Mikrofon', 'hand', 50, { hand: 'mikrofon' }),
    I('ha-gitarr', 'Gitarr', 'hand', 120, { hand: 'gitarr' }),
    I('ha-nalle', 'Nalle', 'hand', 40, { hand: 'nalle' }),
    I('ha-lykta', 'Röd papperslykta', 'hand', 45, { hand: 'lykta' }),

    I('ry-fjaril', 'Fjärilsvingar', 'back', 200, { back: '#F28C28', backType: 'fjaril' }),
    I('ry-jetpack', 'Raketryggsäck', 'back', 250, { back: '#C9D3E3', backType: 'jetpack' }),

    I('dr-pirathatt', 'Pirathatt', 'head', 60, { head: 'pirat', headColor: '#2B2B2B' }, { cat: 'drakt' }),
    I('dr-pirat', 'Piratkläder', 'shirt', 80, { shirt: '#E8483B', shirtPattern: 'pirat' }, { cat: 'drakt' }),
    I('dr-trollhatt', 'Trollkarlshatt', 'head', 70, { head: 'trollkarl', headColor: '#7B4FD6' }, { cat: 'drakt' }),
    I('dr-riddarhjalm', 'Riddarhjälm', 'head', 80, { head: 'riddar', headColor: '#B9C1D0' }, { cat: 'drakt' }),
    I('dr-riddare', 'Riddarrustning', 'shirt', 100, { shirt: '#B9C1D0', shirtPattern: 'riddar' }, { cat: 'drakt' }),
    I('dr-rymdhjalm', 'Rymdhjälm', 'head', 90, { head: 'rymd', headColor: '#F2F2F2' }, { cat: 'drakt' }),
    I('dr-rymd', 'Rymddräkt', 'shirt', 110, { shirt: '#F2F2F2', shirtPattern: 'rymd' }, { cat: 'drakt' }),
    ...Object.entries(TYPER).flatMap(([k, t]) => [
      I(`dr-${k}-huva`, NAMN[k][0], 'head', 70, { head: 'typhuva', headColor: t[1], headEmblem: k }, { cat: 'drakt' }),
      I(`dr-${k}`, NAMN[k][1], 'shirt', 120, { shirt: t[1], shirtPattern: k, shirtStyle: 'drakt' }, { cat: 'drakt' })]),

    // Väderboden (village: 'vader' i byn.js). mark = området vars märke man behöver för att saken ska säljas.
    ...[
      ['v-droppar', 'Droppörhängen', 'smycke', 35, { smycke: 'droppar' }, 'pol'],
      ['v-svamphatt', 'Svamphatt', 'head', 60, { head: 'svamp', headColor: '#E8483B' }, 'svamp'],
      ['v-krabbhatt', 'Krabbhatt', 'head', 70, { head: 'krabba', headColor: '#F2602B' }, 'torr'],
      ['v-blixttroja', 'Blixttröja', 'shirt', 55, { shirt: '#4A3FA0', shirtPattern: 'blixtar' }, 'ask'],
      ['v-lavaskor', 'Lavaskor', 'feet', 70, { feet: 'sneakers', feetColor: 'farg:lava' }, 'snovul'],
      ['v-okenkl', 'Ökenklänning', 'shirt', 75, { shirt: '#F2A65A', shirtPattern: 'blommor', shirtStyle: 'klanning' }, 'blom', 'klanning'],
      ['v-okensk', 'Ökenskjorta', 'shirt', 50, { shirt: '#F2A65A', shirtPattern: 'blommor' }, 'blom'],
      ['v-dykarhjalm', 'Gammal dykarhjälm', 'head', 95, { head: 'dykare', headColor: '#D9A520' }, 'korall'],
      ['v-molntroja', 'Molntröja', 'shirt', 60, { shirt: '#7FB6E8', shirtPattern: 'moln' }, 'moln']
    ].map(([id, name, slot, price, set, mark, cat]) => ({ id: `k-${id}`, name, slot, price, village: 'vader', mark, set, ...(cat ? { cat } : {}) })),
    { id: 'r-stjarnkappa', name: 'Stjärnkappan', slot: 'back', price: 0, reward: 'Fånga alla 386 Pokémon', sen: true, set: { back: '#241E4E', backType: 'stjarnkappa' } },
    // Belöningar i Väderlandet: ett visst antal märken där (vader)
    { id: 'r-regnparaply', name: 'Regnbågsparaply', slot: 'hand', price: 0, reward: 'Vinn ett märke i Väderlandet', vader: 1, sen: true, set: { hand: 'paraply', handColor: 'farg:regnbage' } },
    { id: 'r-molnmantel', name: 'Molnmantel', slot: 'back', price: 0, reward: 'Vinn tre märken i Väderlandet', vader: 3, sen: true, set: { back: '#FFFFFF', backType: 'moln' } },
    { id: 'r-blixtstovlar', name: 'Blixtstövlar', slot: 'feet', price: 0, reward: 'Vinn fem märken i Väderlandet', vader: 5, sen: true, set: { feet: 'blixtstovlar', feetColor: '#3B2A8C' } },
    { id: 'r-solkrona', name: 'Solkrona', slot: 'head', price: 0, reward: 'Vinn alla åtta märken i Väderlandet', vader: 8, sen: true, set: { head: 'sol', headColor: '#FFC93C' } }
  ];

  window.Klader = { ITEMS, HATTAR, HUVOR, FRAM, HEAD, HAIR, EYES, SMINK, SMYCKE, SKOR, HAND, BACK, legs, skirt, top, bib, behind };
})();
