// Funzioni extra: collezione, draft di carte, partner e ricetta, estrazione coppie da sfidare
Object.assign(T.it,{draft:"Draft",random:"Sfida",dCards:"Draft di carte",dRec:"Partner e ricetta",
dIntro:"Costruisci un mazzo scegliendo una carta alla volta tra quelle che escono. Alla fine copi la lista e la ricrei a mano nel gioco, anche con gli amici: se usate lo stesso codice, vi escono le stesse carte.",
dSize:"Carte nel mazzo",dPack:"Carte per scelta",dPool:"Da dove pescare",dAll:"Tutte le carte",dSeed:"Codice",dGo:"Inizia il draft",
dNote:"Le carte dell’Extra Deck non sono incluse. Massimo 3 copie della stessa carta.",dFew:"Nel database non ci sono ancora abbastanza carte per questa scelta.",
dPick:"Scelta",dUndo:"Annulla l’ultima scelta",dStop:"Ricomincia",dMon:"Mostri",dSpell:"Magie",dTrap:"Trappole",dDone:"Il tuo mazzo è pronto",
dCopy:"Copia la lista",dShare:"Copia il link per gli amici",dNew:"Nuovo draft",dTitle:"Draft TAG FORCE GX",copied:"Copiato!",copyMan:"Lista selezionata: premi Ctrl+C per copiarla.",
rIntro:"Scegli un partner tra quelli estratti, poi una delle sue ricette (i mazzi del gioco).",rPartner:"Scegli il partner",rRecipe:"scegli la ricetta",reroll:"Estrai altri",
noFeat:"Dati non ancora disponibili: verranno aggiunti con le prossime importazioni.",demo:"Dati dimostrativi, da sostituire con quelli reali.",
xIntro:"Estrai una coppia di duellanti da sfidare. Segna quelle che hai battuto per non ripescarle.",xBeaten:"coppie battute",xDraw:"Estrai una coppia",xReset:"Azzera",xWon:"Segna come battuta",xUndo:"Annulla",
own:"Che ho",miss:"Che mi mancano",allOwn:"Tutta la collezione",ownYes:"✓ Ce l’ho",ownNo:"Segna come posseduta"});
Object.assign(T.en,{draft:"Draft",random:"Challenge",dCards:"Card draft",dRec:"Partner and recipe",
dIntro:"Build a deck by picking one card at a time from the ones that show up. At the end, copy the list and rebuild it by hand in the game, even with friends: with the same code you all get the same cards.",
dSize:"Cards in the deck",dPack:"Cards per pick",dPool:"Draw from",dAll:"All cards",dSeed:"Code",dGo:"Start the draft",
dNote:"Extra Deck cards are not included. Up to 3 copies of the same card.",dFew:"The database does not have enough cards for this choice yet.",
dPick:"Pick",dUndo:"Undo last pick",dStop:"Start over",dMon:"Monsters",dSpell:"Spells",dTrap:"Traps",dDone:"Your deck is ready",
dCopy:"Copy the list",dShare:"Copy the link for friends",dNew:"New draft",dTitle:"TAG FORCE GX Draft",copied:"Copied!",copyMan:"List selected: press Ctrl+C to copy it.",
rIntro:"Pick a partner from the drawn ones, then one of their recipes (the game’s decks).",rPartner:"Pick the partner",rRecipe:"pick the recipe",reroll:"Draw others",
noFeat:"Data not available yet: it will be added with the next imports.",demo:"Demo data, to be replaced with the real thing.",
xIntro:"Draw a pair of duelists to face. Mark the ones you beat so they are not drawn again.",xBeaten:"pairs beaten",xDraw:"Draw a pair",xReset:"Reset",xWon:"Mark as beaten",xUndo:"Undo",
own:"I own",miss:"I am missing",allOwn:"Whole collection",ownYes:"✓ I own it",ownNo:"Mark as owned"});

// ---- dati extra (ricette e coppie), caricati una volta ----
const X={rec:[],teams:[]};
X.p=Promise.all([fetch("data/recipes.json").then(r=>r.json()).catch(()=>[]),fetch("data/teams.json").then(r=>r.json()).catch(()=>[])]).then(([a,b])=>{X.rec=a;X.teams=b});

