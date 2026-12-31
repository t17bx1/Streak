/* Aus Rückschlägen lernen und Wochenrückblick */
const RQ=[['when','Wann war es?',['Morgens','Tagsüber','Abends','Spät nachts']],['where','Wo warst du?',['Im Bett','Im Zimmer','Im Bad','Unterwegs','Woanders']],['before','Was war davor?',TRIG]];
const ACTIONS=['Handy in ein anderes Zimmer legen','Sofort aufstehen und den Raum verlassen','20 Liegestütze machen','Das Sofort-Programm starten','Einen Kumpel anrufen','Kalt duschen'];
let rc={};
const nowSlot=()=>{const h=new Date().getHours();return h<5||h>=22?'Spät nachts':h<11?'Morgens':h<18?'Tagsüber':'Abends'};
const rcEntry=()=>find(rc.id)?.history.find(e=>e.at===rc.at);
function drawReflect(){
  const e=rcEntry();if(!e)return layer('');
  const cond=RQ.map(([k])=>e[k]).filter(Boolean).join(' · ');
  layer(`<h1>Kurz daraus lernen</h1><p class="muted">Neuer Anlauf läuft schon. Drei Tipper, dann weißt du beim nächsten Mal mehr.</p>${RQ.map(([k,q,opts])=>`<h2 class="sec">${q}</h2><div class="chips">${opts.map(o=>btn('rcpick',o,'chip'+(e[k]===o?' on':''),k+'|'+o)).join('')}</div>`).join('')}
  ${cond?`<h2 class="sec">Dein Plan dagegen</h2><p class="muted">Wenn <b>${esc(cond)}</b>, dann … (antippen)</p>${ACTIONS.map(a=>btn('rcplan',a,rc.plan===a?'on':'',a)).join('')}`:''}
  ${btn('rcdone',rc.plan?'Fertig':'Ohne Plan fertig',rc.plan?'pri':'ghost')}`);
}
const most=list=>{const n={};list.filter(Boolean).forEach(x=>n[x]=(n[x]||0)+1);return Object.entries(n).sort((a,b)=>b[1]-a[1])[0]};
/* Muster aus allen Rückschlägen, erst ab zwei Einträgen mit Angaben */
function patterns(){
  const all=S.habits.flatMap(h=>h.history).filter(e=>e.when||e.where||e.before);
  const rows=RQ.map(([k,q])=>{const t=most(all.map(e=>e[k]));return t&&t[1]>=2?`<div class="item"><span>${{when:'Meistens',where:'Oft',before:'Häufigster Auslöser'}[k]}: <b>${esc(t[0])}</b></span><small>${t[1]}×</small></div>`:''}).join('');
  return card('Deine Muster',rows||'<p class="muted">Muster erscheinen, sobald sich etwas wiederholt. Bis dahin gibt es hier nichts auszuwerten.</p>');
}

