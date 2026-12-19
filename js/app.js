const FORM='https://tally.so/r/OQPYzk'; // modulo Tally per le segnalazioni (senza account)
let L='en',D=[],S={q:'',ty:'',sr:'',nm:'',v:'grid',p:1,ow:''};
try{L=localStorage.getItem('lang')||((navigator.language||'').slice(0,2)==='it'?'it':'en')}catch(x){}
const $=s=>document.querySelector(s);
const e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=k=>T[L][k]||k;
const nm=c=>c.name[L]||c.name.en;
const ef=c=>(c.effect&&(c.effect[L]||c.effect.en))||'—';
const im=(c,x='')=>`<div class="im ${x}"><img loading="lazy" alt="" src="img/${e(c.id)}.jpg" onerror="this.remove()"></div>`;
const src=c=>(c.sources||[]).length?`<ul class="s">${c.sources.map(s=>`<li class="k-${e(s.kind)}">${t(s.kind)}: <b>${e(s.name)}</b>${s.rarity?` · ${e(s.rarity)}`:''}${s.rate!=null?` — ${e(s.rate)}%`:''}${s.samples?` (${e(s.samples)} ${t('samples')})`:''}<span class="tag">${t('st_'+s.status)}</span>${s.rate!=null?`<i class="rbar" style="--w:${Math.min(+s.rate||0,100)}%"></i>`:''}</li>`).join('')}</ul>`:`<p class="mut">${t('noData')}</p>`;
const info=c=>`<p class="mut">${e(c.type)}${c.atk!=null?` · ATK ${e(c.atk)}`:''}${c.def!=null?` / DEF ${e(c.def)}`:''}</p><p>${e(ef(c))}</p><h3>${t('where')}</h3>${src(c)}`;

function home(){
 const n=k=>new Set(D.flatMap(c=>(c.sources||[]).filter(s=>s.kind===k).map(s=>s.name))).size;
 const cd=D.length?D[Math.floor(Date.now()/864e5)%D.length]:null;
 $('#app').innerHTML=`<section class="hero"><div><h1>${t('h1a')} <em>${t('h1b')}</em></h1><p>${t('intro')}</p><a class="cta" href="#/cards">${t('cta')}</a></div><div class="fan" aria-hidden="true"><i class="back"></i><i class="back"></i><i class="back"></i></div></section>
 <div class="stats">${[[D.length,'sCards'],[n('pack'),'sPacks'],[n('duelist'),'sDuel']].map(([v,k])=>`<div class="stat"><b data-n="${v}">0</b>${t(k)}</div>`).join('')}</div>
 <div class="tiles">${[['t1','pack','tPack'],['t2','duelist','tDuel']].map(([c,s,k])=>`<button class="tile ${c}" data-s="${s}"><b>${t(k)}</b><span class="mut">${t(k+'D')}</span></button>`).join('')}<a class="tile t3" href="${FORM}" target="_blank" rel="noopener"><b>${t('tRep')}</b><span class="mut">${t('tRepD')}</span></a></div>
 ${cd?`<h2>${t('cotd')}</h2><a class="cotd" href="#/card/${e(cd.id)}">${im(cd)}<div><b>${e(nm(cd))}</b><p class="mut">${e(cd.type)}</p></div></a>`:''}
 <p class="note">${t('warn')}</p>`;
 document.querySelectorAll('.tile[data-s]').forEach(b=>b.onclick=()=>{S.sr=b.dataset.s;location.hash='#/cards'});
 countUp();
}

