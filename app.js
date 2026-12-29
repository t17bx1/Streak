const APP='Klar',KEY='klar-v2',OLD='streak-v1',DAY=864e5;
const MOODS=[['😣','sehr schlecht'],['🙁','schlecht'],['😐','okay'],['🙂','gut'],['😄','sehr gut']];
const GOALS=['Pornografie vermeiden','Masturbation reduzieren','Bestimmte Inhalte meiden','Besser mit Versuchungen umgehen'];
const SITU=['Stress','Langeweile','Spät wach bleiben','Alleinsein','Langes Scrollen'];
const KINDS={ab:'Ablenkung',ru:'Beruhigen',ko:'Jemanden kontaktieren'};
const ACTIONS=[['Geh kurz aus dem Raum','ab'],['Leg dein Handy auf die andere Seite des Zimmers','ab'],['Geh spazieren','ab'],['Starte Musik oder einen Podcast','ab'],['Mach deine gewählte Aktivität','ab'],['Atme ruhig: 4 Sekunden ein, 6 aus','ru'],['Nenne 5 Dinge, die du siehst','ru'],['Lies deine Motivation','ru'],['Schreib deiner Vertrauensperson','ko'],['Ruf jemanden an, dem du vertraust','ko']];
const fresh=()=>({setup:false,goal:{text:GOALS[0],rule:'',start:Date.now(),target:30},motivation:'',triggers:[],actions:ACTIONS.map(([t,k])=>({t,k,fav:false})),checkins:{},events:[],marks:[1,7,14,30,60,90,180,365],sites:[],person:{name:'',tel:''},ranks:true,remind:true,pin:''});

const num=(x,d=0)=>Number.isFinite(+x)?+x:d;
function clean(d){
  if(!d||typeof d!=='object'||!d.goal||!Array.isArray(d.events))throw Error('ungültig');
  const s={...fresh(),...d};
  s.goal={...fresh().goal,...d.goal};s.goal.start=num(s.goal.start,Date.now());s.goal.target=Math.max(1,num(s.goal.target,30));
  s.marks=s.marks.map(x=>num(x)).filter(x=>x>0);
  s.events=s.events.map(e=>({...e,at:num(e.at),ms:num(e.ms)}));
  for(const c of Object.values(s.checkins)){c.mood=num(c.mood,-1);c.urge=num(c.urge);c.at=num(c.at)}
  return s;
}
let S=fresh();
try{const r=localStorage.getItem(KEY);if(r)S=clean(JSON.parse(r))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Speichern nicht möglich')}};
const $=q=>document.querySelector(q);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const dk=(d=new Date())=>new Date(d-new Date(d).getTimezoneOffset()*6e4).toISOString().slice(0,10);
const days=()=>Math.floor(Math.max(0,Date.now()-S.goal.start)/DAY);
const setbacks=()=>S.events.filter(e=>e.type==='back');
const best=()=>Math.max(days(),0,...setbacks().map(e=>Math.floor(e.ms/DAY)));
const nextMark=()=>[...S.marks,S.goal.target].sort((a,b)=>a-b).find(m=>m>days());
let tab='start',step=0,draft={},month=new Date(),range=7,locked=!!S.pin,old=null;
try{old=JSON.parse(localStorage.getItem(OLD))?.[0]||null}catch(e){}
function toast(t){const e=$('#toast');e.textContent=t;e.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2200)}
const btn=(a,label,cls='',v='')=>`<button class="${cls}" data-a="${a}" data-v="${esc(v)}">${label}</button>`;
const card=(h,body)=>`<section class="card">${h?`<h2>${h}</h2>`:''}${body}</section>`;
const item=(text,buttons)=>`<div class="item"><span>${text}</span>${buttons}</div>`;