/* Wochenrückblick: montags die letzte Woche, sonst die laufende */
const monday=k=>shift(k,-((new Date(k+'T12:00').getDay()+6)%7));
function reviewWeek(){
  const t=dk(),isMon=new Date().getDay()===1,start=monday(isMon?shift(t,-1):t);
  return{start,keys:[...Array(7)].map((_,i)=>shift(start,i)).filter(k=>k<=t)};
}
const reviewDue=()=>{const d=new Date().getDay();return(d===0||d===1)&&!S.reviews[reviewWeek().start]};
function weekStats(keys){
  const h=main(),hist=h?.history||[],from=h?dk(hist[0]?hist[0].at-hist[0].ms:h.start):'9999';
  const rel=hist.filter(e=>keys.includes(dk(e.at))),bad=new Set(rel.map(e=>dk(e.at))),tracked=keys.filter(k=>k>=from);
  const checks=keys.map(k=>[k,S.checkins[k]]).filter(x=>x[1]),peak=[...checks].sort((a,b)=>b[1].urge-a[1].urge)[0];
  const hs=J().habits,ticks=keys.reduce((a,k)=>a+hs.filter(x=>J().days[k]?.done[x.id]).length,0);
  const d=h?.mode==='daily',answered=d?keys.filter(k=>h.checks[k]!==undefined):[],ok=answered.filter(k=>h.checks[k]===1).length;
  return{clean:d?ok:tracked.filter(k=>!bad.has(k)).length,tracked:d?answered.length:tracked.length,rel:d?answered.length-ok:rel.length,peak:peak&&peak[1].urge?peak:null,
    trigger:most([...checks.flatMap(x=>x[1].tags||[]),...rel.map(e=>e.before)]),
    habits:hs.length&&tracked.length?Math.round(ticks/(hs.length*tracked.length)*100):null,
    waves:S.sos.filter(e=>keys.includes(dk(e.at))).length};
}
const day2=k=>new Date(k+'T12:00').toLocaleDateString('de-DE',{weekday:'long'});
function drawWeek(){
  const{start,keys}=reviewWeek(),s=weekStats(keys),short=k=>new Date(k+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'numeric'});
  const row=(i,t,v)=>`<div class="wk"><i>${i}</i><span><small>${t}</small><b>${v}</b></span></div>`;
  layer(`<h1>Deine Woche</h1><p class="muted">${short(start)} bis ${short(shift(start,6))}${keys.length<7?' · bisher':''}</p>
  <section class="card hero center"><b class="big">${s.clean}/${s.tracked}</b><p>saubere Tage</p></section>
  ${row('🌡️','Stärkste Versuchung',s.peak?`${s.peak[1].urge} von 10 am ${day2(s.peak[0])}`:'Nichts eingetragen')}
  ${row('🎯','Häufigster Auslöser',s.trigger?esc(s.trigger[0])+' · '+s.trigger[1]+'×':'Keiner eingetragen')}
  ${row('🌊','Wellen überstanden',s.waves)}
  ${row('↺','Rückschläge',s.rel)}
  ${row('✅','Gewohnheiten',s.habits===null?'Noch keine':s.habits+' %')}
  <h2 class="sec">Ein Vorsatz für die nächste Woche</h2><textarea id="intent" rows="3" placeholder="z. B. Handy ab 22 Uhr aus dem Zimmer" aria-label="Vorsatz">${esc(S.reviews[start]?.goal||'')}</textarea>${btn('weeksave','Woche abschließen','pri')}`);
}
/* Vorsatz aus der letzten oder dieser Woche */
function intention(){const t=monday(dk()),r=S.reviews[t]||S.reviews[shift(t,-7)];return r?.goal||''}

Object.assign(A,{
logback:()=>{const h=find(opened),at=Date.now();blowAway(familySeed(h),days(h));h.history.push({at,ms:age(h),what:$('#what').value.trim(),when:nowSlot()});h.start=h.mod=at;save();SFX.again();rc={id:h.id,at};drawReflect();$('#layer').scrollTop=0},
rcpick:v=>{const[k,x]=v.split('|'),e=rcEntry();e[k]=e[k]===x?'':x;rc.plan='';find(rc.id).mod=Date.now();save();const y=$('#layer').scrollTop;drawReflect();$('#layer').scrollTop=y},
rcplan:v=>{const e=rcEntry(),t=RQ.map(([k])=>e[k]).filter(Boolean).join(' · ');
  S.plans=S.plans.filter(p=>!(p.t===t&&p.plan===rc.plan));if(!S.plans.some(p=>p.t===t&&p.plan===v))S.plans.push({t,plan:v});rc.plan=v;touch();save();const y=$('#layer').scrollTop;drawReflect();$('#layer').scrollTop=y},
rcdone:()=>{layer('');toast(rc.plan?'Plan gespeichert. Er erscheint im Notfall.':'Neuer Anlauf läuft.');render()},
week:drawWeek,
weeksave:()=>{const{start}=reviewWeek();S.reviews[start]={goal:$('#intent').value.trim(),at:Date.now()};save();layer('');party();toast('Woche abgeschlossen');render()}});
rerender.push('rcpick','rcplan');
Object.assign(SOUND,{rcpick:'tap',rcplan:'save',rcdone:'close',week:'open',weeksave:''});
