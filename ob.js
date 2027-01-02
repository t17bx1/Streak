/* Einrichtung, Zielplanung, Fragen, Übertragen und untere Leiste */
const GOALS=['Weniger Social Media','Pornografie vermeiden','Masturbation reduzieren','Ohne Süßes','Früher schlafen'];
const timeGoal=h=>!!h&&/porn|masturb|social|handy|tiktok|insta|youtube|snap|gam(e|ing)|zock|serien|netflix/i.test(h.name);
const HARD=['Stress','Langeweile','Spät wach','Alleinsein','Langes Scrollen','Nach Schule oder Arbeit','Am Wochenende'];
const WEIGHT=['Geht so','Wichtig','Sehr wichtig'];
const dayN=n=>n===1?'1 Tag':n+' Tage';
const nice=ts=>new Date(ts).toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'});
let step=0,draft={picks:[],own:'',name:S.name,since:'today',date:'',target:30,custom:'',why:S.motivation,hard:[],tried:'',change:'',weight:'',r:newRule(''),rfor:''};
const draftName=()=>draft.own||draft.picks[0]||'';
const draftStart=()=>draft.since==='date'&&draft.date&&draft.date<dk()?new Date(draft.date+'T00:00').getTime():Date.now()-(draft.since==='yesterday'?DAY:0);
const draftTarget=()=>Math.min(3650,Math.max(1,Math.floor(num(draft.custom))||draft.target));
const draftWhys=()=>draft.why.split('\n').filter(Boolean);
function preview(){
  if(draft.r.mode==='daily')return 'Jeder abgehakte Tag zählt. Ein „Nein“ startet die Serie neu.';
  const s=draftStart(),d=Math.floor((Date.now()-s)/DAY),t=draftTarget();
  if(step===3)return draft.since==="date"&&!draft.date?'Wähle oben das Datum aus.':`Dein Timer steht dann bei <b>${d===1?"1 Tag":d+" Tagen"}</b>.`;
  return d>=t?`Die <b>${dayN(t)}</b> hast du schon geschafft. Wähl ein höheres Ziel.`:`Geschafft am <b>${nice(s+t*DAY)}</b>. Noch ${dayN(t-d)}.`;
}
const opts=(a,list,on)=>`<div class="chips">${list.map(([v,t])=>btn(a,t,'chip'+(on(v)?' on':''),v)).join('')}</div>`;
function onboarding(){
  if(!allowed())return gate();
  if(draft.link)return `<div class="ob"><h1>Deine Daten holen</h1><div class="obbody">${card('Aus einer Datei',`<p class="muted">Am alten Gerät: Einstellungen → Gerät wechseln → Datei senden.</p>${fileInput()}`)}${fold('Mit GitHub-Schlüssel synchronisieren',syncForm())}</div>${btn('linkview','Zurück','ghost')}</div>`;
  const w=draftWhys();
  const pages=[
    ['Werde jeden Tag besser.','Ein Tag nach dem anderen. Klarivour begleitet dich dabei.',`${showcase()}<div class="feats"><div><i>🔥</i><span><b>Tage zählen</b></span></div><div><i>📖</i><span><b>Journal</b></span></div><div><i>⚡</i><span><b>Notfall-Knopf</b></span></div></div>`],
    ['Wie heißt du?','Mit deinem Namen unterschreibst du dein tägliches Versprechen. Freiwillig.',`<input id="obname" placeholder="Dein Vorname" value="${esc(draft.name)}" autocomplete="given-name" data-enter="next">`],
    ['Woran willst du arbeiten?','Wähle dein wichtigstes Ziel.',PRESETS.slice().sort((a,b)=>GOALS.indexOf(a[1])-GOALS.indexOf(b[1])).map(([i,n])=>btn('pick',`<em>${i}</em>${n}`,'opt'+(draft.picks.includes(n)?' on':''),n)).join('')+`<input id="own" placeholder="Eigenes Ziel" value="${esc(draft.own)}">`],
    [draft.r.mode==='daily'?'So hakst du ab':'Wie wird gezählt?','Welche Option passt besser zu deinem Ziel? Du kannst es später ändern.',`${ruleFields(draft.r,draftName(),'r')}${draft.r.mode==='daily'?'':`<p class="q">Wie lange machst du das schon?</p>${[['today','🌱','Ich fange heute an'],['yesterday','🌤️','Seit gestern'],['date','📅','Schon länger']].map(([v,i,t])=>btn('since',`<em>${i}</em>${t}`,'opt'+(draft.since===v?' on':''),v)).join('')}${draft.since==='date'?`<p class="muted">Dein erster Tag:</p><input id="date" type="date" max="${dk()}" value="${draft.date}">`:''}<p class="prev" id="obprev">${preview()}</p>`}`],
    [draft.r.mode==='daily'?'Wie viele Tage in Folge?':'Wie lange willst du durchhalten?','Das ist dein erstes Ziel. Du kannst es später ändern.',`<div class="goals">${[[7,'Eine Woche'],[30,'Ein Monat'],[90,'Drei Monate'],[365,'Ein Jahr']].map(([n,t])=>btn('target',`<b>${n}</b><small>Tage · ${t}</small>`,!draft.custom&&draft.target===n?'on':'',n)).join('')}</div><input id="custom" type="number" inputmode="numeric" min="1" max="3650" placeholder="Eigene Zahl, z. B. 5" value="${esc(draft.custom)}"><p class="prev" id="obprev">${preview()}</p>`],
    ['Dein Warum','Freiwillig. Das siehst du, wenn es schwierig wird.',`${w.map((t,i)=>`<div class="task"><i class="nr">${i+1}</i><span>${esc(t)}</span><button class="mini" data-a="obwhydel" data-v="${i}" aria-label="Grund ${i+1} löschen">✕</button></div>`).join('')}${adder('obwhy','obwhyadd',w.length?'Noch ein Grund':'Dein erster Grund')}${opts('obwhychip',WHY.filter(x=>!w.includes(x)).map(x=>[x,x]),()=>false)}`],
    ['Drei kurze Fragen','Freiwillig. Deine Antworten bleiben bei dir, außer du schickst sie selbst jemandem.',questions(draft,'ob')],
    ['Zum Schluss','Klarivour befindet sich noch in der Testphase.',`${card('',`<p class="muted">Ich freue mich über deine Rückmeldung per E-Mail: was dir gefällt, was dich stört und was dir fehlt.</p>${mailLink()}`)}${agreeBox()}`]];
  const [h,sub,body]=pages[step];
  return `<div class="ob"><div class="dots">${pages.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div><h1>${h}</h1><p class="muted">${sub}</p><div class="obbody">${body}</div>${btn('next',step===pages.length-1?'Starten':step?'Weiter':'Beginnen','pri')}${step?btn('prev','Zurück','ghost'):btn('linkview','Ich habe schon Daten auf einem anderen Gerät','ghost')}</div>`;
}
function questions(q,where){
  return `<p class="q">Wann wird es am häufigsten schwierig?</p>${opts(where+'hard',HARD.map(x=>[x,x]),v=>q.hard.includes(v))}<p class="q">Was hast du schon probiert?</p><textarea id="qtried" aria-label="Was hast du schon probiert?" rows="2" placeholder="z. B. Bildschirmzeit, Handy weglegen">${esc(q.tried)}</textarea><p class="q">Was soll in drei Monaten anders sein?</p><textarea id="qchange" aria-label="Was soll anders sein?" rows="2" placeholder="z. B. besser schlafen">${esc(q.change)}</textarea><p class="q">Wie wichtig ist dir das?</p>${opts(where+'weight',WEIGHT.map(x=>[x,x]),v=>q.weight===v)}`;
}
function readOb(){
  const g=(id,k)=>{if($('#'+id))draft[k]=$('#'+id).value.trim()};
  g('obname','name');g('own','own');g('date','date');g('custom','custom');g('qtried','tried');g('qchange','change');readRule(draft.r);if($('#agree'))draft.agree=$('#agree').checked;
}
function addObWhy(t){t=t.trim();if(t&&!draftWhys().includes(t))draft.why=[...draftWhys(),t].join('\n')}
function obNext(){
  const left=$('#obwhy')?.value||'';readOb();addObWhy(left);
  if(step===2&&!draft.picks.length&&!draft.own)return toast('Bitte wähle ein Ziel');
  if(step===2&&draft.rfor!==draftName()){draft.rfor=draftName();draft.r=newRule(draftName())}
  if(step===3&&draft.r.mode!=='daily'&&draft.since==='date'&&!draft.date)return toast('Bitte wähle das Datum');
  if(step<7){step++;return}
  if(!draft.agree)return toast('Bitte bestätige die Nutzungsbedingungen');
  let list=PRESETS.filter(p=>draft.picks.includes(p[1]));if(draft.own)list=[['🎯',draft.own]];
  const target=draftTarget();
  S.habits=list.map(([i,n],k)=>habit({id:uid(),name:n,icon:i,color:k,target,mod:Date.now(),...ruleOf(draft.r,n),start:draft.r.mode==='daily'?Date.now():draftStart()}));
  S.motivation=draft.why;S.name=draft.name;
  try{localStorage.setItem('klar-agreed',JSON.stringify({at:Date.now(),stand:LEGALDATE}))}catch(e){}
  if(draft.hard.length||draft.tried||draft.change||draft.weight)S.about={at:Date.now(),hard:draft.hard,tried:draft.tried,change:draft.change,weight:draft.weight};
  touch();save();party();
}
const flip=(list,v)=>list.includes(v)?list.filter(x=>x!==v):[...list,v];
/* Meine Antworten */
let qa=null;
function readQa(){if($('#qtried'))qa.tried=$('#qtried').value.trim();if($('#qchange'))qa.change=$('#qchange').value.trim()}
function drawAnswers(){layer(`<h1>Meine Antworten</h1><p class="muted">Nur du siehst sie, solange du sie nicht selbst teilst.</p>${questions(qa,'qa')}${btn('qasave','Speichern','pri')}${btn('qashow','Ansehen und teilen')}`)}
function saveAnswers(){readQa();S.about={at:Date.now(),...qa};touch();save()}
function summary(){
  const h=main(),a=S.about,l=['Meine Angaben aus Klarivour'];
  if(S.name)l.push('Name: '+S.name);
  if(h)l.push('Ziel: '+h.name,`Stand: ${dayN(days(h))} von ${h.target}`);
  if(whys().length)l.push('Mein Warum: '+whys().join('; '));
  if(a.hard?.length)l.push('Schwierig wird es bei: '+a.hard.join(', '));
  if(a.tried)l.push('Schon probiert: '+a.tried);
  if(a.change)l.push('In drei Monaten anders: '+a.change);
  if(a.weight)l.push('Wichtigkeit: '+a.weight);
  return l.join('\n');
}
/* Übertragen per Datei: ohne Konto, ohne Server */
const fileInput=()=>`<label class="filebtn">Datei auswählen<input id="load" type="file" accept=".json,application/json"></label>`;
function backup(){const{pin,...d}=S;return JSON.stringify(d)}
async function sendFile(){
  const f=new File([backup()],'Klarivour Sicherung.json',{type:'application/json'});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});markBackup();render()}catch(e){}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();markBackup();toast('Datei gespeichert');render();
}
function loadData(text){
  let d;try{d=clean(JSON.parse(text))}catch(e){return toast('Das ist keine Klarivour-Datei')}
  const empty=!S.habits.length,pin=S.pin;S=merge(S,d,empty);S.pin=pin;save();draft.link=false;render();toast('Daten übernommen');
}
document.addEventListener('change',async e=>{if(e.target.id==='load'&&e.target.files[0]){loadData(await e.target.files[0].text());e.target.value=''}});
/* Antippen hält Eingaben fest und aktualisiert die Vorschau */
document.addEventListener('input',e=>{if(!['date','custom'].includes(e.target.id)||!$('#obprev'))return;readOb();$('#obprev').innerHTML=preview();
  if(e.target.id==='custom')document.querySelectorAll('.goals button').forEach(b=>b.classList.toggle('on',!draft.custom&&+b.dataset.v===draft.target))});