// ---- collezione personale (salvata nel browser) ----
let OWN=new Set();
try{OWN=new Set(JSON.parse(localStorage.getItem("own")||"[]"))}catch(x){}
const saveOwn=()=>{try{localStorage.setItem("own",JSON.stringify([...OWN]))}catch(x){}};
document.addEventListener("click",ev=>{
 const b=ev.target.closest&&ev.target.closest("#own");if(!b)return;
 const id=b.dataset.id;OWN.has(id)?OWN.delete(id):OWN.add(id);saveOwn();
 b.textContent=OWN.has(id)?t("ownYes"):t("ownNo");b.classList.toggle("on",OWN.has(id));
});

// ---- utilita ----
const newSeed=()=>Math.random().toString(36).slice(2,8);
function rnd(seed){let h=2166136261;for(const ch of seed)h=Math.imul(h^ch.charCodeAt(0),16777619);let a=h>>>0;
 return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
async function copy(txt){const m=$("#dmsg");
 try{await navigator.clipboard.writeText(txt);if(m)m.textContent=t("copied")}
 catch(x){const a=$("#dtx");if(a){a.select();if(m)m.textContent=t("copyMan")}else if(m)m.textContent=txt}}
const pick3=a=>{const c=[...a],o=[];while(o.length<3&&c.length)o.push(c.splice(Math.floor(Math.random()*c.length),1)[0]);return o};

// ---- draft di carte ----
let DR={n:40,ps:5,pool:"",seed:newSeed(),picks:[],on:false,tab:"cards"};
const dpool=()=>D.filter(c=>!/Fusion|Synchro|Xyz|Link/.test(c.type)&&(!DR.pool||(c.sources||[]).some(s=>s.name===DR.pool)));
function packFor(k){
 const r=rnd(DR.seed+":"+k),cnt={};DR.picks.forEach(c=>cnt[c.id]=(cnt[c.id]||0)+1);
 const p=dpool().filter(c=>(cnt[c.id]||0)<3),o=[];
 while(o.length<DR.ps&&p.length)o.push(p.splice(Math.floor(r()*p.length),1)[0]);
 return o;
}
function tally(){
 const m=new Map();DR.picks.forEach(c=>{const x=m.get(c.id)||{c,n:0};x.n++;m.set(c.id,x)});
 const g={mon:[],spell:[],trap:[]};
 [...m.values()].forEach(x=>g[/Spell/.test(x.c.type)?"spell":/Trap/.test(x.c.type)?"trap":"mon"].push(x));
 Object.values(g).forEach(a=>a.sort((p,q)=>nm(p.c).localeCompare(nm(q.c))));return g;
}
const gsum=a=>a.reduce((s,x)=>s+x.n,0);
const GR=[["mon","dMon"],["spell","dSpell"],["trap","dTrap"]];
function dsum(){const g=tally();
 return `<div class="dsum">${GR.map(([k,l])=>`<div><b>${t(l)} (${gsum(g[k])})</b>${g[k].map(x=>`<div>${x.n}x ${e(nm(x.c))}</div>`).join("")}</div>`).join("")}</div>`}
function deckText(){const g=tally();let s=`// ${t("dTitle")} - ${t("dSeed")} ${DR.seed} - ${DR.picks.length}\n`;
 GR.forEach(([k,l])=>{if(g[k].length)s+=`\n${t(l)} (${gsum(g[k])})\n`+g[k].map(x=>`${x.n}x ${nm(x.c)}`).join("\n")+"\n"});return s}
const shareUrl=()=>location.origin+location.pathname+`#/draft?seed=${encodeURIComponent(DR.seed)}&n=${DR.n}&ps=${DR.ps}&pool=${encodeURIComponent(DR.pool)}`;

function draftPage(){
 const q=new URLSearchParams(location.hash.split("?")[1]||"");
 if(q.get("seed")&&!DR.on&&DR.picks.length===0){DR.seed=q.get("seed");DR.n=+q.get("n")||DR.n;DR.ps=+q.get("ps")||DR.ps;DR.pool=q.get("pool")||""}
 $("#app").innerHTML=`<h1>${t("draft")}</h1><div class="tabs"><button class="btn ${DR.tab==="cards"?"on":""}" data-tab="cards">${t("dCards")}</button><button class="btn ${DR.tab==="rec"?"on":""}" data-tab="rec">${t("dRec")}</button></div><div id="dbody"></div>`;
 document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{DR.tab=b.dataset.tab;draftPage()});
 DR.tab==="cards"?dCards():dRec();
}
function dCards(){
 const b=$("#dbody");
 if(!DR.on){
  const names=[...new Set(D.flatMap(c=>(c.sources||[]).filter(s=>s.kind==="pack").map(s=>s.name)))].sort();
  b.innerHTML=`<p>${t("dIntro")}</p><div class="opts">
  <label>${t("dSize")}<select id="dn">${[40,50,60].map(x=>`<option ${x===DR.n?"selected":""}>${x}</option>`).join("")}</select></label>
  <label>${t("dPack")}<select id="dps">${[3,5,8].map(x=>`<option ${x===DR.ps?"selected":""}>${x}</option>`).join("")}</select></label>
  <label>${t("dPool")}<select id="dpl"><option value="">${t("dAll")}</option>${names.map(x=>`<option ${x===DR.pool?"selected":""}>${e(x)}</option>`).join("")}</select></label>
  <label>${t("dSeed")}<input id="dsd" value="${e(DR.seed)}" size="8"></label></div>
  <p><button class="btn" id="dro">🎲 ${t("dSeed")}</button> <button class="btn pri" id="dgo">${t("dGo")}</button></p><p id="dmsg" class="mut"></p><p class="mut">${t("dNote")}</p>`;
  $("#dro").onclick=()=>{$("#dsd").value=newSeed()};
  $("#dgo").onclick=()=>{DR.n=+$("#dn").value;DR.ps=+$("#dps").value;DR.pool=$("#dpl").value;DR.seed=$("#dsd").value.trim()||newSeed();
   if(dpool().length<DR.ps*2){$("#dmsg").textContent=t("dFew");return}DR.on=true;DR.picks=[];dCards()};
  return;
 }
 const k=DR.picks.length,p=k<DR.n?packFor(k):[];
 if(!p.length)return dEnd(b);
 b.innerHTML=`<p><b>${t("dPick")} ${k+1}/${DR.n}</b> <progress value="${k}" max="${DR.n}"></progress></p>
 <div class="grid dgrid">${p.map((c,i)=>`<button class="c" data-i="${i}">${im(c)}<span>${e(nm(c))}</span></button>`).join("")}</div>
 <p><button class="btn" id="dundo" ${k?"":"disabled"}>${t("dUndo")}</button> <button class="btn" id="dstop">${t("dStop")}</button></p>${dsum()}`;
 b.querySelectorAll(".c").forEach(x=>x.onclick=()=>{DR.picks.push(p[+x.dataset.i]);dCards()});
 $("#dundo").onclick=()=>{DR.picks.pop();dCards()};
 $("#dstop").onclick=dReset;
}
function dReset(){DR.on=false;DR.picks=[];DR.seed=newSeed();if(location.hash.includes("?"))location.hash="#/draft";else draftPage()}
function dEnd(b){
 const txt=deckText();
 b.innerHTML=`<h2>${t("dDone")}</h2><textarea id="dtx" readonly rows="14">${e(txt)}</textarea>
 <p><button class="btn pri" id="dcp">${t("dCopy")}</button> <button class="btn" id="dsh">${t("dShare")}</button> <button class="btn" id="dnew">${t("dNew")}</button></p><p id="dmsg" class="mut"></p>${dsum()}`;
 $("#dcp").onclick=()=>copy(txt);$("#dsh").onclick=()=>copy(shareUrl());$("#dnew").onclick=dReset;
}

