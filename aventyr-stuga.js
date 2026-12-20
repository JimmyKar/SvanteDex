// Stugan vid hamnen. Bara artnummer sparas här. Ingen flyttas ur laget.
(() => {
  const AV = window.AventyrInre;
  if (!AV) return;
  const { PR, SD, view, I, state, isNight, BY_ID, esc, modal, speak, stopSpeaking } = AV;
  const key = PR.key('stuga');
  const owned = id => PR.owns(id);
  const title = id => PR.ITEM[id].name;
  const furniture = ['m-lykta', 'm-lyktslinga', 's-matta', 's-vila', 's-tag', 's-kikare'];
  const builds = ['s-veranda', 's-loft'];
  const beds = () => 2 + Number(owned('s-veranda')) + Number(owned('s-loft'));
  const load = () => {
    const s = JSON.parse(localStorage.getItem(key) || '{}');
    if (!s || typeof s !== 'object' || Array.isArray(s)) throw Error();
    return { guests: [], hidden: [], ...s };
  };
  const save = s => {
    try { localStorage.setItem(key, JSON.stringify(s)); return true; }
    catch { modal({ title: 'Fullt på iPaden', text: 'Det gick inte att spara. Be en vuxen om hjälp.' }); return false; }
  };
  const room = s => {
    const show = id => owned(id) && !s.hidden.includes(id);
    const night = isNight(), loft = owned('s-loft');
    const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
    const lamp = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M0 -28v17M0 22v18" stroke="#87412d" stroke-width="4"/>
      <rect x="-17" y="-13" width="34" height="38" fill="#ec5053" rx="13"/>
      <ellipse cy="6" rx="8" ry="18" fill="#ffac54"/><path d="M-10 -13h20M-10 25h20" stroke="#ad4233" stroke-width="5"/></g>`;
    return `<svg class="stuga-vy" viewBox="0 0 800 380" aria-label="Stugan vid havet, ${night ? 'kväll' : 'dag'}" role="img">
      <defs>
        <linearGradient id="stuga-himmel" x2="0" y2="1"><stop stop-color="${night ? '#223565' : '#85dcef'}"/><stop offset="1" stop-color="${night ? '#b486aa' : '#fff0bd'}"/></linearGradient>
        <pattern id="stuga-panel" width="34" height="30" patternUnits="userSpaceOnUse"><rect width="34" height="30" fill="#ffdfa3"/><path d="M1 0v30" stroke="#f4bf83" stroke-width="2"/></pattern>
      </defs>
      <rect width="800" height="380" fill="url(#stuga-himmel)"/>
      <circle cx="716" cy="70" r="34" fill="#fff6bf"/>
      ${night ? repeat(22,i => `<circle cx="${i*37+8}" cy="${12+i*47%122}" r="2" fill="white"/>`) : '<path d="M26 60q13-5 19 6q6-11 19-6M53 36q10-4 16 6q5-9 15-6" fill="none" stroke="#34516f" stroke-width="4"/>'}
      <path d="M0 220Q60 130 156 198L550 210Q680 192 800 144V260H0" fill="#438e91"/>
      <path d="M0 244H800V380H0" fill="${night ? '#226489' : '#38afbd'}"/>
      <path d="M718 205v-69h29v69M719 157h26" stroke="#fff4d3" stroke-width="8" fill="#da6147"/>
      <path d="M709 135l23-19 25 19" fill="#37506c"/><path d="M732 141h-90l90 18" fill="#ffe896" opacity=".6"/>
      ${repeat(26,i=>`<path d="M${i*137%800} ${250+i*29%128}h${18+i%4*7}" stroke="#a8f2ed" stroke-width="4" stroke-linecap="round" opacity=".6"/>`)}
      <path d="M84 309h542v46H84z" fill="#895041"/>
      <path d="M93 130L350 37l270 93v164H93z" fill="url(#stuga-panel)" stroke="#a65c40" stroke-width="10"/>
      <path d="M63 135L350 29l299 106" stroke="#8d3b36" stroke-width="27" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M63 126L350 20l299 106" stroke="#ee7654" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="350" cy="83" r="22" stroke="#bc7149" stroke-width="7" fill="#fff4bf"/>
      <path d="M350 64v38m-19-19h38" stroke="#bc7149" stroke-width="5"/>
      ${loft ? '<rect x="201" y="99" width="106" height="23" rx="11" fill="#78bda6"/><rect x="211" y="91" width="40" height="14" rx="7" fill="white"/><path d="M150 122H541" stroke="#915338" stroke-width="14"/><path d="M167 125l-24 173M201 125l-24 173M161 161h34m-39 34h34m-38 34h34m-39 34h35" stroke="#a76542" stroke-width="7"/>' : ''}
      <rect x="292" y="158" width="127" height="93" rx="8" fill="url(#stuga-himmel)" stroke="#ad6546" stroke-width="9"/>
      <path d="M297 226H414V246H297" fill="#419dad"/><path d="M355 154v96m-63-49h127" stroke="#fff2d0" stroke-width="7"/>
      <path d="M93 285H620L652 331H58z" fill="#da925e" stroke="#a76141" stroke-width="7"/>
      ${owned('s-veranda') ? '<path d="M620 310H782M654 311v56m104-56v56M628 246H780M645 236v74m36-64v64m36-64v64m46-74v74" stroke="#884d39" stroke-width="10"/><path d="M620 300H784M625 240H784" stroke="#ffd197" stroke-width="10"/>' : ''}
      ${show('m-lyktslinga') ? '<path d="M206 126Q364 182 526 126" stroke="#744734" stroke-width="3" fill="none"/>'+repeat(9,i=>lamp(206+i*40,132+1.75*i*(8-i),.35)) : ''}
      ${show('m-lykta') ? lamp(554,161,1) : ''}
      ${show('s-matta') ? '<ellipse cx="354" cy="306" rx="140" ry="19" fill="#fce284" stroke="#357d71" stroke-width="5"/><ellipse cx="354" cy="306" rx="119" ry="13" fill="none" stroke="#daa148" stroke-width="4"/>' : ''}
      ${show('s-vila') ? '<path d="M442 225Q514 264 597 209Q542 324 442 225" fill="#ef695d" stroke="#a0443e" stroke-width="4"/><path d="M457 235q61 45 123-9" stroke="#ffde85" stroke-width="6" fill="none"/>' : ''}
      ${show('s-kikare') ? '<path d="M224 225l-28 65m28-65 30 65m-30-65v67" stroke="#684154" stroke-width="6"/><g transform="translate(224 225) rotate(-28)"><path d="M-30 0H42" stroke="#244366" stroke-width="16"/><path d="M-10 0H42" stroke="#e59d39" stroke-width="22"/><path d="M41-15v30" stroke="#275470" stroke-width="8"/></g>' : ''}
      ${show('s-tag') ? '<path d="M101 321H593" stroke="#4c3642" stroke-width="7" stroke-dasharray="7 4"/><g class="stuga-tag"><path d="M119 315v-19h29v19m8 0v-24h23v10h19v14" fill="#df4a42"/><path d="M114 293h38m2-5h29m7 12v-12" stroke="#294056" stroke-width="6"/>'+repeat(4,i=>`<circle cx="${124+i*22}" cy="316" r="6" fill="#28394e"/>`)+'</g>' : ''}
    </svg>`;
  };

  const button = (action, label, on = false) => `<button class="btn${on ? ' yellow' : ''}" data-stuga="${action}">${label}</button>`;
  const tabs = { home: 'Hemma', guests: 'Bjud in', shop: 'Bygg', decor: 'Möblera' };
  const render = (tab = 'home', page = 0) => {
    stopSpeaking();
    let s;
    try { s = load(); } catch { return modal({ title: 'Stugan', text: 'Det gick inte att läsa din stuga. Be en vuxen om hjälp.' }); }
    const name = id => esc(BY_ID.get(id).name);
    const all = [...new Set([...(state.extra?.helpers || []).map(h => h.id), ...state.caught])].filter(id => BY_ID.has(id));
    const visitors = s.guests.filter(id => BY_ID.has(id));
    const residents = visitors.map(id => button('guest:'+id, name(id)+' ♥', true)).join('');
    const items = ids => ids.map(id => {
      if (!owned(id)) return button('buy:'+id, title(id)+' · '+PR.ITEM[id].price+' mynt');
      if (builds.includes(id)) return button('visit:'+id, title(id)+' ✓', true);
      return button('toggle:'+id, title(id)+(s.hidden.includes(id) ? ' · Visa' : ' · Ta bort'), !s.hidden.includes(id));
    }).join('');
    let text, content;
    if (tab === 'guests') {
      const pages = Math.max(1, Math.ceil(all.length/12));
      text = `Här bor ${visitors.length} av ${beds()}. Välj en vän. Laget ändras inte.`;
      content = all.slice(page*12, page*12+12).map(id => button('guest:'+id, name(id), visitors.includes(id))).join('') +
        (pages > 1 ? `<div class="stuga-rad">${page ? button('page:'+(page-1), 'Förra') : ''} Sida ${page+1} av ${pages} ${page+1 < pages ? button('page:'+(page+1), 'Nästa') : ''}</div>` : '');
    } else if (tab === 'shop') {
      text = 'Bygg ut din stuga. Loft och veranda ger plats för en vän till var.';
      content = items(builds);
    } else if (tab === 'decor') {
      text = 'Välj vad som ska synas. Du får behålla allt du köper.';
      content = items(furniture);
    } else {
      text = visitors.length ? 'Tryck på en vän för att mysa tillsammans.' : 'Din egen stuga i Färjestad! Tryck på Bjud in för att få sällskap.';
      content = residents || 'Här finns plats för '+beds()+' vänner.';
    }
    view.innerHTML = `<div class="bar">${button('back', I.back+'Stigen')}<strong>${SD.coinIcon(24)} ${PR.wallet().coins} mynt</strong></div>
      <section class="stuga"><div class="stuga-rad"><h1>Stugan</h1>${button('read', I.speaker+'Läs högt')}</div>
      ${room(s)}
      <div class="stuga-rad">${Object.entries(tabs).map(([id,label]) => button(id,label,id===tab)).join('')}</div>
      <p>${esc(text)}</p><div class="stuga-rad stuga-val">${content}</div></section>`;
    const root = view.querySelector('.stuga');
    view.querySelectorAll('[data-stuga]').forEach(b => b.onclick = async () => {
      if (!root.isConnected) return;
      const [act, id] = b.dataset.stuga.split(':');
      if (act === 'back') return AV.renderMap();
      if (act === 'read') return speak(text+' '+root.querySelector('.stuga-val').innerText);
      if (act in tabs) return render(act);
      if (act === 'page') return render(tab,+id);
      if (act === 'buy') {
        const price = PR.ITEM[id].price;
        if (PR.wallet().coins < price) return modal({ title: title(id), text: 'Du behöver fler mynt. Prova skolan i Färjestad!' });
        const answer = await modal({ title: title(id), text: `Vill du köpa för ${price} mynt?`, buttons: [['no','Nej'], ['yes','Köp','yellow']] });
        if (answer !== 'yes' || !root.isConnected) return;
        if (!PR.buy(id) || !owned(id)) return modal({ title: 'Oj!', text: 'Det gick inte att köpa.' });
        render(tab);
        speak(title(id)+' är din!');
        return;
      }
      if (act === 'visit') return modal({ title: title(id), text: id === 's-loft' ? 'Du klättrar upp. Här hörs regnet mot taket.' : 'Du sitter på verandan och ser båtarna gå förbi.' });
      if (act === 'toggle') s.hidden = s.hidden.includes(id) ? s.hidden.filter(k=>k!==id) : [...s.hidden,id];
      if (act === 'guest') {
        const friend = BY_ID.get(+id).name;
        if (visitors.includes(+id)) {
          const ans = await modal({ title: friend, text: `${friend} kryper nära. Ni lyssnar på vågorna.`, buttons: [['leave','Flytta ut'], ['stay','Mys mer','yellow']] });
          if (ans !== 'leave' || !root.isConnected) return;
          s.guests = s.guests.filter(k=>k!==+id);
        } else {
          if (visitors.length >= beds()) return modal({ title: 'Här är fullt', text: 'Tryck på en vän hemma för att flytta ut.' });
          s.guests.push(+id);
        }
      }
      if (save(s)) {
        render(act==='guest' ? 'home' : tab, page);
        if (act==='guest' && s.guests.includes(+id)) speak('Välkommen hem, '+BY_ID.get(+id).name+'!');
      }
    });
  };
  Object.assign(AV, { openStuga: () => render() });
})();
