// Klistermärkesalbumet: temasidor med tomma rutor. Klistermärken ges automatiskt för saker man gör,
// också för sådant man gjorde innan albumet fanns. Ett nytt märke ger 5 mynt, en hel sida 30 mynt.
// Sparas i svantedex-p<id>-album: { got: { märkes-id: dag }, seen: [märkes-id], pages: [sid-id med utdelade mynt] }. Standard {}.
// Läser bara de andra sparnycklarna och ändrar aldrig dem.
(() => {
  const SD = window.SD;
  if (!SD || !SD.ME) return;
  const { ME, PR, esc, speak, stopSpeaking, I, view, img, BY_ID, $, toast, wordsHtml } = SD;
  const KEY = PR.key('album');
  const MYID = String(PR.activeId());
  const rd = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? fb; } catch (e) { return fb; } };
  const wr = (k, v) => PR.saveJSON(k, v); // skriver aldrig över en skadad nyckel
  const obj = (v) => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const arr = (v) => Array.isArray(v) ? v : [];
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Det som redan finns sparat ----------
  const facts = () => {
    const a = obj(rd(PR.key('adventure'), {}));
    const ex = obj(a.extra), fish = obj(ex.fish), deep = obj(a.deep);
    const caught = new Set(arr(a.caught).filter((id) => BY_ID.has(id)));
    const house = obj(rd(PR.key('house'), {}));
    const roomItems = Object.values(obj(house.rooms)).reduce((s, r) => s + arr(obj(r).items).length, 0);
    const sy = obj(rd(PR.key('syskon'), {}));
    const mis = obj(rd('svantedex-uppdrag', {}));
    const jul = obj(rd(PR.key('jul'), {}));
    const B = window.Berattelser;
    return {
      caught, n: [...caught].filter((id) => id <= 151).length,
      type: (t) => [...caught].filter((id) => BY_ID.get(id).types.includes(t)).length,
      badges: arr(a.badges).length, deep, safari: !!a.safari,
      fish: { n: +fish.n || 0, places: arr(fish.places).length, kinds: Object.keys(obj(fish.book)).length, claimed: arr(fish.claimed).length },
      seen: arr(rd(PR.key('seen'), [])).filter((x) => x >= 1 && x <= 151).length,
      stories: arr(rd(PR.key('stories'), [])).length,
      storyTotal: B && Array.isArray(B.STORIES) ? B.STORIES.filter((s) => !s.season && !s.after).length : 99,
      chapters: +obj(obj(rd(PR.key('chapters'), {})).resa).n || 0,
      matte: +obj(rd(PR.key('matte'), {})).best || 0,
      furniture: arr(house.items).length + arr(obj(house.garden).items).length + roomItems,
      built: arr(house.built),
      sent: +sy.sent || 0, recv: +sy.recv || 0,
      mission: arr(mis.claimed).map(String).includes(MYID),
      jul: Object.values(jul).some((y) => obj(y).eve),
      tg: (() => { const t = obj(rd(PR.key('tradgard'), {})); return { met: !!t.met, harvests: +t.harvests || 0, kinds: arr(t.kinds), joined: +t.joined || 0, dinners: +t.dinners || 0, helps: +t.helps || 0, carl: +t.carl || 0, bananSeed: +obj(t.seeds).banan > 0 || arr(t.kinds).includes('banan') }; })(),
      bananFound: !!(obj(ex.palm).done || fish.bottle),
      ms: obj(ex.master), teamMax: arr(a.team).concat(arr(a.box)).reduce((m, x) => Math.max(m, +obj(x).lvl || 0), 0), teamSize: arr(a.team).length,
      mo: (() => { const m = obj(rd(PR.key('morgon'), {})), e = obj(m.extra); return { here: !!e.intro, badges: arr(m.badges).length, caught: new Set(arr(m.caught)), beats: obj(e.beats), agg: arr(obj(e.agg).hatched).length, unown: arr(obj(e.unown).got).length, lykt: +obj(e.lykt).n || 0 }; })(),
      va: (() => { const m = obj(rd(PR.key('vader'), {})), e = obj(m.extra); return { here: !!e.intro, badges: arr(m.badges).length, beats: obj(e.beats), bitar: arr(e.bitar).length, kecleon: arr(e.kecleon).length, band: arr(obj(e.show).band).length, fula: !!obj(e.fula).klar, gissa: !!obj(e.gissa).ok, kap: +obj(obj(rd(PR.key('chapters'), {})).vader).n || 0 }; })(),
      ...(() => { const s = window.Foto ? window.Foto.caughtSet() : new Set(); return { alla: s, nya: [...s].filter((id) => id >= 252).length, foto: window.Foto ? window.Foto.count() : 0, ros: window.Foto ? window.Foto.ros() : 0 }; })(),
      dfro: arr(obj(rd(PR.key('tradgard'), {})).kinds).includes('drakfrukt'),
      pz: obj(ex.puzzle), drakMet: !!obj(ex.drak).met, egg: !!obj(ex.egg).hatched, amber: !!obj(ex.trail)['drak-klippa'], peaks: obj(ex.peaks), drakBadge: arr(a.badges).includes('drak')
    };
  };

  // ---------- Sidor och märken: [id, namn, hur man får det, Pokémon på märket, villkor] ----------
  const PAGES = [
    { id: 'samla', name: 'Samla', shape: 'circle', color: '#FFC93C', stickers: [
      ['f-1', 'Första fångsten', 'Fånga din första Pokémon i äventyret.', 1, (c) => c.n >= 1],
      ['f-10', 'Tio Pokémon', 'Fånga tio olika Pokémon.', 16, (c) => c.n >= 10],
      ['f-25', 'Tjugofem Pokémon', 'Fånga tjugofem olika Pokémon.', 19, (c) => c.n >= 25],
      ['f-50', 'Femtio Pokémon', 'Fånga femtio olika Pokémon.', 52, (c) => c.n >= 50],
      ['f-100', 'Hundra Pokémon', 'Fånga hundra olika Pokémon.', 113, (c) => c.n >= 100],
      ['f-pika', 'Pikachu', 'Fånga Pikachu.', 25, (c) => c.caught.has(25)],
      ['f-sett', 'Sett alla', 'Titta på alla 151 Pokémon i SvanteDex.', 137, (c) => c.seen >= 151],
      ['f-151', 'Alla 151', 'Fånga alla 151 Pokémon.', 151, (c) => c.n >= 151]
    ] },
    { id: 'typer', name: 'Typer', shape: 'star', color: '#5BA8D9', stickers: [
      ['t-vatten', 'Vattenvänner', 'Fånga fem Pokémon av typen vatten.', 7, (c) => c.type('water') >= 5],
      ['t-eld', 'Eldvänner', 'Fånga fem Pokémon av typen eld.', 4, (c) => c.type('fire') >= 5],
      ['t-gras', 'Gräsvänner', 'Fånga fem Pokémon av typen gräs.', 1, (c) => c.type('grass') >= 5],
      ['t-el', 'Blixtvänner', 'Fånga fem Pokémon av typen elektrisk.', 100, (c) => c.type('electric') >= 5],
      ['t-insekt', 'Insektsvänner', 'Fånga fem Pokémon av typen insekt.', 10, (c) => c.type('bug') >= 5],
      ['t-psykisk', 'Tankekraft', 'Fånga fem Pokémon av typen psykisk.', 63, (c) => c.type('psychic') >= 5],
      ['t-spok', 'Spökjakt', 'Fånga tre Pokémon av typen spöke.', 92, (c) => c.type('ghost') >= 3],
      ['t-drake', 'Drakvän', 'Fånga en Pokémon av typen drake.', 147, (c) => c.type('dragon') >= 1]
    ] },
    { id: 'aventyr', name: 'Äventyr', shape: 'hex', color: '#E8483B', stickers: [
      ['a-mark1', 'Första märket', 'Vinn mot en ledare och få ett märke.', 95, (c) => c.badges >= 1],
      ['a-mark4', 'Fyra märken', 'Vinn fyra märken.', 59, (c) => c.badges >= 4],
      ['a-mark7', 'Alla märken', 'Vinn alla sju märken.', 149, (c) => c.badges >= 7],
      ['a-snorlax', 'Väck Snorlax', 'Väck Snorlax på stigen i Skogen och fånga den.', 143, (c) => c.caught.has(143)],
      ['a-fossil', 'Fossilet', 'Få ett fossil av Farfar Stefan i Grottan.', 138, (c) => c.caught.has(138) || c.caught.has(140)],
      ['a-safari', 'Safari', 'Besök Safariparken.', 128, (c) => c.safari],
      ['a-djupet', 'Ut ur djupet', 'Hitta Mörka djupet och ta dig ut.', 41, (c) => !!c.deep.done],
      ['a-mewtwo', 'Mewtwo', 'Fånga Mewtwo bakom den hemliga dörren.', 150, (c) => c.caught.has(150)]
    ] },
    { id: 'fiske', name: 'Fiske', shape: 'drop', color: '#3DB6C8', stickers: [
      ['fi-1', 'Första fisken', 'Fiska upp din första Pokémon.', 129, (c) => c.fish.n >= 1],
      ['fi-10', 'Tio fiskar', 'Fiska upp tio Pokémon.', 118, (c) => c.fish.n >= 10],
      ['fi-25', 'Fiskemästare', 'Fiska upp tjugofem Pokémon.', 119, (c) => c.fish.n >= 25],
      ['fi-platser', 'Fyra platser', 'Fiska på alla fyra fiskeplatserna.', 60, (c) => c.fish.places >= 4],
      ['fi-sorter', 'Tio sorter', 'Fiska upp tio olika sorters Pokémon.', 98, (c) => c.fish.kinds >= 10],
      ['fi-fabbe', 'Fabbes utmaning', 'Klara en av Fiskar-Fabbes utmaningar.', 54, (c) => c.fish.claimed >= 1],
      ['fi-gyarados', 'Gyarados', 'Fånga Gyarados.', 130, (c) => c.caught.has(130)],
      ['fi-lapras', 'Lapras', 'Fånga Lapras.', 131, (c) => c.caught.has(131)]
    ] },
    { id: 'lasa', name: 'Läsa och räkna', shape: 'square', color: '#7B4FD6', stickers: [
      ['l-1', 'Första sagan', 'Läs en saga.', 39, (c) => c.stories >= 1],
      ['l-5', 'Fem sagor', 'Läs fem sagor.', 35, (c) => c.stories >= 5],
      ['l-10', 'Tio sagor', 'Läs tio sagor.', 36, (c) => c.stories >= 10],
      ['l-alla', 'Alla sagor', 'Läs alla sagor.', 133, (c) => c.stories >= c.storyTotal],
      ['l-kap1', 'Första kapitlet', 'Läs första kapitlet i kapitelboken.', 26, (c) => c.chapters >= 1],
      ['l-bok', 'Hela boken', 'Läs alla fem kapitel i kapitelboken.', 65, (c) => c.chapters >= 5],
      ['r-race', 'Räknerace', 'Kör Räkneracet i Sifferjakten.', 101, (c) => c.matte > 0],
      ['r-snabb', 'Snabb räknare', 'Kör Räkneracet på en minut eller mindre.', 135, (c) => c.matte > 0 && c.matte <= 60]
    ] },
    { id: 'hemma', name: 'Hemma och tillsammans', shape: 'heart', color: '#E8679E', stickers: [
      ['h-mobler', 'Inredare', 'Ställ fram tio möbler i ditt hus.', 108, (c) => c.furniture >= 10],
      ['h-rum', 'Nytt rum', 'Bygg ut ditt hus med ett nytt rum.', 115, (c) => c.built.some((r) => r !== 'kallare')],
      ['h-alla', 'Stort hus', 'Bygg köket, akvarierummet, troférummet och lekrummet.', 143, (c) => ['kok', 'akva', 'trofe', 'lek'].every((r) => c.built.includes(r))],
      ['h-hemlig', 'Hemligheten', 'Hitta något hemligt i ditt hus.', 50, (c) => c.built.includes('kallare')],
      ['s-brev', 'Första brevet', 'Skicka ett brev under Tillsammans.', 18, (c) => c.sent >= 1],
      ['s-byte', 'Bytet', 'Byt en Pokémon med ditt syskon.', 64, (c) => c.recv >= 1],
      ['s-uppdrag', 'Veckans uppdrag', 'Klara veckans uppdrag tillsammans.', 122, (c) => c.mission],
      ['j-jul', 'God jul', 'Öppna julklappen från Morfar Tomte.', 124, (c) => c.jul]
    ] },
    { id: 'tradgard', name: 'Trädgården', shape: 'leaf', color: '#5FAE48', stickers: [
      ['g-lillemor', 'Lillemor', 'Hitta Lillemors trädgård i Skogen och hjälp henne.', 43, (c) => c.tg.met],
      ['g-skord', 'Första skörden', 'Skörda något i Lillemors trädgård.', 1, (c) => c.tg.harvests >= 1],
      ['g-tumme', 'Grön tumme', 'Skörda tio gånger.', 2, (c) => c.tg.harvests >= 10],
      ['g-solros', 'Solrosen', 'Odla en solros.', 45, (c) => c.tg.kinds.includes('solros')],
      ['g-alla', 'Allt växer', 'Skörda alla sex sorterna.', 114, (c) => c.tg.kinds.length >= 6],
      ['g-besok', 'Trädgårdsvän', 'Låt en Pokémon som är på besök följa med dig.', 12, (c) => c.tg.joined >= 1],
      ['g-middag', 'Hemodlat', 'Ät middag med grönsaker i Köket.', 69, (c) => c.tg.dinners >= 1],
      ['g-hjalp', 'Hjälpsam', 'Vattna plantorna åt ditt syskon.', 7, (c) => c.tg.helps >= 1],
      ['g-bananfro', 'Bananfröet', 'Hitta ett bananfrö. Fråga Professor Carl om tips!', 56, (c) => c.bananFound || c.tg.bananSeed],
      ['g-carl', 'Carls favorit', 'Odla en banan och ge den till Professor Carl.', 103, (c) => c.tg.carl >= 1]
    ] },
    // Drakfjället: sidan heter Hemligt tills pusslet är klart, så att namnet inte avslöjas.
    { id: 'drak', name: 'Drakfjället', secretName: 'Hemligt', shape: 'star', color: '#5A6FB0', stickers: [
      ['d-bit', 'Första biten', 'Hitta en pusselbit som glittrar.', 35, (c) => arr(c.pz.got).length >= 1],
      ['d-pussel', 'Pusslet', 'Lägg hela det hemliga pusslet.', 137, (c) => !!c.pz.done],
      ['d-olof', 'Morbror Olof', 'Träffa Morbror Olof.', 130, (c) => c.drakMet],
      ['d-agg', 'Drakägget', 'Värm ett ägg tills det kläcks.', 147, (c) => c.egg],
      ['d-fossil', 'Bärnstenen', 'Väck en urgammal Pokémon ur en bärnsten.', 142, (c) => c.amber],
      ['d-embla', 'Åttonde märket', 'Vinn mot Drakledaren Embla.', 148, (c) => c.drakBadge],
      ['d-faglar', 'Tre fåglar', 'Låt tre legendariska fåglar följa med dig.', 144, (c) => !!(c.peaks.is && c.peaks.ask && c.peaks.eld)],
      ['d-dragonite', 'Dragonite', 'Få en Dragonite.', 149, (c) => c.caught.has(149)]
    ] },
    { id: 'mastar', name: 'Mästarön', shape: 'circle', color: '#C9A227', stickers: [
      ['m-on', 'Mästarön', 'Åk med Kapten Sara till Mästarön.', 130, (c) => !!c.ms.visited],
      ['m-50', 'Nivå 50', 'Träna en Pokémon till nivå 50.', 68, (c) => c.teamMax >= 50],
      ['m-lag', 'Fullt lag', 'Ha sex Pokémon i laget.', 133, (c) => c.teamSize >= 6],
      ['m-vakt1', 'Första vakten', 'Vinn mot den första Mästarvakten.', 59, (c) => +c.ms.best >= 1],
      ['m-vakt4', 'Alla vakter', 'Vinn mot alla fyra Mästarvakterna i rad.', 94, (c) => +c.ms.best >= 4],
      ['m-champ', 'Mästaren', 'Vinn mot Farbror Danne och bli Mästare.', 151, (c) => +c.ms.champ >= 1],
      ['m-60', 'Nivå 60', 'Träna en Pokémon till nivå 60.', 65, (c) => c.teamMax >= 60],
      ['m-igen', 'Mästare igen', 'Bli Mästare två gånger.', 6, (c) => +c.ms.champ >= 2]
    ] },
    // Akt 2. Sidan syns bara för den som är Mästare (master: true).
    { id: 'morgon', name: 'Morgonlandet', master: true, shape: 'hex', color: '#F5A04A', stickers: [
      ['mo-resa', 'Morgonlandet', 'Åk med Kapten Sara till Morgonlandet.', 152, (c) => c.mo.here],
      ['mo-agg', 'Bebisen', 'Värm ett ägg på fritids tills det kläcks.', 175, (c) => c.mo.agg >= 1],
      ['mo-unown', 'Tolv bokstäver', 'Hitta tolv Unown-bokstäver i Ruinerna.', 201, (c) => c.mo.unown >= 12],
      ['mo-lykt', 'Lyktfesten', 'Tänd lyktorna på lyktfesten.', 170, (c) => c.mo.lykt >= 1],
      ['mo-drak', 'Drakfrukt', 'Odla en drakfrukt hos Lillemor.', 182, (c) => c.dfro],
      ['mo-marken', 'Åtta märken', 'Vinn alla åtta märken i Morgonlandet.', 248, (c) => c.mo.badges >= 8],
      ['mo-morgon', 'Morgonen', 'Ring i Morgonklockan så att solen går upp.', 250, (c) => !!c.mo.beats.morgon],
      ['mo-legend', 'Tre legendarer', 'Fånga Ho-Oh, Lugia och Celebi.', 249, (c) => [249, 250, 251].every((id) => c.mo.caught.has(id))]
    ] }
  ];
  PAGES.push(
    // Akt 3 (vader: true): syns för den som har klarat akt 2. Texterna avslöjar inte historien.
    { id: 'vader', name: 'Väderlandet', vader: true, shape: 'drop', color: '#6FA3D8', stickers: [
      ['v-resa', 'Vykortet', 'Flyg med Piloten Kim till Väderlandet.', 278, (c) => c.va.here],
      ['v-lapp', 'Första lappen', 'Hitta en lapp med något skrivet på.', 263, (c) => c.va.bitar >= 1],
      ['v-koja', 'Min koja', 'Laga en gammal koja i Svampskogen.', 286, (c) => !!c.va.beats.ek],
      ['v-kecleon', 'Osynlig?', 'Hitta Kecleon på alla åtta kartor i Väderlandet.', 352, (c) => c.va.kecleon >= 8],
      ['v-show', 'Fem band', 'Vinn alla fem banden i Pokémon-showen.', 311, (c) => c.va.band >= 5],
      ['v-fula', 'Den fula fisken', 'Ta hand om fisken som ingen vill ha.', 349, (c) => c.va.fula],
      ['v-marken', 'Åtta väder', 'Vinn alla åtta märken i Väderlandet.', 351, (c) => c.va.badges >= 8],
      ['v-slut', 'Regnbågen', 'Rädda vädret i Väderlandet.', 333, (c) => !!c.va.beats.slut],
      ['v-bok', 'Boken om vädret', 'Läs alla nio kapitel i boken om Väderlandet.', 293, (c) => c.va.kap >= 9],
      ['v-hemlig', 'Mästerdetektiven', 'Ett hemligt märke! Titta noga på brevet i Detektivboken. Där finns något att göra.', 280, (c) => c.va.gissa]
    ] },
    { id: 'samlaren', name: 'Storsamlaren', vader: true, shape: 'star', color: '#E5B53A', stickers: [
      ['k-foto', 'Le mot kameran', 'Spara en bild i fotoautomaten i Byn.', 327, (c) => c.foto >= 1],
      ['k-rosett', 'Rosetten', 'Ge en rosett till en Pokémon.', 300, (c) => c.ros >= 1],
      ['k-start', 'Tre från början', 'Skaffa både Treecko, Torchic och Mudkip.', 255, (c) => [252, 255, 258].every((id) => c.alla.has(id))],
      ['k-fossil', 'Urtiden', 'Väck båda fossilen i Fossilverkstaden.', 345, (c) => c.alla.has(345) && c.alla.has(347)],
      ['k-50', 'Femtio nya', 'Fånga femtio av dem med nummer 252 till 386.', 263, (c) => c.nya >= 50],
      ['k-100', 'Hundra nya', 'Fånga hundra av dem med nummer 252 till 386.', 304, (c) => c.nya >= 100],
      ['k-tio', 'Tio legendariska', 'Fånga alla med nummer 377 till 386.', 385, (c) => [377, 378, 379, 380, 381, 382, 383, 384, 385, 386].every((id) => c.alla.has(id))],
      ['k-386', 'Hela boken full', 'Fånga alla 386 Pokémon.', 151, (c) => { for (let i = 1; i <= 386; i++) if (!c.alla.has(i)) return false; return true; }]
    ] });
  const pageName = (p) => { if (!p.secretName) return p.name; const a = obj(rd(PR.key('adventure'), {})); return obj(obj(a.extra).puzzle).done ? p.name : p.secretName; };
  const ALL = PAGES.flatMap((p) => p.stickers.map((s) => ({ id: s[0], name: s[1], how: s[2], pk: s[3], test: s[4], page: p })));
  // Sidor som syns just nu (sidor med master: true bara för den som är Mästare).
  const SHOWN = () => PAGES.filter((p) => (!p.master || PR.dexMax() > 151) && (!p.vader || PR.vaderOpen()));
  const shownCount = () => SHOWN().reduce((s, p) => s + p.stickers.length, 0);
  const BYID = Object.fromEntries(ALL.map((s) => [s.id, s]));

  // ---------- Sparat ----------
  const readAlbum = () => {
    const o = obj(rd(KEY, {}));
    return { got: obj(o.got), seen: arr(o.seen), pages: arr(o.pages) };
  };
  const saveAlbum = (al) => wr(KEY, al);
  // Leta efter nya märken. Returnerar hur många som är nya just nu.
  const check = () => {
    const al = readAlbum();
    let c; try { c = facts(); } catch (e) { return 0; }
    let n = 0;
    for (const s of ALL) {
      if (al.got[s.id]) continue;
      let ok = false; try { ok = !!s.test(c); } catch (e) {}
      if (ok) { al.got[s.id] = today(); n += 1; }
    }
    if (n) saveAlbum(al);
    return n;
  };
  const unseen = () => { const al = readAlbum(); return ALL.filter((s) => al.got[s.id] && !al.seen.includes(s.id)).length; };
  const total = () => { const al = readAlbum(); return ALL.filter((s) => al.got[s.id]).length; };

  // ---------- Bilder ----------
  const SHAPE = {
    circle: '<circle cx="50" cy="50" r="45"/>',
    star: '<path d="M50 4l12.5 27 29.5 3.5-22 20 6 29L50 69 23.9 83.5l6-29-22-20L37.5 31z" stroke-linejoin="round"/>',
    hex: '<path d="M50 4l40 23v46L50 96 10 73V27z" stroke-linejoin="round"/>',
    drop: '<path d="M50 4C68 30 88 46 88 62a38 38 0 0 1-76 0C12 46 32 30 50 4z"/>',
    square: '<rect x="6" y="6" width="88" height="88" rx="20"/>',
    leaf: '<path d="M50 6C78 14 94 38 90 66 86 88 64 96 50 94 36 96 14 88 10 66 6 38 22 14 50 6z" stroke-linejoin="round"/>',
    heart: '<path d="M50 92C20 72 5 54 5 34a23 23 0 0 1 45-8 23 23 0 0 1 45 8c0 20-15 38-45 58z" stroke-linejoin="round"/>'
  };
  const tilt = (id) => ([...id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 9) - 4;
  const sticker = (s, got) => `<span class="alb-st${got ? '' : ' empty'}" style="--c:${s.page.color};--r:${got ? tilt(s.id) : 0}deg">
      <svg viewBox="0 0 100 100" aria-hidden="true">${SHAPE[s.page.shape]}</svg>
      <img src="${img(s.pk)}" alt="" loading="lazy">${got ? '' : '<b>?</b>'}</span>`;

  // ---------- Läs upp ----------
  const readBtn = '<button type="button" class="btn round" id="albRead" aria-label="Läs upp">' + I.speaker + '</button>';
  const bindRead = (text) => {
    const words = [...view.querySelectorAll('.alb-say .w')];
    const clear = () => words.forEach((w) => w.classList.remove('hl'));
    const b = $('#albRead', view);
    if (b) b.addEventListener('click', () => speak(text, { onWord: (ci) => { clear(); let c = null; for (const w of words) if (+w.dataset.i <= ci) c = w; c && c.classList.add('hl'); }, onEnd: clear }));
    words.forEach((w) => w.addEventListener('click', () => { clear(); w.classList.add('hl'); speak(w.dataset.word, { rate: 0.75, onEnd: () => w.classList.remove('hl') }); }));
  };

  // ---------- Skärmar ----------
  let pageNo = 0;
  const render = () => {
    stopSpeaking();
    check();
    if (unseen()) return renderNew();
    renderPage();
  };

  // Nya märken: visa dem och klistra in. Mynten delas ut här.
  const renderNew = () => {
    const al = readAlbum();
    const fresh = ALL.filter((s) => al.got[s.id] && !al.seen.includes(s.id));
    const text = fresh.length === 1 ? `Du har fått ett nytt klistermärke: ${fresh[0].name}!` : `Du har fått ${fresh.length} nya klistermärken!`;
    view.innerHTML = `<div class="bar"><a class="btn" href="#spel">${I.back}Spel</a><span></span></div>
      <section class="panel alb-box">
        <div class="alb-say"><p class="read-text">${wordsHtml(text)}</p>${readBtn}</div>
        <div class="alb-new">${fresh.map((s, i) => `<div class="alb-newone" style="animation-delay:${reduced() ? 0 : i * 0.12}s">${sticker(s, true)}<b>${esc(s.name)}</b></div>`).join('')}</div>
        <button type="button" class="btn yellow big" id="albPaste">Klistra in i albumet</button>
      </section>`;
    bindRead(text);
    speak(text);
    $('#albPaste', view).addEventListener('click', () => {
      const a = readAlbum();
      const coins = fresh.filter((s) => !a.seen.includes(s.id)).length * 5;
      a.seen = a.seen.concat(fresh.map((s) => s.id).filter((id) => !a.seen.includes(id)));
      let bonus = 0;
      for (const p of PAGES) if (!a.pages.includes(p.id) && p.stickers.every((s) => a.got[s[0]])) { a.pages.push(p.id); bonus += 30; }
      if (!saveAlbum(a)) return; // mynten ges bara om märkena blev sparade
      const got = PR.earn(coins + bonus, 'adv');
      if (window.Sfx) window.Sfx.play('catch');
      pageNo = Math.max(0, SHOWN().indexOf(fresh[0].page));
      renderPage();
      toast(bonus ? `Du fick ${got} mynt! En sida är full!` : `Du fick ${got} mynt!`);
    });
  };

  const renderPage = (selId) => {
    const PG = SHOWN(); if (pageNo >= PG.length) pageNo = 0;
    const al = readAlbum(), P = PG[pageNo];
    const cnt = (p) => p.stickers.filter((s) => al.got[s[0]]).length;
    const full = cnt(P) === P.stickers.length;
    const sel = selId ? BYID[selId] : null;
    const text = sel ? (al.got[sel.id] ? `${sel.name}. ${sel.how} Det har du klarat!` : `${sel.name}. ${sel.how}`)
      : full ? `${pageName(P)}. Sidan är full. Bra jobbat, ${ME.name}!` : `${pageName(P)}. Du har ${cnt(P)} av ${P.stickers.length} klistermärken på den här sidan. Tryck på en ruta för att se hur du får märket.`;
    view.innerHTML = `<div class="bar"><a class="btn" href="#spel">${I.back}Spel</a><span class="alb-count">${total()} av ${shownCount()}</span></div>
      <h1 class="alb-title">${esc(PR.genitive(ME.name))} klistermärken</h1>
      <div class="alb-tabs" role="tablist">${PG.map((p, i) => `<button type="button" class="chip${i === pageNo ? ' on' : ''}" role="tab" aria-selected="${i === pageNo}" data-pg="${i}"><span class="dot" style="background:${p.color}"></span>${esc(pageName(p))} <small>${cnt(p)}/${p.stickers.length}</small></button>`).join('')}</div>
      <section class="alb-page${full ? ' full' : ''}" style="--pc:${P.color}">
        <div class="alb-grid">${P.stickers.map(([id]) => { const s = BYID[id], got = !!al.got[id]; return `<button type="button" class="alb-slot${sel && sel.id === id ? ' sel' : ''}" data-st="${id}" aria-label="${esc(s.name)}${got ? '' : ', saknas'}">${sticker(s, got)}<span class="alb-name">${got ? esc(s.name) : '?'}</span></button>`; }).join('')}</div>
        ${full ? '<p class="alb-full">Sidan är full!</p>' : ''}
      </section>
      <div class="panel alb-say">
        <p class="read-text">${wordsHtml(text)}</p>${readBtn}
      </div>
      <div class="alb-nav"><button type="button" class="btn big" id="albPrev" ${pageNo ? '' : 'disabled'}>Förra sidan</button><button type="button" class="btn big" id="albNext" ${pageNo < PG.length - 1 ? '' : 'disabled'}>Nästa sida</button></div>`;
    bindRead(text);
    view.querySelectorAll('[data-pg]').forEach((b) => b.addEventListener('click', () => { pageNo = +b.dataset.pg; stopSpeaking(); renderPage(); }));
    view.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => {
      const s = BYID[b.dataset.st]; renderPage(s.id);
      speak(readAlbum().got[s.id] ? `${s.name}. ${s.how} Det har du klarat!` : `${s.name}. ${s.how}`);
    }));
    $('#albPrev', view).addEventListener('click', () => { pageNo -= 1; stopSpeaking(); renderPage(); });
    $('#albNext', view).addEventListener('click', () => { pageNo += 1; stopSpeaking(); renderPage(); });
  };

  // Startsidan: leta efter nya märken, säg till och visa en röd prick på Spel.
  const home = (btn) => {
    const n = check();
    if (n) setTimeout(() => toast(n === 1 ? 'Ett nytt klistermärke! Titta i albumet under Spel.' : `${n} nya klistermärken! Titta i albumet under Spel.`), 500);
    const dot = btn && $('.sy-dot', btn), u = unseen();
    if (dot) { dot.textContent = u; dot.hidden = u === 0; }
  };

  window.Album = { render, check, unseen, total, home, get count() { return shownCount(); } };
  if (location.hash === '#album') render();
  else if (!location.hash.replace('#', '')) home(document.getElementById('spelBtn'));
})();
