/* Zwei Arten von Zielen (Timer / Tages-Check), Early Access, Löschen, Willkommensbild */

/* ---------- Tages-Check ---------- */
const kindOf=n=>/porn|masturb|rauch|vape|alkohol|kiff|zigarett/i.test(n)?'quit':/social|handy|tiktok|insta|youtube|snap|gam(e|ing)|zock|serien|netflix|bildschirm/i.test(n)?'limit':/schlaf|bett/i.test(n)?'bed':'custom';
const newRule=name=>({mode:kindOf(name)==='quit'?'timer':'daily',limit:60,bed:'22:30',text:/süß|zucker/i.test(name)?'Keine Süßigkeiten':''});
const hours=m=>m<60?m+' Minuten':m%60?m/60+' Stunden':m===60?'1 Stunde':m/60+' Stunden';
function ruleOf(f,name){
  if(f.mode!=='daily')return{mode:'timer',ask:'',rule:''};
  const k=kindOf(name);
  if(k==='limit')return{mode:'daily',ask:'today',rule:`Höchstens ${hours(f.limit).replace('.',',')} am Tag`};
  if(k==='bed')return{mode:'daily',ask:'yesterday',rule:`Um ${f.bed||'22:30'} Uhr im Bett`};
  return{mode:'daily',ask:'today',rule:f.text.trim()||name};
}
function ruleFields(f,name,a){
  const k=kindOf(name);
  return `${[['timer','⏱️','Timer','Zählt durchgehend. Für Dinge, die du ganz lassen willst.'],['daily','✅','Tages-Check','Du hakst jeden Tag ab: geschafft oder nicht.']].map(([v,i,t,s])=>btn(a+'mode',`<em>${i}</em><span><b>${t}</b><small>${s}</small></span>`,'opt'+(f.mode===v?' on':''),v)).join('')}
  ${f.mode!=='daily'?'':k==='limit'?`<p class="q">Wie viel ist am Tag okay?</p><div class="chips">${[15,30,60,90,120].map(n=>btn(a+'limit',n<60?n+' Min':String(n/60).replace('.',',')+' Std','chip'+(f.limit===n?' on':''),n)).join('')}</div>`:k==='bed'?`<p class="q">Wann willst du im Bett sein?</p><input id="rbed" type="time" value="${f.bed}">`:`<p class="q">Was willst du jeden Tag schaffen?</p><input id="rtext" placeholder="z. B. 10 Seiten lesen" value="${esc(f.text)}"><p class="muted">Schreib es so, dass du abends klar „Ja“ oder „Nein“ sagen kannst.</p>`}`;
}
function readRule(f){if($('#rbed'))f.bed=$('#rbed').value||'22:30';if($('#rtext'))f.text=$('#rtext').value}
/* Frage für einen Tag: offen, geschafft oder nicht */
function checkRow(h,key,label){
  const v=h.checks[key];
  return `<div class="ask"><p>${label}</p><div class="row"><button class="yes${v===1?' on':''}" data-a="mark" data-v="${h.id}|${key}|1" aria-pressed="${v===1}">✓ Geschafft</button><button class="no${v===0?' on':''}" data-a="mark" data-v="${h.id}|${key}|0" aria-pressed="${v===0}">✕ Nein</button></div></div>`;
}
function checkCard(h){
  const y=h.ask==='yesterday',now=back(y?1:0),before=back(y?2:1);
  return `<section class="card check"><span class="eyebrow">Dein Ziel</span><h2>${esc(h.rule||h.name)}</h2>${checkRow(h,now,y?'Hat das gestern Abend geklappt?':'Hat das heute geklappt?')}${before>=dk(h.start)&&h.checks[before]===undefined?checkRow(h,before,y?'Vorgestern ist noch offen':'Gestern ist noch offen'):''}<p class="muted">${y?'Kurz am Morgen abhaken.':'Am besten abends abhaken.'}</p></section>`;
}
function checkGrid(h){
  return `<div class="grid14">${[...Array(14)].map((_,i)=>13-i).map(n=>{const k=back(n),v=h.checks[k],d=new Date(k+'T12:00');return `<button class="${v===1?'yes':v===0?'no':''}" data-a="cycle" data-v="${h.id}|${k}" aria-label="${d.toLocaleDateString('de-DE')}: ${v===1?'geschafft':v===0?'nicht geschafft':'offen'}"><small>${d.toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2)}</small>${v===1?'✓':v===0?'✕':d.getDate()}</button>`}).join('')}</div>`;
}
function setCheck(id,key,val){
  const h=find(id);if(!h)return;
  const streakBefore=days(h),seed=familySeed(h);
  if(val===undefined)delete h.checks[key];else h.checks[key]=val;
  h.mod=Date.now();save();
  if(val===1){SFX.win();toast('Sehr gut. Das zählt.')}
  else if(val===0){if(streakBefore)blowAway(seed,streakBefore);else SFX.again();toast('Ehrlich eingetragen. Morgen beginnt ein neuer Versuch.')}
}