// ---- partner e ricetta ----
let RC={s:0,opts:[]};
function dRec(){
 X.p.then(()=>{
  const b=$("#dbody");
  if(!X.rec.length){b.innerHTML=`<p class="note">${t("noFeat")}</p>`;return}
  const demo=X.rec.some(r=>r.demo)?`<p class="mut">${t("demo")}</p>`:"";
  const partners=[...new Set(X.rec.map(r=>r.partner))];
  if(RC.s===0){
   if(!RC.opts.length)RC.opts=pick3(partners);
   b.innerHTML=`<p>${t("rIntro")}</p><h3>${t("rPartner")}</h3><div class="opts">${RC.opts.map((p,i)=>`<button class="tile t1" data-i="${i}"><b>${e(p)}</b></button>`).join("")}</div><button class="btn" id="rre">${t("reroll")}</button>${demo}`;
   b.querySelectorAll("[data-i]").forEach(x=>x.onclick=()=>{RC.partner=RC.opts[+x.dataset.i];RC.opts=pick3(X.rec.filter(r=>r.partner===RC.partner));RC.s=1;dRec()});
   $("#rre").onclick=()=>{RC.opts=pick3(partners);dRec()};
  }else if(RC.s===1){
   b.innerHTML=`<h3>${e(RC.partner)}: ${t("rRecipe")}</h3><div class="opts">${RC.opts.map((r,i)=>`<button class="tile t2" data-i="${i}"><b>${e(r.name)}</b></button>`).join("")}</div>`;
   b.querySelectorAll("[data-i]").forEach(x=>x.onclick=()=>{RC.rec=RC.opts[+x.dataset.i];RC.s=2;dRec()});
  }else{
   const r=RC.rec,txt=`// ${RC.partner} - ${r.name}\n`+r.cards.map(c=>`${c.qty||1}x ${c.name}`).join("\n");
   b.innerHTML=`<h3>${e(RC.partner)}: ${e(r.name)}</h3><textarea id="dtx" readonly rows="12">${e(txt)}</textarea><p><button class="btn pri" id="dcp">${t("dCopy")}</button> <button class="btn" id="rnew">${t("dNew")}</button></p><p id="dmsg" class="mut"></p>${demo}`;
   $("#dcp").onclick=()=>copy(txt);$("#rnew").onclick=()=>{RC={s:0,opts:[]};dRec()};
  }
 });
}