/* Einrichtung */
function setup(){
  const pick=(list,key)=>list.map(t=>btn('pick',esc(t),draft[key].includes(t)?'on':'',key+'|'+t)).join('');
  const pages=[
    ['Dein Ziel',`<p class="muted">Tageszähler und Statistiken richten sich nach dem Ziel, das du wählst.</p>${GOALS.map(t=>btn('goal',t,draft.text===t?'on':'',t)).join('')}<input id="own" placeholder="Oder eigenes Ziel" value="${esc(GOALS.includes(draft.text)?'':draft.text)}"><p class="muted">Seit wann zählst du?</p><input id="start" type="date" max="${dk()}" value="${draft.date}">`],
    ['Deine Motivation',`<p class="muted">Freiwillig. Du siehst sie später im Akutmodus.</p><textarea id="mot" rows="4" placeholder="Warum ist dir das wichtig?">${esc(draft.motivation)}</textarea>`],
    ['Schwierige Situationen',`<p class="muted">Freiwillig.</p>${pick([...new Set([...SITU,...draft.sit])],'sit')}<input id="ownsit" placeholder="Eigene Situation">`],
    ['Was könnte dir helfen?',`<p class="muted">Deine Auswahl erscheint im Akutmodus zuerst.</p>${pick(ACTIONS.map(a=>a[0]),'fav')}`],
    ['Sperren und Erinnerungen',`<p>Eine Web-App <b>kann keine</b> Seiten oder Apps sperren und keine Mitteilungen von selbst schicken.</p><p class="muted">Unter „Einstellungen“ findest du, wie du die iPhone-Sperren nutzt und eine diskrete Kalender-Erinnerung anlegst.</p>`]];
  return `<p class="muted">${APP} · Schritt ${step+1} von 5</p><h1>${pages[step][0]}</h1>${card('',pages[step][1])}${btn('next',step<4?'Weiter':'Fertig','pri')}${step?btn('prev','Zurück','ghost'):''}`;
}
function readSetup(){
  const v=q=>$(q)?.value.trim();
  if(step===0){if(v('#own'))draft.text=v('#own');draft.date=v('#start')||dk()}
  if(step===1)draft.motivation=v('#mot');
  if(step===2&&v('#ownsit'))draft.sit.push(v('#ownsit'));
}