function cardsPage(){
 const types=[...new Set(D.map(c=>c.type))].sort();
 const names=[...new Set(D.flatMap(c=>(c.sources||[]).map(s=>s.name)))].sort();
 const opt=(arr,cur,all)=>`<option value="">${all}</option>`+arr.map(x=>`<option ${x===cur?'selected':''}>${e(x)}</option>`).join('');
 $('#app').innerHTML=`<div class="bar"><input id="q" type="search" placeholder="${t('search')}" value="${e(S.q)}" aria-label="${t('search')}">
 <select id="ty" aria-label="${t('allTypes')}">${opt(types,S.ty,t('allTypes'))}</select>
 <select id="sr" aria-label="${t('allSrc')}">${[['','allSrc'],['pack','pack'],['duelist','duelist'],['none','noSrc']].map(([v,k])=>`<option value="${v}" ${v===S.sr?'selected':''}>${t(k)}</option>`).join('')}</select>
 <select id="nm" aria-label="${t('allNames')}">${opt(names,S.nm,t('allNames'))}</select>
 <select id="ow" aria-label="${t('allOwn')}">${[['','allOwn'],['own','own'],['miss','miss']].map(([v,k])=>`<option value="${v}" ${v===S.ow?'selected':''}>${t(k)}</option>`).join('')}</select>
 <button id="vg" class="${S.v==='grid'?'on':''}">${t('grid')}</button><button id="vl" class="${S.v==='list'?'on':''}">${t('list')}</button></div><p id="cnt" class="mut"></p><div id="res"></div>`;
 $('#q').oninput=x=>{S.q=x.target.value;S.p=1;res()};
 $('#ty').onchange=x=>{S.ty=x.target.value;S.p=1;res()};
 $('#sr').onchange=x=>{S.sr=x.target.value;S.p=1;res()};
 $('#nm').onchange=x=>{S.nm=x.target.value;S.p=1;res()};
 $('#ow').onchange=x=>{S.ow=x.target.value;S.p=1;res()};
 $('#vg').onclick=()=>{S.v='grid';S.p=1;cardsPage()};
 $('#vl').onclick=()=>{S.v='list';S.p=1;cardsPage()};
 res(true);
}
function res(first){
 const q=S.q.toLowerCase();
 const r=D.filter(c=>{const s=c.sources||[];
  return (!S.ty||c.type===S.ty)&&(!S.ow||(S.ow==='own')===OWN.has(String(c.id)))&&(!S.sr||(S.sr==='none'?!s.length:s.some(x=>x.kind===S.sr)))&&(!S.nm||s.some(x=>x.name===S.nm))&&
  (!q||(c.name.en+' '+(c.name.it||'')+' '+ef(c)).toLowerCase().includes(q))});
 const PS=S.v==='grid'?60:30,n=Math.max(1,Math.ceil(r.length/PS));S.p=Math.min(S.p||1,n);const v=r.slice((S.p-1)*PS,S.p*PS);
 $('#cnt').textContent=r.length+' / '+D.length;
 $('#res').innerHTML=S.v==='grid'?`<div class="grid${first?' fresh':''}">${v.map((c,i)=>`<a class="c${OWN.has(String(c.id))?' own':''}" style="--i:${Math.min(i,30)}" href="#/card/${e(c.id)}">${im(c)}<span>${e(nm(c))}</span></a>`).join('')}</div>`
  :v.map(c=>`<details><summary>${im(c)}<b>${e(nm(c))}</b></summary><div>${info(c)}<a href="#/card/${e(c.id)}">${t('open')}</a></div></details>`).join('');
 $('#res').insertAdjacentHTML('beforeend',pager(S.p,n));
 document.querySelectorAll('.pg[data-p]').forEach(b=>b.onclick=()=>{S.p=+b.dataset.p;res(true);window.scrollTo({top:0})});
}
function cardPage(id){
 const c=D.find(x=>String(x.id)===id);
 if(!c){$('#app').innerHTML=`<p>${t('notFound')}</p><a class="btn" href="#/cards">← ${t('back')}</a>`;return}
 const url=`${FORM}?carta=${encodeURIComponent(c.name.en)}&id=${encodeURIComponent(c.id)}`;
 const ss=c.sources||[],names=ss.map(s=>s.name);
 const rel=D.filter(x=>x.id!==c.id&&(x.sources||[]).some(s=>names.includes(s.name))).slice(0,8);
 const stat=(k,v)=>v==null?'':`<div class="tstat"><span>${k}</span><b>${e(v)}</b></div>`;
 $('#app').innerHTML=`<a class="btn ghost" href="#/cards">← ${t('back')}</a>
 <div class="det">${im(c,'tilt')}
 <div><span class="chip">${e(c.type)}</span><h1>${e(nm(c))}</h1>${c.name.en!==nm(c)?`<p class="mut">${e(c.name.en)}</p>`:''}
 <div class="tstats">${stat('ATK',c.atk)}${stat('DEF',c.def)}</div>
 <h3>${t('effect')}</h3><blockquote>${e(ef(c))}</blockquote>
 <h3>${t('where')}</h3>${src(c)}
 ${c.ref?`<p class="mut">${t('dataFrom')} <a href="${e(c.ref)}" target="_blank" rel="noopener">Yugipedia</a></p>`:''}
 <button class="btn${OWN.has(String(c.id))?' on':''}" id="own" data-id="${e(c.id)}">${OWN.has(String(c.id))?t('ownYes'):t('ownNo')}</button> <a class="btn pri" href="${url}" target="_blank" rel="noopener">${t('report')}</a></div></div>
 ${rel.length?`<h2>${t('related')}</h2><div class="rel">${rel.map(x=>`<a class="c" href="#/card/${e(x.id)}">${im(x)}<span>${e(nm(x))}</span></a>`).join('')}</div>`:''}`;
}
function stub(k){$('#app').innerHTML=`<h1>${t(k)}</h1><p>${t(k==='ban'?'banTxt':'onlineTxt')}</p><p class="note">${t('soon')}</p>`}

