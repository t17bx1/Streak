/* Tagesjournal: Gewohnheiten, Tagesziele, Rückblick, Woche */
let renaming='',jTab='day',jDate=dk(),jEdit=false,jRange='days';
const J=()=>S.journal;
const shift=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return dk(d)};
const emptyDay=()=>({done:{},goals:[],thanks:['','',''],good:'',bad:'',notes:'',closed:false,carried:false,mod:0,t:{}});
const FIELDS=['good','bad','notes','closed'];
/* Merkt sich, welches Feld wann geändert wurde, damit der Sync nichts verliert */
function stamp(a,b){
  const now=Date.now(),mark=(k,x,y)=>{if(JSON.stringify(x)!==JSON.stringify(y))b.t[k]=now};
  FIELDS.forEach(f=>mark(f,a[f],b[f]));[0,1,2].forEach(i=>mark('thanks'+i,a.thanks[i],b.thanks[i]));
  for(const id of new Set([...Object.keys(a.done),...Object.keys(b.done)]))mark('done:'+id,a.done[id],b.done[id]);
  const g=d=>Object.fromEntries(d.goals.map(x=>[x.id,x])),x=g(a),y=g(b);
  for(const id of new Set([...Object.keys(x),...Object.keys(y)]))mark('goal:'+id,x[id],y[id]);
}
/* Liefert den Tag; offene Ziele vom letzten Tag kommen heute mit, gespeichert erst beim Ändern */
function day(k){
  const d=structuredClone(J().days[k]||emptyDay());
  if(k===dk()&&!d.carried){
    const prev=Object.keys(J().days).filter(x=>x<k&&J().days[x].goals.length).sort().pop();
    if(prev)for(const g of J().days[prev].goals)if(!g.done&&!d.goals.some(x=>x.id===g.id))d.goals.push({...g,old:true});
  }
  return d;
}
function edit(k,fn){const d=day(k),before=structuredClone(d);fn(d);stamp(before,d);if(k===dk())d.carried=true;d.mod=Date.now();J().days[k]=d;save()}
const listChanged=()=>{J().mod=Date.now();save()};
const check=(done,a,v,title,sub='',extra='')=>`<div class="task${done?' done':''}"><button class="box" data-a="${a}" data-v="${esc(v)}" role="checkbox" aria-checked="${!!done}" aria-label="${esc(title)}">${done?'✓':''}</button><span>${esc(title)}${sub?`<small>${sub}</small>`:''}</span>${extra}</div>`;
const adder=(id,a,ph)=>`<div class="row add"><input id="${id}" placeholder="${ph}" data-enter="${a}">${btn(a,'+','plus')}</div>`;
const area=(f,label,ph,val,rows=3)=>`<textarea rows="${rows}" data-j="${f}" aria-label="${label}" placeholder="${ph}">${esc(val)}</textarea>`;

const editRow=h=>renaming===h.id
  ?`<div class="task edit"><input id="ren" value="${esc(h.name)}" data-enter="jrenok" aria-label="Neuer Name">${btn('jrenok','✓','mini ok',h.id)}</div>`
  :`<div class="task edit" data-id="${h.id}"><button class="grip" aria-label="${esc(h.name)} verschieben, mit Pfeiltasten hoch oder runter">⠿</button><span>${esc(h.name)}</span><button class="mini" data-a="jren" data-v="${h.id}" aria-label="${esc(h.name)} umbenennen">✎</button><button class="mini" data-a="jdelh" data-v="${h.id}" aria-label="${esc(h.name)} löschen">✕</button></div>`;
