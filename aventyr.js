// Äventyret: grunden (attacker, utveckling, områden, sparat läge, ikoner och rutan). Varje spelare har ett eget äventyr.
// Använder hjälpfunktioner som app.js lägger i window.SD.
// Äventyret är uppdelat i flera aventyr-filer. De delar på saker via window.AventyrInre och läses in i ordning (se index.html).
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return; // ingen spelare vald än
  const AV = (window.AventyrInre = {});
  // Finns i en fil som läses in senare. Anropas först när allt är inläst.
  const fwd = (n) => (...x) => AV[n](...x);
  const stopsOf = fwd('stopsOf');
  const startBattle = fwd('startBattle');
  const { ME, PR, fmt } = SD;
  const LV = () => PR.textLevel();
  const { BY_ID, TYPES, img, tint, esc, speak, stopSpeaking, I, wordsHtml, shuffle, markSeen, view, toast, heightText, heightCmp, $ } = SD;
  const KEY = PR.key('adventure');
  // Akt 2: Morgonlandet sparas för sig i svantedex-p<id>-morgon (samma form som äventyret, plus land: 'morgon' och here).
  // here = true betyder att tränaren är i Morgonlandet just nu. Kanto-sparningen i KEY rörs inte under tiden.
  const MKEY = PR.key('morgon');
  // Akt 3: Väderlandet sparas likadant i svantedex-p<id>-vader (land: 'vader').
  const VKEY = PR.key('vader');
  // Alla länder. LANDS[land].key är sparnyckeln. Kanto är hemma och har inget here.
  const LANDS = { kanto: { key: KEY }, morgon: { key: MKEY }, vader: { key: VKEY } };
  const landOf = (key) => Object.keys(LANDS).find((l) => LANDS[l].key === key);
  let LAND = 'kanto';
  const inMorgon = () => LAND === 'morgon';
  const inVader = () => LAND === 'vader';
  const away = () => LAND !== 'kanto'; // i något av de nya länderna
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- Regler (regler.js, samma som simulatorn i tests/strider.js använder) ----------
  const RULES = window.Regler(BY_ID);
  const { SUPER, effect, movesFor, EVOLVE, maxHp, atkStat, defStat, xpNeed, weakXp, isBig } = RULES;

  // ---------- Pokémon i äventyret ----------
  const make = (id, lvl) => { const m = { uid: state ? state.uid++ : 0, id, lvl, xp: 0, hp: 0 }; m.hp = maxHp(m); return m; };
  const name = (m) => BY_ID.get(m.id).name;
  const healAll = () => state.team.forEach((m) => { m.hp = maxHp(m); });

  // ---------- Områden ----------
  const LAYOUT_A = [[6, 80], [15, 60], [24, 80], [33, 58], [40, 34], [50, 20], [60, 37], [68, 60], [77, 80], [87, 64], [78, 40], [93, 16]];
  const LAYOUT_B = [[7, 22], [17, 42], [11, 66], [25, 82], [37, 64], [45, 40], [57, 22], [70, 38], [63, 64], [77, 82], [90, 62], [92, 26]];
  // Egna stigar (v103): Isgrottan går in och ner i grottan och slutar längst ner, Nattborgen klättrar uppför borgen till tronen.
  const LAYOUT_IS = [[6, 16], [19, 26], [32, 14], [45, 26], [58, 14], [71, 26], [86, 16], [88, 52], [72, 62], [56, 50], [40, 62], [14, 80]];
  const LAYOUT_BORG = [[8, 86], [24, 78], [40, 88], [56, 78], [72, 86], [88, 70], [74, 50], [56, 44], [38, 54], [20, 44], [30, 18], [54, 14]];
  const KINDS = ['start', 'grass', 'chest', 'grass', 'trainer', 'grass', 'center', 'grass', 'trainer', 'grass', 'chest', 'leader'];
  const AREAS = [
    { id: 'skog', name: 'Skogen', base: 2, layout: LAYOUT_A, mirror: false, bg: '#D3EDC6', deco: '#B4DE9E', road: '#F3E3B5',
      wildLabel: 'Gräs', wildColor: '#5FAE48', wildIcon: 'leaf',
      wild: [[10, 30], [13, 30], [16, 25], [19, 25], [21, 12], [43, 15], [69, 15], [46, 10], [48, 10], [29, 8], [32, 8], [23, 8], [25, 3], [52, 6], [56, 6]],
      sides: [{ id: 'skog-backen', type: 'spot', from: 1, x: 4, y: 42, label: 'Bäcken', text: 'En liten bäck porlar genom skogen. Där simmar fiskar!' }, { id: 'lotta', from: 3, x: 19, y: 36, who: 'Farmor Lotta' }, { id: 'skog-pika', type: 'trail', from: 5, x: 37, y: 8, prize: [25, 6] }, { id: 'skog-snorlax', type: 'sleeper', from: 7, x: 57, y: 88, prize: [143, 8] },
        { id: 'skog-bikupa', type: 'trail', guide: 'lotta', color: '#E9A23B', from: 9, x: 96, y: 92, prize: [127, 9], label: 'Bikupan', doneLabel: 'Bikupan klar', h1: 'Smyg förbi bikupan', found: 'Klick klick! Något har stora klor …', hello: 'Hej {namn}! Mina bin har fått besök av arga Beedrill. Kan du läsa vägen förbi dem? Det gömmer sig något spännande bakom bikupan.', done: 'Tack {namn}! Nu är bina lugna igen.' }],
      berries: [[2, 31, 92], [6, 57, 52], [9, 96, 80]],
      // Lillemors trädgård (tradgard.js): sidostigen leder till sidan #tradgard.
      garden: { id: 'skog-lillemor', from: 2, x: 40, y: 90 },
      trainers: [['Tränare Ella', [[19, 6], [21, 6]]], ['Tränare Max', [[16, 7], [13, 7], [10, 8]]]],
      leader: ['Skogsledaren Ida', [[69, 8], [12, 9], [70, 9]]], badge: 'Lövmärket' },
    { id: 'strand', name: 'Stranden', base: 6, layout: LAYOUT_A, mirror: true, bg: '#F6E7B8', deco: '#BFE3F5', road: '#FFF6DC',
      wildLabel: 'Vatten', wildColor: '#3D8BEA', wildIcon: 'drop',
      wild: [[129, 30], [72, 25], [98, 25], [118, 22], [60, 20], [54, 15], [116, 15], [120, 12], [90, 12], [79, 9], [86, 9], [7, 2], [131, 2], [102, 5], [114, 3]],
      // Mankey i palmen (visitPalm i aventyr-sidostigar.js) ger ett bananfrö till Lillemors trädgård.
      palm: { from: 1, x: 4, y: 36 },
      sides: [{ id: 'fabbe', type: 'fish', from: 3, x: 82, y: 36 },
        { id: 'strand-slott', type: 'dig', from: 9, x: 6, y: 90, dig: { look: 'fabbe', who: 'Fiskar-Fabbe', thing: 'skatten', title: 'Gräv i sandslottet', choices: [[98, 'Krabby'], [120, 'Staryu']], foundTitle: 'Du hittade ett stort skal!', foundText: 'Två Pokémon gömmer sig i sanden. Vilken vill du ha?', after: 'Den kryper glatt fram ur sanden.', lvl: 12, label: 'Sandslottet', doneLabel: 'Slottet klart', hello: 'Hej {namn}! Jag byggde ett sandslott, och nu prasslar det därinne. Vill du gräva och se vad som gömmer sig?', done: 'Snyggt grävt, {namn}! Sandslottet står kvar.' } },
        { id: 'strand-lapras', type: 'trail', boat: true, from: 7, x: 42, y: 88, prize: [131, 10], h1: 'Båttur med Kapten Sara', ask: 'Vart åker båten?', found: 'Vid ön simmar något stort …' }],
      trainers: [['Tränare Lo', [[129, 10], [118, 10], [72, 11]]], ['Tränare Sam', [[98, 11], [21, 11], [72, 11]]]],
      leader: ['Strandledaren Mira', [[118, 10], [55, 11], [121, 12]]], badge: 'Vågmärket' },
    { id: 'grotta', name: 'Grottan', base: 10, layout: LAYOUT_B, mirror: false, bg: '#DCD5E8', deco: '#C3B8D6', road: '#F0EAF7',
      wildLabel: 'Grotta', wildColor: '#7B6A9E', wildIcon: 'rock',
      wild: [[41, 30], [74, 28], [50, 22], [27, 20], [66, 15], [92, 15], [46, 12], [104, 10], [35, 9], [95, 9], [111, 6], [138, 2], [140, 2]],
      sides: [{ id: 'grotta-sjo', type: 'spot', from: 9, x: 90, y: 90, label: 'Underjordiska sjön', text: 'Djupt inne i grottan ligger en svart, stilla sjö. Vad kan simma där?' }, { id: 'grotta-fossil', type: 'dig', from: 2, x: 6, y: 88 },
        { id: 'grotta-vagn', type: 'race', from: 4, x: 46, y: 95, race: { look: 'stefan', key: 'vagn', title: 'Gruvvagnen med Farfar Stefan', label: 'Gruvvagnen', verb: 'åkte', hello: 'Hej {namn}! Hoppa in i gruvvagnen! Läs namnen snabbt, så rullar vagnen fortare på rälsen.' } },
        { id: 'grotta-clefairy', type: 'trail', crystal: true, from: 6, x: 42, y: 10, prize: [35, 12], h1: 'Följ de glittrande kristallerna!', found: 'Något glittrar i mörkret …' }],
      trainers: [['Tränare Bo', [[41, 17], [74, 17], [50, 18]]], ['Tränare Nils', [[66, 18], [104, 18], [95, 19]]]],
      leader: ['Grottledaren Sten', [[75, 20], [111, 20], [95, 21], [93, 22]]], badge: 'Stenmärket' },
    { id: 'vulkan', name: 'Vulkanen', base: 14, layout: LAYOUT_B, mirror: true, bg: '#F7D2C0', deco: '#EDAE92', road: '#FDEBDF',
      wildLabel: 'Lava', wildColor: '#E8613B', wildIcon: 'flame',
      wild: [[37, 25], [58, 25], [77, 22], [109, 18], [88, 15], [81, 15], [100, 12], [126, 9], [125, 6], [4, 2], [106, 3], [107, 3]],
      sides: [{ id: 'vulkan-kalla', type: 'spring', from: 3, x: 96, y: 91 }, { id: 'vulkan-glod', type: 'quiz', from: 8, x: 48, y: 90 },
        { id: 'vulkan-lava', type: 'trail', guide: 'hannes', color: '#E8613B', from: 5, x: 66, y: 10, prize: [78, 20], label: 'Lavastenarna', doneLabel: 'Över lavan', h1: 'Hoppa över lavan', found: 'Något stampar med glödande hovar …', hello: 'Hej {namn}! Över lavan finns en ovanlig Pokémon. Läs noga vilken sten du ska hoppa på!', done: 'Bra hoppat, {namn}! Du klarade lavan.' }],
      trainers: [['Tränare Kim', [[58, 22], [77, 22], [37, 23]]], ['Tränare Alva', [[126, 23], [110, 23], [88, 24]]]],
      leader: ['Vulkanledaren Saga', [[78, 26], [126, 26], [59, 27], [6, 28]]], badge: 'Eldmärket' },
    { id: 'sno', name: 'Snöberget', base: 18, layout: LAYOUT_A, mirror: false, bg: '#DDEFFA', deco: '#F7FBFF', road: '#FFFFFF', sky: '#CFE6FF',
      wildLabel: 'Snö', wildColor: '#5BA8D9', wildIcon: 'snow',
      wild: [[86, 25], [90, 25], [87, 18], [124, 15], [55, 12], [61, 12], [91, 8], [131, 2], [108, 4], [128, 4]],
      sides: [{ id: 'sno-isfiske', type: 'spot', from: 5, x: 36, y: 10, label: 'Isfisket', text: 'Någon har borrat ett hål i isen. Här kan man isfiska!' }, { id: 'sno-igloo', type: 'collect', quest: 'signe', from: 3, x: 19, y: 36 }, { id: 'sno-pulka', type: 'race', from: 7, x: 57, y: 88 }],
      berries: [[2, 31, 92], [6, 57, 52], [9, 96, 80]],
      trainers: [['Kusin Nanna', [[87, 23], [91, 24], [124, 24]]], ['Tränare Ville', [[55, 25], [148, 25], [61, 26]]]],
      leader: ['Snöledaren Alicia', [[87, 26], [124, 27], [91, 27], [131, 29]]], badge: 'Ismärket' },
    { id: 'himmel', name: 'Himlaskogen', base: 22, layout: LAYOUT_A, mirror: true, bg: '#E6EEFF', deco: '#FFFFFF', road: '#FFF6DC', sky: '#BFD8FF',
      wildLabel: 'Moln', wildColor: '#7F9BE0', wildIcon: 'cloud',
      wild: [[17, 25], [22, 22], [84, 20], [12, 18], [39, 15], [96, 15], [63, 12], [83, 8], [122, 6], [123, 5], [137, 4], [113, 3], [127, 4]],
      sides: [{ id: 'himmel-ballong', type: 'trail', balloon: true, from: 3, x: 82, y: 36, prize: [18, 24], h1: 'Ballongtur med Morfar Anders', ask: 'Vart flyger ballongen?', found: 'Bakom molnet flyger något stort …' },
        { id: 'himmel-holk', type: 'nest', from: 7, x: 42, y: 88 },
        { id: 'himmel-bro', type: 'trail', guide: 'sara', color: '#E8679E', from: 10, x: 6, y: 40, prize: [137, 26], label: 'Regnbågsbron', doneLabel: 'Bron klar', h1: 'Gå över Regnbågsbron', found: 'Något blinkar längst bort på bron …', hello: 'Ahoj {namn}! Regnbågsbron är hal. Läs vilken färg du ska gå på, så kommer du över!', done: 'Vilken fin promenad på regnbågen, {namn}!' }],
      trainers: [['Tränare Signe', [[17, 32], [39, 33], [12, 33]]], ['Tränare Hedda', [[84, 33], [96, 33], [22, 34]]]],
      leader: ['Himlaledaren Sam', [[18, 33], [122, 33], [123, 34], [65, 35]]], badge: 'Molnmärket' },
    { id: 'spok', name: 'Spökskogen', base: 26, layout: LAYOUT_B, mirror: false, bg: '#4A4470', deco: '#5B5585', road: '#8C84B8', sky: '#2E2A48',
      wildLabel: 'Dimma', wildColor: '#9B7FE6', wildIcon: 'ghost',
      wild: [[92, 24], [41, 20], [48, 18], [44, 15], [104, 14], [47, 12], [93, 10], [42, 10], [49, 8], [97, 8], [105, 5], [115, 4], [94, 1]],
      sides: [{ id: 'spok-hus', type: 'house', from: 2, x: 6, y: 88 }, { id: 'spok-glanta', type: 'trail', guide: 'bu', night: true, color: '#C9B6FF', from: 9, x: 91, y: 90, prize: [36, 30], label: 'Månskensgläntan', doneLabel: 'Gläntan', h1: 'Månskensgläntan', found: 'I gläntan dansar någon i månskenet …', hello: 'Buuu, {namn}! Ikväll lyser månen. Följ med till gläntan, så får du se något fint!', done: 'Visst var dansen vacker, {namn}?' }, { id: 'spok-lykta', type: 'trail', lantern: true, from: 6, x: 42, y: 10, prize: [94, 30], h1: 'Tänd lyktorna med Spöket Bu', ask: 'Vart går du?', found: 'Något skrattar i mörkret …' }],
      trainers: [['Kusin Hugo', [[93, 38], [105, 38], [42, 39]]], ['Kusin Sixten', [[97, 39], [49, 39], [115, 40]]]],
      leader: ['Spökledaren Luna', [[105, 42], [97, 42], [42, 43], [94, 45]]], badge: 'Spökmärket' },
    // Drakfjället (PLAN.md Plan 21): hemligt område. Öppnas när det hemliga pusslet är klart och alla sju märken är vunna.
    // Dratini, Dragonair, Dragonite och Aerodactyl finns bara här. Morbror Olof möter barnen första gången.
    { id: 'drak', name: 'Drakfjället', secret: true, base: 32, layout: LAYOUT_A, mirror: true, bg: '#D5DEE8', deco: '#B9C6D6', road: '#EEF2F7', sky: '#AFC3DA',
      wildLabel: 'Fjäll', wildColor: '#5A6FB0', wildIcon: 'cloud',
      wild: [[130, 20], [95, 18], [117, 16], [24, 15], [75, 14], [111, 12], [22, 12], [131, 8], [112, 8], [6, 6], [147, 6], [148, 3], [142, 2], [149, 1]],
      // Steg 4: Vattenfallet (fiske), Fossilklippan (bärnsten blir Aerodactyl) och Drakboet (ägg som kläcks till Dratini, aventyr-drak.js)
      sides: [{ id: 'drak-fall', type: 'spot', from: 3, x: 80, y: 34, label: 'Vattenfallet', text: 'Ett högt vattenfall dånar ner från fjället. I bassängen glittrar något blått.' },
        { id: 'drak-klippa', type: 'dig', from: 5, x: 32, y: 8, dig: { look: 'olof', who: 'Morbror Olof', thing: 'bärnstenen', title: 'Gräv i Fossilklippan', choices: [[142, 'Aerodactyl']], foundTitle: 'Du hittade en bärnsten!', foundText: 'Inuti den gula bärnstenen finns något urgammalt. Morbror Olof kan väcka det till liv!', after: 'Aerodactyl vaknar och flyger ett varv runt klippan.', lvl: 34, label: 'Fossilklippan', doneLabel: 'Klippan', hello: 'Hej {namn}! I den här klippan finns gamla fossiler. Jag tror att det gömmer sig en bärnsten här. Ska vi gräva?', done: 'Vilken fin Aerodactyl, {namn}! Den har sovit i miljoner år.' } },
        { id: 'drak-bo', type: 'egg', from: 8, x: 42, y: 92 },
        // Steg 5: Molnen. När Embla är besegrad flyger Dragonite upp barnet till Articuno, Zapdos och Moltres (aventyr-drak.js).
        { id: 'drak-moln', type: 'sky', from: 11, x: 22, y: 4 }],
      trainers: [['Klättraren Måns', [[95, 40], [117, 41], [24, 41]]], ['Drakvännen Kim', [[112, 42], [22, 42], [130, 43]]]],
      leader: ['Drakledaren Embla', [[142, 46], [130, 47], [148, 48], [149, 50]]], badge: 'Drakmärket' }
  ];
  // De sju vanliga områdena. Drakfjället räknas inte in när man pratar om "alla märken".
  const MAIN = AREAS.filter((a) => !a.secret);
  const COUNT_WORD = { 4: 'fyra', 5: 'fem', 6: 'sex', 7: 'sju', 8: 'åtta' };
  const allBadges = () => COUNT_WORD[MAIN.length] || String(MAIN.length);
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

  // Safariparken (PLAN.md plan 3 steg 4): inga strider, egna safaribollar.
  const SAFARI = { id: 'safari', name: 'Safariparken', base: 14, safari: true, mirror: false,
    kinds: ['start', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass', 'grass'],
    layout: [[8, 80], [20, 56], [34, 76], [46, 50], [58, 74], [70, 46], [82, 66], [92, 30]],
    bg: '#F3E6B5', deco: '#E2CC85', road: '#FFF8E2', sky: '#FFE9B0',
    wildLabel: 'Savann', wildColor: '#C89B3C', wildIcon: 'leaf',
    wild: [[128, 18], [84, 18], [111, 15], [115, 12], [102, 12], [123, 10], [127, 10], [29, 10], [32, 10], [30, 6], [33, 6], [49, 8], [113, 5]] };
  const SAFARI_PRICE = 30;
  // Mästarön (PLAN.md Plan 22, slutet på akt 1): öppnas med alla åtta märken. Inte med i AREAS, så "alla märken" påverkas inte.
  // Först Träningsstranden (vilda Pokémon nivå 47–50), sedan ett Center och därefter turneringen:
  // fyra Mästarvakter och sist Farbror Danne. Ger inget märke. Förlorar man börjar turneringen om (aventyr-mastar.js).
  const MASTER = { id: 'mastar', name: 'Mästarön', master: true, base: 47, mirror: false,
    kinds: ['start', 'grass', 'grass', 'grass', 'center', 'trainer', 'trainer', 'trainer', 'trainer', 'leader'],
    layout: [[6, 84], [17, 62], [28, 82], [38, 60], [47, 80], [56, 52], [66, 70], [74, 44], [84, 60], [92, 18]],
    bg: '#F4E7C5', deco: '#BFE3F5', road: '#FFF8E8', sky: '#BFE3F5',
    wildLabel: 'Strand', wildColor: '#E8A33D', wildIcon: 'drop',
    wild: [[130, 14], [59, 12], [68, 10], [76, 10], [112, 10], [103, 9], [121, 8], [91, 8], [65, 7], [131, 7], [134, 6], [135, 6], [136, 6], [94, 6], [143, 5]],
    trainers: [['Vulkanledaren Saga', [[59, 52], [78, 52], [126, 53], [136, 53], [6, 54]]], ['Snöledaren Alicia', [[87, 53], [91, 53], [124, 54], [131, 55]]],
      ['Spökledaren Luna', [[93, 54], [42, 54], [97, 55], [105, 55], [94, 56]]], ['Drakledaren Embla', [[142, 55], [130, 55], [148, 56], [149, 56]]]],
    leader: ['Farbror Danne', [[65, 58], [68, 59], [143, 59], [130, 60], [6, 60], [151, 62]]], badge: null,
    sides: [{ id: 'mastar-hall', type: 'hall', from: 0, x: 24, y: 30 }] };
  // ---------- Akt 2: Morgonlandet (PLAN.md Plan 23) ----------
  // Åtta områden. soon: true = byggs senare (syns men går inte att gå till än).
  const MORGON = [
    { id: 'farje', land: 'morgon', name: 'Färjestad', base: 3, layout: LAYOUT_A, mirror: false, bg: '#E3EEF5', deco: '#B9D6E8', road: '#FFF6DC', sky: '#BFE3F5',
      wildLabel: 'Gräs', wildColor: '#4F9A8A', wildIcon: 'leaf',
      wild: [[161, 30], [16, 25], [19, 25], [165, 18], [187, 14], [179, 10], [183, 8], [194, 8], [172, 3], [190, 4]],
      night: [[163, 25], [167, 18], [170, 5]],
      trainers: [['Seglaren Mia', [[161, 5], [16, 6]]], ['Fiskarpojken Kalle', [[129, 5], [183, 6], [170, 7]]]],
      leader: ['Vindledaren Vera', [[16, 8], [163, 9], [17, 11]]], badge: 'Vindmärket',
      // type 'mo' visas och öppnas av aventyr-morgon.js (visitMo)
      sides: [{ id: 'farje-willys', type: 'mo', kind: 'willys', from: 0, x: 3, y: 50, label: 'Willys' },
        { id: 'farje-gast', type: 'mo', kind: 'gast', from: 1, x: 13, y: 26, label: 'Lotta och Stefan' },
        { id: 'farje-skola', type: 'mo', kind: 'skola', from: 2, x: 25, y: 42, label: 'Skolan' },
        { id: 'farje-hamn', type: 'spot', from: 8, x: 66, y: 90, label: 'Hamnen', text: 'Båtar guppar i hamnen. Här nappar havets Pokémon!' },
        { id: 'farje-fyren', type: 'mo', kind: 'fyren', from: 9, x: 97, y: 90, label: 'Fyren' },
        { id: 'farje-kusin', type: 'mo', kind: 'kusin', from: 0, x: 44, y: 86, label: 'Kusinerna' },
        { id: 'farje-cykel', type: 'mo', kind: 'cykel', from: 0, x: 37, y: 8, label: 'Cykelbanan' }] },
    { id: 'bar', land: 'morgon', name: 'Bärskogen', base: 9, layout: LAYOUT_A, mirror: true, bg: '#D3EDC6', deco: '#9ACB86', road: '#F3E3B5', sky: '#BFE3F5',
      wildLabel: 'Buskar', wildColor: '#5FAE48', wildIcon: 'leaf', eyes: true,
      wild: [[165, 25], [167, 22], [10, 20], [13, 20], [187, 15], [191, 15], [43, 12], [69, 12], [190, 10], [204, 9], [216, 7], [185, 5], [193, 4], [214, 3], [182, 3]],
      night: [[163, 20], [167, 15], [92, 8], [198, 4]],
      trainers: [['Insektsfångaren Tim', [[165, 13], [13, 14], [167, 14]]], ['Bärplockaren Lisa', [[187, 14], [191, 15], [43, 16]]]],
      leader: ['Skogsledaren Ivar', [[165, 18], [204, 20], [188, 20], [214, 22]]], badge: 'Skogsmärket',
      sides: [{ id: 'bar-fritids', type: 'mo', kind: 'fritids', from: 1, x: 96, y: 42, label: 'Fritids' },
        { id: 'bar-loppis', type: 'mo', kind: 'loppis', from: 3, x: 79, y: 36, label: 'Loppis' },
        { id: 'bar-tavling', type: 'mo', kind: 'tavling', from: 6, x: 33, y: 12, label: 'Insektstävlingen' },
        { id: 'bar-helgedom', type: 'mo', kind: 'helgedom', from: 9, x: 9, y: 90, label: 'Den gamla stenen' }] },
    { id: 'ruin', land: 'morgon', name: 'Ruinerna', base: 15, layout: LAYOUT_A, mirror: false, bg: '#E8DFC9', deco: '#CDBE9C', road: '#F7EFD9', sky: '#BFE3F5',
      wildLabel: 'Stenar', wildColor: '#B6A136', wildIcon: 'rock',
      wild: [[74, 25], [201, 20], [177, 18], [27, 18], [41, 15], [231, 12], [206, 10], [203, 9], [95, 8], [207, 8], [213, 6], [235, 4], [196, 3]],
      night: [[200, 15], [92, 10], [41, 10]],
      trainers: [['Arkeologen Elsa', [[74, 19], [201, 20], [177, 22]]], ['Grottkillen Oskar', [[41, 20], [95, 22], [207, 23]]]],
      leader: ['Stenledaren Greta', [[74, 24], [95, 25], [231, 26], [185, 29]]], badge: 'Stenmärket',
      // Jättestenen (stopp 2 till 3) och Unown-platserna sköts av aventyr-ruinerna.js
      sides: [{ id: 'ruin-unown', type: 'mo', kind: 'unown', from: 3, x: 15, y: 30, label: 'Unown-väggen' },
        { id: 'ruin-kammare', type: 'mo', kind: 'kammare', from: 6, x: 50, y: 62, label: 'Kammaren' }] },
    { id: 'lykt', land: 'morgon', name: 'Lyktstaden', base: 20, layout: LAYOUT_A, mirror: false, bg: '#F7E1C8', deco: '#F2C9A0', road: '#FFF6DC', sky: '#F5B67A',
      wildLabel: 'Gränd', wildColor: '#E8613B', wildIcon: 'flame',
      wild: [[37, 22], [58, 22], [77, 18], [218, 18], [54, 15], [118, 14], [231, 12], [234, 10], [192, 10], [190, 9], [209, 8], [126, 4], [235, 3], [242, 2]],
      night: [[228, 20], [198, 12], [200, 10], [164, 10]],
      trainers: [['Lykttändaren Minh', [[37, 27], [218, 29], [58, 30]]], ['Marknadsflickan Lan', [[183, 27], [192, 29], [231, 30]]]],
      leader: ['Lyktledaren Linh', [[58, 32], [218, 34], [228, 34], [126, 35], [59, 38]]], badge: 'Lyktmärket',
      // Platserna sköts av aventyr-lyktstaden.js
      sides: [{ id: 'lykt-tag', type: 'mo', kind: 'tag', from: 0, x: 4, y: 44, label: 'Stationen' },
        { id: 'lykt-marknad', type: 'mo', kind: 'marknad', from: 2, x: 40, y: 88, label: 'Flytande marknaden' },
        { id: 'lykt-lotte', type: 'mo', kind: 'lotte', from: 3, x: 22, y: 30, label: 'Lotte Mart' },
        { id: 'lykt-lyktor', type: 'mo', kind: 'lyktor', from: 6, x: 68, y: 12, label: 'Lyktfesten' }] },
    { id: 'klock', land: 'morgon', name: 'Klocktornet', base: 25, layout: LAYOUT_A, mirror: true, bg: '#E5DDF0', deco: '#CFC2E6', road: '#F4EFFA', sky: '#B9A8D8',
      wildLabel: 'Trappor', wildColor: '#735797', wildIcon: 'ghost',
      wild: [[92, 22], [96, 20], [164, 18], [178, 15], [234, 15], [203, 12], [93, 10], [241, 8], [97, 6], [200, 6], [202, 5], [233, 3]],
      night: [[198, 18], [200, 12], [93, 8], [169, 3]],
      trainers: [['Klockputsaren Alma', [[96, 31], [178, 32], [164, 34]]], ['Spökjägaren Nils', [[92, 32], [200, 34], [93, 35]]]],
      leader: ['Klockledaren Holger', [[241, 35], [203, 37], [164, 37], [97, 38], [217, 40]]], badge: 'Klockmärket',
      // Platserna, tornets topp (vändningen) och klockan sköts av aventyr-klocktornet.js
      sides: [{ id: 'klock-brand', type: 'mo', kind: 'brand', from: 3, x: 82, y: 36, label: 'Brända tornet' },
        { id: 'klock-urverk', type: 'mo', kind: 'urverk', from: 6, x: 50, y: 64, label: 'Urverket' },
        { id: 'klock-spel', type: 'mo', kind: 'klockspel', from: 8, x: 6, y: 92, label: 'Klockspelet' },
        { id: 'klock-hooh', type: 'mo', kind: 'hooh', from: 11, x: 20, y: 6, label: 'Regnbågsfjädern' }] },
    { id: 'virvel', land: 'morgon', island: true, name: 'Virvelöarna', base: 30, layout: LAYOUT_A, mirror: false, bg: '#D6EEF7', deco: '#F6E7B8', road: '#FFF6DC', sky: '#BFE3F5',
      wildLabel: 'Vatten', wildColor: '#3D8BEA', wildIcon: 'drop',
      wild: [[72, 22], [120, 18], [98, 18], [79, 15], [116, 14], [90, 12], [183, 12], [222, 10], [223, 10], [211, 9], [117, 6], [184, 6], [186, 4], [226, 4], [199, 3], [131, 2]],
      night: [[170, 18], [171, 8], [73, 6]],
      trainers: [['Surfaren Leo', [[72, 35], [120, 36], [184, 37]]], ['Dykaren Ines', [[98, 36], [211, 37], [222, 38]]]],
      leader: ['Vattenledaren Nora', [[226, 36], [171, 37], [224, 37], [195, 38], [230, 41]]], badge: 'Vågmärket',
      // Platserna sköts av aventyr-virvel.js
      sides: [{ id: 'virvel-flyg', type: 'mo', kind: 'flyg', from: 0, x: 4, y: 44, label: 'Flygplatsen' },
        { id: 'virvel-fiske', type: 'spot', from: 2, x: 36, y: 90, label: 'Bryggan', text: 'Vågorna skvalpar mot bryggan. Här nappar havets Pokémon!' },
        { id: 'virvel-strom', type: 'mo', kind: 'strom', from: 3, x: 22, y: 28, label: 'Strömmarna' },
        { id: 'virvel-dyk', type: 'mo', kind: 'dyk', from: 6, x: 66, y: 10, label: 'Dykplatsen' },
        { id: 'virvel-lugia', type: 'mo', kind: 'lugia', from: 9, x: 94, y: 90, label: 'Virvelgrottan' },
        { id: 'virvel-bat', type: 'mo', kind: 'vagbat', from: 3, x: 48, y: 84, label: 'Lilla båten' }] },
    { id: 'is', land: 'morgon', name: 'Isgrottan', base: 36, layout: LAYOUT_IS, mirror: false, bg: '#E6F3F8', deco: '#C9E6F2', road: '#FFFFFF', sky: '#BFE3F5',
      wildLabel: 'Is', wildColor: '#7ACFCB', wildIcon: 'snow',
      wild: [[220, 22], [86, 18], [90, 16], [225, 15], [41, 14], [215, 12], [221, 10], [124, 8], [87, 6], [91, 4], [131, 2]],
      night: [[215, 15], [42, 12], [93, 8]],
      trainers: [['Skidåkaren Frida', [[220, 37], [87, 38], [225, 39]]], ['Sam', [[198, 39], [215, 40], [229, 41]]]],
      leader: ['Isledaren Tove', [[221, 40], [87, 41], [124, 41], [215, 42], [131, 44]]], badge: 'Ismärket',
      // Platserna sköts av aventyr-isgrottan.js
      sides: [{ id: 'is-bastu', type: 'mo', kind: 'bastu', from: 1, x: 8, y: 48, label: 'Topis bastu' },
        { id: 'is-vak', type: 'spot', from: 2, x: 30, y: 44, label: 'Isvaken', text: 'Ett runt hål i isen. Här nappar det året om!' },
        { id: 'is-glid', type: 'mo', kind: 'isglid', from: 6, x: 96, y: 36, label: 'Isglidet' }] },
    { id: 'stal', land: 'morgon', name: 'Stålberget', base: 42, layout: LAYOUT_A, mirror: false, bg: '#D5D8E2', deco: '#B9BDCB', road: '#EEF0F5', sky: '#5A6180',
      wildLabel: 'Berg', wildColor: '#9A9AB8', wildIcon: 'rock',
      wild: [[74, 20], [75, 16], [81, 16], [95, 14], [227, 12], [82, 10], [41, 10], [215, 8], [212, 4], [208, 3], [246, 2]],
      night: [[198, 15], [228, 12], [42, 12]],
      trainers: [['Gruvarbetaren Ylva', [[74, 43], [95, 44], [81, 44]]], ['Mekanikern Arvid', [[82, 44], [205, 45], [227, 46]]]],
      leader: ['Stålledaren Rune', [[208, 46], [227, 47], [205, 47], [82, 48], [212, 50]]], badge: 'Stålmärket',
      // Mörkret, platserna och slutet på kartan sköts av aventyr-stalberget.js
      sides: [{ id: 'stal-verkstad', type: 'mo', kind: 'verkstad', from: 0, x: 4, y: 44, label: 'Verkstaden' },
        { id: 'stal-station', type: 'mo', kind: 'vaxlar', from: 3, x: 22, y: 30, label: 'Stationen' },
        { id: 'stal-gruva', type: 'mo', kind: 'gruva', from: 6, x: 66, y: 10, label: 'Gruvan' }] }
  ];
  // Nattborgen: finalen i akt 2. Ligger inte i MORGON och ger inget märke (castle: true). Öppnas när kartan är hel.
  const NATTBORG = { id: 'natt', land: 'morgon', castle: true, name: 'Nattborgen', base: 50, layout: LAYOUT_BORG, mirror: false, bg: '#2A2350', deco: '#3B3470', road: '#5A5290', sky: '#120E1F',
    wildLabel: 'Skuggor', wildColor: '#735797', wildIcon: 'moon', eyes: true,
    wild: [[198, 20], [228, 18], [200, 15], [93, 15], [215, 12], [229, 8], [94, 6], [197, 3]],
    trainers: [['Skuggvakten Mörk', [[198, 50], [228, 51], [93, 52]]], ['Skuggvakten Natt', [[215, 51], [200, 52], [229, 53]]]],
    leader: ['Nattskuggan', [[198, 52], [229, 53], [197, 54], [94, 55], [248, 57]]], badge: null };
  // Akt 3: områdena i Väderlandet (Plan 24 i PLAN.md). Tom tills det första området är byggt.
  // team kan vara en funktion som får state.extra: Sams lag beror på vilken Pokémon barnet valde (extra.start).
  // weather: { <stopp>: 'regn' | 'sol' } ger väder i striden vid stoppet.
  const SAM_START = { 252: 255, 255: 258, 258: 252 }; // Sam tar den som är bra mot barnets
  const VADER = [
    { id: 'pol', land: 'vader', name: 'Pölbyn', base: 3, layout: LAYOUT_A, mirror: false, bg: '#DCEBE3', deco: '#A9CDB9', road: '#F3E9D2', sky: '#C5D6E2',
      wildLabel: 'Gräs', wildColor: '#4C9A6A', wildIcon: 'leaf',
      wild: [[263, 30], [261, 20], [265, 20], [276, 14], [278, 12], [270, 12], [273, 12], [293, 8], [283, 7], [280, 4]],
      night: [[261, 20], [293, 10], [280, 4]],
      trainers: [['Paraplytanten Ulla', [[263, 5], [270, 6]]], ['Rivalen Sam', (e) => [[276, 6], [261, 7], [SAM_START[(e && e.start) || 252], 8]]]],
      leader: ['Torgledaren Tora', [[293, 9], [276, 9], [263, 10], [264, 12]]], badge: 'Pölmärket',
      weather: { 11: 'regn' },
      sides: [{ id: 'pol-bod', type: 'mo', kind: 'polbod', from: 0, x: 4, y: 46, label: 'Regnboden' },
        { id: 'pol-malte', type: 'mo', kind: 'malte', from: 1, x: 17, y: 28, label: 'Maltes radiobil' },
        { id: 'pol-hopp', type: 'mo', kind: 'polhopp', from: 6, x: 55, y: 82, label: 'Pölhoppet' }] },
    { id: 'svamp', land: 'vader', name: 'Svampskogen', base: 9, layout: LAYOUT_B, mirror: false, bg: '#EADCEB', deco: '#CDB4D3', road: '#F6EBD9', sky: '#D9CFE8',
      wildLabel: 'Svampar', wildColor: '#8E5EA8', wildIcon: 'leaf',
      wild: [[285, 26], [265, 14], [273, 14], [287, 13], [290, 11], [313, 9], [314, 9], [315, 9], [266, 6], [268, 6], [280, 5], [300, 5], [270, 5]],
      night: [[353, 12], [355, 8], [313, 12]],
      trainers: [['Scouten Tuva', [[273, 12], [290, 12], [285, 13]]], ['Solgängaren Strimma', [[313, 14], [314, 15], [315, 16]]]],
      leader: ['Svampledaren Frans', [[285, 17], [315, 18], [274, 19], [284, 19], [286, 21]]], badge: 'Svampmärket',
      weather: { 8: 'sol', 11: 'regn' },
      sides: [{ id: 'svamp-bod', type: 'mo', kind: 'svampbod', from: 1, x: 31, y: 14, label: 'Karl-Johan' },
        { id: 'svamp-slak', type: 'mo', kind: 'slakoth', from: 3, x: 45, y: 88, label: 'Slakoths tävling' },
        { id: 'svamp-koja', type: 'mo', kind: 'koja', from: 5, x: 30, y: 43, label: 'Kojan' },
        { id: 'svamp-leta', type: 'mo', kind: 'letasvamp', from: 6, x: 78, y: 10, label: 'Leta Shroomish' }] },
    { id: 'torr', land: 'vader', name: 'Torrhavet', base: 15, layout: LAYOUT_A, mirror: true, bg: '#F3E3BE', deco: '#E2C88F', road: '#FBF3DD', sky: '#F8D9A0',
      wildLabel: 'Sand', wildColor: '#D39B3A', wildIcon: 'drop',
      wild: [[341, 24], [339, 16], [320, 14], [318, 12], [296, 12], [307, 10], [299, 9], [335, 6], [336, 6], [298, 5], [278, 5]],
      night: [[302, 10], [353, 10], [336, 8]],
      trainers: [['Dykaren Doris', [[278, 21], [339, 21], [320, 22]]], ['Rivalen Sam', (e) => [[277, 24], [262, 24], [SAM_START[(e && e.start) || 252] + 1, 26]]]],
      leader: ['Kampledaren Ylva', [[307, 26], [335, 26], [308, 27], [286, 28], [297, 30]]], badge: 'Snäckmärket',
      weather: { 11: 'sol' },
      sides: [{ id: 'torr-bod', type: 'mo', kind: 'torrbod', from: 0, x: 95, y: 46, label: 'Båten' },
        { id: 'torr-ko', type: 'mo', kind: 'krabbko', from: 1, x: 82, y: 27, label: 'Krabbornas kö' },
        { id: 'torr-rulle', type: 'mo', kind: 'rulle', from: 6, x: 45, y: 82, label: 'Wailmer-rullen' },
        { id: 'torr-fula', type: 'mo', kind: 'feebas', from: 7, x: 29, y: 12, label: 'Fula fisken' }] },
    { id: 'ask', land: 'vader', name: 'Åskstaden', base: 21, layout: LAYOUT_B, mirror: true, bg: '#E4E2F2', deco: '#C3BEE2', road: '#F6F2FF', sky: '#B9B4DC',
      wildLabel: 'Pölar', wildColor: '#6C63B8', wildIcon: 'cloud',
      wild: [[309, 24], [311, 14], [312, 14], [293, 12], [316, 12], [327, 10], [300, 9], [325, 9], [304, 8], [303, 6], [280, 5], [288, 4]],
      night: [[355, 10], [353, 10], [302, 8]],
      trainers: [['Trummisen Ture', [[294, 28], [327, 28], [309, 29]]], ['Regngängaren Plask', [[271, 30], [279, 30], [340, 32]]]],
      leader: ['Blixtledaren Volta', [[311, 33], [312, 33], [303, 33], [294, 34], [310, 37]]], badge: 'Blixtmärket',
      weather: { 8: 'regn', 11: 'regn' },
      sides: [{ id: 'ask-bod', type: 'mo', kind: 'askbod', from: 1, x: 69, y: 14, label: 'Prylboden' },
        { id: 'ask-dans', type: 'mo', kind: 'spinda', from: 3, x: 55, y: 88, label: 'Spindas danskurs' },
        { id: 'ask-lampa', type: 'mo', kind: 'lampa', from: 5, x: 70, y: 43, label: 'Plus och minus' },
        { id: 'ask-show', type: 'mo', kind: 'showen', from: 6, x: 22, y: 10, label: 'Pokémon-showen' }] },
    { id: 'snovul', land: 'vader', name: 'Snövulkanen', base: 27, layout: LAYOUT_A, mirror: false, bg: '#F2DCD6', deco: '#E3BDB2', road: '#FFFFFF', sky: '#C9B5C6',
      wildLabel: 'Snö', wildColor: '#C65A3E', wildIcon: 'flame',
      wild: [[322, 22], [361, 20], [363, 16], [304, 10], [360, 9], [324, 9], [299, 8], [305, 5], [371, 4], [359, 3]],
      night: [[361, 20], [355, 10], [359, 5]],
      trainers: [['Skidläraren Svea', [[364, 34], [361, 34], [300, 35]]], ['Glöd och Droppen', [[323, 38], [340, 38], [324, 39], [279, 40]]]],
      leader: ['Lavaledaren Ingeborg', [[322, 39], [305, 40], [338, 40], [324, 40], [323, 43]]], badge: 'Lavamärket',
      double: { 8: { sam: (e) => [[277, 36], [SAM_START[(e && e.start) || 252] + 2, 37]] } },
      sides: [{ id: 'sno-stuga', type: 'mo', kind: 'snobod', from: 0, x: 5, y: 46, label: 'Stugan' },
        { id: 'sno-kok', type: 'mo', kind: 'kakao', from: 1, x: 18, y: 27, label: 'Kakaoköket' },
        { id: 'sno-skidor', type: 'mo', kind: 'skidor', from: 6, x: 55, y: 82, label: 'Lavaskidor' },
        { id: 'sno-par', type: 'mo', kind: 'parstrid', from: 8, x: 71, y: 12, label: 'Parstriden' }] },
    { id: 'blom', land: 'vader', name: 'Blomöknen', base: 33, layout: LAYOUT_B, mirror: false, bg: '#F8E3E3', deco: '#EFBFCB', road: '#FBF1D8', sky: '#F4D3BE',
      wildLabel: 'Blommor', wildColor: '#D8688C', wildIcon: 'leaf',
      wild: [[331, 22], [328, 20], [343, 14], [315, 12], [325, 10], [337, 8], [338, 8], [333, 8], [267, 5], [329, 5], [357, 4]],
      night: [[358, 8], [269, 10], [343, 14]],
      trainers: [['Blomsterflickan Linnea', [[315, 42], [267, 42], [357, 43]]], ['Rivalen Sam', (e) => [[277, 44], [262, 44], [334, 45], [SAM_START[(e && e.start) || 252] + 2, 46]]]],
      leader: ['Drömledaren Mira', [[326, 47], [337, 47], [344, 48], [338, 48], [282, 51]]], badge: 'Sandmärket',
      weather: { 11: 'sol' },
      sides: [{ id: 'blom-bod', type: 'mo', kind: 'blombod', from: 1, x: 31, y: 14, label: 'Blomboden' },
        { id: 'blom-kod', type: 'mo', kind: 'blomkod', from: 3, x: 45, y: 88, label: 'Blomskrift' },
        { id: 'blom-foto', type: 'mo', kind: 'safari', from: 5, x: 30, y: 43, label: 'Fotosafari' },
        { id: 'blom-fossil', type: 'mo', kind: 'fossil', from: 6, x: 78, y: 10, label: 'Fossilverkstaden' }] },
    { id: 'korall', land: 'vader', name: 'Korallstaden', base: 39, layout: LAYOUT_A, mirror: true, bg: '#CFEAF0', deco: '#9FD3DE', road: '#F7E9CF', sky: '#7FC1D6',
      wildLabel: 'Koraller', wildColor: '#2F93A8', wildIcon: 'drop',
      wild: [[366, 22], [370, 20], [318, 14], [342, 10], [340, 10], [364, 9], [369, 8], [321, 4], [367, 4], [368, 4], [349, 3]],
      night: [[319, 10], [356, 8], [302, 6]],
      trainers: [['Ubåtskapten Sten', [[319, 48], [340, 48], [279, 49]]], ['Bubblan och Fenan', [[342, 53], [368, 53], [365, 54], [321, 55]]]],
      leader: ['Pärlledaren Marina', [[370, 52], [367, 52], [369, 52], [319, 53], [321, 56]]], badge: 'Pärlmärket',
      weather: { 11: 'regn' },
      double: { 8: { sam: (e) => [[262, 49], [SAM_START[(e && e.start) || 252] + 2, 51]] } },
      sides: [{ id: 'kor-bar', type: 'mo', kind: 'korbod', from: 0, x: 95, y: 46, label: 'Baren' },
        { id: 'kor-parla', type: 'mo', kind: 'parlan', from: 1, x: 82, y: 27, label: 'Göm pärlan' },
        { id: 'kor-ord', type: 'mo', kind: 'bubbelord', from: 3, x: 61, y: 85, label: 'Bubbelord' },
        { id: 'kor-ubat', type: 'mo', kind: 'ubat', from: 6, x: 29, y: 12, label: 'Ubåten' }] },
    { id: 'moln', land: 'vader', name: 'Molntoppen', base: 45, layout: LAYOUT_B, mirror: true, bg: '#E6EEF8', deco: '#FFFFFF', road: '#FFF6E0', sky: '#A9C4E6',
      wildLabel: 'Moln', wildColor: '#6F9BD1', wildIcon: 'cloud',
      wild: [[333, 20], [277, 16], [358, 14], [371, 12], [334, 10], [374, 9], [360, 9], [357, 6], [329, 6], [372, 5], [375, 4], [359, 4]],
      night: [[337, 10], [356, 10], [354, 8]],
      trainers: [['Vindfångaren Vidar', [[279, 54], [277, 54], [334, 55]]], ['Solbritt och Regnar', [[338, 59], [340, 59], [323, 60], [272, 61]]]],
      leader: ['Molnledaren Idun', [[334, 54], [329, 54], [344, 55], [330, 55], [373, 58]]], badge: 'Molnmärket',
      double: { 8: { sam: (e) => [[277, 55], [SAM_START[(e && e.start) || 252] + 2, 57]] } },
      sides: [{ id: 'mol-bod', type: 'mo', kind: 'molbod', from: 1, x: 69, y: 14, label: 'Molnboden' },
        { id: 'mol-karta', type: 'mo', kind: 'vaderkarta', from: 3, x: 55, y: 88, label: 'Vädertavlan' },
        { id: 'mol-stjarna', type: 'mo', kind: 'onska', from: 5, x: 70, y: 43, label: 'Önskestjärnan' },
        { id: 'mol-hopp', type: 'mo', kind: 'molnhopp', from: 6, x: 22, y: 10, label: 'Molnhoppet' }] }
  ];
  // Himmelstornet: finalen i akt 3. Ligger inte i VADER och ger inget märke, precis som Nattborgen. Öppnas av beats.idun.
  const TORN = { id: 'torn', land: 'vader', castle: true, name: 'Himmelstornet', base: 51, layout: LAYOUT_BORG, mirror: false, bg: '#D9CFF0', deco: '#C3B4E4', road: '#FFF4D6', sky: '#8E86C9',
    wildLabel: 'Trappor', wildColor: '#7A62B3', wildIcon: 'cloud',
    wild: [[344, 18], [354, 16], [356, 14], [334, 12], [337, 10], [338, 10], [359, 8], [375, 8], [282, 6], [330, 6]],
    trainers: [['Tornväktaren Klang', [[375, 60], [344, 60], [337, 61]]], ['Blixt och Dunder', [[310, 62], [295, 62], [354, 63], [306, 64]]]],
    double: { 8: { sam: (e) => [[262, 61], [SAM_START[(e && e.start) || 252] + 2, 63]] } },
    leader: ['Himlens väktare', [[383, 60], [382, 60], [384, 63]]], badge: null,
    sides: [{ id: 'torn-kikare', type: 'mo', kind: 'kikaren', from: 11, x: 82, y: 17, label: 'Stjärnkikaren' }] };
  const AREA = Object.fromEntries([...AREAS, DEEP, SAFARI, MASTER, ...MORGON, NATTBORG, ...VADER, TORN].map((a) => [a.id, a]));
  const listOf = (land) => land === 'morgon' ? MORGON : land === 'vader' ? VADER : AREAS;
  const landAreas = () => listOf(LAND);

  // ---------- Sparat läge ----------
  const fresh = () => ({ v: 2, uid: 1, team: [], box: [], caught: [], balls: 5, potions: 1, badges: [], area: 'skog', areas: {} });
  // Sparskydd: skilj på en sparning som saknas (ny spelare) och en som finns men inte går att läsa
  // (trasig text, okänd version, eller att lagringen inte svarar). En oläsbar sparning skrivs ALDRIG över:
  // landet låses (LOCKED), inget sparas där, och äventyret visar en ruta för en vuxen (renderLocked i aventyr-karta.js).
  const LOCKED = { kanto: false, morgon: false, vader: false };
  const rawOf = (k) => { try { return localStorage.getItem(k); } catch (e) { return undefined; } };
  // Kom ihåg exakt det som den här fliken har läst eller själv sparat för tränaren.
  // En annan flik kan hinna spara medan den här sover, även före nästa storage-händelse.
  const known = new Map(Object.values(LANDS).map(({ key }) => [key, rawOf(key)]));
  let paused = false;
  const pauseTab = (failedRead) => {
    if (paused) return;
    paused = true;
    stopSpeaking();
    const box = document.createElement('dialog');
    box.className = 'adv-paused';
    box.setAttribute('aria-labelledby', 'pausedTitle');
    const text = failedRead ? 'Det gick inte att läsa spelet. Be en vuxen om hjälp.'
      : 'Spelet har ändrats på ett annat ställe. Hämta det senaste för att spela här.';
    box.innerHTML = `<h1 id="pausedTitle">Spelet är pausat</h1><p>${text}</p>
      <button type="button" class="btn round" aria-label="Läs högt">${I.speaker}</button>
      <button type="button" class="btn yellow">${failedRead ? 'Försök igen' : 'Hämta det senaste'}</button>`;
    box.addEventListener('cancel', (e) => e.preventDefault());
    box.querySelector('.round').onclick = () => speak(text);
    box.querySelector('.yellow').onclick = () => location.reload();
    document.body.appendChild(box);
    if (box.showModal) box.showModal();
    else box.open = true;
  };
  const isCurrent = () => {
    if (paused) return false;
    for (const [key, previous] of known) {
      if (previous === undefined) continue; // redan låst vid start
      const raw = rawOf(key);
      if (raw !== previous) { pauseTab(raw === undefined); return false; }
    }
    return true;
  };
  window.addEventListener('storage', (e) => {
    if (e.key === null || known.has(e.key)) isCurrent();
  });
  window.addEventListener('pageshow', isCurrent);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) isCurrent(); });

  // Bara en helt saknad nyckel får skapa en ny sparning. Även texten "null" är ett läsfel.
  const readLand = (key) => {
    const raw = known.get(key);
    if (raw === null) return null;
    try {
      const s = JSON.parse(raw);
      if (PR.validAdventure(s, key !== KEY)) return s;
    } catch {}
    LOCKED[landOf(key)] = true;
    return null;
  };
  let state = readLand(KEY);
  if (state && state.v === 1) {
    // Flytta över sparat spel från steg 1
    state.areas = { skog: { pos: state.pos || 0, beaten: state.beaten || [], opened: state.opened || [] } };
    state.area = 'skog';
    delete state.pos; delete state.beaten; delete state.opened;
    state.v = 2;
  }
  if (!state) state = fresh();
  const freshMorgon = () => ({ v: 2, land: 'morgon', here: true, uid: 1, team: [], box: [], caught: [], balls: 5, potions: 2, badges: [], area: 'farje', areas: {}, extra: {} });
  const freshVader = () => ({ v: 2, land: 'vader', here: true, uid: 1, team: [], box: [], caught: [], balls: 5, potions: 2, badges: [], area: 'pol', areas: {}, extra: {} });
  const FRESH = { kanto: fresh, morgon: freshMorgon, vader: freshVader };
  const readMorgon = () => readLand(MKEY);
  const readVader = () => readLand(VKEY);
  // Ett skrivfel (till exempel full lagring) visas en gång, så att en vuxen kan hjälpa till.
  let warned = false;
  const writeFail = () => { if (warned) return; warned = true; try { SD.toast('Det gick inte att spara äventyret. Be en vuxen om hjälp.'); } catch (e) {} };
  const write = (key, value) => {
    if (LOCKED[landOf(key)] || !isCurrent()) return false;
    try {
      const raw = JSON.stringify(value);
      if (raw !== known.get(key)) localStorage.setItem(key, raw);
      known.set(key, raw);
      return true;
    } catch { writeFail(); return false; }
  };
  const landKey = () => LANDS[LAND].key;
  const save = () => write(landKey(), state);
  const locked = () => LOCKED[LAND];
  for (const [land, m] of [['vader', readVader()], ['morgon', readMorgon()]]) if (m && m.here && !away()) { save(); state = m; LAND = land; }
  // Byt innehåll i samma objekt i stället för att byta objektet, så att alla äventyrsfiler ser samma läge.
  const replaceState = (o) => { for (const k of Object.keys(state)) delete state[k]; Object.assign(state, o); };
  const resetState = () => replaceState(FRESH[LAND]());
  // Resa mellan länderna. Det land man lämnar sparas först, med here: false om det inte är Kanto.
  const goLand = (to) => {
    if (to === LAND) return true;
    if (!isCurrent()) return false;
    if (!LANDS[to]) return false;
    if (!locked() && !write(landKey(), away() ? { ...state, here: false } : state)) return false;
    const next = readLand(LANDS[to].key) || FRESH[to]();
    if (to !== 'kanto') {
      next.here = true;
      if (!LOCKED[to] && !write(LANDS[to].key, next)) {
        if (away()) write(landKey(), state); // resan blev inte av: tränaren är kvar där hen var
        return false;
      }
    }
    LAND = to; replaceState(next);
    return true;
  };
  // Byten och gåvor till Kanto kan också ske medan tränaren är i ett annat land.
  const editKanto = (fn) => {
    if (LOCKED.kanto || !isCurrent()) return;
    const k = away() ? readLand(KEY) : state;
    if (!k || k.v !== 2) return;
    const mk = (id, lvl) => { const m = { uid: k.uid++, id, lvl, xp: 0, hp: 0 }; m.hp = maxHp(m); return m; };
    const result = fn(k, { make: away() ? mk : make, maxHp });
    if (write(KEY, k)) return result;
  };
  save();
  const area = () => { const a = AREA[state.area]; return a && !a.soon && (a.land || 'kanto') === LAND ? a : landAreas()[0]; };
  const prog = () => (state.areas[state.area] = state.areas[state.area] || { pos: 0, beaten: [], opened: [] });
  // Drakfjället öppnas när pusslet är klart och alla sju vanliga märken är vunna.
  const puzzleDone = () => !!(state.extra && state.extra.puzzle && state.extra.puzzle.done);
  const secretOpen = () => puzzleDone() && MAIN.every((a) => state.badges.includes(a.id));
  const badgeTotal = () => away() ? landAreas().length : MAIN.length + (secretOpen() || state.badges.includes('drak') ? 1 : 0);
  const unlocked = (a) => {
    if (a.castle) return !!(state.extra && state.extra.beats && state.extra.beats[a.land === 'vader' ? 'idun' : 'kartahel']);
    if (a.land) { const l = listOf(a.land), i = l.indexOf(a); return !a.soon && (i === 0 || state.badges.includes(l[i - 1].id)); }
    if (a.secret) return secretOpen(); const i = AREAS.indexOf(a); return i === 0 || state.badges.includes(AREAS[i - 1].id);
  };

  // Kväll (18–06): fler Pokémon som gillar mörker (PLAN.md plan 3 steg 3)
  // I Morgonlandet är det natt hela tiden från Stålberget tills Morgonklockan ringer igen (beats.natt utan beats.morgon).
  const longNight = () => inMorgon() && !!(state.extra && state.extra.beats && state.extra.beats.natt && !state.extra.beats.morgon);
  const isNight = () => { if (longNight()) return true; const h = new Date().getHours(); return h >= 18 || h < 6; };
  const NIGHT = [[41, 20], [92, 14], [43, 14], [48, 12], [35, 5], [39, 5]];
  const rollWild = (pool) => {
    const a0 = area();
    const list = pool || (a0.land ? (isNight() && a0.night ? a0.wild.concat(a0.night) : a0.wild)
      : isNight() && !a0.deep && !a0.safari && a0.id !== 'spok' ? a0.wild.concat(NIGHT) : a0.wild), total = list.reduce((s, [, w]) => s + w, 0);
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
  const labelOf = (kind) => kind === 'grass' ? area().wildLabel : kind === 'leader' && area().master ? 'Mästaren' : LABEL[kind];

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
      ${pill(`${ICON.crown('#C9A227', 24)}<span>${state.badges.length}/${badgeTotal()}</span>`)}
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

  const TYPE_ROWS = [['water', 'fire'], ['fire', 'grass'], ['grass', 'water'], ['electric', 'water'], ['flying', 'grass'], ['rock', 'fire'], ['ground', 'electric'], ['psychic', 'fighting'], ['ice', 'dragon']];

  Object.assign(AV, {
    MASTER, MORGON, NATTBORG, VADER, TORN, SAM_START, KEY, MKEY, VKEY, landKey, LOCKED, locked, rawOf, inMorgon, inVader, away, land: () => LAND, readVader, longNight, landAreas, goLand, readMorgon, editKanto,
    MAIN, puzzleDone, secretOpen, badgeTotal,
    SD, ME, PR, fmt, LV, BY_ID, TYPES, img, tint, esc, speak, stopSpeaking, I, wordsHtml, shuffle, markSeen,
    view, toast, heightText, heightCmp, $, wait, reduced, pick, SUPER, effect, movesFor, EVOLVE, RULES, maxHp, make,
    atkStat, defStat, name, xpNeed, weakXp, healAll, KINDS, AREAS, allBadges, DEEP_AT, DEEP, SAFARI, SAFARI_PRICE,
    AREA, state, save, resetState, area, prog, unlocked, isNight, NIGHT, rollWild, ICON, isFight, isBig,
    caughtCount, doorOpen, DOOR, startMewtwo, deepInfo, stopStyle, labelOf, hpBar, pill, stats, modal,
    TYPE_ROWS
  });
})();