// ---- estrazione coppie da sfidare ----
let BEAT=new Set(),LAST=null;
try{BEAT=new Set(JSON.parse(localStorage.getItem("beat")||"[]"))}catch(x){}
const saveBeat=()=>{try{localStorage.setItem("beat",JSON.stringify([...BEAT]))}catch(x){}};
const tk=p=>p.a+" + "+p.b;
function randomPage(){
 X.p.then(()=>{
  const P=X.teams;
  if(!P.length){$("#app").innerHTML=`<h1>${t("random")}</h1><p class="note">${t("noFeat")}</p>`;return}
  const left=P.filter(p=>!BEAT.has(tk(p)));
  const card=p=>`<div class="duo"><b>${e(p.a)}</b><span>+</span><b>${e(p.b)}</b></div><button class="btn" id="xwin">${BEAT.has(tk(p))?t("xUndo"):t("xWon")}</button>`;
  const bind=()=>{const w=$("#xwin");if(w)w.onclick=()=>{BEAT.has(tk(LAST))?BEAT.delete(tk(LAST)):BEAT.add(tk(LAST));saveBeat();randomPage()}};
  $("#app").innerHTML=`<h1>${t("random")}</h1><p>${t("xIntro")}</p><p class="mut">${[...BEAT].filter(k=>P.some(p=>tk(p)===k)).length}/${P.length} ${t("xBeaten")}</p>
  <button class="btn pri" id="xgo" ${left.length?"":"disabled"}>${t("xDraw")}</button> <button class="btn" id="xrs">${t("xReset")}</button>
  <div id="xres">${LAST?card(LAST):""}</div>${P.some(p=>p.demo)?`<p class="mut">${t("demo")}</p>`:""}`;
  $("#xgo").onclick=()=>{LAST=left[Math.floor(Math.random()*left.length)];$("#xres").innerHTML=card(LAST);bind()};
  $("#xrs").onclick=()=>{BEAT.clear();saveBeat();LAST=null;randomPage()};
  bind();
 });
}
