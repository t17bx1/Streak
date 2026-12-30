const KEY='klar-v3',V2='klar-v2',V1='streak-v1',DAY=864e5;
const MOODS=['😣','🙁','😐','🙂','😄'],MN=['sehr schlecht','schlecht','okay','gut','sehr gut'];
const PRESETS=[['🛡️','Pornografie vermeiden'],['🧠','Masturbation reduzieren'],['📱','Weniger Social Media'],['🍭','Ohne Süßes'],['🌙','Früher schlafen']];
const COLORS=['#7c6cff','#2dd4bf','#ff7a59','#f472b6','#38bdf8','#a3e635'];
const MARKS=[1,3,7,14,30,60,90,180,365];
const TRIG=['Stress','Langeweile','Spät wach','Alleinsein','Langes Scrollen'];
const fresh=()=>({habits:[],motivation:'',plans:[],checkins:{},pledges:{},sos:[],marks:[...MARKS],sites:[],sound:true,pin:'',name:'',gone:[],mod:0,journal:{habits:[],days:{},mod:0}});
const num=(x,d=0)=>Number.isFinite(+x)?+x:d;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const habit=h=>({id:/^\w+$/.test(h.id)?h.id:uid(),name:String(h.name||'Mein Ziel'),icon:String(h.icon||'🎯').slice(0,4),color:num(h.color)%COLORS.length,start:num(h.start,Date.now()),target:Math.max(1,num(h.target,30)),mod:num(h.mod),history:(h.history||[]).map(e=>({at:num(e.at),ms:num(e.ms),what:String(e.what||e.note||'')}))});
function cleanJournal(j){
  const str=x=>String(x??''),days={};
  for(const[k,d]of Object.entries(j?.days||{}))if(/^\d{4}-\d\d-\d\d$/.test(k))days[k]={
    done:Object.fromEntries(Object.keys(d.done||{}).map(x=>[x,1])),goals:(d.goals||[]).map(g=>({id:str(g.id),t:str(g.t),done:!!g.done,old:!!g.old})),
    thanks:[0,1,2].map(i=>str(d.thanks?.[i])),good:str(d.good),bad:str(d.bad),notes:str(d.notes),closed:!!d.closed,carried:!!d.carried,mod:num(d.mod),t:Object.fromEntries(Object.entries(d.t||{}).map(([a,b])=>[a,num(b)]))};
  return {habits:(j?.habits||[]).map(h=>({id:str(h.id),name:str(h.name)})),days,mod:num(j?.mod)};
}
function clean(d){
  if(!d||!Array.isArray(d.habits))throw Error('ungültig');
  const f=fresh(),s={};for(const k in f)s[k]=d[k]??f[k];
  s.journal=cleanJournal(s.journal);s.habits=s.habits.map(habit);s.mod=num(s.mod);s.name=String(s.name||'');s.gone=s.gone.map(String);s.marks=s.marks.map(x=>num(x)).filter(x=>x>0);
  for(const c of Object.values(s.checkins)){c.mood=num(c.mood,-1);c.urge=num(c.urge);c.at=num(c.at)}
  return s;
}
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
/* Übernimmt Daten aus früheren Versionen */
function migrate(){
  const s=fresh(),v2=read(V2),v1=read(V1)||[];
  if(v2?.setup){
    const back=(v2.events||[]).filter(e=>e.type==='back');
    s.habits.push(habit({name:v2.goal.text,icon:'🛡️',start:v2.goal.start,target:v2.goal.target,history:back}));
    Object.assign(s,{motivation:v2.motivation||'',checkins:v2.checkins||{},sites:v2.sites||[],pin:v2.pin||'',sos:(v2.events||[]).filter(e=>e.type==='sos'),plans:(v2.triggers||[]).filter(t=>t.plan)});
    s.marks=[...new Set([...MARKS,...(v2.marks||[])])].sort((a,b)=>a-b);
  }
  v1.slice(v2?.setup?1:0).forEach((h,i)=>s.habits.push(habit({name:h.name,color:i+1,start:h.start,target:h.goal,history:h.log})));
  return clean(s);
}
let S;try{S=read(KEY)?clean(read(KEY)):migrate()}catch(e){S=fresh()}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Speichern nicht möglich')}};
const save=()=>{store();if(typeof queueSync==='function')queueSync()};
const touch=()=>{S.mod=Date.now()};
store();

const $=q=>document.querySelector(q);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const dk=(d=Date.now())=>{d=new Date(d);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const age=h=>Math.max(0,Date.now()-h.start),days=h=>Math.floor(age(h)/DAY),best=h=>Math.max(days(h),0,...h.history.map(e=>Math.floor(e.ms/DAY)));
const next=h=>[...new Set([...S.marks,h.target])].sort((a,b)=>a-b).find(m=>m>days(h));
const find=id=>S.habits.find(h=>h.id===id);
const main=()=>S.habits.find(h=>h.icon==='🛡️')||S.habits[0];

/* Töne (selbst erzeugt, keine Dateien) */
let ac;
function tone(f,dur=.07,vol=.06,delay=0){
  if(!S.sound)return;
  try{if(navigator.audioSession)navigator.audioSession.type='playback';
    if(!ac||ac.state==='closed')ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;o.frequency.value=f;g.gain.setValueAtTime(Math.min(.35,vol*3),t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur)}catch(e){}
}
const click=()=>tone(880,.06,.05),win=()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,.07,i*.09));
function toast(t){const e=$('#toast');e.textContent=t;e.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2200)}
function party(){win();for(let i=0;i<40;i++){const e=document.createElement('i');e.className='spark';e.style.cssText=`--x:${Math.random()*340-170}px;--y:${-Math.random()*440-60}px;background:${COLORS[i%6]}`;document.body.append(e);setTimeout(()=>e.remove(),1100)}}