/* Untere Leiste: antippen oder gedrückt darüberwischen */
const TABS=[['home','home','Startseite'],['journal','book','Journal'],['sos','bolt','Notfall'],['stats','chart','Fortschritt'],['wins','trophy','Erfolge']];
const tabIndex=()=>TABS.findIndex(t=>t[0]===(tab==='settings'||tab==='me'?'home':tab));
function glide(x){$('#nav .glide').style.transform=`translateX(${x})`}
let lastI=0;
function drawNav(){
  const nav=$('#nav');
  if(!nav.firstChild)nav.innerHTML='<i class="glide"></i>'+TABS.map(([k,i,t])=>btn(k==='sos'?'sos':'go',icon(i)+t,k==='sos'?'mid':'',k)).join('');
  nav.querySelectorAll('button').forEach(b=>{const on=b.dataset.v===TABS[tabIndex()][0];b.classList.toggle('on',on);b.toggleAttribute('aria-current',on)});
  const i=tabIndex();if(i!==lastI){document.documentElement.dataset.dir=i<lastI?'left':'right';lastI=i}
  if(!nav.classList.contains('drag'))glide(i*100+'%');
}
let drag=null,swallow=false;
addEventListener('DOMContentLoaded',()=>{
  const nav=$('#nav');
  /* Beim Wischen wandert nur die Markierung; die Seite wird erst beim Loslassen gewechselt, damit nichts ruckelt */
  const paint=()=>{
    if(!drag?.on)return;drag.raf=0;
    const w=(drag.r.width-12)/5,p=Math.max(0,Math.min(4*w,drag.x-drag.r.left-6-w/2)),i=Math.round(p/w);
    glide(p+'px');
    if(i!==drag.i){drag.i=i;nav.querySelectorAll('button').forEach((b,n)=>b.classList.toggle('hover',n===i))}
  };
  nav.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button)return;drag={id:e.pointerId,x0:e.clientX,x:e.clientX,on:false,i:tabIndex()}});
  addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    drag.x=e.clientX;
    if(!drag.on){if(Math.abs(e.clientX-drag.x0)<10)return;drag.on=true;drag.r=nav.getBoundingClientRect();nav.setPointerCapture(e.pointerId);nav.classList.add('drag')}
    drag.raf||=requestAnimationFrame(paint);
  });
  const end=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(drag.on){cancelAnimationFrame(drag.raf);paint()}
    const d=drag;drag=null;if(!d.on)return;
    swallow=true;setTimeout(()=>swallow=false,80);
    nav.classList.remove('drag');nav.querySelectorAll('button').forEach(b=>b.classList.remove('hover'));
    const k=e.type==='pointerup'&&TABS[d.i][0];
    if(k==='sos'){drawNav();pause()}
    else if(k&&k!==tab){tab=k;render()}
    else drawNav();
  };
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  nav.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  addEventListener('click',e=>{if(swallow&&e.target.closest('#nav')){e.stopPropagation();e.preventDefault()}},true);
});
/* Ziel erreicht */
const FIRE=`<span class="fire" aria-hidden="true"><svg viewBox="0 0 48 60"><path class="f1" d="M24 2C27 14 44 22 44 38a20 20 0 0 1-40 0C4 28 11 22 14 16c1 6 3 9 6 10C18 16 20 8 24 2z"/><path class="f2" d="M25 20c2 9 11 13 11 24a12 12 0 0 1-24 0c0-6 4-10 6-13 1 4 2 5 4 6-1-7 0-12 3-17z"/><path class="f3" d="M24 37c2 5 6 7 6 12a6 6 0 0 1-12 0c0-4 4-7 6-12z"/></svg><b></b><b></b><b></b></span>`;
function confetti(){
  if(S.opt.calm)return;
  const c=['#8b7bff','#5eead4','#ff7ac3','#ffd166','#ff7a59','#38bdf8'],box=document.createElement('div');box.className='confetti';
  const e={hearts:['💜','💖','🩵'],party:['🥳','🎉','🎈','🍾'],stars:['⭐','🌟','✨']}[S.opt.conf];
  box.innerHTML=[...Array(e?60:110)].map((_,i)=>`<i ${e?'class="em" ':''}style="left:${Math.random()*100}%;${e?'':`background:${c[i%6]};width:${6+Math.random()*6}px;`}--d:${Math.random()*1.3}s;--t:${2.2+Math.random()*1.8}s;--x:${Math.random()*160-80}px;--r:${360+Math.random()*900}deg">${e?e[i%e.length]:''}</i>`).join('');
  document.body.append(box);setTimeout(()=>box.remove(),5600);
}
function goalMoment(h){
  const w=whys();
  fx(`<div class="rays" style="--c:#ffd166"></div><div class="trophy">🏆</div><small>Ziel erreicht</small><h1>Stark! ${dayN(h.target)}.</h1><p>Du bist schon so weit gekommen.</p>${w.length?`<p class="mywhy">Dafür machst du das:<br><b>${esc(w[0])}</b></p>`:''}${btn('goalsheet','Neues Ziel setzen','pri')}<em>Antippen zum Schließen</em>`,'win');
  SFX.rank();confetti();
}
function checkGoal(){
  if(locked||!$('#layer').hidden||document.hidden||!S.habits.length||document.querySelector('.fx'))return;
  const h=main(),k=[h.id,h.mode==='daily'?'d'+misses(h):Math.round(h.start/1000),h.target].join(':');
  if(days(h)>=h.target&&!S.cheered[k]){S.cheered[k]=1;save();goalMoment(h)}
}
function goalSheet(){
  const h=main(),d=days(h),list=[7,14,30,60,90,180,365,730].filter(n=>n>d).slice(0,4);
  layer(`<div class="center"><div class="trophy">🚀</div><h1>Dein neues Ziel</h1><p class="muted">Du stehst bei ${dayN(d)}. Wie weit gehst du jetzt?</p></div><div class="goals">${list.map(n=>btn('newtarget',`<b>${n}</b><small>Tage · noch ${n-d}</small>`,'',n)).join('')}</div><div class="row add"><input id="owngoal" aria-label="Eigene Zahl an Tagen" type="number" inputmode="numeric" min="${d+1}" max="3650" placeholder="Eigene Zahl" data-enter="owntarget">${btn('owntarget','✓','plus')}</div>`);
}
function setTarget(n){
  const h=main();if(!(n>days(h)&&n<=3650))return toast(`Wähl mehr als ${dayN(days(h))}`);
  h.target=n;h.mod=Date.now();save();layer('');render();confetti();SFX.win();toast(`Neues Ziel: ${dayN(n)}. Du schaffst das.`);
}
function timeSheet(){
  const o=S.opt;
  layer(`<div class="center"><div class="trophy">⌛</div><h1>${duration(savedMinutes())}</h1><p class="muted">Gesparte Zeit seit du angefangen hast.</p></div>${card('Minuten pro sauberem Tag',`<div class="chips">${[15,30,45,60,90].map(n=>btn('timeset',n+' Min','chip'+(o.perDay===n?' on':''),n)).join('')}</div>`)}${btn('close','Fertig','pri')}${btn('timeoff','Ausblenden','ghost')}`);
}
setInterval(checkGoal,900);
Object.assign(A,{
  shop,
  shoptheme:v=>{A.theme(v);render();shop()},
  goalsheet:goalSheet,
  newtarget:v=>setTarget(+v),
  owntarget:()=>setTarget(Math.floor(num($('#owngoal').value))),
  timesheet:timeSheet,
  timeset:v=>{S.opt.perDay=+v;touch();save();render();timeSheet()},
  timeoff:()=>{S.opt.saved=false;touch();save();layer('');render();toast('Ausgeblendet. In den Einstellungen wieder einschaltbar.')},
  pick:v=>{readOb();draft.picks=[v];draft.own=''},
  since:v=>{readOb();draft.since=v},
  target:v=>{readOb();draft.target=+v;draft.custom=''},
  prev:()=>{readOb();step--},
  next:obNext,
  obwhyadd:()=>{const t=$('#obwhy').value;readOb();addObWhy(t)},
  obwhychip:v=>{readOb();addObWhy(v)},
  obwhydel:v=>{readOb();draft.why=draftWhys().filter((_,i)=>i!==+v).join('\n')},
  obhard:v=>{readOb();draft.hard=flip(draft.hard,v)},
  obweight:v=>{readOb();draft.weight=draft.weight===v?'':v},
  answers:()=>{qa={hard:[],tried:'',change:'',weight:'',...structuredClone(S.about)};delete qa.at;drawAnswers()},
  qahard:v=>{readQa();qa.hard=flip(qa.hard,v);drawAnswers()},
  qaweight:v=>{readQa();qa.weight=qa.weight===v?'':v;drawAnswers()},
  qasave:()=>{saveAnswers();layer('');toast('Gespeichert')},
  qashow:()=>{saveAnswers();layer(`<h1>Das wird geteilt</h1><p class="muted">Bitte prüfe den Text. Gesendet wird erst, wenn du tippst und eine Person wählst.</p><textarea id="sum" rows="12">${esc(summary())}</textarea>${btn('qasend','Teilen','pri')}`)},
  qasend:async()=>{const text=$('#sum').value;if(navigator.share){try{await navigator.share({text})}catch(e){}}else copy(text)},
  sendfile:sendFile,
  goal:v=>{const h=find(opened);h.target=+v;h.mod=Date.now();save();detail(opened);render()},
  goalown:()=>{const n=Math.floor(num($('#newgoal').value));if(n<1||n>3650)return toast('Zahl zwischen 1 und 3650');A.goal(n)}
});
rerender.push('since','obwhyadd','obwhychip','obwhydel','obhard','obweight','qasave');
A.mail=()=>{};
Object.assign(SOUND,{goalsheet:'open',shop:'open',timesheet:'open',newtarget:'',owntarget:'',obwhyadd:'save',obwhychip:'save',obwhydel:'remove',qasave:'save'});