/* Ansichten */
const views={
start(){
  const c=S.checkins[dk()]||{mood:-1,urge:0,note:'',tags:[]},m=nextMark(),p=m?days()/m*100:100;
  const plans=S.triggers.filter(t=>t.plan),plan=plans[new Date().getDate()%(plans.length||1)];
  return `<h1>Heute</h1>${btn('sos','Ich brauche jetzt eine Pause','sos')}
  <section class="card hero"><div class="big">${days()}</div><div>${days()===1?'Tag':'Tage'}</div><p><b>${esc(S.goal.text)}</b></p><div class="bar"><i style="width:${p}%"></i></div><p class="muted">${m?`Nächster Meilenstein: ${m} Tage (noch ${m-days()})`:'Alle Meilensteine erreicht'}</p>${btn('go','Ziel ändern','ghost','plan')}</section>
  ${card('Check-in',`<p>Wie geht es dir heute?</p><div class="row mood">${MOODS.map((x,i)=>`<button data-a="mood" data-v="${i}" class="${c.mood===i?'on':''}" aria-label="${x[1]}" aria-pressed="${c.mood===i}">${x[0]}</button>`).join('')}</div><p>Versuchung: <b id="uv">${c.urge}</b> von 10</p><input id="urge" type="range" min="0" max="10" value="${c.urge}" aria-label="Stärke der Versuchung">${S.triggers.length?`<div class="row">${S.triggers.map(t=>btn('tag',esc(t.t),c.tags?.includes(t.t)?'on':'',t.t)).join('')}</div>`:''}<input id="note" placeholder="Notiz (freiwillig)" value="${esc(c.note)}">${btn('checkin',S.checkins[dk()]?'Check-in aktualisieren':'Check-in speichern','pri')}<p class="muted center">Du kannst ihn auch einfach auslassen.</p>`)}
  ${S.remind?card('Dein Plan',`<p>${plan?`Wenn <b>${esc(plan.t)}</b>, dann ${esc(plan.plan)}`:'Lege unter „Plan“ deinen ersten Wenn-dann-Satz an.'}</p>`):''}
  ${card('Ziel heute nicht eingehalten?',`<p class="muted">Eine Versuchung allein zählt nicht.</p>${btn('back','Eintragen')}`)}`;
},
plan(){
  return `<h1>Plan</h1>${card('Dein Ziel',`<input id="gtext" value="${esc(S.goal.text)}" aria-label="Ziel"><textarea id="grule" rows="2" placeholder="Deine Regeln: Wann beginnt der Zähler neu?">${esc(S.goal.rule)}</textarea><p class="muted">Start</p><input id="gstart" type="date" max="${dk()}" value="${dk(S.goal.start)}"><p class="muted">Zielmarke in Tagen</p><input id="gtarget" type="number" min="1" inputmode="numeric" value="${S.goal.target}">${btn('savegoal','Speichern','pri')}`)}
  ${card('Motivation',`<textarea id="mot" rows="3">${esc(S.motivation)}</textarea>${btn('savemot','Speichern')}`)}
  ${card('Wenn–dann-Pläne',S.triggers.map((t,i)=>`<p><b>Wenn ${esc(t.t)}, dann …</b></p><div class="item"><span><input data-plan="${i}" value="${esc(t.plan)}" placeholder="… was tust du?"></span>${btn('deltrig','✕','',i)}</div>`).join('')+`<input id="newtrig" placeholder="Neue Situation">${btn('addtrig','Hinzufügen')}<label class="check"><input type="checkbox" data-set="remind" ${S.remind?'checked':''}>Plan auf der Startseite zeigen</label>`)}
  ${card('Hilfreiche Aktionen',`<p class="muted">★ = wird zuerst vorgeschlagen</p>`+S.actions.map((a,i)=>item(`${esc(a.t)}<br><small class="muted">${KINDS[a.k]||''}</small>`,btn('fav',a.fav?'★':'☆','',i)+btn('up','↑','',i)+btn('delact','✕','',i))).join('')+`<input id="newact" placeholder="Eigene Aktion"><select id="newkind">${Object.entries(KINDS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>${btn('addact','Hinzufügen')}`)}`;
},
progress(){
  const cs=Object.entries(S.checkins),sos=S.events.filter(e=>e.type==='sos');
  const y=month.getFullYear(),mo=month.getMonth(),back=new Set(setbacks().map(e=>dk(e.at)));
  let cal=['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<b>${d}</b>`).join('')+'<span class="e"></span>'.repeat((new Date(y,mo,1).getDay()+6)%7);
  for(let d=1;d<=new Date(y,mo+1,0).getDate();d++){const k=dk(new Date(y,mo,d,12));cal+=`<span class="${k===dk()?'now':''}">${d}<br>${back.has(k)?'↺':S.checkins[k]?'●':''}</span>`}
  const bars=[...Array(range)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-range+1+i);const c=S.checkins[dk(d)];return `<div title="${dk(d)}">${c&&range===7?c.urge:''}${c?`<i style="height:${c.urge*9+3}%"></i>`:'–'}${range===7?`<span>${d.toLocaleDateString('de-DE',{weekday:'short'})}</span>`:''}</div>`}).join('');
  const last=cs.sort().slice(-30).map(x=>x[1]),hints=[];
  if(last.length>=7){
    const avg=a=>a.reduce((s,c)=>s+c.urge,0)/a.length,eve=last.filter(c=>new Date(c.at).getHours()>=18),rest=last.filter(c=>new Date(c.at).getHours()<18);
    if(eve.length>=3&&rest.length>=3&&avg(eve)>avg(rest)+1)hints.push('Abends war die Versuchung in deinen letzten Einträgen öfter höher.');
    const n={};last.forEach(c=>c.tags?.forEach(t=>n[t]=(n[t]||0)+1));const top=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];
    if(top&&top[1]>=3)hints.push(`In deinen letzten Einträgen kam „${esc(top[0])}“ öfter vor.`);
  }
  const used={};sos.forEach(e=>used[e.action]=(used[e.action]||0)+1);
  const badges=[['Erster Check-in',cs.length>=1],['7 Check-ins',cs.length>=7],['30 Check-ins',cs.length>=30],['Strategie ausprobiert',sos.length>=1],['10-mal Pause gemacht',sos.length>=10],['Eigener Plan',S.triggers.some(t=>t.plan)],...S.marks.map(m=>[m+' Tage',best()>=m])];
  const points=cs.length+sos.length*2,rank=['Start','Dranbleiber','Geübt','Standfest','Klarblick'][Math.min(4,Math.floor(points/20))];
  return `<h1>Fortschritt</h1><div class="grid">${[[days(),'Tage aktuell'],[best(),'Längste Serie'],[cs.length,'Check-ins'],[sos.length,'Akutmodus genutzt']].map(x=>`<div class="stat"><b>${x[0]}</b><span class="muted">${x[1]}</span></div>`).join('')}</div><br>
  ${card('Versuchung (0–10)',`<div class="row">${btn('range','Woche',range===7?'on':'',7)}${btn('range','Monat',range===30?'on':'',30)}</div><div class="chart">${bars}</div>`)}
  ${card(month.toLocaleDateString('de-DE',{month:'long',year:'numeric'}),`<div class="cal">${cal}</div><p class="muted">● Check-in · ↺ Rückschlag</p><div class="row">${btn('month','‹ Zurück','',-1)}${btn('month','Weiter ›','',1)}</div>`)}
  ${card('Beobachtungen',hints.length?hints.map(h=>`<p>${h}</p>`).join(''):'<p class="muted">Ab 7 Check-ins zeige ich hier vorsichtige Hinweise, wenn sich ein Muster abzeichnet.</p>')}
  ${card('Genutzte Strategien',Object.entries(used).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([a,n])=>item(esc(a),`<b>${n}×</b>`)).join('')||'<p class="muted">Noch keine.</p>')}
  ${S.ranks?card(`Rang: ${rank}`,`<p class="muted">${points} Punkte</p>`+badges.map(([t,ok])=>item((ok?'🏅 ':'🔒 ')+esc(t),`<small class="muted">${ok?'erreicht':'offen'}</small>`)).join('')):''}
  ${card('Eigener Meilenstein',`<input id="newmark" type="number" min="1" inputmode="numeric" placeholder="Tage, z. B. 45">${btn('addmark','Hinzufügen')}`)}`;
},
tools(){
  return `<h1>Werkzeuge</h1>${btn('sos','Akutmodus öffnen','sos')}${card('Atmen',`<p class="muted">Eine Minute ruhig atmen.</p>${btn('breathe','Starten','pri')}`)}${card('Erdung 5-4-3-2-1','<p>Nenne 5 Dinge, die du siehst, 4, die du fühlst, 3, die du hörst, 2, die du riechst, und 1, das du schmeckst.</p>')}${card('10 Minuten Aufschub',`<p class="muted">Du musst nichts entscheiden. Warte erst ab.</p>${btn('wait','Timer starten','pri')}`)}`;
},
settings(){
  return `<h1>Einstellungen</h1>
  ${card('Sperren',`<p><b>${APP} sperrt selbst nichts.</b> Eine Web-App darf das nicht. Das geht mit dem iPhone:</p><p>1. Einstellungen → Bildschirmzeit → Beschränkungen → Webinhalte → Websites für Erwachsene einschränken. Unter „Nie erlauben“ eigene Seiten eintragen.<br>2. Bildschirmzeit → Auszeit und App-Limits für Sperrzeiten und Apps.<br>3. Code von einer Vertrauensperson festlegen lassen.<br>4. Für die Bildersuche: App „CleanBrowsing“ mit Family Filter.</p><p class="muted">Kein Filter ist lückenlos. Telefon und Notrufe nicht einschränken.</p>`+S.sites.map((s,i)=>item(esc(s),btn('delsite','✕','',i))).join('')+`<input id="newsite" placeholder="Seite für deine Sperrliste">${btn('addsite','Hinzufügen')}${btn('copysites','Liste kopieren')}`)}
  ${card('Erinnerung',`<p class="muted">Täglicher Kalendertermin mit dem neutralen Titel „Check-in“.</p><input id="time" type="time" value="20:00">${btn('ics','Kalender-Erinnerung laden')}`)}
  ${card('Vertrauensperson',`<p class="muted">Freiwillig. Nichts wird automatisch geteilt. Du siehst jede Nachricht und schickst sie selbst.</p><input id="pname" placeholder="Name" value="${esc(S.person.name)}"><input id="ptel" type="tel" placeholder="Telefonnummer" value="${esc(S.person.tel)}">${btn('saveperson','Speichern')}${S.person.tel?btn('delperson','Entfernen','ghost'):''}`)}
  ${card('Datenschutz',`<p class="muted">Alles bleibt auf diesem Gerät. Kein Konto, keine Synchronisation, keine Analyse.</p><label class="check"><input type="checkbox" data-set="ranks" ${S.ranks?'checked':''}>Ränge und Abzeichen zeigen</label><input id="pin" type="password" inputmode="numeric" placeholder="${S.pin?'Neue PIN (leer = aus)':'PIN festlegen'}">${btn('setpin','PIN übernehmen')}<p class="muted">Die PIN ist nur ein Sichtschutz, keine Verschlüsselung.</p>${btn('export','Daten exportieren (kopieren)')}${btn('import','Daten importieren')}${btn('wipe','Meine Daten löschen','ghost')}`)}
  ${card('Im Notfall','<p>Wenn du in Gefahr bist, ruf <a class="btn" href="tel:112">112 anrufen</a></p>')}`;
}};