function moveHabit(from,to){const h=J().habits;if(to<0||to>=h.length||from===to)return;h.splice(to,0,...h.splice(from,1));listChanged()}
/* Ziehen am Griff: die anderen Zeilen weichen weich aus */
document.addEventListener('pointerdown',e=>{
  const grip=e.target.closest('.grip');if(!grip)return;e.preventDefault();
  const row=grip.parentElement,rows=[...row.parentElement.children],from=rows.indexOf(row),tops=rows.map(r=>r.offsetTop),step=row.offsetHeight+8,y0=e.pageY;let to=from;
  grip.setPointerCapture(e.pointerId);row.classList.add('drag');SFX.grab();
  const move=ev=>{const dy=Math.max(tops[0]-tops[from],Math.min(tops.at(-1)-tops[from],ev.pageY-y0));row.style.transform=`translateY(${dy}px) scale(1.04)`;
    const mid=tops[from]+dy,n=tops.reduce((best,t,i)=>Math.abs(t-mid)<Math.abs(tops[best]-mid)?i:best,0);
    if(n!==to){to=n;SFX.scrub()}
    rows.forEach((r,i)=>{if(r!==row)r.style.transform=i>from&&i<=to?`translateY(${-step}px)`:i<from&&i>=to?`translateY(${step}px)`:''})};
  const end=()=>{grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',end);grip.removeEventListener('pointercancel',end);
    row.classList.remove('drag');row.style.transform=`translateY(${tops[to]-tops[from]}px)`;SFX.drop();setTimeout(()=>{moveHabit(from,to);render()},220)};
  grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',end);grip.addEventListener('pointercancel',end);
});
document.addEventListener('keydown',e=>{const g=e.target.closest?.('.grip');if(!g||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();
  const id=g.parentElement.dataset.id,i=J().habits.findIndex(h=>h.id===id);moveHabit(i,i+(e.key==='ArrowUp'?-1:1));render();$(`[data-id="${id}"] .grip`)?.focus()});
function dayPage(d){
  const hs=J().habits,task=S.opt.task,total=hs.length+d.goals.length+(task?1:0),n=hs.filter(h=>d.done[h.id]).length+d.goals.filter(g=>g.done).length+(task&&d.done.daily?1:0);
  const next=hs.find(h=>!d.done[h.id])?.name||d.goals.find(g=>!g.done)?.t||(task&&!d.done.daily?taskFor(jDate):'');
  return `<section class="card hero"><h2>Dein Fortschritt</h2><b class="count">${n} von ${total} erledigt</b><div class="bar"><i style="width:${total?n/total*100:0}%"></i></div><p class="muted">${!total?'Leg unten deine erste Gewohnheit an.':next?'Als Nächstes: '+esc(next):'Alles erledigt. Gut gemacht.'}</p></section>
  <div class="cols">
  ${card(icon('check')+' Gewohnheiten',(jEdit?`<div id="sortlist">${hs.map(editRow).join('')}</div>${hs.length>1?'<p class="muted">Zum Verschieben am Griff ziehen.</p>':''}`:hs.map(h=>check(d.done[h.id],'jhabit',h.id,h.name)).join(''))
    +(jEdit||!hs.length?adder('newh','jaddh','Gewohnheit hinzufügen')+`<details class="addr"><summary>Ganze Liste einfügen</summary><textarea id="bulk" rows="4" placeholder="Eine Gewohnheit pro Zeile" aria-label="Liste"></textarea>${btn('jbulk','Liste übernehmen')}</details>`:'')
    +(hs.length?btn('jedit',jEdit?'Fertig':'Liste bearbeiten','ghost'):''))}
  ${card(icon('target')+' Tagesziele',(task?`<div class="daily">${check(d.done.daily,'jhabit','daily',taskFor(jDate),'🎲 Aufgabe des Tages')}${d.done.daily?'':btn('swaptask','⇄ Andere Aufgabe','ghost swap')}</div>`:'')+d.goals.map(g=>check(g.done,'jgoal',g.id,g.t,g.old?'Von vorher übernommen':'',btn('jdelg','✕','mini',g.id))).join('')+adder('newg','jaddg','Ein Ziel für diesen Tag'))}
  </div>`;
}
/* Wie war dein Tag: nur Stimmung, Versuchung, Auslöser */
let eve={};
function evening(k){
  jDate=k;const c=S.checkins[k];
  eve={k,mood:c?.mood??-1,urge:c?.urge??0,tags:[...(c?.tags||[])]};drawEvening();
}
function drawEvening(){
  layer(`<h1>Wie war dein Tag?</h1><div class="row mood">${MOODS.map((x,i)=>`<button data-a="emood" data-v="${i}" class="${eve.mood===i?'on':''}" aria-label="${MN[i]}">${x}</button>`).join('')}</div><p>Stärkste Versuchung: <b id="uv">${eve.urge}</b> von 10</p><div class="beam" style="--p:${eve.urge/10}"><span><i></i></span><b></b><input id="urge" type="range" min="0" max="10" step="0.01" value="${eve.urge}" aria-label="Stärke der Versuchung"></div><div class="ends"><span>keine</span><span>sehr stark</span></div><p>Was war los?</p><p class="muted">Freiwillig. Das ist kein Rückschlag.</p><div class="chips">${TRIG.map(t=>btn('etag',t,'chip'+(eve.tags.includes(t)?' on':''),t)).join('')}</div>${btn('efinish','Speichern','pri')}`);
}
function saveMood(){
  eve.urge=Math.round(num($('#urge').value));
  S.checkins[eve.k]={mood:eve.mood,urge:eve.urge,tags:eve.tags,at:Date.now()};save();
}
let jcal=null;
function entryCal(){
  const base=jcal||new Date(jDate+'T12:00'),y=base.getFullYear(),m=base.getMonth(),t=dk();
  let cells=['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>`<b>${x}</b>`).join('')+'<span class="e"></span>'.repeat((new Date(y,m,1).getDay()+6)%7);
  for(let n=1;n<=new Date(y,m+1,0).getDate();n++){
    const date=new Date(y,m,n,12),k=dk(date),e=J().days[k],has=e?.mod||S.checkins[k];
    const cls=[has?'has':'',k===t?'now':'',k===jDate?'sel':''].join(' ').trim();
    cells+=k>t?`<span class="later">${n}</span>`:`<button class="${cls}" data-a="jopen" data-v="${k}" aria-label="${date.toLocaleDateString('de-DE',{day:'numeric',month:'long'})}${has?', mit Eintrag':''}">${n}<i>${e?.closed?'✓':has?'•':''}</i></button>`;
  }
  return card('Frühere Einträge',`<div class="datebar">${btn('jcalm','‹','mini',-1)}<b>${base.toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</b>${btn('jcalm','›','mini',1)}</div><div class="cal pick">${cells}</div><p class="muted">Tipp einen Tag an. • Eintrag · ✓ abgeschlossen</p>`);
}
function reviewPage(d){
  const tm=shift(jDate,1),t=J().days[tm]?.goals||[];
  const c=S.checkins[jDate];
  return `<button class="moodcard${c?' mooded':''}" data-a="jevening"><span class="face">${c?MOODS[c.mood]||'📝':'＋'}</span><span class="info"><b>${c?(c.mood>=0?'Dein Tag war '+MN[c.mood]:'Eingetragen'):'Wie war dein Tag?'}</b>${c?`<small>Versuchung ${c.urge} von 10${c.tags?.length?' · '+c.tags.map(esc).join(', '):''}</small><span class="bar"><i style="width:${c.urge*10}%"></i></span>`:'<small>Stimmung und Versuchung eintragen</small>'}</span><span class="go">›</span></button><div class="cols">
  ${card(icon('heart')+' Dankbarkeit',['Ein Mensch, ein Moment, etwas Kleines','Was hat dir gutgetan?','Worüber hast du dich gefreut?'].map((p,i)=>area('thanks'+i,'Dankbarkeit '+(i+1),p,d.thanks[i],2)).join(''))}
  ${card('Was lief gut?',area('good','Was lief gut','Was ist dir gelungen?',d.good))}
  ${card('Was lief nicht gut?',area('bad','Was lief nicht gut','Was nimmst du daraus mit?',d.bad))}
  ${card('Notizen',area('notes','Notizen','Gedanken, Erlebnisse, Erinnerungen',d.notes,4))}
  ${card('Ziele für den nächsten Tag',t.map(g=>`<div class="item"><span>${esc(g.t)}</span>${btn('jdelt','✕','',g.id)}</div>`).join('')+adder('newt','jaddt','Ein Ziel für morgen'))}
  </div><p class="muted center">Alles wird beim Tippen gespeichert.</p>${entryCal()}`;
}
const firstDay=()=>Object.keys(J().days).filter(k=>Object.keys(J().days[k].done).length||J().days[k].goals.some(g=>g.done)).sort()[0];
/* Erledigt-Quote als Linie, je Tag oder je Woche */
function lineCard(){
  const hs=J().habits;
  const counts=k=>{const d=J().days[k];if(!d)return[0,hs.length];return[hs.filter(h=>d.done[h.id]).length+d.goals.filter(g=>g.done).length,hs.length+d.goals.length]};
  const first=firstDay();
  const short=k=>new Date(k+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'numeric'});
  let pts=[];
  if(jRange==='days')pts=[...Array(14)].map((_,i)=>shift(dk(),i-13)).filter(k=>first&&k>=first).map(k=>{const[a,b]=counts(k);return[short(k),b?a/b*100:0]});
  else for(let w=7;w>=0;w--){const keys=[...Array(7)].map((_,i)=>shift(dk(),-w*7-6+i)).filter(k=>first&&k>=first);if(!keys.length)continue;let a=0,b=0;keys.forEach(k=>{const c=counts(k);a+=c[0];b+=c[1]});pts.push([short(keys[0]),b?a/b*100:0])}
  const x=i=>pts.length<2?170:36+i*(290/(pts.length-1)),y=v=>130-v*1.15,/* weiche Kurve: waagrechte Anfasser, schießt nie über 0 oder 100 % hinaus */
    line=pts.map((p,i)=>{if(!i)return`M${x(0)},${y(p[1])}`;const h=(x(i)-x(i-1))/2;return`C${x(i-1)+h},${y(pts[i-1][1])} ${x(i)-h},${y(p[1])} ${x(i)},${y(p[1])}`}).join('');
  const grid=[0,50,100].map(v=>`<line x1="30" x2="332" y1="${y(v)}" y2="${y(v)}"/><text x="0" y="${y(v)+4}">${v}%</text>`).join('');
  return card('Erledigt in Prozent',`<div class="seg">${btn('jrange','Tage',jRange==='days'?'sel':'','days')}${btn('jrange','Wochen',jRange==='weeks'?'sel':'','weeks')}</div>${pts.length?`<svg class="line" viewBox="0 0 340 155" role="img" aria-label="Erledigt in Prozent: ${pts.map(p=>p[0]+' '+Math.round(p[1])+'%').join(', ')}">${grid}<defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s0"/><stop offset="1" class="s1"/></linearGradient></defs>${pts.length>1?`<path class="fill" d="${line}L${x(pts.length-1)},${y(0)}L${x(0)},${y(0)}Z"/><path class="curve" d="${line}"/>`:''}${pts.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p[1])}" r="4"/>`).join('')}<text x="${x(0)}" y="150" text-anchor="middle">${pts[0][0]}</text>${pts.length>1?`<text x="${x(pts.length-1)}" y="150" text-anchor="end">${pts.at(-1)[0]}</text>`:''}</svg><p class="muted">Anteil erledigter Gewohnheiten und Ziele.</p>`:'<p class="muted">Sobald du etwas abhakst, erscheint hier deine Linie.</p>'}`);
}
function weekPage(){
  const keys=[...Array(7)].map((_,i)=>shift(dk(),i-6)),ds=keys.map(k=>J().days[k]),hs=J().habits,first=firstDay();
  const counted=keys.filter(k=>first&&k>=first),done=counted.reduce((a,k)=>a+hs.filter(h=>J().days[k]?.done[h.id]).length,0);
  const goals=ds.flatMap(d=>d?.goals||[]);
  return `${stats([[counted.length&&hs.length?Math.round(done/(counted.length*hs.length)*100)+'%':'–','Gewohnheiten'],[goals.filter(g=>g.done).length+'/'+goals.length,'Tagesziele'],[ds.filter(d=>d?.closed).length+'/7','Abgeschlossen']])}
  ${lineCard()}
  ${card('Deine Woche',`<div class="wrow head"><span></span>${keys.map(k=>`<i>${new Date(k+'T12:00').toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2)}</i>`).join('')}</div>`+(hs.map(h=>`<div class="wrow"><span>${esc(h.name)}</span>${ds.map(d=>`<i class="${d?.done[h.id]?'on':''}">${d?.done[h.id]?'●':'○'}</i>`).join('')}</div>`).join('')||'<p class="muted">Noch keine Gewohnheiten.</p>'))}`;
}
views.journal=()=>{
  const d=day(jDate),seg=[['day','Tag'],['review','Rückblick']].map(([k,t])=>btn('jtab',t,jTab===k?'sel':'',k)).join('');
  return `<h1>Journal</h1><div class="seg">${seg}</div>
  <div class="datebar">${btn('jday','‹','mini',-1)}<b>${jDate===dk()?'Heute, ':''}${new Date(jDate+'T12:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'long'})}</b>${btn('jday','›','mini',1)}</div>
  ${jTab==='review'?reviewPage(d):dayPage(d)}`;
};
const val=id=>$('#'+id)?.value.trim();
Object.assign(A,{
jtab:v=>{jTab=v},
jday:v=>{const k=shift(jDate,+v);if(k<=dk())jDate=k},
jopen:v=>{jDate=v;jTab='review';jcal=null;scrollTo(0,0)},
jcalm:v=>{const b=jcal||new Date(jDate+'T12:00');jcal=new Date(b.getFullYear(),b.getMonth()+ +v,1,12)},
jedit:()=>{jEdit=!jEdit;renaming=''},
jren:v=>{renaming=v;setTimeout(()=>$('#ren')?.select())},
jrenok:()=>{const h=J().habits.find(h=>h.id===renaming),n=val('ren');renaming='';if(h&&n&&n!==h.name){h.name=n;listChanged()}},
jrange:v=>{jRange=v},
openday:v=>{jDate=v;jTab='day';tab='journal';scrollTo(0,0)},
jhabit:v=>{edit(jDate,d=>{if(d.done[v]){delete d.done[v];SFX.uncheck()}else{d.done[v]=1;SFX.check()}})},
jgoal:v=>{edit(jDate,d=>{const g=d.goals.find(g=>g.id===v);g.done=!g.done;SFX[g.done?'check':'uncheck']()})},
jaddh:()=>{const n=val('newh');if(n){J().habits.push({id:uid(),name:n});listChanged()}},
jbulk:()=>{const have=new Set(J().habits.map(h=>h.name.toLowerCase()));for(const n of ($('#bulk').value||'').split('\n').map(x=>x.trim()).filter(Boolean))if(!have.has(n.toLowerCase())){have.add(n.toLowerCase());J().habits.push({id:uid(),name:n})}listChanged()},
jdelh:v=>{if(confirm('Gewohnheit löschen?')){J().habits=J().habits.filter(h=>h.id!==v);listChanged()}},
jaddg:()=>{const t=val('newg');if(t)edit(jDate,d=>d.goals.push({id:uid(),t,done:false}))},
jdelg:v=>{edit(jDate,d=>d.goals=d.goals.filter(g=>g.id!==v))},
jaddt:()=>{const t=val('newt');if(t)edit(shift(jDate,1),d=>d.goals.push({id:uid(),t,done:false}))},
jdelt:v=>{edit(shift(jDate,1),d=>d.goals=d.goals.filter(g=>g.id!==v))},
evening:()=>evening(dk()),
jevening:()=>evening(jDate),
emood:v=>{eve.urge=Math.round(num($('#urge').value));eve.mood=+v;drawEvening()},
etag:v=>{eve.urge=Math.round(num($('#urge').value));eve.tags=eve.tags.includes(v)?eve.tags.filter(x=>x!==v):[...eve.tags,v];drawEvening()},
efinish:()=>{saveMood();const was=day(eve.k).closed;if(was)SFX.save();else{edit(eve.k,d=>d.closed=true);party('night')}toast('Gespeichert');layer('');render()}});
rerender.push('jcalm','jrange','jtab','jday','jopen','jedit','jhabit','jgoal','jaddh','jbulk','jren','jrenok','jdelh','jaddg','jdelg','jaddt','jdelt');
document.addEventListener('input',e=>{const f=e.target.dataset?.j;if(!f)return;edit(jDate,d=>{if(f.startsWith('thanks'))d.thanks[+f.slice(6)]=e.target.value;else d[f]=e.target.value})});
document.addEventListener('keydown',e=>{const a=e.target.dataset?.enter;if(a&&e.key==='Enter'){e.preventDefault();A[a]();render();document.getElementById(e.target.id)?.focus()}});
