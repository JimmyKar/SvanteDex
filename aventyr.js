// Äventyret – Skogen, Stranden, Grottan och Vulkanen. Varje spelare har ett eget äventyr.
// Använder hjälpfunktioner som app.js lägger i window.SD.
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return; // ingen spelare vald än
  const { ME, PR, fmt } = SD;
  const LV = () => PR.textLevel();
  const { BY_ID, TYPES, img, tint, esc, speak, stopSpeaking, I, wordsHtml, shuffle, markSeen, view, toast, heightText, heightCmp, $ } = SD;
  const KEY = PR.key('adventure');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- Attacker och typer ----------
  const MOVE = {
    normal: 'Tackla', fire: 'Eldslunga', water: 'Vattenstråle', grass: 'Bladvirvel', electric: 'Blixt',
    bug: 'Insektsbett', flying: 'Vindpust', poison: 'Giftsprut', ground: 'Jordskalv', rock: 'Stenkast',
    psychic: 'Tankevåg', fighting: 'Karateslag', ice: 'Isvind', ghost: 'Skuggslag', dragon: 'Drakklo',
    fairy: 'Feglitter', steel: 'Stålslag'
  };
  const SUPER = {
    fire: ['grass', 'bug', 'ice', 'steel'], water: ['fire', 'rock', 'ground'], grass: ['water', 'rock', 'ground'],
    electric: ['water', 'flying'], ice: ['grass', 'flying', 'dragon', 'ground'], fighting: ['rock', 'ice', 'steel'],
    poison: ['grass', 'fairy'], ground: ['fire', 'electric', 'rock', 'poison', 'steel'], flying: ['grass', 'bug', 'fighting'],
    psychic: ['fighting', 'poison'], bug: ['grass', 'psychic'], rock: ['fire', 'flying', 'bug', 'ice'],
    ghost: ['psychic', 'ghost'], dragon: ['dragon'], fairy: ['dragon', 'fighting'], steel: ['rock', 'ice', 'fairy']
  };
  const effect = (moveType, targetTypes) => {
    let m = 1;
    for (const t of targetTypes) {
      if (SUPER[moveType] && SUPER[moveType].includes(t)) m *= 2;
      else if (moveType !== 'normal' && SUPER[t] && SUPER[t].includes(moveType)) m *= 0.5;
    }
    return Math.min(2, Math.max(0.5, m));
  };
  const movesFor = (id) => {
    const p = BY_ID.get(id);
    const list = p.types.map((t) => ({ name: MOVE[t], type: t, power: t === 'normal' ? 1 : 1.2 }));
    if (list.length === 1) list.push(p.types[0] === 'normal' ? { name: 'Snabbattack', type: 'normal', power: 1 } : { name: 'Tackla', type: 'normal', power: 1 });
    return list;
  };

  // ---------- Utveckling (nivåer anpassade för SvanteDex, snabbare än i spelen) ----------
  const EVOLVE = {"1":[[2,10]],"2":[[3,20]],"4":[[5,10]],"5":[[6,22]],"7":[[8,10]],"8":[[9,22]],"10":[[11,4]],"11":[[12,6]],"13":[[14,4]],"14":[[15,6]],"16":[[17,11]],"17":[[18,22]],"19":[[20,12]],"21":[[22,12]],"23":[[24,14]],"25":[[26,15]],"27":[[28,14]],"29":[[30,10]],"30":[[31,15]],"32":[[33,10]],"33":[[34,15]],"35":[[36,15]],"37":[[38,15]],"39":[[40,15]],"41":[[42,14]],"43":[[44,13]],"44":[[45,15]],"46":[[47,15]],"48":[[49,19]],"50":[[51,16]],"52":[[53,15]],"54":[[55,20]],"56":[[57,17]],"58":[[59,15]],"60":[[61,16]],"61":[[62,15]],"63":[[64,10]],"64":[[65,15]],"66":[[67,17]],"67":[[68,15]],"69":[[70,13]],"70":[[71,15]],"72":[[73,19]],"74":[[75,16]],"75":[[76,15]],"77":[[78,25]],"79":[[80,15]],"81":[[82,19]],"84":[[85,19]],"86":[[87,21]],"88":[[89,24]],"90":[[91,15]],"92":[[93,16]],"93":[[94,15]],"96":[[97,16]],"98":[[99,17]],"100":[[101,15]],"102":[[103,15]],"104":[[105,17]],"109":[[110,22]],"111":[[112,26]],"116":[[117,20]],"118":[[119,20]],"120":[[121,15]],"129":[[130,12]],"133":[[134,15],[135,15],[136,15]],"138":[[139,25]],"140":[[141,25]],"147":[[148,19]],"148":[[149,34]]};
  // Nästa steg ska alltid komma minst fem nivåer efter det förra.
  for (const list of Object.values(EVOLVE)) for (const [to, lvl] of list) {
    if (EVOLVE[to]) EVOLVE[to] = EVOLVE[to].map(([t, l]) => [t, Math.max(l, lvl + 5)]);
  }

  // ---------- Pokémon i äventyret ----------
  const maxHp = (m) => Math.round(12 + m.lvl * 3 + BY_ID.get(m.id).hp * m.lvl / 40);
  const make = (id, lvl) => { const m = { uid: state ? state.uid++ : 0, id, lvl, xp: 0, hp: 0 }; m.hp = maxHp(m); return m; };
  const atkStat = (m) => { const p = BY_ID.get(m.id); return Math.max(p.atk, p.spa); };
  const defStat = (m) => { const p = BY_ID.get(m.id); return (p.df + p.spd) / 2; };
  const name = (m) => BY_ID.get(m.id).name;
  const xpNeed = (m) => m.lvl * 8;
  const healAll = () => state.team.forEach((m) => { m.hp = maxHp(m); });

  // ---------- Områden ----------
  const LAYOUT_A = [[6, 80], [15, 60], [24, 80], [33, 58], [40, 34], [50, 20], [60, 37], [68, 60], [77, 80], [87, 64], [78, 40], [93, 16]];
  const LAYOUT_B = [[7, 22], [17, 42], [11, 66], [25, 82], [37, 64], [45, 40], [57, 22], [70, 38], [63, 64], [77, 82], [90, 62], [92, 26]];
  const KINDS = ['start', 'grass', 'chest', 'grass', 'trainer', 'grass', 'center', 'grass', 'trainer', 'grass', 'chest', 'leader'];
  const AREAS = [
    { id: 'skog', name: 'Skogen', base: 2, layout: LAYOUT_A, mirror: false, bg: '#D3EDC6', deco: '#B4DE9E', road: '#F3E3B5',
      wildLabel: 'Gräs', wildColor: '#5FAE48', wildIcon: 'leaf',
      wild: [[10, 30], [13, 30], [16, 25], [19, 25], [21, 12], [43, 15], [69, 15], [46, 10], [48, 10], [29, 8], [32, 8], [23, 8], [25, 3], [52, 6], [56, 6]],
      sides: [{ id: 'skog-backen', type: 'spot', from: 1, x: 4, y: 42, label: 'Bäcken', text: 'En liten bäck porlar genom skogen. Där simmar fiskar!' }, { id: 'lotta', from: 3, x: 19, y: 36, who: 'Farmor Lotta' }, { id: 'skog-pika', type: 'trail', from: 5, x: 37, y: 8, prize: [25, 6] }, { id: 'skog-snorlax', type: 'sleeper', from: 7, x: 57, y: 88, prize: [143, 8] },
        { id: 'skog-bikupa', type: 'trail', guide: 'lotta', color: '#E9A23B', from: 9, x: 96, y: 92, prize: [127, 9], label: 'Bikupan', doneLabel: 'Bikupan klar', h1: 'Smyg förbi bikupan', found: 'Klick klick! Något har stora klor …', hello: 'Hej {namn}! Mina bin har fått besök av arga Beedrill. Kan du läsa vägen förbi dem? Det gömmer sig något spännande bakom bikupan.', done: 'Tack {namn}! Nu är bina lugna igen.' }],
      berries: [[2, 31, 92], [6, 57, 52], [9, 96, 80]],
      trainers: [['Tränare Ella', [[19, 6], [21, 6]]], ['Tränare Max', [[16, 7], [13, 7], [10, 8]]]],
      leader: ['Skogsledaren Ida', [[69, 8], [12, 9], [70, 9]]], badge: 'Lövmärket' },
    { id: 'strand', name: 'Stranden', base: 6, layout: LAYOUT_A, mirror: true, bg: '#F6E7B8', deco: '#BFE3F5', road: '#FFF6DC',
      wildLabel: 'Vatten', wildColor: '#3D8BEA', wildIcon: 'drop',
      wild: [[129, 30], [72, 25], [98, 25], [118, 22], [60, 20], [54, 15], [116, 15], [120, 12], [90, 12], [79, 9], [86, 9], [7, 2], [131, 2], [144, 1], [102, 5], [114, 3]],
      sides: [{ id: 'fabbe', type: 'fish', from: 3, x: 82, y: 36 },
        { id: 'strand-slott', type: 'dig', from: 9, x: 6, y: 90, dig: { look: 'fabbe', who: 'Fiskar-Fabbe', thing: 'skatten', title: 'Gräv i sandslottet', choices: [[98, 'Krabby'], [120, 'Staryu']], foundTitle: 'Du hittade ett stort skal!', foundText: 'Två Pokémon gömmer sig i sanden. Vilken vill du ha?', after: 'Den kryper glatt fram ur sanden.', lvl: 12, label: 'Sandslottet', doneLabel: 'Slottet klart', hello: 'Hej {namn}! Jag byggde ett sandslott, och nu prasslar det därinne. Vill du gräva och se vad som gömmer sig?', done: 'Snyggt grävt, {namn}! Sandslottet står kvar.' } },
        { id: 'strand-lapras', type: 'trail', boat: true, from: 7, x: 42, y: 88, prize: [131, 10], h1: 'Båttur med Kapten Sara', ask: 'Vart åker båten?', found: 'Vid ön simmar något stort …' }],
      trainers: [['Tränare Lo', [[129, 10], [118, 10], [72, 11]]], ['Tränare Sam', [[98, 11], [21, 11], [72, 11]]]],
      leader: ['Strandledaren Mira', [[118, 10], [55, 11], [121, 12]]], badge: 'Vågmärket' },
    { id: 'grotta', name: 'Grottan', base: 10, layout: LAYOUT_B, mirror: false, bg: '#DCD5E8', deco: '#C3B8D6', road: '#F0EAF7',
      wildLabel: 'Grotta', wildColor: '#7B6A9E', wildIcon: 'rock',
      wild: [[41, 30], [74, 28], [50, 22], [27, 20], [66, 15], [92, 15], [46, 12], [104, 10], [35, 9], [95, 9], [111, 6], [138, 2], [140, 2], [142, 1]],
      sides: [{ id: 'grotta-sjo', type: 'spot', from: 9, x: 92, y: 96, label: 'Underjordiska sjön', text: 'Djupt inne i grottan ligger en svart, stilla sjö. Vad kan simma där?' }, { id: 'grotta-fossil', type: 'dig', from: 2, x: 6, y: 88 },
        { id: 'grotta-vagn', type: 'race', from: 4, x: 46, y: 95, race: { look: 'stefan', key: 'vagn', title: 'Gruvvagnen med Farfar Stefan', label: 'Gruvvagnen', verb: 'åkte', hello: 'Hej {namn}! Hoppa in i gruvvagnen! Läs namnen snabbt, så rullar vagnen fortare på rälsen.' } },
        { id: 'grotta-clefairy', type: 'trail', crystal: true, from: 6, x: 42, y: 10, prize: [35, 12], h1: 'Följ de glittrande kristallerna!', found: 'Något glittrar i mörkret …' }],
      trainers: [['Tränare Bo', [[41, 17], [74, 17], [50, 18]]], ['Tränare Nils', [[66, 18], [104, 18], [95, 19]]]],
      leader: ['Grottledaren Sten', [[75, 20], [111, 20], [95, 21], [93, 22]]], badge: 'Stenmärket' },
    { id: 'vulkan', name: 'Vulkanen', base: 14, layout: LAYOUT_B, mirror: true, bg: '#F7D2C0', deco: '#EDAE92', road: '#FDEBDF',
      wildLabel: 'Lava', wildColor: '#E8613B', wildIcon: 'flame',
      wild: [[37, 25], [58, 25], [77, 22], [109, 18], [88, 15], [81, 15], [100, 12], [126, 9], [125, 6], [4, 2], [146, 1], [106, 3], [107, 3]],
      sides: [{ id: 'vulkan-kalla', type: 'spring', from: 3, x: 96, y: 91 }, { id: 'vulkan-glod', type: 'quiz', from: 8, x: 48, y: 90 },
        { id: 'vulkan-lava', type: 'trail', guide: 'hannes', color: '#E8613B', from: 5, x: 66, y: 10, prize: [78, 20], label: 'Lavastenarna', doneLabel: 'Över lavan', h1: 'Hoppa över lavan', found: 'Något stampar med glödande hovar …', hello: 'Hej {namn}! Över lavan finns en ovanlig Pokémon. Läs noga vilken sten du ska hoppa på!', done: 'Bra hoppat, {namn}! Du klarade lavan.' }],
      trainers: [['Tränare Kim', [[58, 22], [77, 22], [37, 23]]], ['Tränare Alva', [[126, 23], [110, 23], [88, 24]]]],
      leader: ['Vulkanledaren Saga', [[78, 26], [126, 26], [59, 27], [6, 28]]], badge: 'Eldmärket' },
    { id: 'sno', name: 'Snöberget', base: 18, layout: LAYOUT_A, mirror: false, bg: '#DDEFFA', deco: '#F7FBFF', road: '#FFFFFF', sky: '#CFE6FF',
      wildLabel: 'Snö', wildColor: '#5BA8D9', wildIcon: 'snow',
      wild: [[86, 25], [90, 25], [87, 18], [124, 15], [55, 12], [61, 12], [91, 8], [147, 6], [148, 3], [131, 2], [144, 1], [108, 4], [128, 4]],
      sides: [{ id: 'sno-isfiske', type: 'spot', from: 5, x: 36, y: 10, label: 'Isfisket', text: 'Någon har borrat ett hål i isen. Här kan man isfiska!' }, { id: 'sno-igloo', type: 'collect', quest: 'signe', from: 3, x: 19, y: 36 }, { id: 'sno-pulka', type: 'race', from: 7, x: 57, y: 88 }],
      berries: [[2, 31, 92], [6, 57, 52], [9, 96, 80]],
      trainers: [['Kusin Nanna', [[87, 23], [91, 24], [124, 24]]], ['Tränare Ville', [[55, 25], [148, 25], [61, 26]]]],
      leader: ['Snöledaren Alicia', [[87, 26], [124, 27], [91, 27], [131, 29]]], badge: 'Ismärket' },
    { id: 'himmel', name: 'Himlaskogen', base: 22, layout: LAYOUT_A, mirror: true, bg: '#E6EEFF', deco: '#FFFFFF', road: '#FFF6DC', sky: '#BFD8FF',
      wildLabel: 'Moln', wildColor: '#7F9BE0', wildIcon: 'cloud',
      wild: [[17, 25], [22, 22], [84, 20], [12, 18], [39, 15], [96, 15], [63, 12], [83, 8], [122, 6], [123, 5], [137, 4], [145, 1], [149, 1], [113, 3], [127, 4]],
      sides: [{ id: 'himmel-ballong', type: 'trail', balloon: true, from: 3, x: 82, y: 36, prize: [148, 24], h1: 'Ballongtur med Morfar Anders', ask: 'Vart flyger ballongen?', found: 'Bakom molnet slingrar sig något …' },
        { id: 'himmel-holk', type: 'nest', from: 7, x: 42, y: 88 },
        { id: 'himmel-bro', type: 'trail', guide: 'sara', color: '#E8679E', from: 10, x: 6, y: 40, prize: [137, 26], label: 'Regnbågsbron', doneLabel: 'Bron klar', h1: 'Gå över Regnbågsbron', found: 'Något blinkar längst bort på bron …', hello: 'Ahoj {namn}! Regnbågsbron är hal. Läs vilken färg du ska gå på, så kommer du över!', done: 'Vilken fin promenad på regnbågen, {namn}!' }],
      trainers: [['Tränare Signe', [[17, 32], [39, 33], [12, 33]]], ['Tränare Hedda', [[84, 33], [96, 33], [22, 34]]]],
      leader: ['Himlaledaren Sam', [[18, 33], [122, 33], [123, 34], [65, 35]]], badge: 'Molnmärket' },
    { id: 'spok', name: 'Spökskogen', base: 26, layout: LAYOUT_B, mirror: false, bg: '#4A4470', deco: '#5B5585', road: '#8C84B8', sky: '#2E2A48',
      wildLabel: 'Dimma', wildColor: '#9B7FE6', wildIcon: 'ghost',
      wild: [[92, 24], [41, 20], [48, 18], [44, 15], [104, 14], [47, 12], [93, 10], [42, 10], [49, 8], [97, 8], [105, 5], [115, 4], [94, 1]],
      sides: [{ id: 'spok-hus', type: 'house', from: 2, x: 6, y: 88 }, { id: 'spok-glanta', type: 'trail', guide: 'bu', night: true, color: '#C9B6FF', from: 9, x: 92, y: 96, prize: [36, 30], label: 'Månskensgläntan', doneLabel: 'Gläntan', h1: 'Månskensgläntan', found: 'I gläntan dansar någon i månskenet …', hello: 'Buuu, {namn}! Ikväll lyser månen. Följ med till gläntan, så får du se något fint!', done: 'Visst var dansen vacker, {namn}?' }, { id: 'spok-lykta', type: 'trail', lantern: true, from: 6, x: 42, y: 10, prize: [94, 30], h1: 'Tänd lyktorna med Spöket Bu', ask: 'Vart går du?', found: 'Något skrattar i mörkret …' }],
      trainers: [['Kusin Hugo', [[93, 38], [105, 38], [42, 39]]], ['Kusin Sixten', [[97, 39], [49, 39], [115, 40]]]],
      leader: ['Spökledaren Luna', [[105, 42], [97, 42], [42, 43], [94, 45]]], badge: 'Spökmärket' }
  ];
  const COUNT_WORD = { 4: 'fyra', 5: 'fem', 6: 'sex', 7: 'sju', 8: 'åtta' };
  const allBadges = () => COUNT_WORD[AREAS.length] || String(AREAS.length);
  // Hemligt område under Grottan. Man ramlar ner och måste kämpa sig ut.
  const DEEP_AT = 5; // steget i Grottan där marken rasar
  const DEEP = { id: 'djupet', name: 'Mörka djupet', base: 12, deep: true, mirror: false,
    kinds: ['start', 'grass', 'chest', 'grass', 'trainer', 'center', 'grass', 'boss'],
    layout: [[8, 30], [24, 46], [12, 62], [30, 84], [48, 62], [62, 34], [78, 60], [92, 32]],
    bg: '#2A2340', deco: '#3B3158', road: '#5A4E80', sky: '#3A3060',
    wildLabel: 'Mörker', wildColor: '#5B3E99', wildIcon: 'moon',
    wild: [[41, 22], [92, 20], [50, 14], [42, 12], [104, 10], [95, 8], [93, 6], [132, 3], [105, 3]],
    trainers: [['Grottforskaren Gry', [[74, 15], [42, 15], [104, 16]]]],
    boss: ['Skuggtränaren', [[92, 16], [93, 17], [94, 19]]] };
  // ---------- Sidostigar och hyddor (PLAN.md steg 1) ----------
  const EX = () => { state.extra = state.extra || {}; state.extra.quest = state.extra.quest || {}; return state.extra; };
  const LOTTA_LOOK = { skin: '#F6D2B8', hairStyle: 'knut', hair: '#D5D8E0', head: null, face: 'glasogon', shirt: '#E8679E', pants: '#6B4423', neck: '#5FAE48' };
  const HUT = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>';
  const HUGO_LOOK = { skin: '#F6D2B8', hairStyle: 'spretigt', hair: '#A86B3C', head: 'keps', headColor: '#5FAE48', shirt: '#FFC93C', pants: '#3D5A8A', pantsStyle: 'shorts' };
  const PAWS = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="#7A5A00"><ellipse cx="8" cy="15" rx="3" ry="4"/><ellipse cx="16" cy="9" rx="3" ry="4"/><circle cx="5" cy="10" r="1.3"/><circle cx="8" cy="9" r="1.3"/><circle cx="13" cy="4" r="1.3"/><circle cx="16" cy="3.2" r="1.3"/></svg>';
  // Spår: tre steg med ledtrådar. Texten väljs efter läsnivån. Första svaret är rätt.
  const TRAILS = {
    'skog-pika': [
      { latt: 'Spåren går till ett träd.', mellan: 'De gula spåren går förbi en sten. Sedan går de fram till ett stort träd.', svar: 'De små gula fotspåren slingrar sig förbi en mossig sten. Sedan fortsätter de hela vägen fram till ett stort, gammalt träd.', opts: ['Trädet', 'Stenen', 'Bäcken'] },
      { latt: 'Nu går spåren till en bäck.', mellan: 'Vid trädet svänger spåren. De går ner till en liten bäck.', svar: 'Bakom trädet svänger spåren åt höger. Där hör du vatten porla, för spåren leder ner till en liten bäck.', opts: ['Bäcken', 'Huset', 'Berget'] },
      { latt: 'Spåren slutar vid en buske.', mellan: 'Över bäcken ligger en bro. Efter bron slutar spåren vid en buske.', svar: 'Du går över bäcken på en smal bro. På andra sidan slutar spåren vid en buske som prasslar och gnistrar.', opts: ['Busken', 'Bron', 'Stenen'] }
    ]
  };
  TRAILS['strand-lapras'] = [
    { latt: 'Båten åker till en fyr.', mellan: 'Kapten Sara styr båten ut på havet. Först åker ni till en röd och vit fyr.', svar: 'Kapten Sara vrider på ratten, och båten guppar ut på det blå havet. Först seglar ni fram till en hög fyr med röda och vita ränder.', opts: ['Fyren', 'Bron', 'Skogen'] },
    { latt: 'Sedan ser du en ö.', mellan: 'Efter fyren ser du en liten ö med palmer. Dit åker ni!', svar: 'När fyren är bakom er dyker en liten ö upp långt bort. Den har vit sand och tre gröna palmer, och dit styr Kapten Sara.', opts: ['Ön', 'Fyren', 'Molnet'] }
  ];
  TRAILS['grotta-clefairy'] = [
    { latt: 'Kristallerna lyser vid en sjö.', mellan: 'Det glittrar i mörkret. Kristallerna leder ner till en mörk sjö.', svar: 'I mörkret glittrar små lila kristaller. De bildar en stig som leder ner till en stilla, svart sjö.', opts: ['Sjön', 'Stegen', 'Tunneln'] },
    { latt: 'Nu går du in i en tunnel.', mellan: 'Vid sjön finns en smal tunnel. Kristallerna lyser där inne.', svar: 'Bredvid sjön öppnar sig en smal tunnel. Längst in lyser kristallerna starkare än någonsin.', opts: ['Tunneln', 'Sjön', 'Berget'] },
    { latt: 'I slutet finns en stor sten.', mellan: 'Tunneln slutar vid en stor rund sten som lyser som månen.', svar: 'Tunneln slutar i en rund grotta. Mitt i den ligger en stor sten som skimrar som månen.', opts: ['Stenen', 'Tunneln', 'Sjön'] }
  ];
  const SIXTEN_LOOK = { skin: '#FBE0CC', hairStyle: 'kort', hair: '#F3D27C', head: 'hjalm', headColor: '#F2C318', shirt: '#E8483B', pants: '#1D2342' };
  const CRYSTAL = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="#C9B6FF" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2l5 6-5 14-5-14z"/><path d="M7 8h10" fill="none"/></svg>';
  TRAILS['himmel-ballong'] = [
    { latt: 'Ballongen flyger till ett moln.', mellan: 'Morfar tänder elden, och ballongen stiger. Den flyger mot ett stort, vitt moln.', svar: 'Morfar Anders tänder brännaren, och den randiga ballongen stiger mot himlen. Först flyger ni rakt mot ett stort, mjukt moln.', opts: ['Molnet', 'Berget', 'Sjön'] },
    { latt: 'Nu flyger ni till en regnbåge.', mellan: 'Efter molnet syns en regnbåge. Morfar styr ballongen dit.', svar: 'När ni kommer ut ur molnet glittrar en stor regnbåge framför er. Morfar ler och styr ballongen rakt mot den.', opts: ['Regnbågen', 'Molnet', 'Tornet'] },
    { latt: 'Sist kommer ni till ett torn.', mellan: 'Bakom regnbågen står ett högt torn av moln. Där landar ni.', svar: 'Bakom regnbågen reser sig ett högt torn av moln. Morfar sänker ballongen försiktigt och landar på toppen.', opts: ['Tornet', 'Regnbågen', 'Bron'] }
  ];
  const BALLOON = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M12 2a7 7 0 0 0-7 7c0 4 4 7 5 8h4c1-1 5-4 5-8a7 7 0 0 0-7-7z"/><path d="M10 17l.5 3h3l.5-3M9 3.5c-1 3-1 8 1 13.5M15 3.5c1 3 1 8-1 13.5"/></svg>';
  // Fågelholken: hjälp Pidgey-ungarna hem (PLAN.md steg C2)
  const NANNA_LOOK = { skin: '#FBE0CC', hairStyle: 'tvatofsar', hair: '#E0A43A', head: 'solhatt', headColor: '#F6E7B8', shirt: '#5FAE48', pants: '#6B4423' };
  const NEST = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13c2 6 16 6 18 0z"/><path d="M5 13c1-2 3-1 4-2M19 13c-1-2-3-1-4-2"/><circle cx="12" cy="9" r="3"/></svg>';
  const NEST_COLORS = [['röda', 'rött', '#E8483B'], ['blå', 'blått', '#3D8BEA'], ['gula', 'gult', '#F2C318'], ['gröna', 'grönt', '#5FAE48']];
  const visitNest = async (sd) => {
    const fig = PR.avatar(NANNA_LOOK, 120);
    const done = (EX().trail || {})[sd.id];
    const ans = await modal({ title: 'Kusin Nanna', fig, pic: 16, text: done ? `Hej ${ME.name}! Ungarna mår bra. Vill du hjälpa nya ungar hem?` : `Hej ${ME.name}! Tre små Pidgey-ungar har tappat bort sig. Kan du läsa var de bor och hjälpa dem hem?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag hjälper!', 'yellow']] });
    if (ans !== 'ja') return;
    for (let k = 0; k < 3; k++) {
      const cols = shuffle(NEST_COLORS.slice()).slice(0, LV() === 'latt' ? 2 : 3), [def, ind] = cols[0], other = cols[1][0];
      const clue = { latt: `Ungen bor i det ${def} boet.`, mellan: `Ungen bor i boet som är ${ind}. Det sitter högt upp i trädet.`, svar: `Ungen bor inte i det ${other} boet. Den bor i boet som är ${ind}, högst upp i trädet.` }[LV()] || '';
      for (;;) {
        const pick = await modal({ title: `Unge ${k + 1} av 3`, pic: 16, text: clue, buttons: shuffle(cols.slice()).map(([d, , c]) => [d, `<span class="nest-dot" style="background:${c}"></span>Det ${d} boet`, 'yellow']) });
        if (pick === def) break;
        await modal({ title: 'Pip?', text: 'Där bor inte ungen. Läs en gång till!', buttons: [['ok', 'Okej', 'yellow']] });
      }
      toast('Pip pip! Ungen är hemma.'); speak('Pip pip!');
    }
    if (!done) {
      EX().trail = EX().trail || {}; EX().trail[sd.id] = true;
      state.balls += 3;
      const c = SD.earn(30, 'adv'); save();
      await modal({ title: 'Alla ungar är hemma!', fig, big: true, text: `Tack, ${ME.name}! Pidgey-mamma ger dig 3 stjärnbollar och ${c} mynt.`, buttons: [['ok', 'Pip pip!', 'yellow']] });
    } else await modal({ title: 'Alla ungar är hemma!', fig, text: 'Du är en riktig fågelvän!', buttons: [['ok', 'Pip pip!', 'yellow']] });
    renderMap();
  };
  TRAILS['spok-lykta'] = [
    { latt: 'Tänd lyktan vid grinden.', mellan: 'Spöket Bu viskar: Den första lyktan hänger vid den gamla grinden.', svar: 'Spöket Bu svävar fram och viskar: Den första lyktan hänger vid den gamla, gnisslande grinden. Tänd den, så ser vi vägen!', opts: ['Grinden', 'Brunnen', 'Stubben'] },
    { latt: 'Nu går du till brunnen.', mellan: 'Nästa lykta står vid brunnen. Där plaskar det lite.', svar: 'Ljuset från grinden visar en stig till en gammal brunn. Där står nästa lykta, och nere i vattnet plaskar det lite.', opts: ['Brunnen', 'Grinden', 'Huset'] },
    { latt: 'Sist går du till stubben.', mellan: 'Den sista lyktan står på en stor stubbe. Där är det mörkast.', svar: 'Den sista lyktan står på en stor, mossig stubbe mitt i skogen. Där är det så mörkt att man knappt ser sina egna fötter.', opts: ['Stubben', 'Brunnen', 'Bron'] }
  ];
  const LANTERN = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M9 3h6M12 3v2M7 8a5 3 0 0 1 10 0v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M12 11c1 1.5 1.5 2.5 0 4-1.5-1.5-1-2.5 0-4z" fill="#FFE27A" stroke="none"/></svg>';
  const BU_LOOK = { skin: '#F4F2FA', hairStyle: 'kort', hair: '#F4F2FA', head: null, shirt: '#F4F2FA', pants: '#F4F2FA', back: '#F4F2FA', backType: 'cape' };
  // Det hemsökta huset: Gastly leker kurragömma (PLAN.md steg C3)
  const HOUSE = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-4h4v4M8 12h2M14 12h2"/></svg>';
  const ROOMS = [
    ['Köket', 'Gastly gömmer sig i köket.', 'Det skramlar med kastruller. Gastly gömmer sig där man lagar mat.', 'Det luktar nybakat bröd, och kastrullerna skramlar. Gastly gömmer sig i rummet där man lagar mat.'],
    ['Vinden', 'Gastly gömmer sig på vinden.', 'Golvet knarrar högst upp i huset. Gastly gömmer sig bland gamla lådor där.', 'Det är dammigt och golvet knarrar högst upp under taket. Där, bland gamla lådor, gömmer sig Gastly.'],
    ['Källaren', 'Gastly gömmer sig i källaren.', 'Det är kallt och mörkt längst ner i huset. Där gömmer sig Gastly.', 'Längst ner under huset är det kallt och fuktigt. Gastly gömmer sig där bland syltburkarna.'],
    ['Badrummet', 'Gastly gömmer sig i badrummet.', 'Det droppar från en kran. Gastly gömmer sig där man tvättar sig.', 'Det droppar från kranen och spegeln är immig. Gastly gömmer sig i rummet där man borstar tänderna.']
  ];
  const visitHouse = async (sd) => {
    const fig = PR.avatar(BU_LOOK, 120);
    const done = (EX().trail || {})[sd.id];
    const ans = await modal({ title: 'Det hemsökta huset', pic: 92, text: done ? 'Gastly vill leka kurragömma igen! Vill du leta?' : `Bu! Det är Gastly. Vill du leka kurragömma, ${ME.name}? Läs ledtråden och hitta mig!`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag letar!', 'yellow']] });
    if (ans !== 'ja') return;
    for (let k = 0; k < 3; k++) {
      const rooms = shuffle(ROOMS.slice()).slice(0, LV() === 'latt' ? 2 : 3), room = rooms[0];
      const clue = room[LV() === 'latt' ? 1 : LV() === 'svar' ? 3 : 2];
      for (;;) {
        const pick = await modal({ title: `Leta ${k + 1} av 3`, pic: 92, text: clue, buttons: shuffle(rooms.slice()).map((r) => [r[0], r[0], 'yellow']) });
        if (pick === room[0]) break;
        await modal({ title: 'Tomt!', text: 'Ingen Gastly här. Läs ledtråden igen!', buttons: [['ok', 'Okej', 'yellow']] });
      }
      toast('Hittad! Hihi!'); speak('Hittad! Hihi!');
    }
    if (!done) {
      EX().trail = EX().trail || {}; EX().trail[sd.id] = true; save();
      await modal({ title: 'Du hittade Gastly tre gånger!', pic: 93, big: true, text: 'Gastly ropar på sin stora bror Haunter. Haunter vill följa med dig!', buttons: [['ok', 'Fånga!', 'yellow']] });
      renderWild({ id: 93, lvl: 28, w: 1, sure: true });
      return;
    }
    await modal({ title: 'Hittad!', pic: 92, text: 'Du är bäst på kurragömma!', buttons: [['ok', 'Hihi!', 'yellow']] });
    renderMap();
  };
  TRAILS['skog-bikupa'] = [
    { latt: 'Gå förbi blommorna.', mellan: 'Beedrill vaktar bikupan. Smyg tyst förbi blommorna.', svar: 'Beedrill surrar argt kring bikupan. Smyg i stället tyst förbi de gula blommorna, så märker de ingenting.', opts: ['Blommorna', 'Bikupan', 'Stenen'] },
    { latt: 'Nu går du till trädet.', mellan: 'Bakom blommorna står ett gammalt träd. Gå dit och göm dig.', svar: 'Bakom blommorna står ett gammalt, ihåligt träd. Göm dig bakom stammen tills Beedrill har flugit förbi.', opts: ['Trädet', 'Bikupan', 'Bäcken'] },
    { latt: 'Titta i busken.', mellan: 'Nu hörs ett klickande ljud från busken. Där är något!', svar: 'Plötsligt hörs ett högt klickande ljud från en tät buske. Något med stora klor gömmer sig där.', opts: ['Busken', 'Bikupan', 'Trädet'] }
  ];
  TRAILS['vulkan-lava'] = [
    { latt: 'Hoppa på den platta stenen.', mellan: 'Lavan bubblar. Hoppa bara på stenar som är platta och svala.', svar: 'Lavan bubblar och fräser mellan stenarna. Hoppa bara på den platta stenen, för de andra är vassa eller glödheta.', opts: ['Den platta', 'Den vassa', 'Den heta'] },
    { latt: 'Nu hoppar du på den gråa stenen.', mellan: 'Nästa sten ska vara grå. De röda stenarna är för heta.', svar: 'Nästa hopp är långt. Sikta på den gråa stenen, för de röda glöder fortfarande av värme.', opts: ['Den gråa', 'Den röda', 'Den gula'] },
    { latt: 'Sist hoppar du till gräset.', mellan: 'På andra sidan lavan växer lite grönt gräs. Hoppa dit!', svar: 'På andra sidan lavafloden växer en liten fläck grönt gräs. Där står något och stampar med glödande hovar.', opts: ['Gräset', 'Lavan', 'Röken'] }
  ];
  TRAILS['himmel-bro'] = [
    { latt: 'Gå på den röda färgen.', mellan: 'Bron har sju färger. Börja på den röda färgen längst ut.', svar: 'Regnbågsbron lyser i sju färger. Kapten Sara säger att man alltid ska börja på den röda färgen längst ut.', opts: ['Röd', 'Blå', 'Grön'] },
    { latt: 'Nu går du på den gula.', mellan: 'Efter rött och orange kommer gult. Gå på den gula färgen.', svar: 'Efter röd och orange kommer en solgul rand. Gå försiktigt på den gula färgen, för den är lite hal.', opts: ['Gul', 'Lila', 'Röd'] },
    { latt: 'Sist går du på den lila.', mellan: 'Den sista färgen är lila. Där tar bron slut.', svar: 'Längst bort, där bron tar slut, lyser den lila färgen. Där blinkar något som ser ut som en liten dator.', opts: ['Lila', 'Gul', 'Grön'] }
  ];
  TRAILS['spok-glanta'] = [
    { latt: 'Gå mot månen.', mellan: 'Månen lyser mellan träden. Gå mot ljuset.', svar: 'Fullmånen lyser silvrigt mellan de svarta träden. Följ det mjuka ljuset in i skogen.', opts: ['Månen', 'Brunnen', 'Grinden'] },
    { latt: 'Nu hör du en sång.', mellan: 'Någon sjunger en fin sång. Gå dit där sången hörs.', svar: 'Plötsligt hörs en lågmäld, vacker sång. Gå tyst mot sången, så skräms ingen bort.', opts: ['Sången', 'Vinden', 'Ugglan'] },
    { latt: 'Titta i gläntan!', mellan: 'Framför dig ligger en rund glänta. Där dansar någon!', svar: 'Framför dig öppnar sig en rund glänta i månskenet. Där dansar några rosa Pokémon i en ring.', opts: ['Gläntan', 'Stubben', 'Grinden'] }
  ];
  const SARA_LOOK = { skin: '#B97C55', hairStyle: 'langt', hair: '#2B2B2B', head: 'keps', headColor: '#FFFFFF', headEmblem: 'stjarna', shirt: '#FFFFFF', shirtPattern: 'randbla', pants: '#1D2342' };
  const BOAT = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15h18l-3 5H6z"/><path d="M12 3v12M12 4l6 9h-6"/></svg>';
  const renderTrail = (sd) => {
    stopSpeaking();
    const steps = sd.steps || TRAILS[sd.id];
    let k = 0, busy = false;
    const draw = () => {
      const st = steps[k], text = st[LV()] || st.mellan;
      const opts = shuffle(LV() === 'latt' ? st.opts.slice(0, 2) : st.opts.slice());
      view.innerHTML = `
        <div class="bar"><button type="button" class="btn" id="back">${I.back}Till stigen</button>${pill(`Steg ${k + 1} av ${steps.length}`)}</div>
        <div class="ask trail-ask">
          <h1>${sd.h1 || 'Följ de gula spåren!'}</h1>
          <div class="trail-paws">${(sd.guide ? STAR.replace('#fff', sd.color || '#E9A23B') : sd.lantern ? LANTERN.replace('#fff', '#9B7FE6') : sd.balloon ? BALLOON.replace('#fff', '#E8483B') : sd.boat ? BOAT.replace('#fff', '#3D8BEA') : sd.crystal ? CRYSTAL.replace('#fff', '#7B4FD6') : PAWS).repeat(k + 1)}</div>
          <div class="panel ask-card">
            <div class="ask-top"><span>Läs ledtråden.</span><button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button></div>
            <p class="read-text${LV() === 'latt' ? ' big-read' : ''}">${wordsHtml(text)}</p>
            <p class="ask-q">${sd.ask || 'Vart går du?'}</p>
          </div>
          <div class="ask-opts">${opts.map((o) => `<button type="button" class="pick" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
          <div class="feedback" id="fb" aria-live="polite"></div>
        </div>`;
      const words = [...view.querySelectorAll('.w')];
      const clear = () => words.forEach((w) => w.classList.remove('hl'));
      $('#read', view).addEventListener('click', () => speak(`${text} ${sd.ask || 'Vart går du?'}`, {
        onWord: (ci) => { clear(); let c = null; for (const w of words) if (+w.dataset.i <= ci) c = w; c && c.classList.add('hl'); }, onEnd: clear }));
      words.forEach((w) => w.addEventListener('click', () => { clear(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
      $('#back', view).addEventListener('click', renderMap);
      view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        const fb = $('#fb', view);
        if (!st.rec) { st.rec = true; PR.skillResult('read', b.dataset.o === st.opts[0]); }
        if (b.dataset.o !== st.opts[0]) {
          b.classList.add('wrong'); b.disabled = true;
          fb.className = 'feedback'; const oops = sd.lantern ? 'Där finns ingen lykta. Läs igen!' : sd.boat || sd.balloon ? 'Hoppsan, dit ska vi inte. Läs igen!' : 'Hoppsan, spåren tar slut här. Försök igen!';
          fb.textContent = oops; speak(oops); return;
        }
        busy = true; b.classList.add('right');
        fb.className = 'feedback good'; fb.textContent = sd.lantern ? 'Rätt! Lyktan tänds.' : sd.balloon ? 'Rätt! Ballongen flyger vidare.' : sd.boat ? 'Rätt! Båten åker vidare.' : sd.crystal ? 'Rätt! Kristallerna lyser vidare.' : 'Rätt! Spåren fortsätter.'; speak('Rätt!');
        await wait(reduced() ? 200 : 1100); busy = false;
        if (++k < steps.length) { draw(); return; }
        const [id, lvl] = sd.prize;
        await modal({ title: sd.found || 'Det gnistrar i busken …', text: `Det är ${BY_ID.get(id).name}! Svara rätt, så kan du fånga den.`, pic: id, buttons: [['ok', 'Fånga!', 'yellow']] });
        renderWild({ id, lvl, w: 1, sure: true, done: () => { if (sd.onDone) { sd.onDone(); return; } EX().trail = EX().trail || {}; EX().trail[sd.id] = true; } });
      }));
    };
    draw();
  };
  // Snorlax sover på en sidostig (PLAN.md steg 3). Skogvaktare Olle varnar.
  const OLLE_LOOK = { skin: '#E3B08B', hairStyle: 'kort', hair: '#6B4423', head: 'solhatt', headColor: '#8E6C4A', shirt: '#2F6E22', pants: '#6B4423', back: '#8E6C4A', backType: 'pack' };
  const ZZZ = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h6l-6 7h6M13 4h5l-5 6h5"/></svg>';
  const WAKE = {
    latt: 'Snorlax gillar mat.',
    mellan: 'Snorlax sover nästan hela dagen. Men om någon säger ordet mat, vaknar den direkt!',
    svar: 'Snorlax kan sova i flera dagar, och inte ens åska väcker den. Men om någon viskar ordet mat, slår den upp ögonen direkt!'
  };
  const visitSleeper = async (sd) => {
    const fig = PR.avatar(OLLE_LOOK, 120), [id, lvl] = sd.prize;
    if ((EX().trail || {})[sd.id]) { await modal({ title: 'Skogvaktare Olle', fig, text: `Tack för hjälpen, ${ME.name}! Nu är stigen fri igen.` }); return; }
    const ans = await modal({ title: 'Skogvaktare Olle', fig, text: `Hej ${ME.name}! En jättestor Snorlax sover mitt på stigen. Ingen kommer förbi. Kan du väcka den?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag försöker!', 'yellow']] });
    if (ans !== 'ja') return;
    const opts = LV() === 'latt' ? ['Mat', 'Sång'] : ['Mat', 'Sång', 'Regn'];
    for (;;) {
      const pick = await modal({ title: 'Snorlax sover … Zzz', pic: id, text: WAKE[LV()] || WAKE.mellan, html: '<p class="ask-q">Vad ska du ropa?</p>', buttons: shuffle(opts.slice()).map((o) => [o, o, 'yellow']) });
      if (pick === 'Mat') break;
      await modal({ title: 'Snark …', text: 'Snorlax sover vidare. Läs en gång till och försök igen!', buttons: [['ok', 'Okej', 'yellow']] });
    }
    await modal({ title: 'Snorlax vaknar!', text: 'Den gäspar och sträcker på sig. Svara rätt, så kan du fånga den!', pic: id, buttons: [['ok', 'Fånga!', 'yellow']] });
    renderWild({ id, lvl, w: 1, sure: true, done: () => { EX().trail = EX().trail || {}; EX().trail[sd.id] = true; } });
  };

  // Fiskar-Fabbe och fiskespelet (PLAN.md steg 4)
  const FABBE_LOOK = { skin: '#E3B08B', hairStyle: 'kort', hair: '#D5D8E0', head: 'mossa', headColor: '#E8483B', shirt: '#FFC93C', pants: '#3D5A8A', neck: '#3D8BEA' };
  const ROD = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M4 21L18 4"/><path d="M18 4v11"/><circle cx="18" cy="17" r="2" fill="#E8483B" stroke="#fff"/></svg>';
  // ---------- Fisket (PLAN.md plan 3 och 4) ----------
  // Varje plats har egna fiskar och eget utseende. Allt sparas i state.extra.fish:
  // { n: antal fångade, rod: 'vanligt'|'bra'|'super', book: { id: { c: antal, best: kg } }, record: { id, kg } }
  const FISH_POOLS = {
    skog: [[129, 30], [118, 25], [60, 22], [54, 15], [79, 8], [119, 3], [61, 2]],
    strand: [[129, 25], [72, 22], [118, 20], [116, 15], [120, 12], [98, 12], [90, 10], [86, 8], [73, 4], [121, 2], [131, 1]],
    grotta: [[129, 25], [118, 22], [98, 18], [90, 14], [119, 8], [99, 4], [130, 1]],
    sno: [[86, 25], [90, 22], [129, 18], [87, 8], [91, 5], [131, 2]]
  };
  const FISH_PLACE = { skog: 'Bäcken i Skogen', strand: 'Havet vid Stranden', grotta: 'Underjordiska sjön', sno: 'Isfisket i Snöberget' };
  const RODS = { vanligt: ['Metspö', 1], bra: ['Bra spö', 2], super: ['Superspö', 3] };
  // Kvällsfiske: fler ovanliga fiskar efter klockan 18
  const NIGHT_FISH = { skog: [[119, 8], [61, 6]], strand: [[73, 8], [121, 5], [130, 2]], grotta: [[130, 3], [99, 6]], sno: [[87, 8], [91, 6]] };
  // Fiskar-Fabbes utmaningar: [id, text, mynt, klar?]
  const CHALLENGES = [
    ['tio', 'Fiska upp 10 Pokémon', 10, (f) => f.n >= 10],
    ['tung30', 'Fånga en fisk som väger mer än 30 kg', 20, (f) => !!f.record && f.record.kg > 30],
    ['sju', 'Fånga 7 olika sorters fiskar', 25, (f) => Object.keys(f.book).length >= 7],
    ['alla4', 'Fiska på alla fyra fiskeplatserna', 30, (f) => (f.places || []).length >= 4],
    ['tung100', 'Fånga en fisk som väger mer än 100 kg', 40, (f) => !!f.record && f.record.kg > 100],
    ['gyarados', 'Fånga en Gyarados', 50, (f) => !!f.book[130]]
  ];
  const FISH = () => { const f = EX().fish = EX().fish || { n: 0 }; f.rod = f.rod || 'vanligt'; f.book = f.book || {}; f.places = f.places || []; f.claimed = f.claimed || []; return f; };
  const kgText = (kg) => String(kg).replace('.', ',');
  const fishDone = (id, kg, aid) => {
    const f = FISH(), nm = BY_ID.get(id).name;
    f.n++;
    if (aid && !f.places.includes(aid)) f.places.push(aid);
    const e = f.book[id] = f.book[id] || { c: 0, best: 0 };
    e.c++; if (kg > e.best) e.best = kg;
    let note = `${nm} väger ${kgText(kg)} kg!`;
    if (!f.record || kg > f.record.kg) { if (f.record) note += ' Det är din nya rekordfisk!'; f.record = { id, kg }; }
    const ready = CHALLENGES.filter(([cid, , , ok]) => ok(f) && !f.claimed.includes(cid)).length;
    if (ready) note += ` Du har klarat en utmaning! Hämta mynt i Fiskeboken.`;
    if (f.n >= 25 && f.rod !== 'super') { f.rod = 'super'; note += ' Fiskar-Fabbe skickar dig ett Superspö! Nu nappar ännu fler ovanliga fiskar.'; }
    else if (f.n >= 10 && f.rod === 'vanligt') { f.rod = 'bra'; note += ' Fiskar-Fabbe skickar dig ett Bra spö! Nu nappar fler ovanliga fiskar.'; }
    return note;
  };
  const fishPool = (id) => {
    const mult = RODS[FISH().rod][1];
    const base = (FISH_POOLS[id] || area().wild).concat(isNight() ? (NIGHT_FISH[id] || []) : []);
    return base.map(([fid, w]) => [fid, w <= 8 ? w * mult : w]);
  };
  const renderFish = () => {
    stopSpeaking();
    const aid = FISH_POOLS[area().id] ? area().id : 'strand', f = FISH();
    let phase = 'wait', t = null, hooked = null;
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Till stigen</button>
        <div class="adv-foot-btns"><button type="button" class="btn" id="book">Fiskebok</button>${pill(`${ICON.ball(26)}<span>${state.balls}</span> kvar`)}</div></div>
      <div class="ask">
        <h1>${FISH_PLACE[aid]}</h1>
        <p class="fish-rod">${isNight() ? 'Kvällsfiske, nu nappar andra fiskar · ' : ''}${RODS[f.rod][0]} · ${f.n} fiskar fångade${f.record ? ` · Rekord: ${esc(BY_ID.get(f.record.id).name)} ${kgText(f.record.kg)} kg` : ''}</p>
        <div class="fish-pond t-${aid}">
          <span class="fish-deco"></span>
          <span class="fish-shadow s1"></span><span class="fish-shadow s2"></span><span class="fish-shadow s3"></span>
          <span class="fish-line"></span>
          <span class="fish-hook" id="hook"></span>
          <span class="fish-float" id="float"></span>
          <span class="fish-splash" id="splash"><i></i><i></i><i></i><i></i><i></i><i></i></span>
        </div>
        <p class="lead fish-msg" id="fb">Vänta tills flötet doppar. Tryck då snabbt på Dra upp!</p>
        <button type="button" class="btn yellow big" id="pull">Dra upp!</button>
      </div>`;
    const fl = $('#float', view), fb = $('#fb', view), hook = $('#hook', view);
    const alive = () => view.contains(fl);
    const say = (txt, talk = true) => { fb.textContent = txt; if (talk) speak(txt); };
    const arm = () => {
      phase = 'wait'; fl.classList.remove('dip'); hook.className = 'fish-hook';
      hooked = rollWild(fishPool(aid));
      t = setTimeout(() => {
        if (!alive()) return;
        hook.className = `fish-hook ${hooked.w <= 3 ? 'huge' : hooked.w <= 9 ? 'big' : 'small'} show`;
        if (hooked.w <= 9) say(hooked.w <= 3 ? 'Oj, en jättestor skugga!' : 'En stor skugga simmar fram …', false);
        t = setTimeout(() => {
          if (!alive()) return;
          phase = 'dip'; fl.classList.add('dip');
          t = setTimeout(() => { if (!alive()) return; say('Fisken simmade iväg. Vänta på nästa!'); arm(); }, LV() === 'latt' ? 1900 : 1400);
        }, 900 + Math.random() * 900);
      }, 1200 + Math.random() * 2500);
    };
    $('#back', view).addEventListener('click', () => { clearTimeout(t); renderMap(); });
    $('#book', view).addEventListener('click', () => { clearTimeout(t); renderFishBook(renderFish); });
    $('#pull', view).addEventListener('click', async () => {
      if (phase === 'done') return;
      clearTimeout(t);
      if (phase === 'wait') { say('För tidigt! Vänta tills flötet doppar.'); arm(); return; }
      phase = 'done'; say('Det nappar!');
      $('#splash', view).classList.add('go'); fl.classList.add('up'); hook.classList.remove('show');
      await wait(reduced() ? 200 : 1100);
      if (!alive()) return;
      const p = BY_ID.get(hooked.id), kg = Math.max(0.1, Math.round(p.w * (0.7 + Math.random() * 0.7) * 10) / 10);
      const w = hooked; w.done = () => { w.note = fishDone(w.id, kg, aid); };
      renderWild(w);
    });
    speak('Vänta tills flötet doppar. Tryck då snabbt på Dra upp!');
    arm();
  };
  const renderFishBook = (back) => {
    stopSpeaking();
    const f = FISH();
    const places = Object.keys(FISH_POOLS);
    let rivals = [];
    try {
      rivals = (JSON.parse(localStorage.getItem('svantedex-profiles') || '{}').list || []).map((pr) => {
        let fx = null;
        try { fx = ((JSON.parse(localStorage.getItem(`svantedex-p${pr.id}-adventure`) || 'null') || {}).extra || {}).fish || null; } catch (e) {}
        return { name: pr.name, me: String(pr.id) === String(PR.activeId()), n: fx ? fx.n || 0 : 0, rec: fx && fx.record ? fx.record : null };
      });
    } catch (e) {}
    if (rivals.length < 2) rivals = [];
    const best = rivals.reduce((m, r) => (r.rec && (!m || r.rec.kg > m.rec.kg) ? r : m), null);
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Tillbaka</button>${pill(`${f.n} fiskar`)}</div>
      <div class="quiz fishbook">
        <h1>Fiskebok</h1>
        <p class="lead">${f.record ? `Din rekordfisk: ${esc(BY_ID.get(f.record.id).name)}, ${kgText(f.record.kg)} kg. ` : ''}Du fiskar med: ${RODS[f.rod][0]}.${f.rod === 'vanligt' ? ' Efter 10 fiskar får du ett Bra spö.' : f.rod === 'bra' ? ' Efter 25 fiskar får du ett Superspö.' : ''}</p>
        <h2 class="fb-place">Fiskar-Fabbes utmaningar</h2>
        <div class="fb-ch">${CHALLENGES.map(([cid, txt, coins, ok]) => { const done = f.claimed.includes(cid), ready = ok(f) && !done; return `<div class="fb-ch-row${done ? ' done' : ''}">
          <span>${done ? '✔' : ready ? '★' : '○'}</span><b>${txt}</b>${ready ? `<button type="button" class="btn yellow" data-claim="${cid}">Hämta ${coins} mynt</button>` : `<i>${done ? 'Klar!' : `${coins} mynt`}</i>`}</div>`; }).join('')}</div>
        ${rivals.length ? `<h2 class="fb-place">Fisketävling</h2>
        <div class="fb-ch">${rivals.map((r) => `<div class="fb-ch-row${r.me ? ' me' : ''}"><span>${best && r === best ? '👑' : '🎣'}</span><b>${esc(r.name)}</b><i>${r.rec ? `Rekord: ${esc(BY_ID.get(r.rec.id).name)}, ${kgText(r.rec.kg)} kg · ${r.n} fiskar` : 'Har inte fiskat än'}</i></div>`).join('')}</div>` : ''}
        ${places.map((pl) => `<h2 class="fb-place">${FISH_PLACE[pl]}</h2>
          <div class="fb-grid">${FISH_POOLS[pl].map(([id]) => { const e = f.book[id]; return `<span class="fb-card${e ? '' : ' unknown'}">
            <img src="${img(id)}" alt=""><b>${e ? esc(BY_ID.get(id).name) : '?'}</b><span>${e ? `${e.c} st · störst ${kgText(e.best)} kg` : 'Inte fångad än'}</span></span>`; }).join('')}</div>`).join('')}
      </div>`;
    $('#back', view).addEventListener('click', back || renderMap);
    view.querySelectorAll('[data-claim]').forEach((b) => b.addEventListener('click', () => {
      const ch = CHALLENGES.find((c) => c[0] === b.dataset.claim);
      if (!ch || f.claimed.includes(ch[0]) || !ch[3](f)) return;
      f.claimed.push(ch[0]); save();
      const c = SD.earn(ch[2], 'adv');
      speak(`Bra fiskat! Fiskar-Fabbe ger dig ${c} mynt.`);
      renderFishBook(back);
    }));
  };
  const visitSpot = async (sd) => {
    const n = FISH().n;
    const ans = await modal({ title: sd.label, pic: (FISH_POOLS[area().id] || [[129]])[0][0], text: `${sd.text} Du har fiskat upp ${n} Pokémon totalt.`, buttons: [['nej', 'Inte nu'], ['bok', 'Fiskebok'], ['ja', 'Fiska!', 'yellow']] });
    if (ans === 'ja') renderFish();
    if (ans === 'bok') renderFishBook(renderMap);
  };
  const visitFish = async () => {
    const q = EX().quest.fabbe = EX().quest.fabbe || { rod: false };
    const fig = PR.avatar(FABBE_LOOK, 120);
    if (((EX().fish || {}).n || 0) >= 10 && !q.hat) {
      q.hat = true; save(); PR.checkRewards();
      await modal({ title: 'Fiskar-Fabbe', fig: PR.avatar(PR.wear(ME.look, PR.ITEM['r-fiskehatt']), 130), big: true, text: `Du har fiskat upp tio Pokémon, ${ME.name}! Du är en riktig fiskare. Här får du min fina fiskehatt!`, buttons: [['ok', 'Tack, Fabbe!', 'yellow']] });
    }
    if (!q.rod) {
      q.rod = true; save();
      await modal({ title: 'Fiskar-Fabbe', fig, text: `Hej ${ME.name}! Jag är Fiskar-Fabbe. Här får du låna mitt metspö. Kom hit när du vill fiska!`, buttons: [['ok', 'Tack, Fabbe!', 'yellow']] });
      renderMap();
    }
    const f = FISH();
    const ans = await modal({ title: 'Fiskar-Fabbe', fig, text: f.n ? `Du har fiskat upp ${f.n} Pokémon med ditt ${RODS[f.rod][0].toLowerCase()}. Ska vi fiska i havet?` : 'Vill du fiska? Vänta tills flötet doppar. Tryck då snabbt!', buttons: [['nej', 'Inte nu'], ['bok', 'Fiskebok'], ['ja', 'Fiska!', 'yellow']] });
    if (ans === 'ja') renderFish();
    if (ans === 'bok') renderFishBook(renderMap);
  };

  // Farfar Stefan och fossilerna (PLAN.md steg 6)
  const STEFAN_LOOK = { skin: '#F6D2B8', hairStyle: 'kort', hair: '#D5D8E0', head: 'hjalm', headColor: '#F2C318', face: 'glasogon', shirt: '#3D5A8A', shirtPattern: 'rand', pants: '#6B5A30' };
  const PICK = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L14 10"/><path d="M8 5c5-2 9 0 12 4-4-1-7-1-10 1z"/></svg>';
  const DIG_WORDS = { latt: ['skal', 'sol', 'bil', 'hus'], mellan: ['skal', 'sten', 'sand', 'snö', 'sjö', 'spik'], svar: ['skal', 'skall', 'stal', 'sal', 'skala', 'smal'] };
  const guide = (k) => ({ stefan: ['Farfar Stefan', STEFAN_LOOK], hedda: ['Hedda', HEDDA_LOOK], fabbe: ['Fiskar-Fabbe', FABBE_LOOK], lotta: ['Farmor Lotta', LOTTA_LOOK], hannes: ['Hannes', HANNES_LOOK], sara: ['Kapten Sara', SARA_LOOK], bu: ['Spöket Bu', BU_LOOK] })[k];
  const renderDig = (sd) => {
    const D = Object.assign({ who: 'Farfar Stefan', thing: 'fossilet', title: 'Gräv efter fossiler', choices: [[138, 'Omanyte'], [140, 'Kabuto']], foundTitle: 'Du hittade ett fossil!', foundText: 'Farfar Stefan kan väcka det till liv. Vilken Pokémon vill du ha?', after: 'Farfar Stefan väckte fossilet.', lvl: 12 }, sd.dig || {});
    const Thing = D.thing[0].toUpperCase() + D.thing.slice(1);
    stopSpeaking();
    const words = shuffle(DIG_WORDS[LV()] || DIG_WORDS.mellan);
    const target = words[Math.floor(Math.random() * words.length)];
    const clue = { latt: `Gräv vid ordet ${target}.`, mellan: `${D.who} tror att ${D.thing} ligger under stenen där det står ${target}.`, svar: `${D.who} har läst i sin gamla karta. ${Thing} ska ligga under stenen där det står ${target}. Läs noga, för orden är lika!` }[LV()] || '';
    let busy = false;
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="back">${I.back}Till stigen</button></div>
      <div class="ask">
        <h1>${D.title}</h1>
        <div class="panel ask-card">
          <div class="ask-top"><span>Läs ledtråden.</span><button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button></div>
          <p class="read-text${LV() === 'latt' ? ' big-read' : ''}">${wordsHtml(clue)}</p>
        </div>
        <div class="dig-grid">${words.map((w) => `<button type="button" class="dig-rock" data-w="${esc(w)}"><span>${esc(w)}</span></button>`).join('')}</div>
        <div class="feedback" id="fb" aria-live="polite"></div>
      </div>`;
    const ws = [...view.querySelectorAll('.w')];
    const clear = () => ws.forEach((w) => w.classList.remove('hl'));
    $('#read', view).addEventListener('click', () => speak(clue, { onWord: (ci) => { clear(); let c = null; for (const w of ws) if (+w.dataset.i <= ci) c = w; c && c.classList.add('hl'); }, onEnd: clear }));
    ws.forEach((w) => w.addEventListener('click', () => { clear(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
    $('#back', view).addEventListener('click', renderMap);
    view.querySelectorAll('.dig-rock').forEach((b) => b.addEventListener('click', async () => {
      if (busy || b.classList.contains('gone')) return;
      const fb = $('#fb', view);
      if (!b.closest('.dig-grid').dataset.rec) { b.closest('.dig-grid').dataset.rec = '1'; PR.skillResult('read', b.dataset.w === target); }
      if (b.dataset.w !== target) { b.classList.add('gone'); fb.className = 'feedback'; fb.textContent = 'Bara sten! Läs ledtråden igen.'; speak('Bara sten!'); return; }
      busy = true; b.classList.add('found'); fb.className = 'feedback good'; fb.textContent = 'Något hårt! Ett fossil!'; speak('Ett fossil!');
      await wait(reduced() ? 200 : 1000);
      const html = `<div class="dig-pick">${D.choices.map(([cid]) => `<img src="${img(cid)}" alt="">`).join('')}</div>`;
      const ans = await modal({ title: D.foundTitle, text: D.foundText, html, buttons: D.choices.map(([cid, cn]) => [String(cid), cn, 'yellow']) });
      const id = +ans, m = make(id, D.lvl), toTeam = state.team.length < 6;
      (toTeam ? state.team : state.box).push(m);
      if (!state.caught.includes(id)) state.caught.push(id);
      EX().trail = EX().trail || {}; EX().trail[sd.id] = true;
      markSeen(id); save();
      await modal({ title: `Du fick ${BY_ID.get(id).name}!`, pic: id, big: true, text: `${D.after} ${toTeam ? 'Den är nu med i ditt lag.' : 'Laget är fullt, så den vilar i lådan.'}`, buttons: [['ok', `Tack, ${D.who}!`, 'yellow']] });
      renderMap();
    }));
  };
  const visitDig = async (sd) => {
    if (sd.dig) {
      const [gn, gl] = guide(sd.dig.look), fig = PR.avatar(gl, 120);
      if ((EX().trail || {})[sd.id]) { await modal({ title: gn, fig, text: sd.dig.done.replace('{namn}', ME.name) }); return; }
      const ans = await modal({ title: gn, fig, text: sd.dig.hello.replace('{namn}', ME.name), buttons: [['nej', 'Inte nu'], ['ja', 'Ja, vi gräver!', 'yellow']] });
      if (ans === 'ja') renderDig(sd);
      return;
    }
    const fig = PR.avatar(STEFAN_LOOK, 120);
    if ((EX().trail || {})[sd.id]) { await modal({ title: 'Farfar Stefan', fig, text: `Hej ${ME.name}! Tack för hjälpen med fossilet. Du är en riktig forskare!` }); return; }
    const ans = await modal({ title: 'Farfar Stefan', fig, text: `Hej ${ME.name}! Jag letar efter fossiler från förr i tiden. Vill du hjälpa mig gräva?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, vi gräver!', 'yellow']] });
    if (ans === 'ja') renderDig(sd);
  };

  // Moster Signe och Varma källan (PLAN.md steg 8)
  const SIGNE_LOOK = { skin: '#F6D2B8', hairStyle: 'langlockigt', hair: '#6B4423', head: 'solhatt', headColor: '#F6E7B8', shirt: '#2EC4B6', pants: '#FFFFFF', pantsStyle: 'shorts', face: 'solglas' };
  const STEAM = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M8 3c-2 2 2 3 0 6M12 3c-2 2 2 3 0 6M16 3c-2 2 2 3 0 6"/><path d="M3 15c3 0 3 2 6 2s3-2 6-2 3 2 6 2M5 20h14"/></svg>';
  const visitSpring = async () => {
    const q = EX().quest.signe = EX().quest.signe || { visits: 0 };
    const fig = PR.avatar(SIGNE_LOOK, 120);
    q.visits++; healAll(); save();
    await modal({ title: 'Moster Signe', fig, text: q.visits === 1
      ? `Hej ${ME.name}! Välkommen till Varma källan. Här kan ditt lag bada och bli pigga, helt gratis!`
      : `Hej igen, ${ME.name}! Ditt lag har badat och är pigga nu.`, buttons: [['ok', 'Tack, Moster Signe!', 'yellow']] });
    if (q.visits > 1 && Math.random() < 0.25) {
      const ans = await modal({ title: 'Titta!', text: 'En Eevee badar i den varma källan!', pic: 133, big: true, buttons: [['nej', 'Låt den bada'], ['ja', 'Fånga!', 'yellow']] });
      if (ans === 'ja') { renderWild({ id: 133, lvl: 15, w: 2, sure: true }); return; }
    }
    renderMap();
  };

  // Hannes och typpusslet i Glödhyddan (PLAN.md steg 9)
  const HANNES_LOOK = { skin: '#E3B08B', hairStyle: 'spretigt', hair: '#2B2B2B', head: null, face: 'glasogon', shirt: '#E8613B', shirtPattern: 'flammor', pants: '#2B2B2B' };
  const FLAMEHUT = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M3 12l9-7 9 7"/><path d="M5 11v9h14v-9"/><path d="M12 19c-2 0-3-1.5-3-3 0-2 2-3 2-5 1 1 4 2 4 5 0 1.5-1 3-3 3z" fill="#FFE27A" stroke="none"/></svg>';
  const visitQuiz = async (sd) => {
    const fig = PR.avatar(HANNES_LOOK, 120);
    const solved = (EX().trail || {})[sd.id];
    const ans = await modal({ title: 'Hannes', fig, text: solved ? `Hej ${ME.name}! Vill du lösa typpusslet igen, bara för skojs skull?` : `Hej ${ME.name}! Jag heter Hannes. Kan du lösa mitt pussel om typer? Svara rätt tre gånger, så får du en present!`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag försöker!', 'yellow']] });
    if (ans !== 'ja') return;
    let right = 0, last = null;
    while (right < 3) {
      const rows = TYPE_ROWS.filter((r) => r !== last);
      const row = rows[Math.floor(Math.random() * rows.length)], [a, b] = row;
      last = row;
      const A = TYPES[a][0], B = TYPES[b][0];
      const others = shuffle([...new Set(TYPE_ROWS.map((r) => r[0]))].filter((t) => t !== a && t !== b)).slice(0, LV() === 'latt' ? 1 : 2);
      const hint = { latt: `${A} är bra mot ${B}.`, mellan: `Kom ihåg: ${A} är superbra mot ${B}.`, svar: '' }[LV()] || '';
      const pick = await modal({ title: `Fråga ${right + 1} av 3`, fig, text: `${hint ? hint + ' ' : ''}Vilken typ är superbra mot ${B}?`, buttons: shuffle([a, ...others]).map((t) => [t, TYPES[t][0], 'yellow']) });
      if (pick === a) { right++; toast('Rätt!'); speak('Rätt!'); }
      else await modal({ title: 'Inte riktigt', fig, text: `${A} är superbra mot ${B}. Vi tar en ny fråga!`, buttons: [['ok', 'Okej', 'yellow']] });
    }
    if (!solved) {
      EX().trail = EX().trail || {}; EX().trail[sd.id] = true;
      const c = SD.earn(30, 'adv'); save();
      PR.checkRewards();
      await modal({ title: 'Du löste pusslet!', fig: PR.avatar(PR.wear(ME.look, PR.ITEM['r-glodhatt']), 130), big: true, text: `Hannes ger dig en Glödhatt och ${c} mynt! Titta i garderoben i byn.`, buttons: [['ok', 'Tack, Hannes!', 'yellow']] });
    } else await modal({ title: 'Snyggt!', fig, text: 'Du kan typerna riktigt bra!', buttons: [['ok', 'Tack!', 'yellow']] });
    renderMap();
  };

  // Morfar Anders och Dagens spår (PLAN.md steg 10)
  const ANDERS_LOOK = { skin: '#F6D2B8', hairStyle: 'kort', hair: '#D5D8E0', head: 'keps', headColor: '#3D5A8A', face: 'glasogon', shirt: '#5FAE48', shirtPattern: 'rand', pants: '#6B4423' };
  const DAILY_PLACES = { skog: ['Trädet', 'Stubben', 'Bäcken', 'Busken'], strand: ['Fyren', 'Båten', 'Klippan', 'Snäckan'], grotta: ['Sjön', 'Tunneln', 'Stegen', 'Kristallen'], vulkan: ['Lavan', 'Stenen', 'Röken', 'Bron'], sno: ['Igloon', 'Granen', 'Isen', 'Pulkan'], himmel: ['Molnet', 'Regnbågen', 'Tornet', 'Bron'], spok: ['Lyktan', 'Grinden', 'Brunnen', 'Stubben'] };
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const dailyOpen = (a) => !a.deep && !!DAILY_PLACES[a.id] && !(EX().daily && EX().daily.day === todayStr() && EX().daily.done);
  const startDaily = async () => {
    const a = area(), fig = PR.avatar(ANDERS_LOOK, 120);
    const mew = caughtCount() >= 145 && !state.caught.includes(151);
    const ans = await modal({ title: 'Morfar Anders', fig, text: mew ? `Hej ${ME.name}! Morfar såg något rosa flyga förbi här i ${a.name}. Ska vi följa spåret?` : `Hej ${ME.name}! Det är morfar. Idag har jag gömt ett spår här i ${a.name}. Vill du följa det?`, buttons: [['nej', 'Sen, morfar'], ['ja', 'Ja, morfar!', 'yellow']] });
    if (ans !== 'ja') return;
    const places = shuffle(DAILY_PLACES[a.id].slice());
    const steps = [0, 1, 2].map((i) => {
      const w = places[i], o = places.filter((x) => x !== w), lw = w.toLowerCase(), lo = o[0].toLowerCase();
      return { latt: `Gå till ${lw}.`, mellan: `Morfar Anders har ritat en pil. Den pekar mot ${lw}.`, svar: `På en lapp har Morfar Anders skrivit: Gå inte till ${lo}. Gå till ${lw}!`, opts: [w, ...o.slice(0, 2)] };
    });
    const rare = a.wild.filter(([, w]) => w >= 3 && w <= 9), [id] = mew ? [151] : rare[Math.floor(Math.random() * rare.length)];
    renderTrail({ id: 'daily', steps, prize: [id, mew ? 30 : a.base + 3], h1: 'Morfars spår', found: mew ? 'Något rosa fnissar i luften …' : 'Morfar har gömt en överraskning …', onDone: () => {
      EX().daily = { day: todayStr(), done: true };
      const c = SD.earn(15, 'adv'); toast(`Morfar ger dig ${c} mynt!`);
    } });
  };

  // Snöberget: Igloon med Signe och Pulkabacken med Hedda (PLAN.md steg C1)
  const SIGNEK_LOOK = { skin: '#F6D2B8', hairStyle: 'langt', hair: '#6B4423', head: 'mossa', headColor: '#E8483B', shirt: '#FFFFFF', shirtPattern: 'rand', pants: '#3D5A8A', neck: '#E8483B' };
  const HEDDA_LOOK = { skin: '#FBE0CC', hairStyle: 'tofs', hair: '#C8553D', head: 'mossa', headColor: '#5FAE48', shirt: '#FFC93C', pants: '#1D2342', neck: '#5FAE48' };
  const IGLOO = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1D2342" stroke-width="2" stroke-linejoin="round"><path d="M2 19a10 10 0 0 1 20 0z" fill="#fff"/><path d="M9 19v-4a3 3 0 0 1 6 0v4M5 14h14M8 10h8"/></svg>';
  const SLED = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15h15l3-3"/><path d="M6 15v-4h10v4M3 18h16a2 2 0 0 0 2-2"/></svg>';
  const visitCollect = async () => {
    const q = EX().quest.signe = EX().quest.signe || { got: [], done: false, started: false };
    const fig = PR.avatar(SIGNEK_LOOK, 120), n = q.got.length;
    if (q.done) { await modal({ title: 'Signe', fig, text: `Hej ${ME.name}! Kom in i värmen. Igloon är vår hemliga koja!` }); return; }
    if (!q.started) {
      q.started = true; save();
      await modal({ title: 'Signe', fig, text: `Hej ${ME.name}! Jag bygger en snögubbe men har för lite snö. Kan du hitta tre snöbollar längs stigen?`, buttons: [['ok', 'Ja, det gör jag!', 'yellow']] });
      renderMap(); return;
    }
    if (n < 3) { await modal({ title: 'Signe', fig, text: `Du har hittat ${n} av 3 snöbollar. Titta längs stigen!` }); return; }
    q.done = true; state.potions += 2;
    const c = SD.earn(30, 'adv'); save();
    await modal({ title: 'Tack så mycket!', fig, big: true, text: `Nu blir snögubben klar! Här får du varm choklad, alltså 2 drycker, och ${c} mynt.`, buttons: [['ok', 'Tack, Signe!', 'yellow']] });
    renderMap();
  };
  const renderRace = (sd = {}) => {
    const R = Object.assign({ title: 'Pulkarace med Hedda', key: 'hedda', look: 'hedda', verb: 'åkte' }, sd.race || {});
    stopSpeaking();
    const ROUNDS = 5, start = Date.now();
    const pool = SD.POKEMON.map((p) => p.id).filter((id) => LV() === 'latt' ? BY_ID.get(id).name.length <= 6 : true);
    let k = 0, busy = false;
    const draw = () => {
      const pick = shuffle(pool.slice()).slice(0, LV() === 'latt' ? 2 : 3), target = pick[0], opts = shuffle(pick.slice());
      view.innerHTML = `
        <div class="bar"><button type="button" class="btn" id="back">${I.back}Till stigen</button>${pill(`${k} av ${ROUNDS}`)}</div>
        <div class="ask">
          <h1>${R.title}</h1>
          <div class="race-track"><span class="race-sled" style="left:${4 + k / ROUNDS * 84}%">${SLED.replace('#fff', '#1D2342')}</span><span class="race-goal">Mål</span></div>
          <div class="panel ask-card"><div class="ask-top"><span>Läs namnet och tryck på rätt Pokémon!</span></div>
            <p class="race-word display">${esc(BY_ID.get(target).name)}</p></div>
          <div class="race-opts">${opts.map((id) => `<button type="button" class="race-opt" data-id="${id}" style="background:${tint(BY_ID.get(id).types[0], 30)}"><img src="${img(id)}" alt=""></button>`).join('')}</div>
          <div class="feedback" id="fb" aria-live="polite"></div>
        </div>`;
      $('#back', view).addEventListener('click', renderMap);
      view.querySelectorAll('.race-opt').forEach((b) => b.addEventListener('click', async () => {
        if (busy) return;
        const fb = $('#fb', view);
        if (+b.dataset.id !== target) { b.classList.add('wrong'); fb.className = 'feedback'; fb.textContent = 'Inte den. Läs igen!'; speak('Inte den!'); return; }
        busy = true; b.classList.add('right'); markSeen(target); speak(BY_ID.get(target).name);
        await wait(reduced() ? 150 : 500); busy = false;
        if (++k < ROUNDS) { draw(); return; }
        const secs = Math.round((Date.now() - start) / 1000);
        const q = EX().quest[R.key] = EX().quest[R.key] || { best: 0 };
        const record = !q.best || secs < q.best;
        if (record) q.best = secs;
        const c = SD.earn(record ? 15 : 5, 'adv'); save();
        const again = await modal({ title: 'I mål!', fig: PR.avatar(guide(R.look)[1], 120), big: record, text: `Du ${R.verb} på ${secs} sekunder.${record ? ' Det är ditt nya rekord!' : ` Ditt rekord är ${q.best} sekunder.`} Du fick ${c} mynt.`, buttons: [['igen', 'Åk igen'], ['ok', 'Till stigen', 'yellow']] });
        if (again === 'igen') renderRace(sd); else renderMap();
      }));
    };
    draw();
  };
  const visitRace = async (sd) => {
    if (sd && sd.race) {
      const [gn, gl] = guide(sd.race.look), fig = PR.avatar(gl, 120), q = EX().quest[sd.race.key] || {};
      const ans = await modal({ title: gn, fig, text: q.best ? `Hej ${ME.name}! Ditt rekord är ${q.best} sekunder. Vill du försöka slå det?` : sd.race.hello.replace('{namn}', ME.name), buttons: [['nej', 'Inte nu'], ['ja', 'Ja, kör!', 'yellow']] });
      if (ans === 'ja') renderRace(sd);
      return;
    }
    const fig = PR.avatar(HEDDA_LOOK, 120), q = EX().quest.hedda || {};
    const ans = await modal({ title: 'Hedda', fig, text: q.best ? `Hej ${ME.name}! Ditt rekord i backen är ${q.best} sekunder. Vill du försöka slå det?` : `Hej ${ME.name}! Jag är Hedda. Vill du åka pulka? Läs namnen snabbt, så åker pulkan fortare!`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, vi åker!', 'yellow']] });
    if (ans === 'ja') renderRace();
  };

  const STAR = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M12 2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17l-6 3.4 1.3-6.7-5-4.7 6.8-.8z"/></svg>';
  const visitTrail = async (sd) => {
    if (sd.guide) {
      const [gn, gl] = guide(sd.guide), fig = PR.avatar(gl, 120);
      if (sd.night && !isNight()) { await modal({ title: gn, fig, text: 'Gläntan är bara öppen på kvällen. Kom tillbaka efter klockan sex!' }); return; }
      if ((EX().trail || {})[sd.id]) { await modal({ title: gn, fig, text: sd.done.replace('{namn}', ME.name) }); return; }
      const ans = await modal({ title: gn, fig, text: sd.hello.replace('{namn}', ME.name), buttons: [['nej', 'Inte nu'], ['ja', 'Ja, kom!', 'yellow']] });
      if (ans === 'ja') renderTrail(sd);
      return;
    }
    if (sd.lantern) {
      const fig = PR.avatar(BU_LOOK, 120);
      if ((EX().trail || {})[sd.id]) { await modal({ title: 'Spöket Bu', fig, text: `Buuu! Tack för att du tände lyktorna, ${ME.name}. Nu är skogen mysig.` }); return; }
      const ans = await modal({ title: 'Spöket Bu', fig, text: `Buuu! Var inte rädd, jag är ett snällt spöke. Hjälper du mig att tända lyktorna i skogen?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, Bu!', 'yellow']] });
      if (ans === 'ja') renderTrail(sd);
      return;
    }
    if (sd.balloon) {
      const fig = PR.avatar(ANDERS_LOOK, 120);
      if ((EX().trail || {})[sd.id]) { await modal({ title: 'Morfar Anders', fig, text: `Vilken härlig ballongtur vi hade, ${ME.name}! Ta väl hand om Dragonair.` }); return; }
      const ans = await modal({ title: 'Morfar Anders', fig, text: `Hej ${ME.name}! Morfar har en luftballong. Ska vi flyga upp bland molnen? Du läser vägen!`, buttons: [['nej', 'Sen, morfar'], ['ja', 'Ja, morfar!', 'yellow']] });
      if (ans === 'ja') renderTrail(sd);
      return;
    }
    if (sd.boat) {
      const fig = PR.avatar(SARA_LOOK, 120);
      if ((EX().trail || {})[sd.id]) { await modal({ title: 'Kapten Sara', fig, text: `Ahoj, ${ME.name}! Vilken fin båttur vi hade. Ta väl hand om Lapras!` }); return; }
      const ans = await modal({ title: 'Kapten Sara', fig, text: `Ahoj, ${ME.name}! Jag är Kapten Sara. Vill du åka båt till den lilla ön? Läs vägen åt mig, så styr jag!`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, vi åker!', 'yellow']] });
      if (ans === 'ja') renderTrail(sd);
      return;
    }
    if (sd.crystal) {
      const fig = PR.avatar(SIXTEN_LOOK, 120);
      if ((EX().trail || {})[sd.id]) { await modal({ title: 'Kusin Sixten', fig, text: `Visst var det fint med kristallerna, ${ME.name}? Ta hand om Clefairy!` }); return; }
      const ans = await modal({ title: 'Kusin Sixten', fig, text: `Hej ${ME.name}! Det är jag, Sixten. Jag såg kristaller som glittrar i mörkret. Ska vi följa dem?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, kom!', 'yellow']] });
      if (ans === 'ja') renderTrail(sd);
      return;
    }
    const fig = PR.avatar(HUGO_LOOK, 120);
    if ((EX().trail || {})[sd.id]) { await modal({ title: 'Kusin Hugo', fig, text: `Snyggt jobbat med spåret, ${ME.name}! Du är en riktig spårare.` }); return; }
    const ans = await modal({ title: 'Kusin Hugo', fig, text: `Hej ${ME.name}! Jag såg små gula fotspår här. Vill du följa dem?`, buttons: [['nej', 'Inte nu'], ['ja', 'Ja, kom igen!', 'yellow']] });
    if (ans === 'ja') renderTrail(sd);
  };

  const visitLotta = async () => {
    const q = EX().quest.lotta = EX().quest.lotta || { got: [], done: false, started: false };
    const fig = PR.avatar(LOTTA_LOOK, 120), n = q.got.length;
    if (q.done) { await modal({ title: 'Farmor Lotta', fig, text: `Hej igen, ${ME.name}! Vill du ha en kaka? Kom och hälsa på snart igen!` }); return; }
    if (!q.started) {
      q.started = true; save();
      await modal({ title: 'Farmor Lotta', fig, text: `Hej ${ME.name}! Jag ska baka en paj. Kan du hitta tre bär åt mig? De ligger längs stigen.`, buttons: [['ok', 'Ja, det gör jag!', 'yellow']] });
      renderMap(); return;
    }
    if (n < 3) { await modal({ title: 'Farmor Lotta', fig, text: `Du har hittat ${n} av 3 bär. Titta längs stigen!` }); return; }
    q.done = true; state.potions += 2;
    const c = SD.earn(20, 'adv'); save();
    await modal({ title: 'Tack så mycket!', fig, big: true, text: `Nu kan jag baka min paj! Här får du 2 drycker och ${c} mynt.`, buttons: [['ok', 'Tack, Farmor Lotta!', 'yellow']] });
    renderMap();
  };

  // Safariparken (PLAN.md plan 3 steg 4): inga strider, egna safaribollar.
  const SAFARI = { id: 'safari', name: 'Safariparken', base: 14, safari: true, mirror: false,
    kinds: ['start', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass'],
    layout: [[8, 80], [20, 56], [34, 76], [46, 50], [58, 74], [70, 46], [82, 66], [92, 30]],
    bg: '#F3E6B5', deco: '#E2CC85', road: '#FFF8E2', sky: '#FFE9B0',
    wildLabel: 'Savann', wildColor: '#C89B3C', wildIcon: 'leaf',
    wild: [[128, 18], [84, 18], [111, 15], [115, 12], [102, 12], [123, 10], [127, 10], [29, 10], [32, 10], [30, 6], [33, 6], [49, 8], [113, 5], [147, 2]] };
  const SAFARI_PRICE = 30;
  const AREA = Object.fromEntries([...AREAS, DEEP, SAFARI].map((a) => [a.id, a]));
  // Motståndarnas utseende
  const TRAINER_LOOK = {
    'Tränare Ella': { skin: '#F6D2B8', hairStyle: 'langt', hair: '#E0A43A', head: 'mossa', headColor: '#E8679E', shirt: '#E8679E', pants: '#3D5A8A' },
    'Tränare Max': { skin: '#E3B08B', hairStyle: 'kort', hair: '#6B4423', head: 'keps', headColor: '#3D8BEA', shirt: '#5FAE48', pants: '#1D2342' },
    'Skogsledaren Ida': { skin: '#B97C55', hairStyle: 'langt', hair: '#2B2B2B', head: 'keps', headColor: '#2F6E22', headEmblem: 'blad', shirt: '#5FAE48', shirtPattern: 'stjarna', pants: '#6B4423', back: '#2F6E22', backType: 'cape' },
    'Tränare Lo': { skin: '#FBE0CC', hairStyle: 'tofs', hair: '#C8553D', head: 'solhatt', headColor: '#F6E7B8', shirt: '#2EC4B6', pants: '#2EC4B6', pantsStyle: 'shorts' },
    'Tränare Sam': { skin: '#7A4A2C', hairStyle: 'kort', hair: '#2B2B2B', head: null, face: 'solglas', shirt: '#FFFFFF', shirtPattern: 'randbla', pants: '#3D5A8A', pantsStyle: 'shorts' },
    'Strandledaren Mira': { skin: '#E3B08B', hairStyle: 'lockigt', hair: '#2B2B2B', head: 'harband', headColor: '#2EC4B6', shirt: '#3D8BEA', shirtPattern: 'stjarna', pants: '#1D2342', back: '#3D8BEA', backType: 'cape' },
    'Tränare Bo': { skin: '#F6D2B8', hairStyle: 'kort', hair: '#A86B3C', head: 'hjalm', headColor: '#F2C318', shirt: '#8E6C4A', shirtPattern: 'zigzag', pants: '#6B5A30' },
    'Tränare Nils': { skin: '#E3B08B', hairStyle: 'kort', hair: '#E0A43A', head: 'mossa', headColor: '#7B4FD6', shirt: '#3D8BEA', pants: '#2B2B2B', neck: '#E8483B' },
    'Grottledaren Sten': { skin: '#B97C55', hairStyle: 'kort', hair: '#6B4423', head: 'hjalm', headColor: '#9B7FE6', shirt: '#9B7FE6', shirtPattern: 'stjarna', pants: '#2B2B2B', back: '#7B4FD6', backType: 'cape', face: 'glasogon' },
    'Tränare Kim': { skin: '#FBE0CC', hairStyle: 'kort', hair: '#2B2B2B', head: 'keps', headColor: '#E8613B', headEmblem: 'stjarna', shirt: '#2B2B2B', pants: '#2B2B2B' },
    'Tränare Alva': { skin: '#F6D2B8', hairStyle: 'flator', hair: '#6B4423', head: 'mossa', headColor: '#C0392B', shirt: '#E8483B', shirtPattern: 'flammor', pants: '#1D2342' },
    'Grottforskaren Gry': { skin: '#F6D2B8', hairStyle: 'flator', hair: '#C8553D', head: 'hjalm', headColor: '#F2C318', shirt: '#E9A23B', pants: '#6B5A30', back: '#8E6C4A', backType: 'pack' },
    'Skuggtränaren': { skin: '#E3B08B', hairStyle: 'kort', hair: '#2B2B2B', head: 'mossa', headColor: '#2B2240', face: 'solglas', shirt: '#3B2A5C', shirtPattern: 'stjarna', pants: '#1D1830', back: '#5B3E99', backType: 'cape' },
    'Kusin Nanna': { skin: '#FBE0CC', hairStyle: 'tvatofsar', hair: '#E0A43A', head: 'mossa', headColor: '#E8679E', shirt: '#7B4FD6', pants: '#1D2342', neck: '#E8679E' },
    'Tränare Ville': { skin: '#E3B08B', hairStyle: 'spretigt', hair: '#6B4423', head: 'mossa', headColor: '#3D8BEA', shirt: '#E8483B', shirtPattern: 'zigzag', pants: '#1D2342', neck: '#FFFFFF' },
    'Snöledaren Alicia': { skin: '#F6D2B8', hairStyle: 'langt', hair: '#F3D27C', head: 'krona', headColor: '#BFE3F5', shirt: '#5BA8D9', shirtPattern: 'stjarna', pants: '#FFFFFF', back: '#BFE3F5', backType: 'cape' },
    'Tränare Signe': { skin: '#F6D2B8', hairStyle: 'langt', hair: '#6B4423', head: 'harband', headColor: '#E8679E', shirt: '#FFFFFF', shirtPattern: 'stjarna', pants: '#7B4FD6' },
    'Tränare Hedda': { skin: '#FBE0CC', hairStyle: 'tofs', hair: '#C8553D', head: 'keps', headColor: '#5FAE48', shirt: '#FFC93C', pants: '#1D2342' },
    'Himlaledaren Sam': { skin: '#7A4A2C', hairStyle: 'kort', hair: '#2B2B2B', head: 'keps', headColor: '#FFFFFF', headEmblem: 'stjarna', face: 'solglas', shirt: '#7F9BE0', shirtPattern: 'stjarna', pants: '#FFFFFF', back: '#FFFFFF', backType: 'vingar' },
    'Kusin Hugo': { skin: '#F6D2B8', hairStyle: 'spretigt', hair: '#A86B3C', head: 'keps', headColor: '#5FAE48', shirt: '#2B2B2B', shirtPattern: 'stjarna', pants: '#3D5A8A' },
    'Kusin Sixten': { skin: '#FBE0CC', hairStyle: 'kort', hair: '#F3D27C', head: 'mossa', headColor: '#2B2B2B', shirt: '#E8483B', pants: '#1D2342', neck: '#9B7FE6' },
    'Spökledaren Luna': { skin: '#E8E4F5', hairStyle: 'langt', hair: '#2B2240', head: 'krona', headColor: '#C9B6FF', shirt: '#3B2A5C', shirtPattern: 'stjarna', pants: '#2B2240', back: '#C9B6FF', backType: 'lyscape' },
    'Vulkanledaren Saga': { skin: '#E3B08B', hairStyle: 'langt', hair: '#C8553D', head: 'krona', headColor: '#E5B53A', shirt: '#E8483B', shirtPattern: 'flammor', pants: '#2B2B2B', back: '#C0392B', backType: 'cape' }
  };
  const stopsOf = (a) => {
    let t = 0;
    return (a.kinds || KINDS).map((kind, i) => {
      const [x, y] = a.layout[i];
      const s = { kind, x: a.mirror ? 100 - x : x, y };
      if (kind === 'trainer') { const [who, team] = a.trainers[t++]; s.who = who; s.team = team; }
      if (kind === 'leader') { s.who = a.leader[0]; s.team = a.leader[1]; s.badge = a.badge; }
      if (kind === 'boss') { s.who = a.boss[0]; s.team = a.boss[1]; }
      return s;
    });
  };
  const rarity = (w) => w >= 20 ? ['Vanlig', 1] : w >= 9 ? ['Lite ovanlig', 0.85] : w >= 3 ? ['Ovanlig', 0.65] : ['Supersällsynt', 0.4];

  // ---------- Sparat läge ----------
  const fresh = () => ({ v: 2, uid: 1, team: [], box: [], caught: [], balls: 5, potions: 1, badges: [], area: 'skog', areas: {} });
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { state = null; }
  if (state && state.v === 1) {
    // Flytta över sparat spel från steg 1
    state.areas = { skog: { pos: state.pos || 0, beaten: state.beaten || [], opened: state.opened || [] } };
    state.area = 'skog';
    delete state.pos; delete state.beaten; delete state.opened;
    state.v = 2;
  }
  if (!state || state.v !== 2) state = fresh();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  save();
  const area = () => AREA[state.area] || AREAS[0];
  const prog = () => (state.areas[state.area] = state.areas[state.area] || { pos: 0, beaten: [], opened: [] });
  const unlocked = (a) => { const i = AREAS.indexOf(a); return i === 0 || state.badges.includes(AREAS[i - 1].id); };

  // Kväll (18–06): fler Pokémon som gillar mörker (PLAN.md plan 3 steg 3)
  const isNight = () => { const h = new Date().getHours(); return h >= 18 || h < 6; };
  const NIGHT = [[41, 20], [92, 14], [43, 14], [48, 12], [35, 5], [39, 5]];
  const rollWild = (pool) => {
    const a0 = area();
    const list = pool || (isNight() && !a0.deep && !a0.safari && a0.id !== 'spok' ? a0.wild.concat(NIGHT) : a0.wild), total = list.reduce((s, [, w]) => s + w, 0);
    let r = Math.random() * total, hit = list[0];
    for (const it of list) { r -= it[1]; if (r <= 0) { hit = it; break; } }
    const [id, w] = hit;
    return { id, w, lvl: area().base + Math.floor(prog().pos / 4) + Math.floor(Math.random() * 2) };
  };

  // ---------- Ikoner ----------
  const ICON = {
    ball: (s = 28) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#FFC93C" stroke="#1D2342" stroke-width="1.8"/><path d="M12 6.2l1.7 3.5 3.8.5-2.8 2.7.7 3.8L12 15l-3.4 1.7.7-3.8-2.8-2.7 3.8-.5z" fill="#fff" stroke="#1D2342" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    leaf: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19l8-8"/></svg>`,
    drop: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"><path d="M12 3c3.5 4.5 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.5 6-11z"/></svg>`,
    rock: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"><path d="M4 18l2.5-8L11 6l6 2 3 6-2 4z"/><path d="M11 6l1 6 6 2M6.5 10l5.5 2"/></svg>`,
    flame: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"><path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 0 2 1 3 2 3 0-3-1-6 .5-9z"/></svg>`,
    person: (c, s = 34) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M4 21c1-4.5 4.5-7 8-7s7 2.5 8 7"/></svg>`,
    chest: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="9" width="18" height="11" rx="2"/><path d="M3 13h18M5 9a7 5 0 0 1 14 0"/><rect x="10.5" y="11.5" width="3" height="4" rx="1"/></svg>`,
    heart: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
    crown: (c, s = 40) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"><path d="M3 18l1.5-10 5 4.5L12 5l2.5 7.5 5-4.5L21 18z"/></svg>`,
    flag: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/></svg>`,
    lock: '<svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    check: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    potion: (s = 26) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#1D2342" stroke-width="2" stroke-linejoin="round"><path d="M9 3h6M10 3v5l-4.5 8A3 3 0 0 0 8 21h8a3 3 0 0 0 2.5-5L14 8V3"/><path d="M7 15h10" stroke="#E8483B" stroke-width="3"/></svg>`,
    sword: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 3H21v6.5L9 21.5 2.5 15z"/><path d="M6 12l6 6M4 20l3-3"/></svg>',
    bulb: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" fill="#FFE27A"/></svg>',
    moon: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"><path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/></svg>`,
    ladder: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"><path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8"/></svg>`,
    snow: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>`,
    cloud: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"><path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z"/></svg>`,
    ghost: (c) => `<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"><path d="M5 21V10a7 7 0 0 1 14 0v11l-2.5-2-2.5 2-2-2-2 2-2.5-2z"/><circle cx="9.5" cy="10" r="1" fill="${c}"/><circle cx="14.5" cy="10" r="1" fill="${c}"/></svg>`,
    world: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>'
  };
  const LABEL = { start: 'Start', chest: 'Kista', trainer: 'Tränare', center: 'Center', leader: 'Ledare', boss: 'Utgång' };
  const isFight = (kind) => kind === 'trainer' || kind === 'leader' || kind === 'boss';
  const isBig = (kind) => kind === 'leader' || kind === 'boss' || kind === 'mewtwo';
  const caughtCount = () => new Set(state.caught.filter((id) => id >= 1 && id <= 151)).size;
  const doorOpen = () => state.badges.length >= 5 && !deepInfo().mewtwo;
  const DOOR = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FFE27A" stroke-width="2.2" stroke-linejoin="round"><path d="M6 21V5a6 6 0 0 1 12 0v16z"/><circle cx="14.5" cy="13" r="1.2" fill="#FFE27A"/></svg>';
  const startMewtwo = async () => {
    const ans = await modal({ title: 'Den hemliga dörren', pic: 150, text: 'Bakom dörren lyser två ögon. Det är Mewtwo, den starkaste Pokémon av alla! Vågar du kämpa?', buttons: [['nej', 'Inte nu'], ['ja', 'Ja, jag vågar!', 'yellow']] });
    if (ans === 'ja') startBattle({ kind: 'mewtwo', who: 'Mewtwo', team: [[150, 54]], stopIndex: stopsOf(area()).length - 1 });
  };
  const deepInfo = () => state.deep || {};
  const stopStyle = (kind) => {
    const a = area();
    return {
      start: ['#FFFFFF', '#1D2342', ICON.flag], grass: [a.wildColor, '#FFFFFF', ICON[a.wildIcon]], chest: ['#FFC93C', '#1D2342', ICON.chest],
      trainer: ['#1D2342', '#FFFFFF', (c) => ICON.person(c)], center: ['#FFFFFF', '#E8483B', ICON.heart], leader: ['#7B4FD6', '#FFE27A', (c) => ICON.crown(c)],
      boss: ['#120E1F', '#FFE27A', ICON.ladder]
    }[kind];
  };
  const labelOf = (kind) => kind === 'grass' ? area().wildLabel : LABEL[kind];

  // ---------- Små byggstenar ----------
  const hpBar = (m) => {
    const pct = Math.max(0, Math.round(m.hp / maxHp(m) * 100));
    const col = pct > 50 ? '#3FA34D' : pct > 20 ? '#E9A23B' : '#D9534F';
    return `<span class="hp"><span style="width:${pct}%;background:${col}"></span></span>`;
  };
  const pill = (inner) => `<span class="adv-pill">${inner}</span>`;
  const stats = () => `<div class="adv-stats">
      ${pill(`${ICON.ball(26)}<span>${state.balls}</span>`)}
      ${pill(`${ICON.potion(24)}<span>${state.potions}</span>`)}
      ${pill(`${ICON.crown('#C9A227', 24)}<span>${state.badges.length}/${AREAS.length}</span>`)}
    </div>`;

  // Ruta som visas ovanpå skärmen. Returnerar vilken knapp som trycktes.
  const modal = ({ title, text, pic, fig, html, buttons = [['ok', 'Okej!', 'yellow']], say = true, big = false, cls = '' }) => new Promise((resolve) => {
    const box = document.createElement('div');
    box.className = 'adv-modal';
    box.innerHTML = `<div class="adv-card${big ? ' big' : ''}${cls ? ' ' + cls : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
 ${fig ? `<div class="adv-modal-fig">${fig}</div>` : ''}
        ${pic ? `<div class="adv-modal-pic" style="background:${tint(BY_ID.get(pic).types[0], 30)}"><img src="${img(pic)}" alt=""></div>` : ''}
        <h2>${esc(title)}</h2>
        ${text ? `<p>${esc(text)}</p>` : ''}
        ${html || ''}
        <div class="adv-modal-btns">${buttons.map(([k, label, cls]) => `<button type="button" class="btn ${cls || ''}" data-k="${k}">${label}</button>`).join('')}</div>
      </div>`;
    view.appendChild(box);
    if (say) speak(text ? `${title} ${text}` : title);
    box.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.k.startsWith('#')) { box.remove(); location.hash = b.dataset.k; return; }
      box.remove(); resolve(b.dataset.k);
    }));
    const first = box.querySelector('.btn.yellow') || box.querySelector('.btn');
    if (first) first.focus({ preventScroll: true });
  });

  // ---------- Utveckling ----------
  const evolveCheck = async () => {
    for (const m of [...state.team, ...state.box]) {
      const opts = (EVOLVE[m.id] || []).filter(([, lvl]) => m.lvl >= lvl).map(([to]) => to);
      if (!opts.length) continue;
      const fromName = name(m);
      await modal({ title: `Oj! ${fromName} lyser!`, text: `${fromName} håller på att utvecklas!`, pic: m.id, buttons: [['ok', 'Titta!', 'yellow']] });
      let to = opts[0];
      if (opts.length > 1) {
        const ans = await modal({ title: `Vad ska ${fromName} bli?`, text: 'Du får välja!', buttons: opts.map((o) => [String(o), esc(BY_ID.get(o).name), 'yellow']) });
        to = +ans;
      }
      const before = maxHp(m);
      m.id = to;
      m.hp = Math.min(maxHp(m), m.hp + (maxHp(m) - before));
      if (!state.caught.includes(to)) state.caught.push(to);
      markSeen(to); save();
      await modal({ title: `${fromName} blev ${BY_ID.get(to).name}!`, text: 'Grattis! Den är starkare nu.', pic: to, big: true, buttons: [['ok', 'Hurra!', 'yellow']] });
    }
  };

  // ---------- Välj första Pokémon ----------
  const STARTERS = [[1, 'Lugn och snäll. Ett frö växer på ryggen.'], [4, 'Modig och het. Har en eld på svansen.'], [7, 'Glad och snabb. Gömmer sig i sitt skal.']];
  const renderStart = () => {
    view.innerHTML = `
      <div class="bar"><a class="btn" href="#spel">${I.back}Tillbaka</a></div>
      <div class="quiz">
        <h1>${esc(PR.genitive(ME.name))} äventyr</h1>
        <p class="lead">Välj din första Pokémon, ${esc(ME.name)}! <button type="button" class="btn round" id="sayStart" aria-label="Läs upp">${I.speaker}</button></p>
        <div class="starters">
          ${STARTERS.map(([id, txt]) => { const p = BY_ID.get(id); return `
            <button type="button" class="starter" data-id="${id}">
              <span class="starter-pic" style="background:${tint(p.types[0], 30)}"><img src="${img(id)}" alt=""></span>
              <span class="display">${esc(p.name)}</span>
              <span class="badge" style="background:${tint(p.types[0], 26)}"><span class="dot" style="background:${TYPES[p.types[0]][1]}"></span>${TYPES[p.types[0]][0]}</span>
              <span class="starter-txt">${txt}</span>
            </button>`; }).join('')}
        </div>
      </div>`;
    $('#sayStart', view).addEventListener('click', () => speak('Välj din första Pokémon! Bulbasaur, Charmander eller Squirtle.'));
    view.querySelectorAll('.starter').forEach((b) => b.addEventListener('click', async () => {
      const id = +b.dataset.id, n = BY_ID.get(id).name;
      speak(n);
      const ans = await modal({ title: `Vill du välja ${n}?`, pic: id, buttons: [['nej', 'Nej, vänta'], ['ja', `Ja, ${n}!`, 'yellow']], say: false });
      if (ans !== 'ja') return;
      state = fresh();
      state.team.push(make(id, 5));
      state.caught.push(id);
      save(); markSeen(id);
      await modal({ title: `Du valde ${n}!`, text: 'Nu börjar äventyret i Skogen. Lycka till!', pic: id, buttons: [['ok', 'Kör!', 'yellow']] });
      renderMap();
    }));
  };

  // ---------- Områden ----------
  const renderWorld = () => {
    stopSpeaking();
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="toMap">${I.back}Stigen</button>${stats()}</div>
      <div class="adv-head"><h1>Områden</h1><span>Vinn märket för att öppna nästa</span></div>
      <div class="world">
        ${AREAS.map((a, i) => {
          const open = unlocked(a), has = state.badges.includes(a.id), here = a.id === state.area;
          return `<button type="button" class="area${open ? '' : ' locked'}${here ? ' here' : ''}" data-a="${a.id}" style="background:${a.bg}">
            <span class="area-icon" style="background:${open ? a.wildColor : '#8A90A8'}">${open ? ICON[a.wildIcon]('#fff') : ICON.lock}</span>
            <span class="display">${a.name}</span>
            <span class="area-sub">Område ${i + 1} · Nivå ${a.base}–${a.base + 6}</span>
            <span class="area-badge">${has ? `${ICON.crown('#C9A227', 22)} ${a.badge}` : open ? 'Inget märke än' : 'Låst'}</span>
            ${here ? '<span class="area-here">Du är här</span>' : ''}
          </button>`;
        }).join('')}
      </div>
      <button type="button" class="area safari-card${state.badges.length >= 2 ? '' : ' locked'}" id="safariBtn" style="background:${SAFARI.bg}">
        <span class="area-icon" style="background:${state.badges.length >= 2 ? SAFARI.wildColor : '#8A90A8'}">${state.badges.length >= 2 ? ICON.leaf('#fff') : ICON.lock}</span>
        <span class="display">Safariparken</span>
        <span class="area-sub">Inga strider · 10 safaribollar för ${SAFARI_PRICE} mynt</span>
        <span class="area-badge">${state.badges.length >= 2 ? 'Kangaskhan, Tauros, Scyther …' : 'Öppnas med två märken'}</span>
      </button>`;
    $('#toMap', view).addEventListener('click', renderMap);
    $('#safariBtn', view).addEventListener('click', enterSafari);
    view.querySelectorAll('.area[data-a]').forEach((b) => b.addEventListener('click', () => {
      const a = AREA[b.dataset.a];
      if (!unlocked(a)) { const prev = AREAS[AREAS.indexOf(a) - 1]; toast(`Vinn ${prev.badge} i ${prev.name} först!`); speak(`Vinn ${prev.badge} först!`); return; }
      state.area = a.id; prog(); save(); renderMap();
    }));
  };

  // ---------- Stigen ----------
  // Fest när alla 151 är fångade (PLAN.md steg B3)
  const party151 = async () => {
    EX().all151 = true; save();
    PR.checkRewards();
    await modal({ title: 'Du har fångat alla 151!', big: true, pic: 151, text: `Otroligt, ${ME.name}! Du har fångat alla 151 Pokémon. Du är en riktig Pokémon-mästare!`, buttons: [['ok', 'Hurra!', 'yellow']] });
    await modal({ title: 'Professor Carl', fig: PR.avatar(CARL_LOOK, 120), text: 'Det här har ingen gjort förut! Jag skriver ditt namn i min stora bok.', buttons: [['ok', 'Tack, Carl!', 'yellow']] });
    await modal({ title: 'Morfar Anders', fig: PR.avatar(ANDERS_LOOK, 120), text: `Jag är så stolt över dig, ${ME.name}! Här är Mew-kronan. Titta i garderoben i byn. Kram från morfar!`, buttons: [['ok', 'Tack, morfar!', 'yellow']] });
  };
  const renderMap = () => {
    stopSpeaking();
    const a = area(), STOPS = stopsOf(a), P = prog();
    const pos = P.pos, cur = STOPS[pos];
    const blocking = (i) => isFight(STOPS[i].kind) && !P.beaten.includes(i);
    const d = STOPS.map((s, i) => `${i ? 'L' : 'M'}${s.x} ${s.y}`).join(' ');
    const mx = (x) => (4 + x * 0.92).toFixed(1), my = (y) => (7 + y * 0.86).toFixed(1);
    const idx = AREAS.indexOf(a), nextArea = AREAS[idx + 1];
    let btnLabel = 'Gå vidare!', btnOff = false, hint = '';
    if (blocking(pos)) { btnLabel = `Kämpa mot ${cur.who}!`; hint = `${cur.who} vill kämpa!`; }
    else if (a.safari && pos === STOPS.length - 1) { btnLabel = 'Gå ut'; hint = 'Här tar parken slut. Tryck på savannen du har gått förbi för att leta mer.'; }
    else if (a.deep && pos === STOPS.length - 1) { btnLabel = 'Klättra upp!'; hint = doorOpen() ? 'Där är stegen upp. Men vad är det för dörr som lyser?' : 'Där är stegen upp till Grottan!'; }
    else if (pos === STOPS.length - 1) {
      if (nextArea) { btnLabel = `Till ${nextArea.name}`; hint = `Du har klarat ${a.name}!`; }
      else { btnLabel = 'Alla områden klara!'; btnOff = true; hint = `Du har alla ${allBadges()} märken. Du är en riktig Pokémon-mästare!`; }
    } else {
      const nxt = STOPS[pos + 1].kind;
      hint = { grass: `Nästa: ${a.wildLabel.toLowerCase()}. Kanske en vild Pokémon?`, chest: 'Nästa: en skattkista!', trainer: 'Nästa: en tränare vill kämpa!', center: 'Nästa: Pokémon-center. Där blir alla pigga.', leader: a.leader ? `Nästa: ${a.leader[0]}!` : '', boss: 'Nästa: utgången! Men någon står och vaktar den …' }[nxt];
      if (a.deep && pos === 0) hint = 'Det är mörkt här nere! Följ stigen till utgången.';
    }
    const canSearch = STOPS.some((s, i) => s.kind === 'grass' && i <= pos);
    const deco = [[3, 6, 9], [22, 20, 6], [56, 62, 7], [70, 8, 8], [44, 72, 5], [94, 70, 9]].map(([x, y, w]) => `<span class="tree" style="left:${a.mirror ? 100 - x - w : x}%;top:${y}%;width:${w}%;background:${a.deco}"></span>`).join('')
      + (a.deep ? [[36, 12], [70, 80], [86, 40], [18, 86], [55, 8]].map(([x, y], k) => `<span class="deep-eyes" style="left:${x}%;top:${y}%;animation-delay:${k * 1.3}s"><i></i><i></i></span>`).join('') : '');
    // Hålet syns i Grottan när man har varit nere en gång
    const last = STOPS[STOPS.length - 1];
    const day = todayStr(), gl = EX().glitter && EX().glitter.day === day ? EX().glitter : { day, done: [] };
    const grassIdx = STOPS.map((st, i) => st.kind === 'grass' ? i : -1).filter((i) => i >= 0);
    const gi = grassIdx[[...(day + a.id)].reduce((h, ch) => h + ch.charCodeAt(0), 0) % grassIdx.length];
    const glitterBtn = !a.deep && !a.safari && !gl.done.includes(a.id) && gi <= pos
      ? `<button type="button" class="glitter" id="glitterBtn" style="left:${mx(STOPS[gi].x + 5)}%;top:${my(STOPS[gi].y - 10)}%" aria-label="Glittrande gräs"><span></span><span></span><span></span></button>` : '';
    const doorBtn = a.deep && pos === STOPS.length - 1 && P.beaten.includes(pos) && doorOpen()
      ? `<button type="button" class="stop side-hut" id="doorBtn" style="left:${mx(last.x + 1)}%;top:${my(last.y + 30)}%" aria-label="Den hemliga dörren"><span class="dotbig" style="background:#120E1F">${DOOR}</span><span class="stop-label">Hemliga dörren</span></button>` : '';
    const holeBtn = a.id === 'grotta' && deepInfo().done ? `<button type="button" class="deep-spot" id="deepSpot" style="left:${mx(53)}%;top:${my(64)}%" aria-label="Svarta hålet"><span></span><span class="stop-label">Hålet</span></button>` : '';
    const colSd = (a.sides || []).find((sd) => !sd.type || sd.type === 'collect');
    const qk = colSd ? (colSd.quest || 'lotta') : 'lotta', snowy = !!(colSd && colSd.type === 'collect');
    const q = (state.extra && state.extra.quest && state.extra.quest[qk]) || {};
    const sides = (a.sides || []).filter((sd) => pos >= sd.from).map((sd) => {
      const f = STOPS[sd.from];
      return `<svg class="side-road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${f.x} ${f.y}L${sd.x} ${sd.y}" fill="none" stroke="${a.road}" stroke-width="12" stroke-dasharray="2 14" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
        ${sd.type === 'house'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Det hemsökta huset"><span class="dotbig" style="background:#2E2A48">${HOUSE}</span><span class="stop-label">Hemsökta huset</span></button>`
          : sd.type === 'nest'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Fågelholken"><span class="dotbig" style="background:#8E6C4A">${NEST}</span><span class="stop-label">Fågelholken</span></button>`
          : sd.type === 'collect'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Igloon"><span class="dotbig" style="background:#BFE3F5">${IGLOO}</span><span class="stop-label">Igloon${q.started && !q.done ? ` ${(q.got || []).length}/3` : ''}</span></button>`
          : sd.type === 'race'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="${sd.race ? sd.race.label : 'Pulkabacken'}"><span class="dotbig" style="background:${sd.race ? '#8E6C4A' : '#E8483B'}">${SLED}</span><span class="stop-label">${sd.race ? sd.race.label : 'Pulkabacken'}</span></button>`
          : sd.type === 'quiz'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Glödhyddan"><span class="dotbig" style="background:#C0392B">${FLAMEHUT}</span><span class="stop-label">Glödhyddan</span></button>`
          : sd.type === 'spring'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Varma källan"><span class="dotbig" style="background:#2EC4B6">${STEAM}</span><span class="stop-label">Varma källan</span></button>`
          : sd.type === 'dig'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="${sd.dig ? sd.dig.label : 'Gruvhyddan'}"><span class="dotbig" style="background:${sd.dig ? '#E9A23B' : '#8E6C4A'}">${PICK}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? (sd.dig ? sd.dig.doneLabel : 'Fossil hittat') : (sd.dig ? sd.dig.label : 'Gruvhyddan')}</span></button>`
          : sd.type === 'spot'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="${sd.label}"><span class="dotbig" style="background:#3D8BEA">${ROD}</span><span class="stop-label">${sd.label}</span></button>`
          : sd.type === 'fish'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Fiskarstugan"><span class="dotbig" style="background:#3D8BEA">${ROD}</span><span class="stop-label">${(EX().quest.fabbe || {}).rod ? 'Fiska här' : 'Fiskarstugan'}</span></button>`
          : sd.type === 'sleeper'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Sovande Snorlax"><span class="dotbig" style="background:#3D5A8A">${ZZZ}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Fri stig' : 'Zzz …'}</span></button>`
          : sd.guide
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="${sd.label}"><span class="dotbig" style="background:${sd.color}">${STAR}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? sd.doneLabel : sd.label}</span></button>`
          : sd.lantern
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Lyktspåret"><span class="dotbig" style="background:#2E2A48">${LANTERN}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Lyktorna lyser' : 'Lyktspåret'}</span></button>`
          : sd.balloon
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Luftballongen"><span class="dotbig" style="background:#E8483B">${BALLOON}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Ballongturen klar' : 'Luftballongen'}</span></button>`
          : sd.crystal
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Kristaller"><span class="dotbig" style="background:#7B4FD6">${CRYSTAL}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Spåret klart' : 'Kristaller'}</span></button>`
          : sd.boat
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Båten"><span class="dotbig" style="background:#2EC4B6">${BOAT}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Båtturen klar' : 'Båten'}</span></button>`
          : sd.type === 'trail'
          ? `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Gula spår"><span class="dotbig" style="background:#FFE27A">${PAWS}</span><span class="stop-label">${(EX().trail || {})[sd.id] ? 'Spåret klart' : 'Gula spår'}</span></button>`
          : `<button type="button" class="stop side-hut" data-side="${sd.id}" style="left:${mx(sd.x)}%;top:${my(sd.y)}%" aria-label="Trädkojan"><span class="dotbig" style="background:#B5651D">${HUT}</span><span class="stop-label">Trädkojan${q.started && !q.done ? ` ${(q.got || []).length}/3` : ''}</span></button>`}`;
    }).join('');
    const berries = q.started && !q.done ? (a.berries || []).filter(([i]) => !(q.got || []).includes(i)).map(([i, x, y]) =>
      `<button type="button" class="berry${snowy ? ' snowball' : ''}" data-b="${i}" style="left:${mx(x)}%;top:${my(y)}%" aria-label="${snowy ? 'Snöboll' : 'Bär'}"><span></span><span></span><span></span></button>`).join('') : '';
    view.innerHTML = `
      <div class="bar">
        <a class="btn" href="#spel">${I.back}Spel</a>
        <div class="adv-foot-btns">${dailyOpen(a) ? `<button type="button" class="btn daily-btn" id="dailyBtn">${PR.face(ANDERS_LOOK, 30)}Dagens spår</button>` : ''}<button type="button" class="btn tipbtn" id="tipBtn">${ICON.bulb}Tips</button>${stats()}</div>
      </div>
      <div class="adv-head"><h1>${a.name}${isNight() && !a.deep ? ' <span class="night-chip">Kväll</span>' : ''}</h1>${a.safari ? `<div class="adv-foot-btns">${pill(`${ICON.ball(24)}<span>${(state.safari || {}).balls || 0} safaribollar</span>`)}<button type="button" class="btn" id="safariOut">Gå ut</button></div>` : a.deep ? '<span>Kämpa dig ut!</span>' : `<div class="adv-foot-btns"><a class="btn" href="#byn">${SD.coinIcon(24)}Byn</a><button type="button" class="btn" id="worldBtn">${ICON.world}Områden</button></div>`}</div>
      <div class="adv-map${a.deep ? ' deep-map' : ''}${isNight() && !a.deep ? ' night-map' : ''}" style="background:${a.bg}">
        ${deco}${holeBtn}
        <svg class="road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="${d}" fill="none" stroke="${a.road}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        </svg>
        ${STOPS.map((s, i) => {
          const [bg, fg, ic] = stopStyle(s.kind);
          const done = i < pos || (i === pos && !blocking(i));
          const next = i === pos + 1 && !blocking(pos);
          const search = s.kind === 'grass' && i <= pos;
          const revisit = s.kind === 'center' && i <= pos;
          const label = search ? 'Leta här' : revisit ? 'Vila här' : labelOf(s.kind);
          return `<button type="button" class="stop ${s.kind}${next ? ' next' : ''}${done && !search && !revisit ? ' done' : ''}${search ? ' search' : ''}" data-i="${i}" style="left:${mx(s.x)}%;top:${my(s.y)}%"
              aria-label="${labelOf(s.kind)}${search ? ', leta efter Pokémon' : ''}">
              <span class="dotbig" style="background:${bg}">${ic(fg)}${i < pos && s.kind !== 'grass' ? `<span class="tick">${ICON.check}</span>` : ''}</span>
              <span class="stop-label">${label}</span>
            </button>`;
        }).join('')}
        ${sides}${berries}${doorBtn}${glitterBtn}
        <span class="me" style="left:${mx(cur.x)}%;top:${my(cur.y)}%"><span class="me-name">${esc(ME.name)}</span><span class="me-row">${PR.avatar(ME.look, 44)}${ME.look.companion ? `<img class="me-pet" src="${img(ME.look.companion)}" alt="">` : ''}</span></span>
      </div>
      <div class="adv-foot">
        <p>${esc(hint)}${canSearch ? `<br><span class="small">Tryck på ${a.wildLabel.toLowerCase()} du har gått förbi för att leta efter fler Pokémon.</span>` : ''}${state.team.some((m) => m.hp < maxHp(m)) && STOPS.some((s, i) => s.kind === 'center' && i <= pos) ? '<br><span class="small">Trötta Pokémon? Tryck på Center för att vila.</span>' : ''}</p>
        <div class="adv-foot-btns">
          <button type="button" class="btn" id="teamBtn">${ICON.person('#1D2342', 24)}Laget</button>
          <button type="button" class="btn yellow big" id="go" ${btnOff ? 'disabled' : ''}>${esc(btnLabel)}${btnOff ? '' : I.next}</button>
        </div>
      </div>`;

    $('#teamBtn', view).addEventListener('click', renderTeam);
    $('#tipBtn', view).addEventListener('click', () => Carl.open({ where: 'map' }));
    if ($('#dailyBtn', view)) $('#dailyBtn', view).addEventListener('click', startDaily);
    if ($('#doorBtn', view)) $('#doorBtn', view).addEventListener('click', startMewtwo);
    if ($('#glitterBtn', view)) $('#glitterBtn', view).addEventListener('click', async () => {
      EX().glitter = { day, done: [...gl.done, a.id] }; save();
      const rare = a.wild.filter(([, w]) => w >= 2 && w <= 12), [id, w] = rare[Math.floor(Math.random() * rare.length)];
      await modal({ title: 'Det glittrar i gräset!', text: 'Något ovanligt gömmer sig här. Den här gången är det lättare att fånga!', buttons: [['ok', 'Titta!', 'yellow']] });
      renderWild({ id, w, lvl: a.base + 3, chance: 0.9, label: 'Glittrande!' });
    });
    if ($('#worldBtn', view)) $('#worldBtn', view).addEventListener('click', renderWorld);
    if ($('#safariOut', view)) $('#safariOut', view).addEventListener('click', () => leaveSafari());
    view.querySelectorAll('[data-side]').forEach((b) => b.addEventListener('click', () => {
      const sd = (a.sides || []).find((x) => x.id === b.dataset.side);
      if (sd.type === 'trail') visitTrail(sd); else if (sd.type === 'sleeper') visitSleeper(sd); else if (sd.type === 'fish') visitFish(); else if (sd.type === 'spot') visitSpot(sd); else if (sd.type === 'dig') visitDig(sd); else if (sd.type === 'spring') visitSpring(); else if (sd.type === 'quiz') visitQuiz(sd); else if (sd.type === 'collect') visitCollect(); else if (sd.type === 'race') visitRace(sd); else if (sd.type === 'nest') visitNest(sd); else if (sd.type === 'house') visitHouse(sd); else visitLotta();
    }));
    view.querySelectorAll('[data-b]').forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.b;
      if (P.pos < i) { toast('Gå närmare först!'); speak('Gå närmare först!'); return; }
      const ql = EX().quest[qk]; ql.got.push(i); save();
      if (snowy) {
        speak(ql.got.length < 3 ? `En snöboll! Du har ${ql.got.length}.` : 'Tre snöbollar! Gå till Signe i Igloon.');
        toast(ql.got.length < 3 ? `Snöboll ${ql.got.length} av 3` : 'Alla tre snöbollar! Gå till Igloon.');
      } else {
        speak(ql.got.length < 3 ? `Ett bär! Du har ${ql.got.length}.` : 'Tre bär! Gå till Farmor Lotta.');
        toast(ql.got.length < 3 ? `Bär ${ql.got.length} av 3` : 'Alla tre bär! Gå till Trädkojan.');
      }
      renderMap();
    }));
    if (holeBtn) $('#deepSpot', view).addEventListener('click', async () => {
      const ans = await modal({ title: 'Det svarta hålet', text: 'Vill du hoppa ner i Mörka djupet igen? Där finns ovanliga Pokémon. Men du måste kämpa dig ut igen!', buttons: [['nej', 'Nej tack'], ['ja', 'Ja, hoppa!', 'yellow']] });
      if (ans === 'ja') enterDeep(false);
    });
    $('#go', view).addEventListener('click', () => {
      if (blocking(P.pos)) { startBattle(stopBattle(P.pos)); return; }
      if (a.deep && P.pos >= STOPS.length - 1) { leaveDeep(); return; }
      if (a.safari && P.pos >= STOPS.length - 1) { leaveSafari(); return; }
      if (P.pos >= STOPS.length - 1) {
        if (nextArea && unlocked(nextArea)) { state.area = nextArea.id; prog(); save(); renderMap(); }
        return;
      }
      P.pos++; save();
      if (a.id === 'grotta' && !deepInfo().seen && P.pos >= DEEP_AT) { fallDown(); return; }
      arrive(P.pos);
    });
    if (caughtCount() >= 151 && !EX().all151) setTimeout(party151, 300);
    view.querySelectorAll('.stop[data-i]').forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.i, s = STOPS[i];
      if (s.kind === 'grass' && i <= P.pos) { renderWild(); return; }
      if (s.kind === 'center' && i <= P.pos) { healAll(); state.balls = Math.max(state.balls, 3); save(); renderMap(); modal({ title: 'Pokémon-center', text: 'Alla i laget är pigga igen!' }); return; }
      if (i === P.pos + 1 && !blocking(P.pos)) { $('#go', view).click(); return; }
      speak(labelOf(s.kind));
    }));
  };

  // ---------- Safariparken ----------
  const PARK_LOOK = { skin: '#B97C55', hairStyle: 'kort', hair: '#2B2B2B', head: 'solhatt', headColor: '#C89B3C', shirt: '#8E6C4A', pants: '#6B5A30', back: '#6B5A30', backType: 'pack' };
  const enterSafari = async () => {
    if (state.badges.length < 2) { toast('Safariparken öppnas med två märken!'); speak('Safariparken öppnas när du har två märken.'); return; }
    const fig = PR.avatar(PARK_LOOK, 120), w = PR.wallet();
    if (w.coins < SAFARI_PRICE) { await modal({ title: 'Parkvakten', fig, text: `Det kostar ${SAFARI_PRICE} mynt att gå in. Du har ${w.coins}. Samla lite mer och kom tillbaka!` }); return; }
    const ans = await modal({ title: 'Parkvakten', fig, text: `Välkommen till Safariparken! Här kämpar man inte. Du får 10 safaribollar, och varje rätt svar gör Pokémon lugnare. Det kostar ${SAFARI_PRICE} mynt.`, buttons: [['nej', 'Inte nu'], ['ja', `Gå in för ${SAFARI_PRICE}`, 'yellow']] });
    if (ans !== 'ja' || !PR.spend(SAFARI_PRICE)) return;
    state.safari = { from: state.area === 'safari' ? 'skog' : state.area, balls: 10 };
    state.areas.safari = { pos: 0, beaten: [], opened: [] };
    state.area = 'safari'; save(); renderMap();
  };
  const leaveSafari = async (why) => {
    const from = (state.safari && state.safari.from) || 'skog';
    state.area = AREA[from] ? from : 'skog';
    if (state.safari) state.safari.balls = 0;
    prog(); save(); renderMap();
    await modal({ title: 'Parkvakten', fig: PR.avatar(PARK_LOOK, 120), text: why || 'Tack för besöket! Välkommen tillbaka.' });
  };

  // ---------- Mörka djupet ----------
  const fallAnim = () => new Promise((res) => {
    const o = document.createElement('div');
    o.className = 'deep-fall';
    o.innerHTML = `<span class="deep-hole"></span><span class="deep-fig">${PR.avatar(ME.look, 120)}</span><span class="deep-shout display">Aaaaa!</span>`;
    document.body.appendChild(o);
    setTimeout(() => res(o), reduced() ? 200 : 1900);
  });
  const enterDeep = async (first) => {
    stopSpeaking();
    state.deep = Object.assign({}, state.deep, { seen: true });
    state.areas.djupet = { pos: 0, beaten: [], opened: [] };
    state.area = 'djupet';
    save();
    speak('Aaaaa!');
    const o = await fallAnim();
    renderMap();
    o.classList.add('out');
    setTimeout(() => o.remove(), 700);
    await modal({ title: first ? 'Du ramlade ner i ett svart hål!' : 'Du hoppade ner i hålet!',
      text: 'Här nere är det mörkt. Det här är Mörka djupet. Följ stigen och kämpa dig fram till utgången!', buttons: [['ok', 'Jag klarar det!', 'yellow']] });
  };
  const fallDown = async () => {
    renderMap();
    view.querySelector('.adv-map').classList.add('deep-shake');
    await wait(reduced() ? 0 : 700);
    await modal({ title: 'Oj! Marken skakar!', text: 'Det knakar under dina fötter …', buttons: [['ok', 'Vad händer?', 'yellow']] });
    await enterDeep(true);
  };
  const leaveDeep = async () => {
    state.area = 'grotta';
    prog(); save();
    renderMap();
    await modal({ title: 'Du är ute!', text: 'Du klättrade upp till Grottan igen. Bra kämpat!', fig: PR.avatar(ME.look, 120), big: true, buttons: [['ok', 'Hurra!', 'yellow']] });
  };

  const stopBattle = (i) => {
    const s = stopsOf(area())[i];
    return { kind: s.kind, who: s.who, team: s.team, stopIndex: i, badge: s.badge, look: TRAINER_LOOK[s.who] };
  };

  const arrive = async (i) => {
    const s = stopsOf(area())[i], P = prog();
    if (s.kind === 'grass') { renderMap(); await wait(reduced() ? 0 : 350); renderWild(); return; }
    renderMap();
    if (s.kind === 'chest') {
      if (P.opened.includes(i)) return;
      P.opened.push(i);
      const balls = Math.random() < 0.6;
      if (balls) state.balls += 3; else state.potions += 1;
      save(); renderMap();
      await modal({ title: 'Du hittade en skattkista!', text: balls ? 'Det låg 3 stjärnbollar i den.' : 'Det låg en dryck i den. Den gör en Pokémon pigg.' });
    } else if (s.kind === 'center') {
      healAll();
      state.balls = Math.max(state.balls, 3);
      save(); renderMap();
      await modal({ title: 'Pokémon-center', text: 'Alla i laget är pigga igen!' });
    } else if (s.kind === 'boss') {
      await modal({ title: 'Någon står vid utgången!', fig: PR.avatar(TRAINER_LOOK[s.who], 130), text: `Det är ${s.who}. Vinn för att komma ut!`, buttons: [['ok', 'Kör!', 'yellow']] });
      startBattle(stopBattle(i));
    } else if (s.kind === 'trainer' || s.kind === 'leader') {
      await modal({ title: `${s.who} vill kämpa!`, fig: TRAINER_LOOK[s.who] ? PR.avatar(TRAINER_LOOK[s.who], 130) : '', text: s.kind === 'leader' ? `Vinn för att få ${s.badge}!` : '', buttons: [['ok', 'Kör!', 'yellow']] });
      startBattle(stopBattle(i));
    }
  };

  // ---------- Läsfrågor ----------
  const TYPE_LIST = Object.keys(TYPES);
  const typeName = (t) => TYPES[t][0];
  const firstSentences = (p, n) => {
    const parts = p.text.match(/[^.!?]+[.!?]/g) || [p.text];
    return parts.slice(0, n).map((s) => s.trim().split(p.name).join('Den')).join(' ').replace(/Den Den/g, 'Den');
  };
  // Läsnivå: Lätt = en mening och två svar, Mellan = som förut, Svår = längre text och fyra svar.
  const NOPT_ = () => [2, 2, 3, 4, 4][PR.step('read')];
  const NSENT_ = () => [1, 1, 2, 3, 4][PR.step('read')];
  // ---------- Matte (PLAN.md plan 9) ----------
  // Steg 0–5 från PR.step('math'). Var tredje fångstfråga blir en mattefråga.
  let qCount = 0;
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const numOpts = (ans, spread) => {
    const set = new Set([ans]);
    for (const d of shuffle([1, -1, 2, -2, spread, -spread, 3, -3])) { if (set.size >= 3) break; if (ans + d >= 0) set.add(ans + d); }
    return shuffle([...set]).map(String);
  };
  const makeMath = (id) => {
    const n = BY_ID.get(id).name, st = PR.step('math');
    const T = (text, q, ans, spread = 2, pics) => ({ kind: 'math', math: true, text, q, answer: String(ans), options: numOpts(ans, spread), pics });
    if (st === 0) { const a = rnd(1, 4), b = rnd(1, 4); return T(`Här är ${a} ${n}. Det kommer ${b} till.`, 'Hur många är de nu?', a + b, 1, [a, b]); }
    if (st === 1) {
      if (Math.random() < 0.5) { const a = rnd(2, 6), b = rnd(1, 4); return T(`${n} har ${a} bär. ${n} hittar ${b} bär till.`, 'Hur många bär har den nu?', a + b, 1); }
      const a = rnd(5, 10), b = rnd(1, a - 1); return T(`${n} har ${a} bär. Den äter upp ${b}.`, 'Hur många bär är kvar?', a - b, 1);
    }
    if (st === 2) {
      const r = Math.random();
      if (r < 0.35) { const a = rnd(6, 13), b = rnd(3, 7); return T(`${n} hittar ${a} stjärnor i gräset och ${b} stjärnor vid stenen.`, 'Hur många stjärnor blir det?', a + b); }
      if (r < 0.7) { const a = rnd(11, 20), b = rnd(2, 9); return T(`${n} har ${a} mynt. Den köper ett bär för ${b} mynt.`, 'Hur många mynt är kvar?', a - b); }
      const t = pick([2, 5, 10]), k = rnd(2, 5); return T(`${k} ${n} har ${t} bär var.`, 'Hur många bär är det tillsammans?', t * k, t);
    }
    if (st === 3) {
      const r = Math.random();
      if (r < 0.35) { const a = rnd(20, 60), b = rnd(10, 39); return T(`${n} väger ${a} kg. En annan Pokémon väger ${b} kg.`, 'Hur mycket väger de tillsammans?', a + b, 10); }
      if (r < 0.7) { const t = pick([2, 3, 4, 5, 10]), k = rnd(3, 9); return T(`${n} kastar ${k} stjärnbollar. Varje boll ger ${t} poäng.`, 'Hur många poäng blir det?', t * k, t); }
      const a = rnd(50, 99), b = rnd(12, 45); return T(`${n} har ${a} mynt och köper en mössa för ${b} mynt.`, 'Hur många mynt är kvar?', a - b, 10);
    }
    if (st === 4) {
      const r = Math.random();
      if (r < 0.45) { const t = rnd(3, 9), k = rnd(3, 10); return T(`${k} ${n} har ${t} bär var.`, 'Hur många bär är det tillsammans?', t * k, t); }
      if (r < 0.8) { const t = rnd(2, 9), k = rnd(2, 9); return T(`${n} delar ${t * k} bär lika mellan ${k} vänner.`, 'Hur många bär får varje vän?', t, 1); }
      const a = rnd(100, 300), b = rnd(40, 99); return T(`${n} väger ${a} kg. Den äter så att den blir ${b} kg tyngre.`, 'Hur mycket väger den nu?', a + b, 10);
    }
    const r = Math.random();
    if (r < 0.4) { const c = rnd(3, 8), p = rnd(6, 15), m = c * p + rnd(5, 60); return T(`${n} har ${m} mynt. Den köper ${c} bär som kostar ${p} mynt styck.`, 'Hur många mynt har den kvar?', m - c * p, 10); }
    if (r < 0.7) { const t = rnd(4, 12), k = rnd(3, 9); return T(`${t * k} Pokémon ska åka båt. Det får plats ${k} i varje båt.`, 'Hur många båtar behövs?', t, 1); }
    const a = rnd(200, 800), b = rnd(100, 199); return T(`${n} flög ${a} meter på morgonen och ${b} meter på kvällen.`, 'Hur långt flög den sammanlagt?', a + b, 100);
  };
  const makeQuestion = (id) => {
    qCount++;
    if (qCount % 3 === 0) return makeMath(id);
    const p = BY_ID.get(id);
    const kind = PR.step('read') === 0 ? pick(['type', 'truth']) : pick(['type', 'size', 'truth', 'who']);
    const extra = (n) => n > 0 ? ' ' + firstSentences(p, n) : '';
    if (kind === 'type') {
      const t = p.types[0];
      const others = shuffle(TYPE_LIST.filter((x) => !p.types.includes(x))).slice(0, NOPT_() - 1);
      return { kind, text: `${p.name} är en ${typeName(t)}-Pokémon.${extra(NSENT_() - 1)}`, q: `Vilken typ är ${p.name}?`,
        options: shuffle([t, ...others].map(typeName)), answer: typeName(t) };
    }
    if (kind === 'size') {
      const weight = LV() === 'svar' && Math.random() < 0.5;
      const right = weight ? `${fmt(p.w)} kg` : heightText(p.h);
      const alts = new Set([right]);
      for (const f of shuffle([0.2, 0.3, 0.5, 2, 3, 5, 8])) {
        alts.add(weight ? `${fmt(Math.max(0.1, Math.round(p.w * f * 10) / 10))} kg` : heightText(Math.max(10, Math.round(p.h * f / 10) * 10)));
        if (alts.size === NOPT_()) break;
      }
      const text = LV() === 'latt' ? `${p.name} är ${heightText(p.h)} lång.`
        : LV() === 'svar' ? `${p.name} är ${heightText(p.h)} lång och väger ${fmt(p.w)} kg. ${heightCmp(p.h)}.${extra(1)}`
        : `${p.name} är ${right} lång. ${heightCmp(p.h)}.`;
      return { kind, text, q: weight ? `Hur mycket väger ${p.name}?` : `Hur lång är ${p.name}?`, options: shuffle([...alts]), answer: right };
    }
    if (kind === 'truth') {
      const truth = Math.random() < 0.5;
      const t = truth ? p.types[0] : pick(TYPE_LIST.filter((x) => !p.types.includes(x)));
      const before = LV() === 'latt' ? '' : firstSentences(p, NSENT_() - 1) + ' ';
      return { kind, text: `${before}${p.name} är en ${typeName(t)}-Pokémon.`, q: 'Är det sant?',
        options: ['Sant', 'Falskt'], answer: truth ? 'Sant' : 'Falskt' };
    }
    const others = [];
    while (others.length < NOPT_() - 1) others.push(SD.randId([id, ...others]));
    return { kind: 'who', text: firstSentences(p, NSENT_()), q: 'Vem handlar det om?',
      options: shuffle([id, ...others].map((x) => BY_ID.get(x).name)), answer: p.name, hideName: true };
  };

  // ---------- Vild Pokémon ----------
  // forced: { id, lvl, w, sure, done } för en Pokémon som alltid går att fånga (spår)
  const renderWild = (forced) => {
    stopSpeaking();
    const wild = forced || rollWild();
    const p = BY_ID.get(wild.id);
    const sure = !!(forced && forced.sure), safari = !!area().safari && !forced;
    const [rareText, chance] = sure ? ['Spårets Pokémon', 1] : forced && forced.chance ? [forced.label || rarity(wild.w)[0], forced.chance] : rarity(wild.w);
    const isNew = !state.caught.includes(wild.id);
    markSeen(wild.id);
    let wrong = 0, busy = false, helped = false, question = makeQuestion(wild.id);

    const draw = () => {
      const hide = question.hideName;
      window.Aventyr.question = question; // används av testerna
      view.innerHTML = `
        <div class="bar">
          <div class="adv-foot-btns">
            <button type="button" class="btn" id="run">${I.back}Spring iväg</button>
            ${sure || safari ? '' : `<button type="button" class="btn" id="train">${ICON.sword}Kämpa i stället</button>`}
            <button type="button" class="btn tipbtn" id="tipBtn">${ICON.bulb}Tips</button>
          </div>
          <div class="adv-stats">${pill(`${ICON.ball(26)}<span id="ballN">${safari ? state.safari.balls : state.balls}</span> ${safari ? 'safaribollar' : 'kvar'}`)}</div>
        </div>
        <div class="wild">
          <div class="scene" style="background:linear-gradient(${area().sky || '#CFE6FF'} 0 62%, ${area().bg} 62%)">
            <div class="scene-info"><b class="display">${hide ? 'Vem är det?' : esc(p.name)}</b><span>Nivå ${wild.lvl} · ${rareText}</span></div>
            <div class="scene-mon" id="mon"><img src="${img(wild.id)}" alt="En vild Pokémon"></div>
            <div class="scene-ball" id="ball">${ICON.ball(64)}</div>
            ${isNew ? '<span class="scene-new">Ny för dig!</span>' : ''}
          </div>
          <div class="ask">
            <h1>${hide ? 'En vild Pokémon dök upp!' : `En vild ${esc(p.name)} dök upp!`}</h1>
            <div class="panel ask-card">
              <div class="ask-top"><span>${question.math ? 'Räkna och svara rätt, så får du kasta!' : 'Läs och svara rätt, så får du kasta!'}</span>
                <button type="button" class="btn" id="read">${I.speaker}<span>Läs högt</span></button></div>
              <p class="read-text${LV() === 'latt' ? ' big-read' : ''}" id="qtext">${wordsHtml(question.text)}</p>${question.pics ? `<div class="math-pics">${question.pics.map((c, gi) => `<span>${Array.from({ length: c }, () => `<img src="${img(wild.id)}" alt="">`).join('')}</span>`).join('<b>+</b>')}</div>` : ''}
              <p class="ask-q">${esc(question.q)}</p>
            </div>
            <div class="ask-opts">${question.options.map((o) => `<button type="button" class="pick" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
            <div class="feedback" id="fb" aria-live="polite"></div>
          </div>
        </div>`;
      const words = [...view.querySelectorAll('.w')];
      const clear = () => words.forEach((w) => w.classList.remove('hl'));
      $('#read', view).addEventListener('click', () => speak(`${question.text} ${question.q}`, {
        onWord: (ci) => { clear(); let c = null; for (const w of words) if (+w.dataset.i <= ci) c = w; c && c.classList.add('hl'); }, onEnd: clear }));
      words.forEach((w) => w.addEventListener('click', () => { clear(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
      $('#run', view).addEventListener('click', () => { if (!busy) renderMap(); });
      if ($('#train', view)) $('#train', view).addEventListener('click', () => {
        if (busy) return;
        startBattle({ kind: 'wild', who: `Vild ${p.name}`, team: [[wild.id, wild.lvl]] });
      });
      view.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', () => answer(b)));
      $('#tipBtn', view).addEventListener('click', () => { if (!busy) Carl.open({ where: 'wild', wild, question, helped: () => helped, onHelp: () => { helped = true; } }); });
      helped = false;
    };

    const answer = async (b) => {
      if (busy) return;
      if (!question.rec) { question.rec = true; PR.skillResult(question.math ? 'math' : 'read', b.dataset.o === question.answer); }
      const fb = $('#fb', view);
      if (b.dataset.o !== question.answer) {
        wrong++;
        b.classList.add('wrong'); b.disabled = true;
        if (wrong >= 2 && !sure) {
          busy = true;
          await modal({ title: `${p.name} sprang iväg!`, text: 'Det gör inget. Det finns fler att hitta.', pic: wild.id });
          renderMap(); return;
        }
        fb.className = 'feedback'; fb.textContent = 'Inte riktigt. Här kommer en ny fråga!';
        speak('Inte riktigt. Här kommer en ny fråga!');
        busy = true; await wait(1400); busy = false;
        question = makeQuestion(wild.id); draw(); return;
      }
      b.classList.add('right');
      if (safari && state.safari.balls <= 0) { busy = true; leaveSafari('Safaribollarna är slut! Tack för besöket.'); return; }
      if (state.balls <= 0 && !sure && !safari) {
        busy = true;
        await modal({ title: 'Du har inga stjärnbollar!', text: 'Hitta fler i kistor, vinn mot tränare eller gå till ett Pokémon-center.' });
        renderMap(); return;
      }
      busy = true;
      if (safari) state.safari.balls--;
      else if (!sure || state.balls > 0) state.balls--;
      save();
      $('#ballN', view).textContent = safari ? state.safari.balls : state.balls;
      fb.className = 'feedback good'; fb.textContent = 'Rätt! Kasta!';
      speak('Rätt! Kasta!');
      const ball = $('#ball', view), mon = $('#mon', view);
      ball.classList.add('throw');
      await wait(reduced() ? 100 : 650);
      mon.classList.add('inside');
      ball.classList.add('wiggle');
      await wait(reduced() ? 300 : 2100);
      if (Math.random() < (safari ? Math.min(0.95, chance + 0.15) : chance)) {
        ball.classList.add('caught');
        const m = make(wild.id, wild.lvl);
        const toTeam = state.team.length < 6;
        (toTeam ? state.team : state.box).push(m);
        if (!state.caught.includes(wild.id)) state.caught.push(wild.id);
        if (forced && forced.done) forced.done();
        save();
        const newCoins = isNew ? SD.earn(5, 'adv') : 0;
        const rw = PR.checkRewards();
        const ans = await modal({ title: `Hurra! Du fångade ${p.name}!`, pic: wild.id, big: wild.w <= 2,
          text: (wild.w <= 2 ? 'Den är supersällsynt! ' : '') + (toTeam ? `${p.name} är nu med i ditt lag.` : `Laget är fullt, så ${p.name} får vila i lådan.`) + (newCoins ? ` Du fick ${newCoins} mynt för en ny Pokémon!` : '') + (forced && forced.note ? ` ${forced.note}` : ''),
          buttons: [[`#p-${wild.id}`, `Läs om ${esc(p.name)}`], ['ok', 'Till stigen', 'yellow']] });
        if (rw.length) await modal({ title: 'En belöning!', text: `Du har fångat 50 olika Pokémon och fick ${rw.join(' och ')}!`, fig: PR.avatar(PR.wear(ME.look, PR.ITEMS.find((it) => it.name === rw[0])), 130), big: true });
        if (ans === 'ok') renderMap();
      } else {
        ball.classList.remove('throw', 'wiggle'); mon.classList.remove('inside');
        fb.className = 'feedback'; fb.textContent = 'Åh nej, den kom loss! Svara på en ny fråga.';
        speak('Åh nej, den kom loss!');
        await wait(1600); busy = false;
        question = makeQuestion(wild.id); draw();
      }
    };
    draw();
  };

  // ---------- Strid ----------
  // cfg: { kind: 'trainer' | 'leader' | 'wild', who, team: [[id, nivå]], stopIndex, badge }
  const startBattle = (cfg) => {
    stopSpeaking();
    const foes = cfg.team.map(([id, lvl]) => make(id, lvl));
    const wildFight = cfg.kind === 'wild';
    let fi = 0;
    let me = state.team.find((m) => m.hp > 0);
    if (!me) { healAll(); me = state.team[0]; }
    let busy = false;

    const side = (m, who) => `
      <div class="fighter ${who}">
        <div class="f-info"><div class="f-top"><b class="display">${esc(name(m))}</b><span>Nivå ${m.lvl}</span></div>${hpBar(m)}
          <span class="f-sub">${who === 'foe' ? esc(cfg.who) : `${m.hp} / ${maxHp(m)}`}</span></div>
        <div class="f-pic" id="${who}Pic"><img src="${img(m.id)}" alt="${esc(name(m))}"></div>
        ${who === 'mine' ? `<span class="trainer-fig">${PR.avatar(ME.look, 86)}</span>` : cfg.look ? `<span class="trainer-fig">${PR.avatar(cfg.look, 86)}</span>` : ''}
      </div>`;
    const draw = (msg) => {
      const foe = foes[fi];
      view.innerHTML = `
        <div class="bar">
          <span class="adv-pill">${ICON.person('#1D2342', 24)}${esc(cfg.who)}${wildFight ? '' : ` · ${foes.filter((f) => f.hp > 0).length} kvar`}</span>
          <div class="adv-foot-btns"><button type="button" class="btn tipbtn" id="tipBtn">${ICON.bulb}Tips</button>${stats()}</div>
        </div>
        <div class="arena" style="background:${area().bg}">${side(foe, 'foe')}${side(me, 'mine')}</div>
        <div class="panel msg"><p id="msg">${esc(msg || `Vad ska ${name(me)} göra?`)}</p>
          <button type="button" class="btn round" id="sayMsg" aria-label="Läs högt">${I.speaker}</button></div>
        <div class="actions">
          ${movesFor(me.id).map((mv, k) => `<button type="button" class="move" data-k="${k}" style="background:${tint(mv.type, 30)}">
            <span class="display">${mv.name}</span><span class="mt"><span class="dot" style="background:${TYPES[mv.type][1]}"></span>${typeName(mv.type)}</span></button>`).join('')}
          <button type="button" class="act" id="swap">Byt Pokémon</button>
          ${wildFight ? '<button type="button" class="act" id="flee">Spring iväg</button>' : `<button type="button" class="act" id="potion">${ICON.potion()} Dryck (${state.potions})</button>`}
        </div>`;
      $('#sayMsg', view).addEventListener('click', () => speak($('#msg', view).textContent));
      $('#tipBtn', view).addEventListener('click', () => { if (!busy) Carl.open({ where: 'battle', me, foe: foes[fi] }); });
      view.querySelectorAll('.move').forEach((b) => b.addEventListener('click', () => turn(movesFor(me.id)[+b.dataset.k])));
      $('#swap', view).addEventListener('click', swap);
      if (wildFight) $('#flee', view).addEventListener('click', () => { if (!busy) { save(); renderMap(); } });
      else $('#potion', view).addEventListener('click', usePotion);
    };
    const say = async (text, ms = 1300) => { const el = $('#msg', view); if (el) el.textContent = text; await wait(reduced() ? 500 : ms); };
    const ready = () => { const el = $('#msg', view); if (el) el.textContent = `Vad ska ${name(me)} göra?`; };
    const lock = (on) => { busy = on; view.querySelectorAll('.actions button').forEach((b) => { b.disabled = on; }); };
    const refresh = () => {
      const foe = foes[fi];
      const fs = view.querySelector('.fighter.foe'), ms = view.querySelector('.fighter.mine');
      if (fs) fs.querySelector('.hp').outerHTML = hpBar(foe);
      if (ms) { ms.querySelector('.hp').outerHTML = hpBar(me); ms.querySelector('.f-sub').textContent = `${me.hp} / ${maxHp(me)}`; }
    };
    const hit = async (who) => { const el = $(`#${who}Pic`, view); if (!el) return; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); await wait(reduced() ? 0 : 450); };
    const attack = async (att, def, mv, defWho) => {
      await say(`${name(att)} använder ${mv.name}!`, 1000);
      const e = effect(mv.type, BY_ID.get(def.id).types);
      const boost = att !== me && !state.team.includes(att) && !wildFight ? (isBig(cfg.kind) ? 1.2 : 1.35) : 1;
      const dmg = Math.max(2, Math.round((4 + att.lvl * 1.2) * mv.power * e * boost * Math.sqrt(atkStat(att) / defStat(def)) * (0.85 + Math.random() * 0.15)));
      await hit(defWho);
      def.hp = Math.max(0, def.hp - dmg);
      refresh();
      if (e > 1) await say('Det var superbra!', 1100);
      else if (e < 1) await say('Det gick inte så bra…', 1100);
    };
    const enemyTurn = async () => {
      const foe = foes[fi];
      const foeMoves = movesFor(foe.id);
      const smart = !wildFight && Math.random() < (isBig(cfg.kind) ? 0.75 : 0.6);
      const mv = smart ? foeMoves.map((m) => ({ m, v: effect(m.type, BY_ID.get(me.id).types) * m.power })).sort((x, y) => y.v - x.v)[0].m : pick(foeMoves);
      await attack(foe, me, mv, 'mine');
      if (me.hp <= 0) {
        await say(`${name(me)} är trött och behöver vila.`, 1500);
        const next = state.team.find((m) => m.hp > 0);
        if (!next) { await lose(); return false; }
        me = next; save(); draw(`Kör, ${name(me)}!`);
        lock(true); await wait(900); lock(false);
      }
      return true;
    };
    const gainXp = async (foe) => {
      const gain = foe.lvl * 7;
      // Glada Pokémon i Mitt hus får 25 % mer erfarenhet
      const happy = window.Hus ? window.Hus.happyUids() : [];
      const msgs = [];
      for (const m of state.team) {
        if (m.hp <= 0) continue;
        m.xp += Math.round((m === me ? gain : Math.ceil(gain / 2)) * (happy.includes(m.uid) ? 1.25 : 1));
        while (m.xp >= xpNeed(m)) {
          m.xp -= xpNeed(m);
          const before = maxHp(m);
          m.lvl++;
          m.hp = Math.min(maxHp(m), m.hp + (maxHp(m) - before) + 3);
          msgs.push(`${name(m)} blev starkare! Nivå ${m.lvl}!`);
        }
      }
      save();
      for (const t of msgs) { refresh(); await say(t, 1500); }
    };
    const turn = async (mv) => {
      if (busy) return;
      lock(true);
      const foe = foes[fi];
      await attack(me, foe, mv, 'foe');
      if (foe.hp <= 0) {
        await say(`${name(foe)} är trött!`, 1200);
        await gainXp(foe);
        fi++;
        if (fi >= foes.length) { await win(); return; }
        draw(`${cfg.who} skickar ut ${name(foes[fi])}!`);
        lock(true); await wait(1300); lock(false);
        ready();
        return;
      }
      if (!(await enemyTurn())) return;
      ready(); save(); lock(false);
    };
    const swap = async () => {
      if (busy) return;
      const options = state.team.filter((m) => m !== me && m.hp > 0);
      if (!options.length) { toast('Ingen annan i laget orkar kämpa just nu.'); return; }
      const ans = await modal({ title: 'Vem ska kämpa?', say: false,
        buttons: [...options.map((m) => [String(m.uid), `${esc(name(m))} (nivå ${m.lvl})`]), ['x', 'Avbryt']] });
      if (ans === 'x') return;
      me = state.team.find((m) => String(m.uid) === ans);
      draw(`Kör, ${name(me)}!`);
      lock(true); await wait(900);
      if (await enemyTurn()) { ready(); lock(false); }
    };
    const usePotion = async () => {
      if (busy) return;
      if (state.potions <= 0) { toast('Du har ingen dryck. Leta i kistor!'); return; }
      if (me.hp >= maxHp(me)) { toast(`${name(me)} är redan pigg.`); return; }
      lock(true);
      state.potions--;
      me.hp = Math.min(maxHp(me), me.hp + 15 + me.lvl * 2);
      save(); draw(`${name(me)} dricker och blir piggare!`);
      lock(true); await wait(1200);
      if (await enemyTurn()) { ready(); lock(false); }
    };
    const win = async () => {
      if (wildFight) {
        save();
        await modal({ title: 'Bra kämpat!', text: `${name(foes[0])} sprang iväg. Ditt lag blev starkare av träningen.` });
        await evolveCheck();
        renderMap(); return;
      }
      const P = prog();
      P.beaten.push(cfg.stopIndex);
      state.team.forEach((m) => { if (m.hp > 0) m.hp = Math.min(maxHp(m), m.hp + Math.round(maxHp(m) * 0.3)); });
      if (cfg.kind === 'mewtwo') {
        save();
        await evolveCheck();
        await modal({ title: 'Du vann över Mewtwo!', pic: 150, big: true, text: 'Mewtwo blir lugn. Den tittar på dig och vill följa med. Svara rätt, så kan du fånga den!', buttons: [['ok', 'Fånga!', 'yellow']] });
        renderWild({ id: 150, lvl: 40, w: 1, sure: true, done: () => { state.deep = Object.assign({}, state.deep, { mewtwo: true }); } });
        return;
      }
      if (cfg.kind === 'boss') {
        const first = !deepInfo().done;
        state.deep = Object.assign({}, state.deep, { done: true });
        state.balls += 4;
        const got = SD.earn(first ? 60 : 20, 'adv');
        save();
        await evolveCheck();
        const rw = PR.checkRewards();
        await modal({ title: 'Du vann!', fig: PR.avatar(TRAINER_LOOK[cfg.who], 120),
          text: `${cfg.who} säger: Du är modig! Där borta finns stegen upp. Du fick 4 stjärnbollar och ${got} mynt.` });
        if (rw.length) await modal({ title: 'En hemlig belöning!', text: `Du fick ${rw.join(' och ')}! Titta i garderoben i byn.`, fig: PR.avatar(PR.wear(ME.look, PR.ITEMS.find((it) => it.name === rw[0])), 130), big: true });
        if (doorOpen()) { renderMap(); startMewtwo(); return; }
        leaveDeep();
        return;
      }
      state.balls += cfg.kind === 'leader' ? 4 : 2;
      const coins = SD.earn(cfg.kind === 'leader' ? 50 : 10, 'adv');
      if (cfg.kind === 'leader' && !state.badges.includes(area().id)) state.badges.push(area().id);
      save();
      await evolveCheck();
      const rw = PR.checkRewards();
      if (rw.length) await modal({ title: 'En belöning!', text: `Du fick ${rw.join(' och ')}! Titta i garderoben i byn.`, fig: PR.avatar(PR.wear(ME.look, PR.ITEMS.find((it) => it.name === rw[0])), 130), big: true });
      if (cfg.kind === 'leader') {
        const nextArea = AREAS[AREAS.indexOf(area()) + 1];
        if (nextArea) {
          const ans = await modal({ title: `Du fick ${cfg.badge}!`, big: true,
            text: `Du vann mot ${cfg.who} och fick 4 stjärnbollar och ${coins} mynt. Nu kan du gå till ${nextArea.name}!`,
            buttons: [['stay', 'Stanna här'], ['go', `Till ${nextArea.name}`, 'yellow']] });
          if (ans === 'go') { state.area = nextArea.id; prog(); save(); }
        } else {
          await modal({ title: `Du har alla ${allBadges()} märken!`, big: true, text: 'Du är en riktig Pokémon-mästare! Fortsätt fånga tills du har alla 151.', buttons: [['ok', 'Hurra!', 'yellow']] });
          await modal({ title: 'Morfar Anders', fig: PR.avatar(ANDERS_LOOK, 120), text: `Wow, ${ME.name}! Alla ${allBadges()} märkena! Jag är så stolt över dig. Kram från morfar!`, buttons: [['ok', 'Tack, morfar!', 'yellow']] });
        }
      } else {
        await modal({ title: 'Du vann!', text: `${cfg.who} gav dig 2 stjärnbollar och ${coins} mynt.` });
      }
      renderMap();
    };
    const lose = async () => {
      const P = prog();
      P.pos = Math.max(0, (wildFight ? P.pos : cfg.stopIndex) - 2);
      healAll();
      save();
      await modal({ title: 'Alla i laget är trötta.', text: 'Ni går tillbaka två steg och vilar. Sedan får du försöka igen!', buttons: [['ok', 'Okej', 'yellow']] });
      renderMap();
    };
    draw(wildFight ? `${name(me)} vill kämpa mot ${name(foes[0])}!` : cfg.kind === 'mewtwo' ? 'Mewtwo svävar fram ur mörkret!' : `${cfg.who} skickar ut ${name(foes[0])}!`);
    lock(true);
    setTimeout(() => { if ($('#msg', view)) { ready(); lock(false); } }, reduced() ? 300 : 1500);
  };

  // ---------- Laget ----------
  const card = (m, where, i) => `
    <div class="tm${where === 'team' && i === 0 ? ' lead' : ''}">
      <span class="tm-pic" style="background:${tint(BY_ID.get(m.id).types[0], 30)}"><img src="${img(m.id)}" alt=""></span>
      <span class="tm-info"><b class="display">${esc(name(m))}</b>
        <span>Nivå ${m.lvl}${where === 'team' && i === 0 ? ' · Först i striden' : ''}${m.hp <= 0 ? ' · Trött' : ''}</span>${hpBar(m)}
        ${EVOLVE[m.id] ? `<span class="tm-evo">Utvecklas på nivå ${Math.min(...EVOLVE[m.id].map(([, l]) => l))}</span>` : ''}</span>
      <span class="tm-btns">
        ${where === 'team' && i > 0 ? `<button type="button" class="btn" data-first="${m.uid}">Först</button>` : ''}
        ${where === 'team' && state.team.length > 1 ? `<button type="button" class="btn" data-rest="${m.uid}">Vila</button>` : ''}
        ${where === 'box' ? `<button type="button" class="btn" data-join="${m.uid}" ${state.team.length >= 6 ? 'disabled' : ''}>Ta med</button>` : ''}
      </span>
    </div>`;
  const renderTeam = () => {
    stopSpeaking();
    view.innerHTML = `
      <div class="bar"><button type="button" class="btn" id="toMap">${I.back}Stigen</button>${stats()}</div>
      <div class="adv-head"><h1>Mitt lag</h1><span>${state.team.length} av 6</span></div>
      <div class="team-grid">${state.team.map((m, i) => card(m, 'team', i)).join('')}</div>
      <div class="adv-head"><h2>Vilar i lådan</h2><span>Fångade: ${state.caught.length} av 151</span></div>
      ${state.box.length ? `<div class="team-grid">${state.box.map((m, i) => card(m, 'box', i)).join('')}</div>` : '<p class="hint" style="font-size:18px">Här hamnar Pokémon när laget är fullt.</p>'}
      <div class="adv-head"><h2>Märken</h2><span>${state.badges.length} av 4</span></div>
      <div class="badges-row">${AREAS.map((a) => `<span class="badge-slot${state.badges.includes(a.id) ? ' got' : ''}">${ICON.crown(state.badges.includes(a.id) ? '#C9A227' : '#C5CBDD', 30)}<span>${a.badge}</span></span>`).join('')}</div>
      <p style="text-align:center;margin-top:24px"><button type="button" class="btn" id="reset">Börja om äventyret</button></p>`;
    $('#toMap', view).addEventListener('click', renderMap);
    view.querySelectorAll('[data-first]').forEach((b) => b.addEventListener('click', () => {
      const i = state.team.findIndex((m) => String(m.uid) === b.dataset.first);
      state.team.unshift(...state.team.splice(i, 1)); save(); renderTeam();
    }));
    view.querySelectorAll('[data-rest]').forEach((b) => b.addEventListener('click', () => {
      const i = state.team.findIndex((m) => String(m.uid) === b.dataset.rest);
      state.box.push(...state.team.splice(i, 1)); save(); renderTeam();
    }));
    view.querySelectorAll('[data-join]').forEach((b) => b.addEventListener('click', () => {
      if (state.team.length >= 6) return;
      const i = state.box.findIndex((m) => String(m.uid) === b.dataset.join);
      state.team.push(...state.box.splice(i, 1)); save(); renderTeam();
    }));
    $('#reset', view).addEventListener('click', async () => {
      const ans = await modal({ title: 'Vill du börja om?', text: 'Alla fångade Pokémon i äventyret försvinner. SvanteDex påverkas inte.', say: false,
        buttons: [['nej', 'Nej, fortsätt'], ['ja', 'Ja, börja om']] });
      if (ans !== 'ja') return;
      state = fresh(); save(); renderStart();
    });
  };


  // ---------- Professor Carl: tips anpassade efter hur långt man har kommit ----------
  const CARL_LOOK = { skin: '#F6D2B8', hairStyle: 'kort', hair: '#B8B8B8', head: null, face: 'glasogon', shirt: '#F4F4F4', pants: '#5A6180', neck: '#3D8BEA' };
  const typeList = (types) => { const n = types.map((t) => TYPES[t][0]); return n.length <= 1 ? (n[0] || '') : `${n.slice(0, -1).join(', ')} och ${n[n.length - 1]}`; };
  const strongAgainst = (types) => Object.keys(SUPER).filter((atk) => types.some((t) => SUPER[atk].includes(t)));
  const bestMove = (m, foe) => {
    const ms = movesFor(m.id).map((mv) => ({ mv, e: effect(mv.type, BY_ID.get(foe.id).types) * mv.power }));
    ms.sort((a, b) => b.e - a.e);
    return ms[0];
  };
  const typeBadge = (t) => `<span class="badge" style="background:${tint(t, 26)}"><span class="dot" style="background:${TYPES[t][1]}"></span>${TYPES[t][0]}</span>`;

  const tipNow = () => {
    const a = area(), STOPS = stopsOf(a), P = prog(), pos = P.pos;
    const lines = [];
    const tired = state.team.filter((m) => m.hp <= maxHp(m) * 0.3).length;
    const centerPassed = STOPS.some((st, i) => st.kind === 'center' && i <= pos);
    if (state.caught.length <= 1) lines.push(`Gå till ${a.wildLabel.toLowerCase()} och fånga din första Pokémon! Läs frågan noga och svara rätt, så får du kasta en stjärnboll.`);
    if (tired >= Math.ceil(state.team.length / 2)) lines.push(centerPassed ? 'Ditt lag är trött. Tryck på Center på stigen så blir alla pigga igen.' : 'Ditt lag är trött. Det finns ett Center längre fram på stigen.');
    if (state.balls === 0) lines.push('Du har inga stjärnbollar. Kistor och tränare ger fler, och på ett Center får du alltid minst tre.');
    const sideLeft = (a.sides || []).find((sd) => pos >= sd.from && (['trail', 'sleeper', 'dig', 'quiz', 'nest', 'house'].includes(sd.type) ? !(EX().trail || {})[sd.id] && !(sd.night && !isNight()) : sd.type === 'fish' ? !(EX().quest.fabbe || {}).rod : sd.type === 'collect' ? !(EX().quest.signe || {}).done : !sd.type && !(EX().quest.lotta || {}).done));
    if (a.deep) lines.push('Du är i Mörka djupet! Utgången är längst bort på stigen. Vinn mot den som vaktar den, så kommer du upp.');
    const nextFight = STOPS.findIndex((st, i) => i >= pos && isFight(st.kind) && !P.beaten.includes(i));
    if (nextFight >= 0) {
      const st = STOPS[nextFight];
      const foeMax = Math.max(...st.team.map(([, l]) => l));
      const myBest = Math.max(...state.team.map((m) => m.lvl));
      const foeTypes = [...new Set(st.team.flatMap(([id]) => BY_ID.get(id).types))];
      const good = strongAgainst(foeTypes).filter((t) => t !== 'normal');
      const fit = state.team.find((m) => movesFor(m.id).some((mv) => good.includes(mv.type)));
      if (isBig(st.kind) || myBest < foeMax) {
        let t = `${st.who} har Pokémon av typen ${typeList(foeTypes)}, upp till nivå ${foeMax}.`;
        if (myBest < foeMax) t += ` Träna först! Tryck på Kämpa i stället när en vild Pokémon dyker upp, tills din bästa Pokémon är nivå ${foeMax}.`;
        if (good.length) t += fit ? ` ${name(fit)} är bra mot dem. Sätt den först i laget!` : ` ${typeList(good.slice(0, 2))} är bra mot dem. Försök fånga en sådan Pokémon.`;
        lines.push(t);
      }
    }
    if (!a.deep && pos === STOPS.length - 1 && P.beaten.includes(pos)) {
      const next = AREAS[AREAS.indexOf(a) + 1];
      lines.push(next ? `Du har klarat ${a.name}! Tryck på Till ${next.name} för att fortsätta.` : `Du har alla ${allBadges()} märken! Nu kan du försöka fånga alla 151. Du har ${state.caught.length}.`);
    }
    const evo = state.team.map((m) => ({ m, l: (EVOLVE[m.id] || []).map(([, l]) => l)[0] })).filter((x) => x.l).sort((x, y) => (x.l - x.m.lvl) - (y.l - y.m.lvl))[0];
    if (evo && evo.l - evo.m.lvl <= 3) lines.push(`${name(evo.m)} utvecklas snart! Bara ${evo.l - evo.m.lvl} ${evo.l - evo.m.lvl === 1 ? 'nivå' : 'nivåer'} kvar.`);
    const w = PR.wallet();
    if (w.coins >= 20 && !w.owned.some((id) => !PR.ITEM[id] || PR.ITEM[id].price > 0)) lines.push(`Du har ${w.coins} mynt! Tryck på Byn och köp något nytt att ha på dig.`);
    if (sideLeft) lines.push('Titta vid sidan av stigen! Där finns en prickad väg till något spännande.');
    if (isNight() && !a.deep) lines.push('Det är kväll! Nu är andra Pokémon ute, till exempel Zubat, Gastly och Clefairy.');
    if (dailyOpen(a)) lines.push(caughtCount() >= 145 && !state.caught.includes(151) ? 'Någon har sett en rosa Pokémon! Tryck på Dagens spår och följ Morfar Anders.' : 'Morfar Anders har gömt ett spår åt dig idag. Tryck på Dagens spår!');
    if (doorOpen() && (a.id === 'grotta' || a.deep)) lines.push('Det sägs att det finns en hemlig dörr långt nere i Mörka djupet. Där bor den starkaste Pokémon av alla.');
    if (!lines.length) lines.push(`Gå vidare på stigen! Du kan också trycka på ${a.wildLabel.toLowerCase()} som du har gått förbi för att fånga fler Pokémon.`);
    return lines.slice(0, 3).join(' ');
  };

  const tipHere = () => {
    const a = area();
    const ids = a.wild.map(([id]) => id);
    const have = ids.filter((id) => state.caught.includes(id)).length;
    const html = `<div class="carl-grid">${a.wild.map(([id, w]) => {
      const got = state.caught.includes(id);
      return `<span class="carl-mon${got ? '' : ' unknown'}"><img src="${img(id)}" alt=""><span>${got ? esc(BY_ID.get(id).name) : '?'}</span>${w <= 2 ? '<em>Supersällsynt</em>' : ''}</span>`;
    }).join('')}</div>`;
    const left = ids.length - have;
    return { text: `Här i ${a.name} finns ${ids.length} sorters Pokémon. Du har fångat ${have}. ${left ? `${left} kvar att hitta!` : 'Du har fångat alla här!'}`, html };
  };

  const TYPE_ROWS = [['water', 'fire'], ['fire', 'grass'], ['grass', 'water'], ['electric', 'water'], ['flying', 'grass'], ['rock', 'fire'], ['ground', 'electric'], ['psychic', 'fighting'], ['ice', 'dragon']];
  const tipTypes = () => ({
    text: 'Vissa typer är superbra mot andra. Titta på färgen under attacken!',
    html: `<div class="carl-types">${TYPE_ROWS.map(([a, b]) => `<span class="carl-row">${typeBadge(a)}<span class="carl-beats">slår</span>${typeBadge(b)}</span>`).join('')}</div>`
  });

  const tipAttack = (me, foe) => {
    const best = bestMove(me, foe);
    const foeTypes = BY_ID.get(foe.id).types;
    const e = effect(best.mv.type, foeTypes);
    if (e > 1) return { text: `Använd ${best.mv.name}! ${TYPES[best.mv.type][0]} är superbra mot ${typeList(foeTypes)}.`, move: best.mv.name };
    const other = state.team.filter((m) => m !== me && m.hp > 0).map((m) => ({ m, b: bestMove(m, foe) })).filter((x) => effect(x.b.mv.type, foeTypes) > 1)[0];
    if (e < 1) return { text: other ? `${name(me)} har inga bra attacker mot ${name(foe)}. Byt till ${name(other.m)} och använd ${other.b.mv.name}!` : `Ingen attack är superbra här. ${best.mv.name} är bäst just nu.`, move: other ? null : best.mv.name };
    return { text: other ? `${best.mv.name} fungerar bra. Men ${name(other.m)} har ${other.b.mv.name}, som är superbra mot ${name(foe)}!` : `Använd ${best.mv.name}. Den är starkast just nu.`, move: best.mv.name };
  };

  const tipBattleNow = (me, foe) => {
    if (me.hp <= maxHp(me) * 0.3) return state.potions > 0 ? `${name(me)} är nästan trött. Ge den en dryck, eller byt till en piggare Pokémon!` : `${name(me)} är nästan trött. Byt till en piggare Pokémon!`;
    return tipAttack(me, foe).text;
  };

  const Carl = {
    open: async (ctx) => {
      stopSpeaking();
      const fig = PR.avatar(CARL_LOOK, 110);
      const opts = [];
      if (ctx.where === 'map') {
        opts.push(['now', 'Vad ska jag göra nu?']);
        if (state.caught.length > 1) opts.push(['here', 'Vilka Pokémon finns här?']);
        if (Object.values(state.areas).some((p) => p.beaten && p.beaten.length)) opts.push(['types', 'Hur funkar typerna?']);
      } else if (ctx.where === 'battle') {
        opts.push(['attack', 'Vilken attack är bäst?'], ['bnow', 'Vad ska jag göra nu?'], ['types', 'Hur funkar typerna?']);
      } else if (ctx.where === 'wild') {
        opts.push(['help', `Hjälp med frågan (5 mynt)`], ['here', 'Vilka Pokémon finns här?']);
      }
      const ans = await modal({ title: 'Professor Carl', fig, cls: 'carl',
        text: `Hej ${ME.name}! Vad vill du veta?`,
        buttons: [...opts.map(([k, l]) => [k, esc(l), 'carl-opt']), ['x', 'Tack, Carl!']] });
      if (ans === 'x') return;
      let out = { text: '' };
      if (ans === 'now') out.text = tipNow();
      if (ans === 'here') out = tipHere();
      if (ans === 'types') out = tipTypes();
      if (ans === 'bnow') out.text = tipBattleNow(ctx.me, ctx.foe);
      if (ans === 'attack') {
        out = tipAttack(ctx.me, ctx.foe);
        if (out.move) view.querySelectorAll('.move').forEach((b) => b.classList.toggle('tip-glow', b.querySelector('.display').textContent === out.move));
      }
      if (ans === 'help') {
        if (ctx.helped()) out.text = 'Jag har redan hjälpt dig med den här frågan. Läs texten en gång till, du klarar det!';
        else if (PR.wallet().coins < 5) out.text = 'Hjälpen kostar 5 mynt, och du har inte så många just nu. Läs texten igen och tryck på orden du inte kan!';
        else {
          PR.spend(5); ctx.onHelp();
          const q = ctx.question;
          const left = [...view.querySelectorAll('.ask-opts .pick:not(:disabled)')];
          if (q.kind === 'truth') {
            const real = BY_ID.get(ctx.wild.id).types[0];
            out.text = `Psst! ${BY_ID.get(ctx.wild.id).name} är en ${TYPES[real][0]}-Pokémon. Stämmer det med det som står i texten?`;
          } else if (left.length > 2) {
            const wrongBtn = shuffle(left.filter((b) => b.dataset.o !== q.answer))[0];
            wrongBtn.disabled = true; wrongBtn.classList.add('gone');
            out.text = `Jag tog bort ${wrongBtn.dataset.o}. Det är inte rätt svar. Nu är det lite lättare!`;
          } else {
            out.text = `Rätt svar börjar på ${q.answer[0].toUpperCase()}. Läs texten igen!`;
          }
        }
      }
      const again = await modal({ title: 'Professor Carl', fig, cls: 'carl', text: out.text, html: out.html,
        buttons: [['more', 'Fler tips'], ['ok', 'Tack, Carl!', 'yellow']] });
      if (again === 'more') Carl.open(ctx);
    }
  };

  // Var finns den? Används av Pokémon-sidan i uppslagsverket.
  const SIDE_NAME = { 'skog-pika': 'Gula spår', 'skog-snorlax': 'Snorlax på stigen', 'strand-lapras': 'Båten till ön', 'grotta-clefairy': 'Kristallerna', 'himmel-ballong': 'Luftballongen', 'spok-lykta': 'Lyktspåret' };
  const whereIs = (id) => {
    const out = [], add = (t) => { if (!out.includes(t)) out.push(t); };
    const tag = (w) => w <= 2 ? ' (supersällsynt)' : w <= 8 ? ' (ovanlig)' : '';
    for (const a of [...AREAS, DEEP, SAFARI]) {
      const hit = a.wild.find(([x]) => x === id);
      if (hit) add(`${a.name}${tag(hit[1])}`);
      for (const sd of a.sides || []) {
        if (sd.prize && sd.prize[0] === id) add(`${a.name}: ${sd.label || SIDE_NAME[sd.id] || 'en sidostig'}`);
        if (sd.dig && sd.dig.choices.some(([c]) => c === id)) add(`${a.name}: ${sd.dig.label}`);
      }
    }
    if (id === 138 || id === 140) add('Grottan: Gruvhyddan (fossil)');
    if (id === 133) add('Vulkanen: Varma källan');
    if (id === 93) add('Spökskogen: Hemsökta huset');
    if (NIGHT.some(([x]) => x === id)) add('Alla områden på kvällen');
    for (const [pl, list] of Object.entries(FISH_POOLS)) if (list.some(([x]) => x === id)) add(`Fiske: ${FISH_PLACE[pl]}`);
    for (const [pl, list] of Object.entries(NIGHT_FISH)) if (list.some(([x]) => x === id)) add(`Kvällsfiske: ${FISH_PLACE[pl]}`);
    if ([1, 4, 7].includes(id)) add('Välj den som första Pokémon i äventyret');
    if (id === 150) add('Mörka djupet: Den hemliga dörren, när du har fem märken');
    if (id === 151) add('Morfars Dagens spår, när du har fångat 145 olika');
    for (const [f, l] of Object.entries(EVOLVE)) for (const [t, lv] of l) if (t === id) add(`Utvecklas från ${BY_ID.get(+f).name} på nivå ${lv}`);
    return out;
  };
  window.Aventyr = {
    render: () => { if (!state.team.length) renderStart(); else renderMap(); },
    whereIs,
    // Används av syskon.js för byten: ändra sparat läge för tränaren som spelar nu.
    edit: (fn) => { const r = fn(state, { make, maxHp }); save(); return r; },
    maxHp
  };
  // Om appen öppnades direkt på äventyret hann app.js visa sidan innan den här filen laddades.
  if (location.hash === '#aventyr') window.Aventyr.render();
})();