function render(){
 const h=location.hash.slice(1)||'/';
 document.documentElement.lang=L;
 $('#nav').innerHTML=[['/','home'],['/cards','cards'],['/draft','draft'],['/random','random'],['/banlist','ban'],['/online','online']].map(([p,k])=>`<a href="#${p}" ${(h===p||(p!=='/'&&h.startsWith(p))||(p==='/cards'&&h.startsWith('/card/')))?'class="on"':''}>${t(k)}</a>`).join('');
 $('#foot').textContent=t('fan');
 if(h==='/')home();
 else if(h.startsWith('/card/'))cardPage(decodeURIComponent(h.slice(6)));
 else if(h==='/cards')cardsPage();
 else if(h==='/banlist')stub('ban');
 else if(h==='/online')stub('online');
 else if(h.startsWith('/draft'))draftPage();
 else if(h==='/random')randomPage();
 else home();
 window.scrollTo(0,0);
}
$('#lang').onclick=()=>{L=L==='it'?'en':'it';try{localStorage.setItem('lang',L)}catch(x){}render()};
window.addEventListener('hashchange',render);
window.addEventListener('load',()=>fetch('data/cards.json').then(r=>r.json()).then(j=>{D=j;render()}).catch(()=>{$('#app').innerHTML=`<p>${t('err')}</p>`}));
function countUp(){document.querySelectorAll('.stat b').forEach(el=>{const to=+el.dataset.n;if(!to||matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=to;return}const t0=performance.now();(function f(now){const p=Math.min((now-t0)/900,1);el.textContent=Math.round(to*p);if(p<1)requestAnimationFrame(f)})(t0)})}
document.addEventListener('pointermove',ev=>{const el=ev.target.closest&&ev.target.closest('.c,.tilt');if(!el)return;const im=el.classList.contains('tilt')?el:el.querySelector('.im');if(!im)return;const r=im.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;im.style.setProperty('--rx',((.5-y)*14)+'deg');im.style.setProperty('--ry',((x-.5)*14)+'deg');im.style.setProperty('--mx',x*100+'%');im.style.setProperty('--my',y*100+'%')});
function pager(p,n){
 if(n<2)return '';
 const ps=[...new Set([1,n,p-1,p,p+1])].filter(x=>x>=1&&x<=n).sort((x,y)=>x-y);
 let h='',last=0;
 for(const x of ps){if(x-last>1)h+='<span class="pg gap">…</span>';h+=`<button class="pg${x===p?' on':''}" data-p="${x}"${x===p?' aria-current="page"':''}>${x}</button>`;last=x}
 return `<nav class="pager" aria-label="${t('pages')}"><button class="pg" data-p="${p-1}"${p<2?' disabled':''} aria-label="←">←</button>${h}<button class="pg" data-p="${p+1}"${p>=n?' disabled':''} aria-label="→">→</button></nav>`;
}
