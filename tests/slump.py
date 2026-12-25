"""Kör python3 -B tests/slump.py [första] [sista]. Trycker på måfå i spelet och letar efter fel, konstiga texter och saker som försvinner."""
import sys
import hjalp as h
from skarmar import vader

START = ['aventyr', 'aventyr', 'aventyr', 'hus', 'tradgard', 'byn', 'tillsammans', 'spel', 'berattelser', 'matte']
STEP = r"""async (cfg)=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); let s=cfg.seed; const rnd=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};
 const vis=e=>{const r=e.getBoundingClientRect();const c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&!e.disabled&&c.pointerEvents!=='none'}; const out={bad:[],stuck:[],n:0,screens:{}}; let last='';
 const inv=()=>{const g=k=>{try{return JSON.parse(localStorage.getItem('svantedex-p1-'+k)||'null')}catch(e){return 'TRASIG'}};const a=g('adventure'),m=g('morgon'),wa=g('wallet');return {a:a&&a.caught?new Set(a.caught).size:0,m:m&&m.caught?new Set(m.caught).size:0,c:wa?wa.coins:0,o:wa&&wa.owned?wa.owned.length:0,t:a&&a.team?a.team.length+a.box.length:0,b:a?a.balls:0,p:a?a.potions:0}}; let pv=inv();
 for(let i=0;i<cfg.n;i++){ const root=document.querySelector('.adv-modal')||document.querySelector('[role=dialog]')||(document.getElementById('view').hidden?document.getElementById('home'):document.getElementById('view'));
  const scr=location.hash+'|'+((root.querySelector('h1,h2')||{}).textContent||'').slice(0,40); out.screens[scr]=(out.screens[scr]||0)+1;
  const tx=root.innerText||''; const mm=tx.match(/.{0,30}(undefined|NaN|\[object|null\b|\$\{).{0,30}/); if(mm&&out.bad.length<10&&!out.bad.includes(scr+' :: '+mm[0]))out.bad.push(scr+' :: '+mm[0]);
  let c=[...root.querySelectorAll('button,a[href^="#"],[data-side],.stop')].filter(vis).filter(e=>!/^(offBtn|whoBtn|soundBtn)$/.test(e.id)&&!e.closest('.w')&&!/Radera|Ta bort|Sälj/.test(e.textContent)); const nw=c.filter(e=>!e.classList.contains('w')); if(nw.length)c=nw;
  if(!c.length){ await w(1200); const c2=[...document.querySelectorAll('button,a[href^="#"]')].filter(vis); if(!c2.length){ await w(5000); if(![...document.querySelectorAll('button,a[href^="#"]')].filter(vis).length){out.stuck.push(scr+' '+tx.slice(0,80)); location.hash=''; await w(200); location.hash=cfg.h; await w(400);} } continue; }
  // håll dig i spelet: backa sällan
  let e; for(let k=0;k<4;k++){e=c[Math.floor(rnd()*c.length)]; if(!/^(Hem|Spel|Tillbaka)$/.test(e.textContent.trim())||rnd()<0.15)break;}
  const y=[...c].find(x=>x.classList.contains('yellow')); if(y&&rnd()<0.35)e=y;
  last=(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,40); e.click(); out.n++; if(rnd()<0.1){e.click();}
  await w(rnd()<0.2?450:90);
  const nv=inv(); if(nv.c<0||nv.b<0||nv.p<0)out.bad.push('NEGATIVT '+JSON.stringify(nv)+' efter '+last); if(nv.a<pv.a||nv.m<pv.m||nv.o<pv.o)out.bad.push('MINSKADE '+JSON.stringify([pv,nv])+' efter '+scr+' '+last); if(nv.t<pv.t&&!location.hash.includes('till'))out.bad.push('POKEMON FÄRRE '+JSON.stringify([pv.t,nv.t])+' efter '+scr+' '+last); pv=nv;
 } return out;}"""


def main():
    first, last = int(sys.argv[1]) if len(sys.argv) > 1 else 0, int(sys.argv[2]) if len(sys.argv) > 2 else 8
    fel = 0
    with h.chrome() as b:
        for seed in range(first, last):
            name, where = ('ny', 'kanto', 'mastare', 'morgon', 'vader')[seed % 5], START[(seed // 5) % len(START)]
            p = h.start(b, vader() if name == 'vader' else h.saving(name), where)
            p.clock.resume()
            p.on('dialog', lambda d: d.accept())
            n, bad = 0, []
            for part in range(3):
                try:
                    r = p.evaluate(STEP, dict(seed=seed * 31 + part * 977 + 5, n=130, h='#' + where))
                except Exception as e:  # sidan laddades om mitt i, till exempel vid byte av tränare
                    if 'navigation' not in str(e) and 'destroyed' not in str(e):
                        raise
                    p.wait_for_timeout(800)
                    continue
                n += r['n']
                bad += r['bad'] + ['fastnade: ' + x for x in r['stuck']]
            bad += p.errors
            fel += bool(bad)
            print(seed, name, where, n, 'tryck', bad or 'OK', flush=True)
            p.context.close()
    return bool(fel)


if __name__ == '__main__':
    sys.exit(main())