/* ---------- Early Access (soll später wieder raus: EARLY auf null setzen) ---------- */
const EARLY='284f75bc89c56736';
const pwHash=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const allowed=()=>{if(!EARLY)return true;try{return localStorage.getItem('klar-access')===EARLY}catch(e){return false}};
const gate=()=>`<div class="ob gate"><div class="obbody"><div class="lockbig">🔑</div><span class="badge">Early Access</span><h1>Willkommen zum frühen Zugang</h1><p class="muted">Klarivour ist noch in der Testphase. Gib das Passwort ein, das du bekommen hast.</p><input id="access" type="password" placeholder="Passwort" autocomplete="off" autocapitalize="off" autocorrect="off" data-enter="enter"></div>${btn('enter','Weiter','pri')}</div>`;
async function enter(){
  const v=$('#access').value.trim();
  tone(1,.001,0);/* Ton noch während des Antippens wecken */
  if(!v||!(await pwHash(v)).startsWith(EARLY)){SFX.wrong();return toast('Das Passwort stimmt nicht')}
  try{localStorage.setItem('klar-access',EARLY)}catch(e){}
  if(S.habits.length)SFX.unlock();render.last='';render();
}

/* ---------- Alles löschen ---------- */
function askWipe(){
  layer(`<div class="center"><div class="trophy">🗑️</div><h1>Bist du sicher?</h1><p class="muted">Ziele, Journal, Verlauf und Belohnungen auf diesem Gerät werden gelöscht. Das lässt sich nicht rückgängig machen.</p></div><label class="tick"><input type="checkbox" id="sure"><span>Ja, ich will alles löschen</span></label>${cfg&&!locked?'<label class="tick"><input type="checkbox" id="wipecloud"><span>Auch die Online-Kopie löschen</span></label>':''}<button class="danger" id="wipego" data-a="wipeyes" disabled>Endgültig löschen</button>${btn('close','Abbrechen','ghost')}`);
}
async function wipeAll(){
  if(!$('#sure').checked)return;
  if($('#wipecloud')?.checked){try{await gh('/gists/'+cfg.id,cfg.token,'DELETE')}catch(e){return toast('Online-Kopie nicht erreichbar. Nichts gelöscht.')}}
  cfg=null;try{[KEY,V2,V1,SK,'klar-agreed','klar-backup','klar-task'].forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload();
}
document.addEventListener('change',e=>{if(e.target.id==='sure')$('#wipego').disabled=!e.target.checked});

/* ---------- Willkommensbild ---------- */
function showcase(){
  return `<div class="show" aria-hidden="true"><div class="dial"><svg viewBox="0 0 200 200"><defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b5fd"/><stop offset=".5" stop-color="#a855f7"/><stop offset="1" stop-color="#f0abfc"/></linearGradient></defs><circle cx="100" cy="100" r="84" class="t"/><circle cx="100" cy="100" r="84" class="p" id="warc"/></svg><span>${FIRE}<em id="wcount">1</em><u>Tage</u></span>${[['🏆','-4%','14%'],['📖','80%','2%'],['⭐','86%','64%'],['⚡','-6%','68%']].map(([i,x,y],n)=>`<i style="left:${x};top:${y};--d:${n*.5}s">${i}</i>`).join('')}</div><div class="walkers">${[...Array(7)].map((_,i)=>`<span style="--d:${.3+i*.22}s">${member('willkommen',i*3+1).svg}</span>`).join('')}</div></div>`;
}
const DIAL=3000;/* so lange füllt sich der Ring; SFX.intro richtet sich danach */
let wel=null,wt=0;
setInterval(()=>{const c=$('#wcount');if(!c){wel=null;return}if(c!==wel){wel=c;wt=performance.now()}
  const p=Math.min(1,(performance.now()-wt)/DIAL),n=1+Math.floor(p*29+.001);c.textContent=n;$('#warc').style.strokeDashoffset=528*(1-n/30);if(p===1)c.closest('.dial').classList.add('done')},30);

Object.assign(A,{
  enter,
  mark:v=>{const[id,k,x]=v.split('|');setCheck(id,k,+x);if(!$('#layer').hidden)detail(id);render()},
  cycle:v=>{const[id,k]=v.split('|'),cur=find(id).checks[k];setCheck(id,k,cur===undefined?1:cur===1?0:undefined);detail(id);render()},
  rmode:v=>{readOb();draft.r.mode=v},
  rlimit:v=>{readOb();draft.r.limit=+v},
  emode:v=>{readEditor();form.r.mode=v;drawEditor()},
  elimit:v=>{readEditor();form.r.limit=+v;drawEditor()},
  wipe:askWipe,
  wipeyes:wipeAll
});
rerender.push('rmode','rlimit');
Object.assign(SOUND,{enter:'',mark:'',cycle:'select',wipeyes:''});
/* Klänge je nach Art der Aktion */
for(const[s,list]of Object.entries({select:'pick since target rlimit rmode emode elimit emood etag obhard obweight qahard qaweight emoji color opt timeset goal',switch:'toggle sound',flip:'jcalm month jday jtab jrange jopen',step:'next',stepback:'prev',sparkle:'shop theme shoptheme',open:'openday'}))for(const a of list.split(' '))SOUND[a]=s;