const P={sync:'<path d="M20 8a8 8 0 0 0-14-2L4 8M4 3v5h5M4 16a8 8 0 0 0 14 2l2-2M20 21v-5h-5"/>',bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',shield:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',lock:'<path d="M6 11h12v10H6zM9 11V8a3 3 0 0 1 6 0v3"/>',heart:'<path d="M12 20C4 14 3 10 5 7s5-2 7 1c2-3 5-4 7-1s1 7-7 13z"/>',target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',check:'<path d="M4 12l5 5L20 6"/>',book:'<path d="M5 4a2 2 0 0 1 2-2h12v18H7a2 2 0 0 0-2 2zM9 7h6M9 11h6"/>',home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',chart:'<path d="M5 20v-8M12 20V4M19 20v-11"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'};
const icon=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const btn=(a,label,cls='',v='')=>`<button class="${cls}" data-a="${a}" data-v="${esc(v)}">${label}</button>`;
const card=(h,body,cls='')=>`<section class="card ${cls}">${h?`<h2>${h}</h2>`:''}${body}</section>`;
const fold=(h,body)=>`<details class="card"><summary>${h}</summary>${body}</details>`;
const stats=a=>`<div class="stats">${a.map(([v,t])=>`<div><b>${v}</b><span>${t}</span></div>`).join('')}</div>`;
function ring(h,size){const R=52,p=Math.min(1,age(h)/DAY/(next(h)||h.target));return `<svg class="ring" viewBox="0 0 120 120" style="width:${size}px;--c:${COLORS[h.color]}"><circle cx="60" cy="60" r="${R}"/><circle class="p" cx="60" cy="60" r="${R}" stroke-dasharray="${2*Math.PI*R}" stroke-dashoffset="${2*Math.PI*R*(1-Math.max(.02,p))}"/><text x="60" y="66">${h.icon}</text></svg>`}
/* Baum wächst mit der Serie */
function tree(d,color){
  const depth=d<1?1:d<3?2:d<7?3:d<30?4:d<90?5:6;let lines='',leaves='';
  (function grow(x,y,a,len,n){const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;lines+=`<path d="M${x} ${y}L${x2} ${y2}" stroke-width="${n*1.3}"/>`;
    if(n<=1){leaves+=`<circle cx="${x2}" cy="${y2}" r="${depth<3?7:5}"/>`;return}grow(x2,y2,a-.48,len*.76,n-1);grow(x2,y2,a+.48,len*.76,n-1)})(100,180,-Math.PI/2,30+depth*4,depth);
  return `<svg class="tree" viewBox="0 0 200 190" role="img" aria-label="Dein Baum, Stufe ${depth} von 6"><g stroke="#8d86a8" stroke-linecap="round" fill="none">${lines}</g><g fill="${color}" opacity=".85">${leaves}</g></svg>`;
}

/* Einrichtung */
let step=0,draft={picks:[],own:'',date:dk(),target:30,why:S.motivation};
function syncForm(){
  if(cfg)return `<p>✓ Dieses Gerät ist verbunden.</p><p class="muted">Der GitHub-Schlüssel liegt auf diesem Gerät. Geht es verloren, lösch den Schlüssel bei GitHub.</p><p class="muted" id="sync">${esc(syncState)}</p>${btn('syncnow','Jetzt synchronisieren')}${btn('unlink','Gerät trennen','ghost')}`;
  return `<p class="muted">Gleiche Daten auf iPhone und MacBook, verschlüsselt. Auf beiden Geräten denselben Schlüssel und dasselbe Passwort eingeben.</p><p><a href="https://github.com/settings/tokens/new?scopes=gist&description=Klar%20Sync" target="_blank" rel="noopener">1. Schlüssel bei GitHub erstellen ↗</a></p><input id="token" type="password" placeholder="2. Schlüssel (ghp_…)" autocomplete="off"><input id="pass" type="password" placeholder="3. Sync-Passwort (mind. 8 Zeichen)">${btn('link','Verbinden','pri')}<p class="muted" id="sync">${esc(syncState)}</p>`;
}
function onboarding(){
  if(draft.link)return `<div class="ob"><h1>Gerät verbinden</h1><div class="obbody">${syncForm()}</div>${btn('linkview','Zurück','ghost')}</div>`;
  const pages=[
    ['Werde klar.','Dein Ziel, dein Tempo. Deine Einträge bleiben privat.','<div class="orb"></div>'],
    ['Woran willst du arbeiten?','Wähl dein wichtigstes Ziel.',PRESETS.map(([i,n])=>btn('pick',`<em>${i}</em>${n}`,'opt'+(draft.picks.includes(n)?' on':''),n)).join('')+`<input id="own" placeholder="Eigenes Ziel" value="${esc(draft.own)}">`],
    ['Seit wann?','Und welche Marke willst du zuerst knacken?',`<input id="date" type="date" max="${dk()}" value="${draft.date}"><div class="chips">${[7,30,90,365].map(n=>btn('target',n+' Tage','chip'+(draft.target===n?' on':''),n)).join('')}</div>`],
    ['Dein Warum','Freiwillig. Das siehst du, wenn es schwierig wird.',`<textarea id="why" rows="5" placeholder="Ich will das, weil …">${esc(draft.why)}</textarea>`]];
  const [h,sub,body]=pages[step];
  return `<div class="ob"><div class="dots">${pages.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div><h1>${h}</h1><p class="muted">${sub}</p><div class="obbody">${body}</div>${btn('next',step===3?'Starten':step?'Weiter':'Los geht\'s','pri')}${step?btn('prev','Zurück','ghost'):btn('linkview','Ich habe schon Daten auf einem anderen Gerät','ghost')}</div>`;
}
function readOb(){if($('#own'))draft.own=$('#own').value.trim();if($('#date'))draft.date=$('#date').value||dk();if($('#why'))draft.why=$('#why').value.trim()}

