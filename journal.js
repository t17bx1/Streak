/* Tagesjournal: Gewohnheiten, Tagesziele, Rückblick, Woche */
let jTab='day',jDate=dk(),jEdit=false,jRange='days';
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
const check=(done,a,v,title,sub='',extra='')=>`<div class="task${done?' done':''}"><button class="box" data-a="${a}" data-v="${esc(v)}" role="checkbox" aria-checked="${done}" aria-label="${esc(title)}">${done?'✓':''}</button><span>${esc(title)}${sub?`<small>${sub}</small>`:''}</span>${extra}</div>`;
const adder=(id,a,ph)=>`<div class="row add"><input id="${id}" placeholder="${ph}" data-enter="${a}">${btn(a,'+','plus')}</div>`;
const area=(f,label,ph,val,rows=3)=>`<textarea rows="${rows}" data-j="${f}" aria-label="${label}" placeholder="${ph}">${esc(val)}</textarea>`;

function dayPage(d){
  const hs=J().habits,total=hs.length+d.goals.length,n=hs.filter(h=>d.done[h.id]).length+d.goals.filter(g=>g.done).length;
  const next=hs.find(h=>!d.done[h.id])?.name||d.goals.find(g=>!g.done)?.t;
  return `<section class="card hero"><h2>Dein Fortschritt</h2><b class="count">${n} von ${total} erledigt</b><div class="bar"><i style="width:${total?n/total*100:0}%"></i></div><p class="muted">${!total?'Leg unten deine erste Gewohnheit an.':next?'Als Nächstes: '+esc(next):'Alles erledigt. Stark!'}</p></section>
  <div class="cols">
  ${card(icon('check')+' Gewohnheiten',(hs.map((h,i)=>check(d.done[h.id],'jhabit',h.id,h.name,'',jEdit?btn('jup','↑','mini',i)+btn('jdelh','✕','mini',h.id):'')).join(''))
    +(jEdit||!hs.length?adder('newh','jaddh','Gewohnheit hinzufügen')+`<textarea id="bulk" rows="4" placeholder="Oder ganze Liste einfügen: eine pro Zeile"></textarea>${btn('jbulk','Liste übernehmen')}`:'')
    +(hs.length?btn('jedit',jEdit?'Fertig':'Liste bearbeiten','ghost'):''))}
  ${card(icon('target')+' Tagesziele',d.goals.map(g=>check(g.done,'jgoal',g.id,g.t,g.old?'Von vorher übernommen':'',btn('jdelg','✕','mini',g.id))).join('')+adder('newg','jaddg','Ein Ziel für diesen Tag'))}
  </div>`;
}
/* Abend-Ablauf: Stimmung, Rückblick, Morgen */
let eve={};
function evening(k){
  jDate=k;const c=S.checkins[k];
  eve={k,step:0,mood:c?.mood??-1,urge:c?.urge??0,tags:[...(c?.tags||[])]};drawEvening();
}
function drawEvening(){
  const d=day(eve.k),head=`<div class="dots">${[0,1,2].map(i=>`<i class="${i<=eve.step?'on':''}"></i>`).join('')}</div>`;
  if(eve.step===0)return layer(head+`<h1>Wie war dein Tag?</h1><div class="row mood">${MOODS.map((x,i)=>`<button data-a="emood" data-v="${i}" class="${eve.mood===i?'on':''}" aria-label="${MN[i]}">${x}</button>`).join('')}</div><p>Stärkste Versuchung: <b id="uv">${eve.urge}</b> von 10</p><input id="urge" type="range" min="0" max="10" value="${eve.urge}" aria-label="Stärke der Versuchung"><div class="ends"><span>keine</span><span>sehr stark</span></div><p>Was war los?</p><p class="muted">Freiwillig. Das ist kein Rückschlag.</p><div class="chips">${TRIG.map(t=>btn('etag',t,'chip'+(eve.tags.includes(t)?' on':''),t)).join('')}</div>${btn('enext','Weiter','pri')}`);
  if(eve.step===1)return layer(head+`<h1>Kurzer Rückblick</h1><p class="muted">Alles freiwillig, wird sofort gespeichert.</p><h2>Was lief gut?</h2>${area('good','Was lief gut','Was ist dir gelungen?',d.good)}<h2 class="sec">Was lief nicht gut?</h2>${area('bad','Was lief nicht gut','Was nimmst du mit?',d.bad,2)}<h2 class="sec">Dankbar für</h2>${area('thanks0','Dankbarkeit','Eine Sache reicht',d.thanks[0],2)}${btn('enext','Weiter','pri')}${btn('eprev','Zurück','ghost')}`);
  const t=J().days[shift(eve.k,1)]?.goals||[];
  layer(head+`<h1>Was steht morgen an?</h1>${t.map(g=>`<div class="item"><span>${esc(g.t)}</span></div>`).join('')}${adder('newt','eaddt','Ein Ziel für morgen')}${btn('efinish',d.closed?'Fertig':'Tag abschließen','pri')}${btn('eprev','Zurück','ghost')}`);
}
function saveMood(){
  eve.urge=num($('#urge').value);
  if(eve.mood>=0||eve.urge||eve.tags.length){S.checkins[eve.k]={mood:eve.mood,urge:eve.urge,tags:eve.tags,at:Date.now()};save()}
}
function reviewPage(d){
  const tm=shift(jDate,1),t=J().days[tm]?.goals||[];
  const c=S.checkins[jDate];
  return `${card('Stimmung & Versuchung',`<p>${c?`${MOODS[c.mood]||'–'} · Versuchung ${c.urge} von 10`:'Noch nichts eingetragen.'}</p>`)}<div class="cols">
  ${card(icon('heart')+' Dankbarkeit',['Ein Mensch, ein Moment, etwas Kleines','Was hat dir gutgetan?','Worüber hast du dich gefreut?'].map((p,i)=>area('thanks'+i,'Dankbarkeit '+(i+1),p,d.thanks[i],2)).join(''))}
  ${card('Was lief gut?',area('good','Was lief gut','Was ist dir gelungen?',d.good))}
  ${card('Was lief nicht gut?',area('bad','Was lief nicht gut','Was nimmst du daraus mit?',d.bad))}
  ${card('Notizen',area('notes','Notizen','Gedanken, Erlebnisse, Erinnerungen',d.notes,4))}
  ${card('Ziele für den nächsten Tag',t.map(g=>`<div class="item"><span>${esc(g.t)}</span>${btn('jdelt','✕','',g.id)}</div>`).join('')+adder('newt','jaddt','Ein Ziel für morgen'))}
  </div><p class="muted center">Alles wird beim Tippen gespeichert.</p>${btn('jevening',d.closed?'✓ Tag abgeschlossen · ändern':'Tag abschließen',d.closed?'':'pri')}`;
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
  const x=i=>pts.length<2?170:36+i*(290/(pts.length-1)),y=v=>130-v*1.15,line=pts.map((p,i)=>x(i)+','+y(p[1])).join(' ');
  const grid=[0,50,100].map(v=>`<line x1="30" x2="332" y1="${y(v)}" y2="${y(v)}"/><text x="0" y="${y(v)+4}">${v}%</text>`).join('');
  return card('Dein Verlauf',`<div class="seg">${btn('jrange','Tage',jRange==='days'?'sel':'','days')}${btn('jrange','Wochen',jRange==='weeks'?'sel':'','weeks')}</div>${pts.length?`<svg class="line" viewBox="0 0 340 155" role="img" aria-label="Erledigt in Prozent: ${pts.map(p=>p[0]+' '+Math.round(p[1])+'%').join(', ')}">${grid}<polyline points="${line}"/>${pts.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p[1])}" r="4"/>`).join('')}<text x="${x(0)}" y="150" text-anchor="middle">${pts[0][0]}</text>${pts.length>1?`<text x="${x(pts.length-1)}" y="150" text-anchor="end">${pts.at(-1)[0]}</text>`:''}</svg><p class="muted">Anteil erledigter Gewohnheiten und Ziele.</p>`:'<p class="muted">Sobald du etwas abhakst, erscheint hier deine Linie.</p>'}`);
}
function weekPage(){
  const keys=[...Array(7)].map((_,i)=>shift(dk(),i-6)),ds=keys.map(k=>J().days[k]),hs=J().habits,first=firstDay();
  const counted=keys.filter(k=>first&&k>=first),done=counted.reduce((a,k)=>a+hs.filter(h=>J().days[k]?.done[h.id]).length,0);
  const goals=ds.flatMap(d=>d?.goals||[]);
  return `${stats([[counted.length&&hs.length?Math.round(done/(counted.length*hs.length)*100)+'%':'–','Gewohnheiten'],[goals.filter(g=>g.done).length+'/'+goals.length,'Tagesziele'],[ds.filter(d=>d?.closed).length+'/7','Abgeschlossen']])}
  ${lineCard()}
  ${card('Deine Woche',`<div class="wrow head"><span></span>${keys.map(k=>`<i>${new Date(k+'T12:00').toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2)}</i>`).join('')}</div>`+(hs.map(h=>`<div class="wrow"><span>${esc(h.name)}</span>${ds.map(d=>`<i class="${d?.done[h.id]?'on':''}">${d?.done[h.id]?'●':'○'}</i>`).join('')}</div>`).join('')||'<p class="muted">Noch keine Gewohnheiten.</p>'))}
  ${card('Frühere Einträge',Object.keys(J().days).filter(k=>k<=dk()&&J().days[k].mod).sort().reverse().slice(0,30).map(k=>btn('jopen',new Date(k+'T12:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})+(J().days[k].closed?' ✓':''),'',k)).join('')||'<p class="muted">Noch keine.</p>')}`;
}
views.journal=()=>{
  const d=day(jDate),seg=[['day','Tag'],['review','Rückblick'],['week','Statistik']].map(([k,t])=>btn('jtab',t,jTab===k?'sel':'',k)).join('');
  return `<h1>Journal</h1><div class="seg">${seg}</div>
  ${jTab==='week'?'':`<div class="datebar">${btn('jday','‹','mini',-1)}<b>${jDate===dk()?'Heute, ':''}${new Date(jDate+'T12:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'long'})}</b>${btn('jday','›','mini',1)}</div>`}
  ${jTab==='day'?dayPage(d):jTab==='review'?reviewPage(d):weekPage()}`;
};
const val=id=>$('#'+id)?.value.trim();
Object.assign(A,{
jtab:v=>{jTab=v},
jday:v=>{const k=shift(jDate,+v);if(k<=dk())jDate=k},
jopen:v=>{jDate=v;jTab='review';scrollTo(0,0)},
jedit:()=>{jEdit=!jEdit},
jrange:v=>{jRange=v},
jhabit:v=>{edit(jDate,d=>{if(d.done[v])delete d.done[v];else{d.done[v]=1;tone(660,.12,.06)}})},
jgoal:v=>{edit(jDate,d=>{const g=d.goals.find(g=>g.id===v);g.done=!g.done;if(g.done)tone(660,.12,.06)})},
jaddh:()=>{const n=val('newh');if(n){J().habits.push({id:uid(),name:n});listChanged()}},
jbulk:()=>{const have=new Set(J().habits.map(h=>h.name.toLowerCase()));for(const n of ($('#bulk').value||'').split('\n').map(x=>x.trim()).filter(Boolean))if(!have.has(n.toLowerCase())){have.add(n.toLowerCase());J().habits.push({id:uid(),name:n})}listChanged()},
jup:v=>{const i=+v,h=J().habits;if(i){[h[i-1],h[i]]=[h[i],h[i-1]];listChanged()}},
jdelh:v=>{if(confirm('Gewohnheit löschen?')){J().habits=J().habits.filter(h=>h.id!==v);listChanged()}},
jaddg:()=>{const t=val('newg');if(t)edit(jDate,d=>d.goals.push({id:uid(),t,done:false}))},
jdelg:v=>{edit(jDate,d=>d.goals=d.goals.filter(g=>g.id!==v))},
jaddt:()=>{const t=val('newt');if(t)edit(shift(jDate,1),d=>d.goals.push({id:uid(),t,done:false}))},
jdelt:v=>{edit(shift(jDate,1),d=>d.goals=d.goals.filter(g=>g.id!==v))},
evening:()=>evening(dk()),
jevening:()=>evening(jDate),
emood:v=>{eve.urge=num($('#urge').value);eve.mood=+v;drawEvening()},
etag:v=>{eve.urge=num($('#urge').value);eve.tags=eve.tags.includes(v)?eve.tags.filter(x=>x!==v):[...eve.tags,v];drawEvening()},
enext:()=>{if(eve.step===0)saveMood();eve.step++;drawEvening();$('#layer').scrollTop=0},
eprev:()=>{eve.step--;drawEvening()},
eaddt:()=>{const t=val('newt');if(t){edit(shift(eve.k,1),d=>d.goals.push({id:uid(),t,done:false}));drawEvening()}},
efinish:()=>{const was=day(eve.k).closed;if(!was){edit(eve.k,d=>d.closed=true);party();toast('Tag abgeschlossen. Gute Nacht.')}layer('');render()}});
rerender.push('jrange','jtab','jday','jopen','jedit','jhabit','jgoal','jaddh','jbulk','jup','jdelh','jaddg','jdelg','jaddt','jdelt');
document.addEventListener('input',e=>{const f=e.target.dataset?.j;if(!f)return;edit(jDate,d=>{if(f.startsWith('thanks'))d.thanks[+f.slice(6)]=e.target.value;else d[f]=e.target.value})});
document.addEventListener('keydown',e=>{const a=e.target.dataset?.enter;if(a&&e.key==='Enter'){e.preventDefault();A[a]();render();document.getElementById(e.target.id)?.focus()}});