function render(){
  const nav=$('#nav');
  if(locked){nav.hidden=true;$('#app').innerHTML=`<h1>${APP}</h1>${card('PIN',`<input id="unlock" type="password" inputmode="numeric">${btn('unlock','Öffnen','pri')}${btn('wipe','PIN vergessen: alles löschen','ghost')}`)}`;return}
  nav.hidden=!S.setup;
  $('#app').innerHTML=S.setup?views[tab]():setup();
  nav.innerHTML=[['start','⌂','Start'],['plan','✎','Plan'],['progress','▥','Fortschritt'],['tools','✦','Werkzeuge'],['settings','⚙','Einstellungen']].map(([k,i,t])=>`<button data-a="go" data-v="${k}" class="${k===tab?'on':''}" ${k===tab?'aria-current="page"':''}><b>${i}</b>${t}</button>`).join('');
}

/* Ebenen: Akutmodus, Atmen, Rückschlag */
let timer,mins=5,shown=[],current='';
function layer(html){clearInterval(timer);const l=$('#layer');l.hidden=!html;l.innerHTML=html?`<div>${html}${btn('close','Schließen','ghost')}</div>`:'';l.scrollTop=0}
const sosStart=()=>{shown=[];layer(`<h1>Was würde dir für die nächsten ${mins} Minuten helfen?</h1><p class="muted">Ein schwieriger Moment passt zu deinem Ziel. Er geht vorbei.</p><p>Dauer</p><div class="row">${[2,5,10].map(m=>btn('mins',m+' Min.',m===mins?'on':'',m)).join('')}<input id="mins" type="number" min="1" max="60" placeholder="andere" aria-label="Eigene Dauer in Minuten"></div>${Object.entries(KINDS).map(([k,v])=>btn('kind',v,'sos',k)).join('')}${S.motivation?card('Deine Motivation',`<p>${esc(S.motivation)}</p>`):''}`)};
function suggest(k){
  const c=$('#mins')?.value;if(c)mins=Math.min(60,Math.max(1,num(c,5)));
  let list=S.actions.filter(a=>a.k===k&&!shown.includes(a.t)).sort((a,b)=>b.fav-a.fav);
  if(!list.length){shown=[];list=S.actions.filter(a=>a.k===k)}
  current=list[0]?.t||'Geh kurz aus dem Raum';shown.push(current);
  const sms=k==='ko'&&S.person.tel?`<a class="btn pri" href="sms:${esc(S.person.tel.replace(/[^\d+]/g,''))}&body=${encodeURIComponent('Hast du kurz Zeit? Ich könnte gerade Unterstützung gebrauchen.')}">Nachricht an ${esc(S.person.name||'Vertrauensperson')}</a><p class="muted">Gesendet wird nur, was du in der Nachricht siehst.</p>`:'';
  layer(`<h1>${esc(current)}</h1>${current.includes('Motivation')&&S.motivation?card('',esc(S.motivation)):''}<div class="big center" id="clock"></div>${sms}${btn('done','Fertig','pri')}${btn('kind','Etwas anderes','',k)}`);
  countdown(mins*60,()=>helped());
}
function countdown(sec,end){
  const until=Date.now()+sec*1000;
  const t=()=>{const r=Math.max(0,Math.ceil((until-Date.now())/1000)),e=$('#clock');if(e)e.textContent=Math.floor(r/60)+':'+String(r%60).padStart(2,'0');if(!r){clearInterval(timer);end?.()}};
  t();timer=setInterval(t,250);
}
const helped=()=>layer(`<h1>Hat es geholfen?</h1>${btn('helped','Ja','pri',1)}${btn('helped','Noch schwierig','',0)}`);