/* Großer Timer auf der Startseite */
function hero(h){
  const d=days(h),n=next(h),R=88,C=2*Math.PI*R,p=Math.max(.02,Math.min(1,age(h)/DAY/(n||h.target))),a=p*2*Math.PI;
  return `<button class="hero-timer" data-a="open" data-v="${h.id}" aria-label="${esc(h.name)}: ${d} Tage, Details öffnen">
  <span class="pill">${h.icon} ${esc(h.name)}</span>
  <span class="orbit"><span class="aura"></span><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5eead4"/><stop offset=".5" stop-color="#8b7bff"/><stop offset="1" stop-color="#ff7ac3"/></linearGradient></defs><circle class="track" cx="100" cy="100" r="${R}"/><circle class="arc" cx="100" cy="100" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-p)}"/><circle class="knob" cx="${100+R*Math.sin(a)}" cy="${100-R*Math.cos(a)}" r="7"/></svg>
  <span class="core"><i>🔥</i><em>${d}</em><u>${d===1?'Tag':'Tage'}</u></span></span>
  <span class="units" data-units="${h.id}"><span><b></b>Std</span><span><b></b>Min</span><span><b></b>Sek</span></span>
  <span class="goal">${n?`Noch <b>${n-d} ${n-d===1?'Tag':'Tage'}</b> bis Tag ${n}`:'Alle Meilensteine geschafft'} ›</span></button>
  ${btn('backmain','Rückschlag eintragen','ghost')}`;
}
/* Hauptseiten */
let tab='home',month=new Date(),locked=!!S.pin;
const views={
home(){
  const t=dk(),c=S.checkins[t];
  const week=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const k=dk(d);return `<span class="${S.pledges[k]?'done':''}${k===t?' today':''}">${d.toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2)}<i>${S.pledges[k]?'✓':d.getDate()}</i></span>`}).join('');
  return `<h1>Timer</h1><div class="week">${week}</div>
  ${main()?hero(main()):card('',btn('add','Timer starten','pri'))}
  ${S.pledges[t]?card('',`<b>✓ ${S.name?esc(S.name)+', dein':'Dein'} Versprechen steht.</b><p class="muted">Ein Moment nach dem anderen.</p>`,'done'):card('',`<b>Dein Versprechen</b><p class="muted">„Heute bleibe ich bei meinem Ziel.“</p>${btn('pledgeview','Ich verspreche es mir','pri')}`)}
  ${btn('evening',J().days[t]?.closed?'✓ Tag abgeschlossen · ansehen':'Tag abschließen','glass')}`;
},
stats(){
  const cs=Object.entries(S.checkins).sort(),y=month.getFullYear(),m=month.getMonth(),back=new Set(S.habits.flatMap(h=>h.history.map(e=>dk(e.at))));
  let cal=['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<b>${d}</b>`).join('')+'<span class="e"></span>'.repeat((new Date(y,m,1).getDay()+6)%7);
  for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const k=dk(new Date(y,m,d,12));cal+=`<span class="${back.has(k)?'bad':S.pledges[k]?'good':''}${k===dk()?' now':''}">${d}<br>${back.has(k)?'↺':S.pledges[k]?'✓':S.checkins[k]?'•':''}</span>`}
  const bars=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const c=S.checkins[dk(d)];return `<div>${c?c.urge:''}${c?`<i style="height:${c.urge*8+4}%"></i>`:'–'}<span>${d.toLocaleDateString('de-DE',{weekday:'short'})}</span></div>`}).join('');
  const count={};cs.slice(-30).forEach(([,c])=>c.tags?.forEach(t=>count[t]=(count[t]||0)+1));const top=Object.entries(count).sort((a,b)=>b[1]-a[1])[0];
  const top1=Math.max(0,...S.habits.map(best)),n=Object.keys(S.pledges).length;
  const TIER={1:['✨','#5eead4'],3:['🌱','#4ade80'],7:['🔥','#fb923c'],14:['⚡','#facc15'],30:['🥉','#d9915b'],60:['🥈','#cbd5e1'],90:['🥇','#fbbf24'],180:['💎','#38bdf8'],365:['👑','#f472b6']};
  const badges=[...S.marks.map(x=>[...(TIER[x]||['🎯','#a99cff']),x+(x===1?' Tag':' Tage'),top1>=x]),['🤝','#2dd4bf','Versprechen',n>0],['📝','#8b7bff','7 Check-ins',cs.length>=7],['🌊','#38bdf8','10× Notfall',S.sos.length>=10]];
  const got=badges.filter(b=>b[3]).length,up=[...S.marks].sort((a,b)=>a-b).find(m=>m>top1);
  return `<h1>Verlauf</h1>
  ${card('',`<div class="bhead"><h2>Abzeichen</h2><span>${got} / ${badges.length}</span></div>${up?`<div class="bar"><i style="width:${top1/up*100}%"></i></div><p class="muted">Noch ${up-top1} ${up-top1===1?'Tag':'Tage'} bis zum nächsten Abzeichen</p>`:''}<div class="medals">${badges.map(([i,c,t,ok])=>`<div class="${ok?'got':''}" style="--c:${c}"><b><i>${i}</i></b>${t}</div>`).join('')}</div>`,'trophies')}
  <div class="flame"><span>Beste Serie</span><b><i>🔥</i>${top1}</b><span>${top1===1?'Tag':'Tage'}</span></div>
  ${card('Versuchung, letzte 7 Tage',`${cs.some(([k])=>k>=dk(Date.now()-6*DAY))?`<div class="chart">${bars}</div>`:'<p class="muted">Sobald du deinen Tag abschließt, erscheint hier der Verlauf.</p>'}${top&&top[1]>=3?`<p class="muted">In deinen Einträgen kam „${esc(top[0])}“ öfter vor.</p>`:''}`)}
  ${card('',`<div class="datebar">${btn('month','‹','mini',-1)}<b>${month.toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</b>${btn('month','›','mini',1)}</div><div class="cal">${cal}</div><p class="muted">✓ Versprechen · • Check-in · ↺ Rückschlag</p>`)}`;
},
me(){
  return `<h1>Dein Bereich</h1>
  ${fold(icon('sync')+'iPhone & MacBook synchronisieren',syncForm())}
  ${card('Dein Warum',`<textarea id="why" rows="3" placeholder="Ich will das, weil …">${esc(S.motivation)}</textarea>${btn('savewhy','Speichern')}`)}
  ${card('Wenn–dann-Pläne',`<p class="muted">Entscheide jetzt, was du im schweren Moment tust.</p>${S.plans.map((p,i)=>`<div class="item"><span>Wenn <b>${esc(p.t)}</b>, dann ${esc(p.plan)}</span>${btn('delplan','✕','',i)}</div>`).join('')}<input id="pt" list="trig" placeholder="Wenn … (z. B. Langeweile)"><datalist id="trig">${TRIG.map(t=>`<option value="${t}">`).join('')}</datalist><input id="pp" placeholder="… dann mache ich">${btn('addplan','Plan hinzufügen')}`)}
  ${fold(icon('bell')+'Erinnerung',`<p class="muted">Täglicher Kalendertermin mit dem neutralen Titel „Check-in“.</p><input id="time" type="time" value="20:00">${btn('ics','In den Kalender laden')}`)}
  ${fold(icon('shield')+'Seiten blockieren',`<p class="muted">Diese App kann nichts sperren. Das macht dein iPhone:</p><p>1. Bildschirmzeit → Beschränkungen → Webinhalte → Websites für Erwachsene einschränken.<br>2. Unter „Nie erlauben“ eigene Seiten eintragen.<br>3. Für die Bildersuche: App „CleanBrowsing“, Family Filter.</p>`+S.sites.map((s,i)=>`<div class="item"><span>${esc(s)}</span>${btn('delsite','✕','',i)}</div>`).join('')+`<input id="site" placeholder="Seite für deine Liste">${btn('addsite','Hinzufügen')}${btn('copysites','Liste kopieren')}`)}
  ${fold(icon('lock')+'Daten & Sicherheit',`<p class="muted">Ohne Sync bleibt alles auf diesem Gerät.</p><input id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="${S.pin?'Neuer Code, 4 Ziffern (leer = aus)':'Code festlegen, 4 Ziffern'}">${btn('setpin','Code übernehmen')}<p class="muted">Die PIN ist ein Sichtschutz, keine Verschlüsselung.</p>${btn('export','Sicherung kopieren')}${btn('import','Sicherung einfügen')}${btn('wipe','Alles löschen','ghost')}`)}
  ${card('',btn('sound',S.sound?'🔊 Töne an':'🔇 Töne aus'))}`;
}};

function live(){document.querySelectorAll('[data-units]').forEach(e=>{const h=find(e.dataset.units);if(!h)return;const x=Math.floor(age(h)/1000);[x/3600%24,x/60%60,x%60].forEach((v,i)=>e.children[i].firstChild.textContent=String(v|0).padStart(2,'0'))});
  document.querySelectorAll('[data-live]').forEach(e=>{const h=find(e.dataset.live);if(!h)return;const x=Math.floor(age(h)/1000),z=n=>String(n).padStart(2,'0');e.innerHTML=`${Math.floor(x/86400)}<u>T</u> ${z(x/3600%24|0)}<u>h</u> ${z(x/60%60|0)}<u>m</u> ${z(x%60)}<u>s</u>`})}
setInterval(live,1000);
function render(){
  const app=$('#app'),nav=$('#nav'),ob=!S.habits.length&&!render.skip,view=locked?'lock':ob?'ob'+step:tab;
  nav.hidden=locked||ob;
  if(view===render.last)app.classList.remove('enter');
  else{app.classList.remove('enter');void app.offsetWidth;app.classList.add('enter');scrollTo(0,0);render.last=view}
  app.classList.toggle('wide',tab==='journal'&&!ob&&!locked);
  app.innerHTML=locked?lockScreen():ob?onboarding():views[tab]();
  nav.innerHTML=[['home','home','Timer'],['journal','book','Journal'],['sos','bolt','Notfall'],['stats','chart','Verlauf'],['me','user','Ich']].map(([k,i,t])=>btn(k==='sos'?'sos':'go',icon(i)+t,k===tab?'on':k==='sos'?'mid':'',k)).join('');
  app.querySelectorAll('input,textarea').forEach(e=>{if(!e.ariaLabel&&e.placeholder)e.ariaLabel=e.placeholder});
  live();
}