const A={
go:v=>{tab=v;scrollTo(0,0)},
goal:v=>{readSetup();draft.text=v},
pick:v=>{readSetup();const[k,t]=v.split('|');draft[k]=draft[k].includes(t)?draft[k].filter(x=>x!==t):[...draft[k],t]},
prev:()=>{readSetup();step--},
next:()=>{readSetup();if(step<4){step++;return}
  S.goal.text=draft.text;S.goal.start=draft.date===dk()?Date.now():new Date(draft.date+'T00:00').getTime();S.motivation=draft.motivation||'';
  S.triggers=draft.sit.map(t=>({t,plan:''}));S.actions.forEach(a=>a.fav=draft.fav.includes(a.t));S.setup=true;save()},
mood:v=>{keep({mood:+v})},
tag:v=>{const t=S.checkins[dk()]?.tags||[];keep({tags:t.includes(v)?t.filter(x=>x!==v):[...t,v]})},
checkin:()=>{keep({});toast('Gespeichert. Danke, dass du hinschaust.')},
savegoal:()=>{S.goal.text=$('#gtext').value.trim()||S.goal.text;S.goal.rule=$('#grule').value.trim();const d=$('#gstart').value;if(d&&d!==dk(S.goal.start))S.goal.start=Math.min(Date.now(),new Date(d+'T00:00').getTime());S.goal.target=Math.max(1,num($('#gtarget').value,30));save();toast('Ziel gespeichert')},
savemot:()=>{S.motivation=$('#mot').value.trim();save();toast('Gespeichert')},
addtrig:()=>{const v=$('#newtrig').value.trim();if(v)S.triggers.push({t:v,plan:''});save()},
deltrig:v=>{if(confirm('Situation löschen?'))S.triggers.splice(v,1);save()},
fav:v=>{S.actions[v].fav=!S.actions[v].fav;save()},
up:v=>{const i=+v;if(i)[S.actions[i-1],S.actions[i]]=[S.actions[i],S.actions[i-1]];save()},
delact:v=>{S.actions.splice(v,1);save()},
addact:()=>{const t=$('#newact').value.trim();if(t)S.actions.push({t,k:$('#newkind').value,fav:true});save()},
range:v=>{range=+v},
month:v=>{month=new Date(month.getFullYear(),month.getMonth()+ +v,1)},
addmark:()=>{const n=Math.floor(num($('#newmark').value));if(n>0&&!S.marks.includes(n))S.marks=[...S.marks,n].sort((a,b)=>a-b);save()},
addsite:()=>{const v=$('#newsite').value.trim();if(v)S.sites.push(v);save()},
delsite:v=>{S.sites.splice(v,1);save()},
copysites:()=>copy(S.sites.join('\n')),
saveperson:()=>{S.person={name:$('#pname').value.trim(),tel:$('#ptel').value.trim()};save();toast('Gespeichert')},
delperson:()=>{S.person={name:'',tel:''};save()},
setpin:()=>{S.pin=$('#pin').value.trim();save();toast(S.pin?'PIN aktiv':'PIN aus')},
unlock:()=>{if($('#unlock').value===S.pin)locked=false;else toast('PIN stimmt nicht')},
export:()=>copy(JSON.stringify(S)),
import:()=>{const t=prompt('Exportierten Text einfügen (ersetzt alles):');if(!t)return;try{S=clean(JSON.parse(t));save();toast('Importiert')}catch(e){toast('Das ist kein gültiger Export')}},
wipe:()=>{if(!confirm('Wirklich alle Daten löschen?'))return;try{localStorage.removeItem(KEY);localStorage.removeItem(OLD)}catch(e){}location.reload()},
ics:()=>{const t=($('#time').value||'20:00').replace(':',''),d=dk().replace(/-/g,'');
  const f=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//checkin//DE','BEGIN:VEVENT','UID:'+Date.now()+'@checkin','DTSTAMP:'+d+'T000000Z','DTSTART:'+d+'T'+t+'00','DURATION:PT5M','RRULE:FREQ=DAILY','SUMMARY:Check-in','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Check-in','TRIGGER:PT0S','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([f],{type:'text/calendar'}));a.download='checkin.ics';a.click()},
sos:sosStart,
mins:v=>{mins=+v;sosStart()},
kind:suggest,
done:helped,
helped:v=>{S.events.push({type:'sos',at:Date.now(),ms:0,action:current,helped:v==='1'});save();
  if(v==='1'){layer('');toast('Gut gemacht.')}else layer(`<h1>Okay. Probieren wir etwas anderes.</h1>${Object.entries(KINDS).map(([k,t])=>btn('kind',t,'sos',k)).join('')}<p class="muted">Wenn du in Gefahr bist: 112.</p>`)},
breathe:()=>{layer('<h1 class="center">Ein, wenn der Kreis wächst. Aus, wenn er kleiner wird.</h1><div class="breath"></div><p class="center">4 Sekunden ein, 6 Sekunden aus</p><div class="big center" id="clock"></div>');countdown(60)},
wait:()=>{layer('<h1 class="center">Nur warten. Leg das Handy gern weg.</h1><div class="big center" id="clock"></div>');countdown(600)},
back:()=>layer(`<h1>Gut, dass du ehrlich bist.</h1><p>Dein bisheriger Fortschritt bleibt erhalten.</p><textarea id="what" rows="2" placeholder="Was war in dem Moment los? (freiwillig)"></textarea><textarea id="nxt" rows="2" placeholder="Was könnte beim nächsten Mal helfen? (freiwillig)"></textarea>${btn('logback','Eintragen und Zähler neu starten','pri',1)}${btn('logback','Eintragen, Zähler läuft weiter','',0)}`),
logback:v=>{S.events.push({type:'back',at:Date.now(),ms:v==='1'?Date.now()-S.goal.start:0,what:$('#what').value.trim(),next:$('#nxt').value.trim()});if(v==='1')S.goal.start=Date.now();save();layer('');toast('Eingetragen. Nächster Schritt: eine kurze Pause.')},
close:()=>layer('')};

function keep(patch){
  const c=S.checkins[dk()]||{mood:-1,tags:[]};
  S.checkins[dk()]={...c,urge:num($('#urge')?.value),note:$('#note')?.value.trim()||'',at:Date.now(),...patch};save();
}
function copy(t){navigator.clipboard.writeText(t).then(()=>toast('Kopiert'),()=>toast('Kopieren nicht möglich'))}

const stay=['sos','mins','kind','done','helped','breathe','wait','back','close','copysites','export','ics'];
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;A[a](b.dataset.v);if(!stay.includes(a)||a==='helped')render();if(a==='logback')render()});
document.addEventListener('input',e=>{if(e.target.id==='urge')$('#uv').textContent=e.target.value});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.plan){S.triggers[t.dataset.plan].plan=t.value.trim();save()}if(t.dataset.set){S[t.dataset.set]=t.checked;save()}});

draft={text:old?.name||GOALS[0],date:dk(old?.start||Date.now()),motivation:old?.why||'',sit:[],fav:[]};
render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