/* Vollbild-Seiten */
let timer,opened=null,form={};
let typed='';
function lockScreen(){
  if(!/^\d+$/.test(S.pin))return `<h1>Klar</h1>${card('',`<input id="unlock" type="password" placeholder="PIN">${btn('unlock','Öffnen','pri')}${btn('wipe','PIN vergessen: alles löschen','ghost')}`)}`;
  typed='';const L=['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'];
  const key=(n,sub)=>`<button class="key" data-a="key" data-v="${n}" aria-label="${n}">${n}<small>${sub}</small></button>`;
  return `<div class="lock"><h1>Code eingeben</h1><div class="pindots" id="pindots" role="status" aria-label="0 Ziffern eingegeben">${'<i></i>'.repeat(S.pin.length)}</div><div class="pad">${L.map((l,i)=>key(i+1,l||'&nbsp;')).join('')}<span></span>${key(0,'')}<span></span></div><div class="lockfoot">${btn('wipe','Code vergessen','ghost')}${btn('keydel','Löschen','ghost')}</div></div>`;
}
function dots(){const d=$('#pindots');[...d.children].forEach((e,i)=>e.classList.toggle('full',i<typed.length));d.setAttribute('aria-label',typed.length+' Ziffern eingegeben')}
document.addEventListener('pointerdown',e=>{const k=e.target.closest('.key');if(!k)return;const r=k.getBoundingClientRect();
  for(let i=0;i<3;i++){const w=document.createElement('span');w.className='drop d'+i;w.style.left=(e.clientX-r.left)+'px';w.style.top=(e.clientY-r.top)+'px';k.append(w);setTimeout(()=>w.remove(),1100)}});
function layer(html){clearInterval(timer);const l=$('#layer');const was=l.hidden;l.setAttribute('role','dialog');l.setAttribute('aria-modal','true');$('#app').inert=$('#nav').inert=!!html;l.hidden=!html;l.innerHTML=html?`<div>${btn('close','✕','x')}${html}</div>`:'';if(was)l.scrollTop=0;document.body.style.overflow=html?'hidden':'';live()}
function detail(id){
  const h=find(id);if(!h)return;opened=id;const n=next(h),avg=h.history.length?Math.floor(h.history.reduce((a,e)=>a+e.ms,0)/h.history.length/DAY):days(h);
  layer(`<h1>${esc(h.name)}</h1><div class="center">${tree(days(h),COLORS[h.color])}<strong class="clock" data-live="${h.id}"></strong><p class="muted">Dein Baum wächst mit jeder Stufe deiner Serie.</p></div>
  ${stats([[best(h),'Bestwert'],[avg,'Schnitt'],[h.history.length,'Neustarts']])}
  ${card('Meilensteine',`<div class="path">${[...new Set([...S.marks,h.target])].sort((a,b)=>a-b).map(m=>`<div class="${days(h)>=m?'got':m===n?'cur':''}"><i>${days(h)>=m?'✓':''}</i>Tag ${m}${m===h.target?' · dein Ziel':''}</div>`).join('')}</div><input id="mark" type="number" inputmode="numeric" min="1" placeholder="Eigener Meilenstein (Tage)">${btn('addmark','Hinzufügen')}`)}
  ${card('Rückschläge',h.history.slice(-5).reverse().map(e=>`<div class="item"><span>${new Date(e.at).toLocaleDateString('de-DE')} · nach ${Math.floor(e.ms/DAY)} ${Math.floor(e.ms/DAY)===1?'Tag':'Tagen'}${e.what?'<br><small class="muted">'+esc(e.what)+'</small>':''}</span></div>`).join('')||'<p class="muted">Keine eingetragen.</p>')}
  ${btn('back','Rückschlag eintragen')}${btn('edit','Bearbeiten')}`);
}
function editor(h){
  form=h?{...h}:{id:'',name:'',icon:'🎯',color:S.habits.length%COLORS.length,start:Date.now(),target:30};drawEditor();
}
function drawEditor(){
  layer(`<h1>${form.id?'Bearbeiten':'Neuer Timer'}</h1><input id="name" placeholder="Name" value="${esc(form.name)}"><div class="chips">${['🎯','🛡️','🧠','📱','🍭','🌙','💪','📚','🚭'].map(i=>btn('emoji',i,'chip'+(form.icon===i?' on':''),i)).join('')}</div><div class="chips">${COLORS.map((c,i)=>`<button class="dot${form.color===i?' on':''}" style="background:${c}" data-a="color" data-v="${i}" aria-label="Farbe ${i+1}"></button>`).join('')}</div><p class="muted">Start</p><input id="start" type="date" max="${dk()}" value="${dk(form.start)}"><p class="muted">Ziel in Tagen</p><input id="target" type="number" inputmode="numeric" min="1" value="${form.target}">${btn('savehabit','Speichern','pri')}`);
}
function readEditor(){form.name=$('#name').value.trim();const d=$('#start').value;if(d&&d!==dk(form.start))form.start=d===dk()?Date.now():new Date(d+'T00:00').getTime();form.target=Math.max(1,num($('#target').value,30))}
const HELP=[
  ['🏋️','Ab ins Gym','Tasche packen und los. Bist du erst da, ist die Welle vorbei.'],
  ['💪','Push-up-Challenge','So viele saubere Liegestütze, wie du schaffst. Merk dir die Zahl und schlag sie beim nächsten Mal.'],
  ['🦵','40 Kniebeugen','Langsam runter, explosiv hoch.'],
  ['🥊','Schattenboxen','3 Minuten Jab, Cross, Haken. Deckung oben.',180],
  ['🤸','Calisthenics-Satz','Dips am Stuhl, Liegestütze, Beinheben. Zwei Runden.'],
  ['🧱','Plank-Rekord','Halte so lange du kannst. Ziel: eine Minute und mehr.',60],
  ['🧘','Mobility','Hüfte, Schultern, Rücken. 5 Minuten in Ruhe.',300],
  ['🏃','Lauf los','10 Minuten joggen, ohne aufs Handy zu schauen.',600],
  ['🚶','Raus an die Luft','Eine Runde um den Block. Schau, was um dich herum passiert.',600],
  ['🚴','Kurze Tour','Schnapp dir das Rad oder geh zügig eine große Runde.',900],
  ['🚪','Raum verlassen','Raus aus dem Bett und dem Zimmer. Dahin, wo andere sind.'],
  ['📵','Handy ins andere Zimmer','10 Minuten ohne. Du verpasst nichts.',600],
  ['🚿','Kalt duschen','30 Sekunden kalt. Kopf neu gestartet.'],
  ['🧊','Kaltes Wasser ins Gesicht','Ein paar Mal, dann ein großes Glas trinken.'],
  ['💧','Großes Glas Wasser','Langsam austrinken, im Stehen.'],
  ['🍳','Etwas Gutes kochen','Zum Beispiel Hackfleisch mit Reis. Protein für den Aufbau.'],
  ['🥤','Proteinshake machen','Kurz in die Küche, shaken, in Ruhe trinken.'],
  ['📞','Kumpel anrufen','Einfach fragen, was geht. Du musst nichts erklären.'],
  ['🤝','Treffen ausmachen','Schreib einem Kumpel, wann ihr euch seht oder trainiert.'],
  ['👵','Familie überraschen','Ruf Oma oder Mama an oder setz dich kurz dazu.'],
  ['🗣️','Englisch laut','Beschreib 1 Minute auf Englisch, was du heute gemacht hast.',60],
  ['🦉','Eine Lektion Englisch','Eine Duolingo-Lektion, danach Handy weg.'],
  ['🔤','5 neue Wörter','Schreib 5 englische Wörter auf Papier und bau Sätze damit.'],
  ['🎙️','1-Minuten-Video','Nimm nur für dich auf, was gerade los ist. Ehrlich und kurz.',60],
  ['📈','Trading-Regeln schreiben','Auf Papier: deine 3 wichtigsten Regeln für den nächsten Trade.'],
  ['💡','Business-Idee','Schreib 3 Ideen auf. Schlechte zählen auch.'],
  ['📱','App weiterdenken','Welche eine Sache würdest du als Nächstes bauen? Skizzier sie auf Papier.'],
  ['🇦🇺','Reise planen','Schreib 3 Dinge auf, die du unterwegs erleben willst.'],
  ['🚗','Zukunfts-Ich','Stell dir 2 Minuten deinen perfekten Dienstag vor. Was bringt dich heute näher dahin?',120],
  ['🍪','Zettel-Mutprobe','Schreib etwas auf, das du dir noch nicht zutraust, und mach den ersten Schritt.'],
  ['🎯','Eine offene Sache','Erledige jetzt das kleinste Ding auf deiner Liste.'],
  ['🧹','5-Minuten-Reset','Zimmer aufräumen, Fenster auf.',300],
  ['🛏️','Bett machen und raus','Bett machen, damit du dich nicht wieder reinlegst.'],
  ['👕','Outfit fürs Gym','Leg alles für das nächste Training bereit.'],
  ['📖','Bibel lesen','Ein Kapitel, am besten am Tisch statt im Bett.'],
  ['🙏','Kurz beten','Sag ehrlich, was gerade los ist.'],
  ['🎧','Pump-Song','Ein Song laut, dabei Bewegung. Nicht sitzen bleiben.'],
  ['🙌','Dankbar für 3','Sag laut 3 Dinge, die heute gut waren.'],
  ['🏆','Stolz-Liste','Schreib 3 Dinge auf, die du schon geschafft hast.'],
  ['🌙','Früh ins Bett','Ist es spät? Handy raus aus dem Zimmer, Licht aus, morgen neu.'],
  ['🌬️','Ruhig atmen','4 Sekunden ein, 6 Sekunden aus.',120]];
const BREATHE=HELP.length-1;
const ROUTINE=[['🚪','Steh auf','Raus aus dem Zimmer oder ans offene Fenster.',20],['💪','15 Liegestütze','Oder Kniebeugen. Gib alles.',45],['🧊','Kaltes Wasser','Ins Gesicht und über die Handgelenke.',30],['🌬️','Atme','4 Sekunden ein, 6 Sekunden aus.',60]];
let bag=[],lastAct=-1,rstep=0;
/* Zufall ohne Wiederholung, bis alle einmal dran waren */
function draw(){if(!bag.length)bag=HELP.map((_,i)=>i).filter(i=>i!==lastAct);return bag.splice(Math.random()*bag.length|0,1)[0]}
function pause(){
  const plan=S.plans[Math.floor(Math.random()*S.plans.length)],h=main(),d=h?days(h):0,n=h&&next(h),won=S.sos.length;
  layer(`<h1 class="center">Stopp. Atme kurz.</h1><p class="center muted">Der Drang ist eine Welle, sie geht vorbei.</p>
  <button class="sosbig" data-a="routine"><b>Sofort-Programm</b><small>4 Schritte · unter 3 Minuten · einfach folgen</small></button>
  <div class="row">${btn('random','🎲 Zufall')}${btn('act','🌬️ Atmen','',BREATHE)}</div>
  ${h?`<section class="stake"><p>Das steht auf dem Spiel</p><b><i>🔥</i>${d} ${d===1?'Tag':'Tage'}</b>${n?`<div class="bar"><i style="width:${Math.min(100,age(h)/DAY/n*100)}%"></i></div><small>Noch ${n-d} ${n-d===1?'Tag':'Tage'} bis Tag ${n}</small>`:''}${won?`<small>🌊 ${won} ${won===1?'Welle':'Wellen'} schon überstanden</small>`:''}</section>`:''}
  ${S.motivation?card('Dein Warum',`<p class="why">${esc(S.motivation)}</p>`):''}${plan?card('Dein Plan',`<p>Wenn <b>${esc(plan.t)}</b>, dann ${esc(plan.plan)}</p>`):''}`);
}
function countdown(sec,end){
  const until=Date.now()+sec*1000,C=2*Math.PI*54;
  const t=()=>{const left=Math.max(0,(until-Date.now())/1000),r=Math.ceil(left);$('#clock').textContent=Math.floor(r/60)+':'+String(r%60).padStart(2,'0');$('#arc').style.strokeDashoffset=C*(1-left/sec);if(!left){clearInterval(timer);end()}};t();timer=setInterval(t,200);
}
const dial=icon=>`<div class="count-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/><circle id="arc" cx="60" cy="60" r="54" stroke-dasharray="${2*Math.PI*54}"/></svg><div><span>${icon}</span><b id="clock"></b></div></div>`;
function act(k){
  lastAct=k;const[i,t,text,sec]=HELP[k];
  layer(`<div class="center">${sec?dial(i):`<div class="bigicon">${i}</div>`}<h1>${t}</h1><p class="muted">${text}</p></div>${btn('rate','Gemacht','pri',k)}${btn('random','Etwas anderes')}${btn('sos','Zurück','ghost')}`);
  if(sec)countdown(sec,win);
}
function routine(n){
  rstep=n;const[i,t,text,sec]=ROUTINE[n];
  layer(`<div class="dots">${ROUTINE.map((_,x)=>`<i class="${x<=n?'on':''}"></i>`).join('')}</div><div class="center">${dial(i)}<h1>${t}</h1><p class="muted">${text}</p></div>${btn('rnext',n<ROUTINE.length-1?'Weiter':'Fertig','pri')}`);
  countdown(sec,()=>{win();$('[data-a=rnext]')?.classList.add('ready')});
}
const rate=k=>layer(`<div class="center"><div class="bigicon">🌊</div><h1>Wie ist der Drang jetzt?</h1></div>${btn('result','😌 Weg','pri',k+'|2')}${btn('result','🙂 Schwächer','',k+'|1')}${btn('result','😣 Noch stark','',k+'|0')}`);
const A={
backmain:()=>{opened=main().id;A.back()},
linkview:()=>{draft.link=!draft.link},
link:async()=>{const t=$('#token').value.trim(),p=$('#pass').value;status('Verbinde …');try{await connect(t,p);draft.link=false;toast('Verbunden');render()}catch(e){status(e instanceof TypeError?'Keine Verbindung':e.message)}},
syncnow:()=>{sync()},
unlink:()=>{if(!confirm('Dieses Gerät trennen? Deine Daten bleiben hier.'))return;cfg=null;syncState='';localStorage.removeItem(SK)},
go:v=>{tab=v},
pick:v=>{readOb();draft.picks=[v];draft.own=''},
target:v=>{readOb();draft.target=+v},
prev:()=>{readOb();step--},
next:()=>{readOb();
  if(step===1&&!draft.picks.length&&!draft.own)return toast('Wähl ein Ziel');
  if(step<3){step++;return}
  const start=draft.date===dk()?Date.now():new Date(draft.date+'T00:00').getTime();
  const list=PRESETS.filter(p=>draft.picks.includes(p[1]));if(draft.own)list.splice(0,list.length,['🎯',draft.own]);
  S.habits=list.map(([i,n],k)=>habit({id:uid(),name:n,icon:i,color:k,start,target:draft.target}));S.motivation=draft.why;touch();save();party()},
pledgeview:()=>layer(`<h1>Dein Versprechen</h1><p>„Heute bleibe ich bei meinem Ziel.“</p><p class="muted">Unterschreib mit deinem Namen.</p><input id="sign" class="sign" placeholder="Dein Name" value="${esc(S.name)}" autocomplete="off">${btn('pledge','Versprechen','pri')}`),
pledge:()=>{const n=$('#sign').value.trim();if(!n)return toast('Schreib deinen Namen hin');if(n!==S.name){S.name=n;touch()}S.pledges[dk()]=Date.now();save();layer('');party()},
routine:()=>routine(0),
rnext:()=>rstep<ROUTINE.length-1?routine(rstep+1):rate(-1),
rate:v=>rate(+v),
result:v=>{const[k,r]=v.split('|').map(Number);
  if(!r){toast('Bleib dran. Probier noch etwas.');return pause()}
  S.sos.push({at:Date.now(),act:k,after:r});save();layer('');party();toast('Stark. Du hast die Welle geschafft.');render()},
random:()=>act(draw()),
act:v=>act(+v),
open:detail,
add:()=>editor(),
edit:()=>editor(find(opened)),
emoji:v=>{readEditor();form.icon=v;drawEditor()},
color:v=>{readEditor();form.color=+v;drawEditor()},
savehabit:()=>{readEditor();if(!form.name)return toast('Gib dem Timer einen Namen');const i=S.habits.findIndex(h=>h.id===form.id),h=habit({...form,id:form.id||uid(),mod:Date.now()});if(i<0)S.habits.push(h);else S.habits[i]=h;save();layer('');win()},
del:()=>{const h=find(opened);if(confirm('„'+h.name+'“ wirklich löschen?')){S.habits=S.habits.filter(x=>x!==h);S.gone.push(h.id);render.skip=true;save();layer('')}},
addmark:()=>{const n=Math.floor(num($('#mark').value));if(n>0&&!S.marks.includes(n))S.marks.push(n);touch();save();detail(opened)},
back:()=>layer(`<h1>Gut, dass du ehrlich bist.</h1><p class="muted">Dein Bestwert und dein Verlauf bleiben. Eine Versuchung allein zählt nicht.</p><textarea id="what" rows="3" placeholder="Was war los? (freiwillig)"></textarea>${btn('logback','Eintragen und neu starten','pri')}`),
logback:()=>{const h=find(opened);h.history.push({at:Date.now(),ms:age(h),what:$('#what').value.trim()});h.start=h.mod=Date.now();save();layer('');toast('Neuer Anlauf. Du weißt jetzt mehr als vorher.')},
sos:pause,
close:()=>layer(''),
month:v=>{month=new Date(month.getFullYear(),month.getMonth()+ +v,1)},
savewhy:()=>{S.motivation=$('#why').value.trim();touch();save();toast('Gespeichert')},
addplan:()=>{const t=$('#pt').value.trim(),plan=$('#pp').value.trim();if(!t||!plan)return toast('Beide Felder ausfüllen');S.plans.push({t,plan});touch();save()},
delplan:v=>{S.plans.splice(v,1);touch();save()},
addsite:()=>{const v=$('#site').value.trim();if(v){S.sites.push(v);touch()}save()},
delsite:v=>{S.sites.splice(v,1);touch();save()},
copysites:()=>copy(S.sites.join('\n')),
ics:()=>{const t=($('#time').value||'20:00').replace(':',''),d=dk().replace(/-/g,'');
  const f=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//checkin//DE','BEGIN:VEVENT','UID:'+uid()+'@checkin','DTSTAMP:'+d+'T000000Z','DTSTART:'+d+'T'+t+'00','DURATION:PT5M','RRULE:FREQ=DAILY','SUMMARY:Check-in','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Check-in','TRIGGER:PT0S','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([f],{type:'text/calendar'}));a.download='checkin.ics';a.click()},
setpin:()=>{const v=$('#pin').value.trim();if(v&&!/^\d{4}$/.test(v))return toast('Bitte genau 4 Ziffern');S.pin=v;save();toast(S.pin?'PIN aktiv':'PIN aus')},
key:v=>{if(!locked||typed.length>=S.pin.length)return;typed+=v;dots();if(typed.length<S.pin.length)return;
  setTimeout(()=>{if(typed===S.pin){locked=false;win();render()}else{typed='';const d=$('#pindots');d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');dots();tone(160,.25,.08)}},180)},
keydel:()=>{typed=typed.slice(0,-1);dots()},
unlock:()=>{if($('#unlock').value===S.pin)locked=false;else toast('PIN stimmt nicht')},
export:()=>copy(JSON.stringify(S)),
import:()=>{const t=prompt(cfg?'Sicherung einfügen. Mit Sync wird sie mit deinen vorhandenen Daten zusammengeführt:':'Sicherung einfügen (ersetzt alles):');if(!t)return;try{S=clean(JSON.parse(t));save();toast('Importiert')}catch(e){toast('Keine gültige Sicherung')}},
wipe:async()=>{if(!confirm('Alle Daten auf diesem Gerät löschen?'))return;if(cfg&&!locked&&confirm('Auch die Online-Kopie löschen? Abbrechen behält sie.')){try{await gh('/gists/'+cfg.id,cfg.token,'DELETE')}catch(e){alert('Online-Kopie konnte nicht gelöscht werden. Auf diesem Gerät wurde noch nichts gelöscht.');return}cfg=null}
  try{[KEY,V2,V1,SK].forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload()},
sound:()=>{S.sound=!S.sound;save();click()}};
function copy(t){navigator.clipboard.writeText(t).then(()=>toast('Kopiert'),()=>toast('Kopieren nicht möglich'))}
const rerender=['go','pick','target','prev','next','pledge','savehabit','del','logback','close','month','savewhy','addplan','delplan','addsite','delsite','setpin','unlock','import','sound','linkview','unlink'];
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;click();A[a](b.dataset.v);if(rerender.includes(a))render()});
document.addEventListener('input',e=>{if(e.target.id==='urge')$('#uv').textContent=e.target.value});
/* Neuer Tag und erneutes Sperren nach einer Minute im Hintergrund */
let today=dk(),hiddenAt=0;
function newDay(){if(dk()===today)return;if(jDate===today)jDate=dk();today=dk();month=new Date();if($('#layer').hidden)render()}
setInterval(newDay,15000);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hiddenAt=Date.now();return}
  newDay();
  if(S.pin&&!locked&&hiddenAt&&Date.now()-hiddenAt>60000){locked=true;layer('');render()}
  hiddenAt=0;
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#layer').hidden){layer('');render()}});
addEventListener('DOMContentLoaded',()=>{render();sync()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
