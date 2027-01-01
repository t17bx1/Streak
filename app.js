const KEY='klar-v3',V2='klar-v2',V1='streak-v1',DAY=864e5;
const MOODS=['😣','🙁','😐','🙂','😄'],MN=['sehr schlecht','schlecht','okay','gut','sehr gut'];
const PRESETS=[['🛡️','Pornografie vermeiden'],['🧠','Masturbation reduzieren'],['📱','Weniger Social Media'],['🍭','Ohne Süßes'],['🌙','Früher schlafen']];
const COLORS=['#7c6cff','#2dd4bf','#ff7a59','#f472b6','#38bdf8','#a3e635'];
const MARKS=[1,3,7,14,30,60,90,180,365];
const TRIG=['Stress','Langeweile','Spät wach','Alleinsein','Langes Scrollen'];
const OPT={lock:0,perDay:30,theme:'violet',flame:'orange',bg:'none',conf:'color',buddy:'',feed:true,saved:true,task:true,secs:true,calm:false};
const fresh=()=>({seen:0,rewards:[],spent:{},claimed:{},reviews:{},opt:{...OPT},habits:[],motivation:'',plans:[],checkins:{},pledges:{},sos:[],marks:[...MARKS],sites:[],about:{},cheered:{},sound:true,pin:'',name:'',gone:[],mod:0,journal:{habits:[],days:{},mod:0}});
const num=(x,d=0)=>Number.isFinite(+x)?+x:d;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const habit=h=>({id:h.id&&/^\w+$/.test(h.id)?h.id:'h'+num(h.start,Date.now()).toString(36),name:String(h.name||'Mein Ziel'),icon:String(h.icon||'🎯').slice(0,4),color:num(h.color)%COLORS.length,start:num(h.start,Date.now()),target:Math.max(1,num(h.target,30)),mode:h.mode==='daily'?'daily':'timer',ask:h.ask==='yesterday'?'yesterday':'today',rule:String(h.rule||'').slice(0,80),checks:Object.fromEntries(Object.entries(h.checks||{}).filter(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&(v===0||v===1))),mod:num(h.mod),history:(h.history||[]).map(e=>({at:num(e.at),ms:num(e.ms),what:String(e.what||e.note||''),when:String(e.when||''),where:String(e.where||''),before:String(e.before||'')}))});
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
  s.journal=cleanJournal(s.journal);s.habits=s.habits.map(habit);s.mod=num(s.mod);s.name=String(s.name||'');s.cheered={...s.cheered};{const q=s.about||{},t=x=>String(x??'').slice(0,500);s.about=num(q.at)?{at:num(q.at),hard:(Array.isArray(q.hard)?q.hard:[]).map(t),tried:t(q.tried),change:t(q.change),weight:t(q.weight)}:{}}s.gone=s.gone.map(String);s.marks=s.marks.map(x=>num(x)).filter(x=>x>0);
  for(const c of Object.values(s.checkins)){c.mood=num(c.mood,-1);c.urge=num(c.urge);c.at=num(c.at)}
  s.opt={...OPT,...s.opt};s.opt.lock=num(s.opt.lock);s.opt.perDay=num(s.opt.perDay,30);
  s.reviews=Object.fromEntries(Object.entries(s.reviews||{}).map(([k,v])=>[k,{goal:String(v.goal||''),at:num(v.at)}]));
  s.seen=num(s.seen);s.rewards=(s.rewards||[]).map(r=>({id:/^\w+$/.test(r.id)?r.id:uid(),name:String(r.name||'Belohnung'),cost:Math.max(10,num(r.cost,100))}));
  s.spent=Object.fromEntries(Object.entries(s.spent||{}).map(([k,v])=>[k,num(v)]));
  s.claimed=Object.fromEntries(Object.entries(s.claimed||{}).map(([k,v])=>[k,num(v)]));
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
const age=h=>Math.max(0,Date.now()-h.start);
/* Tages-Check: Serie = aufeinanderfolgende Haken; ein offener heutiger Tag bricht sie noch nicht */
const back=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return dk(d)};
const streak=h=>{let n=h.checks[back(0)]===undefined?1:0,c=0;while(h.checks[back(n)]===1){c++;n++}return c};
const longest=h=>{let max=0,run=0,last=0;for(const k of Object.keys(h.checks).filter(k=>h.checks[k]===1).sort()){const t=Date.parse(k)/DAY;run=t-last===1?run+1:1;last=t;max=Math.max(max,run)}return max};
const misses=h=>Object.values(h.checks).filter(v=>v===0).length;
const days=h=>h.mode==='daily'?streak(h):Math.floor(age(h)/DAY),best=h=>Math.max(days(h),h.mode==='daily'?longest(h):0,...h.history.map(e=>Math.floor(e.ms/DAY)));
const next=h=>[...new Set([...S.marks,h.target])].sort((a,b)=>a-b).find(m=>m>days(h));
const find=id=>S.habits.find(h=>h.id===id);
const main=()=>S.habits.find(h=>h.icon==='🛡️')||S.habits[0];

/* Töne (selbst erzeugt, keine Dateien) */
let ac;
function tone(f,dur=.07,vol=.06,delay=0,to=0,type='sine'){
  if(!S.sound)return;
  try{if(navigator.audioSession)navigator.audioSession.type='playback';
    if(!ac||ac.state==='closed'||ac.state==='interrupted')ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+.02+delay;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
    g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(Math.min(.35,vol*3),t+.008);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur+.02)}catch(e){}
}
/* iOS lässt den Ton nach einem App-Wechsel oft stumm: dann komplett neu starten */
function resetAudio(){try{ac?.close().catch(()=>{});ac=null;if(navigator.audioSession)navigator.audioSession.type='auto'}catch(e){ac=null}}
const notes=(list,gap,dur,vol,type)=>list.forEach((f,i)=>tone(f,dur,vol,i*gap,0,type));
/* Kurzes Rauschen durch einen Filter: trockener Klick oder weicher Wisch */
function noise(f,dur,vol,delay=0,to=0,q=1.4){
  if(!S.sound)return;tone(f,.001,0);
  try{const n=Math.ceil(ac.sampleRate*dur),buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(to?Math.sin(Math.PI*i/n):Math.pow(1-i/n,4));
    const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+.02+delay;s.buffer=buf;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.value=vol;s.connect(b);b.connect(g);g.connect(ac.destination);s.start(t)}catch(e){}
}
/* Jede Aktion hat ihren eigenen Klang: Holz, Glocke, Blubb, Wisch. Weich und nicht zu hoch. */
const pickOne=l=>l[Math.random()*l.length|0];
const mallet=(f,delay=0,vol=.05,dur=.22)=>{tone(f,dur,vol,delay);tone(f*3.93,dur*.22,vol*.22,delay)};
const bell=(f,delay=0,vol=.035,dur=.9)=>{tone(f,dur,vol,delay);tone(f*2.76,dur*.45,vol*.28,delay);tone(f*5.4,dur*.18,vol*.1,delay)};
const blob=(f,to,delay=0,vol=.05,dur=.11)=>tone(f,dur,vol,delay,to);
const tri=(f,delay=0,vol=.04,dur=.3,to=0)=>tone(f,dur,vol,delay,to,'triangle');
const PENTA=[392,440,523,587,659,784];
let combo=0,comboAt=0;
const SFX={
  tap:()=>tri(pickOne([330,370,415]),0,.028,.06,220),
  tab:()=>blob(300,520,0,.045,.09),
  select:()=>mallet(pickOne([392,440,523]),0,.04,.16),
  switch:()=>{noise(1100,.025,.2);tri(523,.05,.03,.07)},
  flip:()=>noise(1500,.09,.2,0,700,.7),
  step:()=>{mallet(440,0,.035,.14);mallet(587,.07,.04,.18)},
  stepback:()=>{mallet(523,0,.035,.14);mallet(392,.07,.035,.18)},
  /* Code-Tasten: kurzes, trockenes „Tock“ wie bei einer Handytastatur (selbst erzeugt) */
  key:()=>{noise(3600,.012,.55,0,0,1);tone(1180,.03,.05,0,820)},
  erase:()=>{noise(2600,.012,.4,0,0,1);tone(840,.03,.04,0,620)},
  unlock:()=>{mallet(392,0);mallet(494,.08);mallet(659,.16,.05,.4);noise(2600,.35,.05,.18,4200,3)},
  wrong:()=>{tri(175,0,.08,.13,150);tri(147,.15,.08,.2,120);noise(220,.08,.25)},
  /* mehrere Haken hintereinander klettern die Tonleiter hoch */
  check:()=>{const now=Date.now();combo=now-comboAt<6000?Math.min(combo+1,PENTA.length-1):0;comboAt=now;noise(800,.025,.16);mallet(PENTA[combo],.01,.06,.28)},
  uncheck:()=>blob(440,230,0,.04,.13),
  grab:()=>blob(220,440,0,.05,.08),
  drop:()=>{blob(300,120,0,.07,.14);noise(350,.04,.25)},
  remove:()=>{noise(1800,.18,.22,0,300,.8);tri(260,.02,.035,.2,90)},
  open:()=>{noise(450,.14,.13,0,1300,.9);blob(330,494,.05,.025,.12)},
  close:()=>{noise(1200,.11,.11,0,350,.9);blob(440,294,.02,.022,.1)},
  save:()=>{bell(523,0,.03,.4);bell(784,.09,.026,.55)},
  sparkle:()=>[880,1047,1319,1175].forEach((f,i)=>tone(f,.16,.018,i*.055)),
  calm:()=>{bell(196,0,.05,2.4);tone(294,1.8,.018,.15);tone(197.5,2.2,.02,.05)},
  dice:()=>{[0,.05,.11,.18,.27].forEach(t=>noise(600+Math.random()*900,.025,.25,t,0,3));mallet(pickOne(PENTA),.38,.045)},
  win:()=>pickOne([[392,494,587,784],[440,554,659,880],[349,440,523,698]]).forEach((f,i)=>mallet(f,i*.085,.05,.35)),
  rank:()=>{[262,330,392].forEach((f,i)=>tri(f,i*.12,.04,.2));[523,659,784].forEach(f=>tri(f,.38,.028,.9));bell(1047,.38,.022,1.2);noise(3000,.7,.05,.4,5200,2.5)},
  night:()=>[659,523,440,330].forEach((f,i)=>bell(f,i*.24,.025,.9)),
  again:()=>{tri(220,0,.035,.5);tri(277,.16,.035,.5);tri(330,.32,.04,.8);bell(440,.48,.018,.9)},
  fling:()=>{noise(250,1.3,.5,.1,1400,.8);noise(900,.9,.25,.7,300,.8);tone(900,.9,.03,.35,180)},
  kin:()=>{const f=240+Math.random()*180;blob(f,f*1.6,0,.04,.09);blob(f*1.3,f*(Math.random()<.5?.9:2),.11,.035,.12)}
};
const win=()=>SFX.win();
function toast(t){const e=$('#toast');e.textContent=t;e.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2200)}
function party(sound='win'){SFX[sound]();for(let i=0;i<40;i++){const e=document.createElement('i');e.className='spark';e.style.cssText=`--x:${Math.random()*340-170}px;--y:${-Math.random()*440-60}px;background:${COLORS[i%6]}`;document.body.append(e);setTimeout(()=>e.remove(),1100)}}

const P={sync:'<path d="M20 8a8 8 0 0 0-14-2L4 8M4 3v5h5M4 16a8 8 0 0 0 14 2l2-2M20 21v-5h-5"/>',bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',shield:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',lock:'<path d="M6 11h12v10H6zM9 11V8a3 3 0 0 1 6 0v3"/>',heart:'<path d="M12 20C4 14 3 10 5 7s5-2 7 1c2-3 5-4 7-1s1 7-7 13z"/>',target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',check:'<path d="M4 12l5 5L20 6"/>',book:'<path d="M5 4a2 2 0 0 1 2-2h12v18H7a2 2 0 0 0-2 2zM9 7h6M9 11h6"/>',home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',chart:'<path d="M5 20v-8M12 20V4M19 20v-11"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'};
const icon=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const btn=(a,label,cls='',v='')=>`<button class="${cls}" data-a="${a}" data-v="${esc(v)}">${label}</button>`;
const card=(h,body,cls='')=>`<section class="card ${cls}">${h?`<h2>${h}</h2>`:''}${body}</section>`;
const fold=(h,body)=>`<details class="card"><summary>${h}</summary>${body}</details>`;
const stats=a=>`<div class="stats">${a.map(([v,t])=>`<div><b>${v}</b><span>${t}</span></div>`).join('')}</div>`;
function ring(h,size){const R=52,p=Math.min(1,age(h)/DAY/(next(h)||h.target));return `<svg class="ring" viewBox="0 0 120 120" style="width:${size}px;--c:${COLORS[h.color]}"><circle cx="60" cy="60" r="${R}"/><circle class="p" cx="60" cy="60" r="${R}" stroke-dasharray="${2*Math.PI*R}" stroke-dashoffset="${2*Math.PI*R*(1-Math.max(.02,p))}"/><text x="60" y="66">${h.icon}</text></svg>`}
/* Baum wächst mit der Serie */
/* Einrichtung */
function syncForm(){
  if(cfg)return `<p>✓ Dieses Gerät ist verbunden.</p><p class="muted">Der GitHub-Schlüssel liegt auf diesem Gerät. Geht es verloren, lösch den Schlüssel bei GitHub.</p><p class="muted" id="sync">${esc(syncState)}</p>${btn('syncnow','Jetzt synchronisieren')}${btn('unlink','Gerät trennen','ghost')}`;
  return `<p class="muted">Gleiche Daten auf iPhone und MacBook, verschlüsselt. Auf beiden Geräten denselben Schlüssel und dasselbe Passwort eingeben.</p><p><a href="https://github.com/settings/tokens/new?scopes=gist&description=Klarivour%20Sync" target="_blank" rel="noopener">1. Schlüssel bei GitHub erstellen ↗</a></p><input id="token" type="password" placeholder="2. Schlüssel (ghp_…)" autocomplete="off"><input id="pass" type="password" placeholder="3. Sync-Passwort (mind. 8 Zeichen)">${btn('link','Verbinden','pri')}<p class="muted" id="sync">${esc(syncState)}</p>`;
}
/* Ränge: nach der besten Serie freigeschaltet, gehen nie verloren. Das spätere Belohnungssystem kann hier andocken. */
const RANKS=[
  [1,'Neustart','#d08b5b','<path d="M24 9l13 14h-8v15H19V23h-8z"/>'],
  [2,'Rekrut','#d08b5b','<path d="M12 26l12-8 12 8v5l-12-8-12 8z"/>'],
  [3,'Kämpfer','#d08b5b','<path d="M12 21l12-8 12 8v5l-12-8-12 8z"/><path d="M12 31l12-8 12 8v5l-12-8-12 8z"/>'],
  [5,'Standhaft','#d08b5b','<path d="M12 16l12-8 12 8v5l-12-8-12 8z"/><path d="M12 26l12-8 12 8v5l-12-8-12 8z"/><path d="M12 36l12-8 12 8v5l-12-8-12 8z"/>'],
  [7,'Krieger','#a9b8d0','<path d="M24.0 9.0L27.7 17.9L37.3 18.7L30.0 24.9L32.2 34.3L24.0 29.3L15.8 34.3L18.0 24.9L10.7 18.7L20.3 17.9z"/>'],
  [10,'Wächter','#a9b8d0','<path d="M15.0 14.0L17.4 19.7L23.6 20.2L18.9 24.3L20.3 30.3L15.0 27.1L9.7 30.3L11.1 24.3L6.4 20.2L12.6 19.7z"/><path d="M33.0 14.0L35.4 19.7L41.6 20.2L36.9 24.3L38.3 30.3L33.0 27.1L27.7 30.3L29.1 24.3L24.4 20.2L30.6 19.7z"/>'],
  [14,'Bezwinger','#a9b8d0','<path d="M24.0 5.5L26.2 10.9L32.1 11.4L27.6 15.2L29.0 20.9L24.0 17.8L19.0 20.9L20.4 15.2L15.9 11.4L21.8 10.9z"/><path d="M14.0 21.5L16.2 26.9L22.1 27.4L17.6 31.2L19.0 36.9L14.0 33.8L9.0 36.9L10.4 31.2L5.9 27.4L11.8 26.9z"/><path d="M34.0 21.5L36.2 26.9L42.1 27.4L37.6 31.2L39.0 36.9L34.0 33.8L29.0 36.9L30.4 31.2L25.9 27.4L31.8 26.9z"/>'],
  [21,'Gefestigt','#e9ad2f','<path d="M24.0 6.0L26.9 13.0L34.5 13.6L28.7 18.5L30.5 25.9L24.0 21.9L17.5 25.9L19.3 18.5L13.5 13.6L21.1 13.0z"/><path d="M12 35l12-8 12 8v5l-12-8-12 8z"/>'],
  [30,'Selbstbeherrscht','#e9ad2f','<path d="M15 10h18l8 10-17 20L7 20z"/>'],
  [60,'Meister','#e9ad2f','<path d="M9 16l8 7 7-12 7 12 8-7-3 18H12zM12 36h24v4H12z"/>'],
  [90,'Befreit','#3fc4ea','<path d="M23 34C11 33 5 25 3 12c8 2 10 4 13 5-1-2-1-4-1-6 6 5 9 12 8 23zM25 34c12-1 18-9 20-22-8 2-10 4-13 5 1-2 1-4 1-6-6 5-9 12-8 23z"/>'],
  [180,'Unerschütterlich','#3fc4ea','<path d="M3 38L18 12l7 12 5-7 15 21z"/>'],
  [365,'Legende','#c084fc','<path d="M11 22l7 6 6-10 6 10 7-6-3 15H14z"/><path d="M24.0 3.0L25.6 6.8L29.7 7.1L26.6 9.8L27.5 13.9L24.0 11.7L20.5 13.9L21.4 9.8L18.3 7.1L22.4 6.8z"/><path d="M11.0 9.0L12.1 11.5L14.8 11.8L12.7 13.6L13.4 16.2L11.0 14.8L8.6 16.2L9.3 13.6L7.2 11.8L9.9 11.5z"/><path d="M37.0 9.0L38.1 11.5L40.8 11.8L38.7 13.6L39.4 16.2L37.0 14.8L34.6 16.2L35.3 13.6L33.2 11.8L35.9 11.5z"/>']];
const rankOf=d=>RANKS.filter(r=>r[0]<=d).pop(),nextRank=d=>RANKS.find(r=>r[0]>d);
const emblem=(r,ok=true,cls='')=>`<span class="emblem ${cls}${ok?' got':''}" style="--c:${r[2]}"><svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${r[3]}</svg></span>`;
const toRank=d=>{const r=nextRank(d);return r?`Noch <b>${r[0]-d} ${r[0]-d===1?'Tag':'Tage'}</b> bis zum Rang <b>${r[1]}</b>`:'Höchster Rang erreicht'};
/* Warum als Liste, gespeichert als eine Zeile pro Grund */
const whys=()=>S.motivation.split('\n').map(x=>x.trim()).filter(Boolean);
const whyCard=tap=>{const w=whys(),body=`<span class="eyebrow">Dein Warum</span>${w.length?`<span class="reasons">${w.map((t,i)=>`<span><i>${i+1}</i>${esc(t)}</span>`).join('')}</span>`:'<span class="quote">Wofür ziehst du das durch?</span>'}${tap?`<span class="edit">${w.length?'Bearbeiten':'Ersten Grund hinzufügen'} ›</span>`:''}`;return tap?`<button class="why-card" data-a="whyedit">${body}</button>`:`<div class="why-card">${body}</div>`};
const WHY=['Ich will stolz auf mich sein','Ich will meine Zeit für meine Ziele nutzen','Ich will einen klaren Kopf','Ich will mir selbst vertrauen können'];
function drawWhy(){
  const w=whys();
  layer(`<h1>Dein Warum</h1><p class="muted">Jeder Grund bekommt seine eigene Zeile. Du siehst sie, wenn es schwierig wird.</p>${w.map((t,i)=>`<div class="task"><i class="nr">${i+1}</i><span>${esc(t)}</span><button class="mini" data-a="whydel" data-v="${i}" aria-label="Grund ${i+1} löschen">✕</button></div>`).join('')}${adder('newwhy','whyadd','Neuer Grund')}<div class="chips">${WHY.filter(x=>!w.includes(x)).map(x=>btn('whychip',x,'chip',x)).join('')}</div>${btn('close','Fertig','pri')}`);
}
function setWhys(list){S.motivation=list.join('\n');touch();save();drawWhy()}
/* Großer Timer auf der Startseite */
function hero(h){
  const d=days(h),n=nextRank(d)?.[0],g=d<h.target?h.target:n||h.target,R=88,C=2*Math.PI*R,daily=h.mode==='daily',p=Math.max(.02,Math.min(1,(daily?d:age(h)/DAY)/g)),a=p*2*Math.PI;
  return `<button class="hero-timer" data-a="open" data-v="${h.id}" aria-label="${esc(h.name)}: ${d} Tage, Details öffnen">
  <span class="pill">${h.icon} ${esc(h.name)}</span>
  <span class="orbit"><span class="aura"></span><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b5fd"/><stop offset=".5" stop-color="#a855f7"/><stop offset="1" stop-color="#f0abfc"/></linearGradient></defs><circle class="track" cx="100" cy="100" r="${R}"/><circle class="arc" cx="100" cy="100" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-p)}"/><circle class="knob" cx="${100+R*Math.sin(a)}" cy="${100-R*Math.cos(a)}" r="7"/></svg>
  ${buddy()}<span class="core">${FIRE}<em>${d}</em><u>${d<h.target?'von '+h.target+' Tagen':daily?'in Folge':d===1?'Tag':'Tage'}</u></span></span>
  <span class="units" data-units="${h.id}" ${S.opt.secs&&!daily?'':'hidden'}><span><b></b>Std</span><span><b></b>Min</span><span><b></b>Sek</span></span>
  <span class="goal">${d<h.target?daily?`Noch <b>${dayN(h.target-d)}</b> bis zum Ziel`:`Dein Ziel: <b>${nice(h.start+h.target*DAY)}</b>`:`<b>Ziel erreicht 🎉</b>`}<small>${toRank(d)} ›</small></span></button>
  ${daily?checkCard(h):btn('backmain','Rückschlag eintragen','ghost')}`;
}
/* Hauptseiten */
let tab='home',month=new Date(),locked=!!S.pin;
const views={
home(){
  const t=dk(),c=S.checkins[t];
  const week=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const k=dk(d);return `<button data-a="openday" data-v="${k}" aria-label="${d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})} im Journal öffnen" class="${S.pledges[k]?'done':''}${k===t?' today':''}">${d.toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2)}<i>${S.pledges[k]?'✓':d.getDate()}</i></button>`}).join('');
  return `<div class="bhead head"><h1>Startseite</h1>${S.opt.saved&&timeGoal(main())?`<button class="timechip" data-a="timesheet" aria-label="Gesparte Zeit: ${duration(savedMinutes())}, ändern">⌛ <b>${duration(savedMinutes())}</b></button>`:''}</div><div class="week">${week}</div>
  ${main()?hero(main()):card('',btn('add','Timer starten','pri'))}
  ${reviewDue()?`<button class="due" data-a="week"><span>📅</span><div><b>Dein Wochenrückblick ist da</b><small>2 Minuten, dann ein Vorsatz</small></div></button>`:''}
  ${intention()?card('',`<small>Dein Vorsatz</small><p class="why">${esc(intention())}</p>`):''}
  ${S.pledges[t]?card('',`<b>✓ ${S.name?esc(S.name)+', dein':'Dein'} Versprechen steht.</b><p class="muted">Ein Moment nach dem anderen.</p>`,'done'):card('',`<b>Dein Versprechen</b><p class="muted">„Heute bleibe ich bei meinem Ziel.“</p>${btn('pledgeview','Ich verspreche es mir','pri')}`)}
  ${btn('evening',J().days[t]?.closed?'✓ Stimmung eingetragen · ändern':'Wie war dein Tag?','glass')}
  ${main()&&days(main())>=main().target?`<section class="card reached"><i>🏆</i><h2>Stark! Du bist schon so weit gekommen.</h2><p class="muted">${dayN(main().target)} sind geschafft. Setz dir ein neues Ziel.</p>${btn('goalsheet','Neues Ziel setzen','pri')}</section>`:''}
  ${S.opt.feed?`<section class="feedbox"><h2>✨ Dein Feed heute</h2><div class="feed">${feed().map(([i,a,b,to])=>`<button data-a="go" data-v="${to}"><i>${i}</i><span><b>${esc(a)}</b><small>${b}</small></span><em>›</em></button>`).join('')}</div></section>`:''}`;
},
stats(){
  const cs=Object.entries(S.checkins).sort(),y=month.getFullYear(),m=month.getMonth(),back=new Set(S.habits.flatMap(h=>h.history.map(e=>dk(e.at))));
  let cal=['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<b>${d}</b>`).join('')+'<span class="e"></span>'.repeat((new Date(y,m,1).getDay()+6)%7);
  for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const k=dk(new Date(y,m,d,12));cal+=`<span class="${back.has(k)?'bad':S.pledges[k]?'good':''}${k===dk()?' now':''}">${d}<br>${back.has(k)?'↺':S.pledges[k]?'✓':S.checkins[k]?'•':''}</span>`}
  const bars=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const c=S.checkins[dk(d)];return `<div>${c?c.urge:''}${c?`<i style="height:${c.urge*8+4}%"></i>`:'–'}<span>${d.toLocaleDateString('de-DE',{weekday:'short'})}</span></div>`}).join('');
  const count={};cs.slice(-30).forEach(([,c])=>c.tags?.forEach(t=>count[t]=(count[t]||0)+1));const top=Object.entries(count).sort((a,b)=>b[1]-a[1])[0];
  const top1=Math.max(0,...S.habits.map(best)),n=Object.keys(S.pledges).length;
  const cur=rankOf(top1),up=nextRank(top1),got=RANKS.filter(r=>r[0]<=top1).length,ch=challenges(),pts=points(),goal=THEMES.find(t=>t[2]>pts);
  return `<h1>Verlauf</h1>
  ${btn('week','📅 Wochenrückblick','glass')}
  ${card('',`<div class="bhead"><h2>Deine Ränge</h2><span>${got} / ${RANKS.length}</span></div>
  <div class="rank">${emblem(cur||RANKS[0],!!cur,'big')}<div><small>Dein Rang</small><b>${cur?cur[1]:'Noch keiner'}</b>${up?`<div class="bar"><i style="width:${top1/up[0]*100}%"></i></div><small>Noch ${up[0]-top1} ${up[0]-top1===1?'Tag':'Tage'} bis ${up[1]}</small>`:'<small>Alles erreicht</small>'}</div></div>
  <div class="ranks">${RANKS.map(r=>`<div class="${r[0]<=top1?'got':''}"${r[0]<=top1?` data-a="showrank" data-v="${r[0]}" role="button" tabindex="0"`:''}>${emblem(r,r[0]<=top1)}<b>${r[1].replace('Selbstbeherrscht','Selbst\u00adbeherrscht').replace('Unerschütterlich','Uner\u00adschütterlich')}</b><small>${r[0]} ${r[0]===1?'Tag':'Tage'}</small></div>`).join('')}</div>`,'trophies')}
  ${rewardsCard()}
  ${card('',`<div class="bhead"><h2>Wochen-Challenges</h2>${starBtn(pts)}</div><p class="muted">Jeden Montag neu. Hol dir die Sterne bis Sonntag ab.</p>${ch.map(c=>`<div class="chal${c.done?' done':''}"><div><b>${c.name} <span class="pts">⭐ ${c.pts}</span></b><small>${c.text}</small><div class="bar"><i style="width:${c.have/c.goal*100}%"></i></div></div>${c.claimed?'<em>✓</em>':c.done?btn('claim',`+${c.pts} ⭐`,'claim',c.key):`<em>${c.have}/${c.goal}</em>`}</div>`).join('')}<p class="muted">${nextUnlock()}</p>${btn('shop','🛍️ Sternen-Shop öffnen','pri')}`)}
  ${patterns()}
  <div class="flame"><span>Beste Serie</span><b>${FIRE}${top1}</b><span>${top1===1?'Tag':'Tage'}</span></div>
  ${card('Versuchung, letzte 7 Tage',`${cs.some(([k])=>k>=dk(Date.now()-6*DAY))?`<div class="chart">${bars}</div>`:'<p class="muted">Sobald du deinen Tag abschließt, erscheint hier der Verlauf.</p>'}${top&&top[1]>=3?`<p class="muted">In deinen Einträgen kam „${esc(top[0])}“ öfter vor.</p>`:''}`)}
  ${card('',`<div class="datebar">${btn('month','‹','mini',-1)}<b>${month.toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</b>${btn('month','›','mini',1)}</div><div class="cal">${cal}</div><p class="muted">✓ Versprechen · • Check-in · ↺ Rückschlag</p>`)}`;
},
me(){
  return `<div class="bhead"><h1>Dein Bereich</h1><button class="mini gear" data-a="go" data-v="settings" aria-label="Einstellungen">⚙️</button></div>
  ${whyCard(true)}
  ${card('Wenn–dann-Pläne',`<p class="muted">Entscheide jetzt, was du im schweren Moment tust.</p>${S.plans.map((p,i)=>`<div class="item"><span>Wenn <b>${esc(p.t)}</b>, dann ${esc(p.plan)}</span>${btn('delplan','✕','',i)}</div>`).join('')}<input id="pt" list="trig" placeholder="Wenn … (z. B. Langeweile)"><datalist id="trig">${TRIG.map(t=>`<option value="${t}">`).join('')}</datalist><input id="pp" placeholder="… dann mache ich">${btn('addplan','Plan hinzufügen')}`)}
  ${btn('go','⚙️ Einstellungen','glass','settings')}`;
},
settings(){
  const o=S.opt,pts=points(),sw=(a,v,label,on,sub='')=>`<button class="switch${on?' on':''}" data-a="${a}" data-v="${v}" role="switch" aria-checked="${on}"><span>${label}${sub?`<small>${sub}</small>`:''}</span><i></i></button>`;
  const pick=(k,list)=>`<div class="chips">${list.map(([v,t])=>btn('opt',t,'chip'+(o[k]===v?' on':''),k+'|'+v)).join('')}</div>`;
  return `<div class="bhead"><h1>Einstellungen</h1><button class="mini gear" data-a="go" data-v="me" aria-label="Zurück">‹</button></div>
  ${card('Allgemein',sw('sound','','Töne',S.sound)+sw('toggle','task','Aufgabe des Tages',o.task,'Jeden Tag eine zufällige Aufgabe')+sw('toggle','feed','Dein Feed auf der Startseite',o.feed)+sw('toggle','secs','Stunden, Minuten, Sekunden',o.secs,'Unter dem großen Timer')+btn('replay','▶ Willkommen nochmal ansehen')+sw('toggle','calm','Weniger Animationen',o.calm))}
  ${card('Farbthema',`<p class="muted">Deine Belohnungen. Du hast ⭐ ${pts} Sterne gesammelt.</p><div class="themes">${THEMES.map(([id,n,need,c])=>`<button class="${o.theme===id?'on':''}" data-a="theme" data-v="${id}" style="--c:${c}"><i>${pts<need?'🔒':''}</i>${n}<small>${pts<need?need+' ⭐':o.theme===id?'Aktiv':'Frei'}</small></button>`).join('')}</div>`)}
  ${timeGoal(main())?card('Gesparte Zeit',`${sw('toggle','saved','Oben auf der Startseite anzeigen',o.saved)}<p class="muted">Wie viel Zeit sparst du an einem sauberen Tag?</p>${pick('perDay',[[15,'15 Min'],[30,'30 Min'],[45,'45 Min'],[60,'1 Std'],[90,'90 Min']])}`):''}
  ${card('Code-Sperre',`<input id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="${S.pin?'Neuer Code, 4 Ziffern (leer = aus)':'Code festlegen, 4 Ziffern'}">${btn('setpin','Code übernehmen')}${S.pin?`<p class="muted">Code wieder verlangen:</p>${pick('lock',[[0,'Sofort'],[1,'Nach 1 Min'],[5,'Nach 5 Min']])}`:''}<p class="muted">Der Code ist ein Sichtschutz, keine Verschlüsselung.</p>`)}
  ${card('Dein Name',`<input id="myname" placeholder="Für dein Versprechen" value="${esc(S.name)}">${btn('savename','Speichern')}`)}
  ${card('Meine Antworten',`<p class="muted">Deine Fragen aus der Einrichtung, zum Ändern und Teilen.</p>${btn('answers','Ansehen')}`)}
  ${fold(icon('sync')+'Gerät wechseln',`<p class="muted">Ohne Konto und kostenlos: Datei senden (z. B. per AirDrop) und am anderen Gerät laden. Die Datei ist nicht verschlüsselt, gib sie nur an dich selbst. Dein Code ist nicht enthalten.</p>${btn('sendfile','Datei senden')}${fileInput()}`)}
  ${fold(icon('sync')+'Automatisch synchronisieren (GitHub)',syncForm())}
  ${fold(icon('bell')+'Erinnerung',`<p class="muted">Täglicher Kalendertermin mit dem neutralen Titel „Check-in“.</p><input id="time" type="time" value="20:00">${btn('ics','In den Kalender laden')}`)}
  ${fold(icon('lock')+'Daten',`<p class="muted">App-Version 24</p><p class="muted">Ohne Sync bleibt alles auf diesem Gerät.</p>${btn('export','Sicherung kopieren')}${btn('import','Sicherung einfügen')}${btn('wipe','Alles löschen','ghost')}`)}`;
}};

function live(){document.querySelectorAll('[data-units]').forEach(e=>{const h=find(e.dataset.units);if(!h)return;const x=Math.floor(age(h)/1000);[x/3600%24,x/60%60,x%60].forEach((v,i)=>e.children[i].firstChild.textContent=String(v|0).padStart(2,'0'))});
  document.querySelectorAll('[data-live]').forEach(e=>{const h=find(e.dataset.live);if(!h)return;const x=Math.floor(age(h)/1000),z=n=>String(n).padStart(2,'0');e.innerHTML=`${Math.floor(x/86400)}<u>T</u> ${z(x/3600%24|0)}<u>h</u> ${z(x/60%60|0)}<u>m</u> ${z(x%60)}<u>s</u>`})}
setInterval(live,1000);
function render(){
  const app=$('#app'),nav=$('#nav'),ob=!S.habits.length&&!render.skip,view=locked?'lock':ob?'ob'+step:tab;
  nav.hidden=locked||ob;
  if(locked&&render.last==='lock'&&app.querySelector('.lock'))return;
  const th=THEMES.find(t=>t[0]===S.opt.theme)||THEMES[0];document.documentElement.dataset.theme=th[0];document.body.classList.toggle('calm',!!S.opt.calm);applyLook();
  if(view===render.last)app.classList.remove('enter');
  else{app.classList.remove('enter');void app.offsetWidth;app.classList.add('enter');scrollTo(0,0);render.last=view}
  app.classList.toggle('wide',tab==='journal'&&!ob&&!locked);
  app.innerHTML=locked?lockScreen():ob?onboarding():views[tab]();
  drawNav();
  app.querySelectorAll('input,textarea').forEach(e=>{if(!e.ariaLabel&&e.placeholder)e.ariaLabel=e.placeholder});
  live();
}

/* Vollbild-Seiten */
let timer,opened=null,form={};
let typed='';
function lockScreen(){
  if(!/^\d+$/.test(S.pin))return `<h1>Klarivour</h1>${card('',`<input id="unlock" type="password" placeholder="PIN">${btn('unlock','Öffnen','pri')}${btn('wipe','PIN vergessen: alles löschen','ghost')}`)}`;
  typed='';const L=['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'];
  const key=(n,sub)=>`<button class="key" data-a="key" data-v="${n}" aria-label="${n}">${n}<small>${sub}</small></button>`;
  return `<div class="lock"><h1>Code eingeben</h1><div class="pindots" id="pindots" role="status" aria-label="0 Ziffern eingegeben">${'<i></i>'.repeat(S.pin.length)}</div><div class="pad">${L.map((l,i)=>key(i+1,l||'&nbsp;')).join('')}<span></span>${key(0,'')}<span></span></div><div class="lockfoot">${btn('wipe','Code vergessen','ghost')}${btn('keydel','Löschen','ghost')}</div></div>`;
}
function dots(){const d=$('#pindots');[...d.children].forEach((e,i)=>e.classList.toggle('full',i<typed.length));d.setAttribute('aria-label',typed.length+' Ziffern eingegeben')}
document.addEventListener('pointerdown',e=>{const k=e.target.closest('.key');if(!k)return;const r=k.getBoundingClientRect();
  for(let i=0;i<3;i++){const w=document.createElement('span');w.className='drop d'+i;w.style.left=(e.clientX-r.left)+'px';w.style.top=(e.clientY-r.top)+'px';k.append(w);setTimeout(()=>w.remove(),1100)}});
function layer(html){clearInterval(timer);const l=$('#layer');const was=l.hidden;l.setAttribute('role','dialog');l.setAttribute('aria-modal','true');$('#app').inert=$('#nav').inert=!!html;l.hidden=!html;l.innerHTML=html?`<div>${btn('close','✕','x')}${html}</div>`:'';if(was)l.scrollTop=0;document.body.style.overflow=html?'hidden':'';live()}
function detail(id){
  const h=find(id);if(!h)return;opened=id;const daily=h.mode==='daily',n=next(h),avg=h.history.length?Math.floor(h.history.reduce((a,e)=>a+e.ms,0)/h.history.length/DAY):days(h);
  layer(`<h1>${esc(h.name)}</h1><div class="center">${daily?`<strong class="clock">${dayN(days(h))} in Folge</strong><p class="muted">${esc(h.rule)}</p>`:`<strong class="clock" data-live="${h.id}"></strong>`}</div>
  ${daily?card('Letzte 14 Tage',`${checkGrid(h)}<p class="muted">Tipp einen Tag an, um ihn zu ändern.</p>`):''}
  ${family(h)}
  ${stats([[best(h),'Bestwert'],[avg,'Schnitt'],daily?[misses(h),'Verpasst']:[h.history.length,'Neustarts']])}
  ${card('Dein Ziel',`<p class="muted">${days(h)<h.target?daily?`${dayN(h.target)} in Folge.`:`${dayN(h.target)}, geschafft am ${nice(h.start+h.target*DAY)}.`:`${dayN(h.target)} geschafft. Stark.`}</p><div class="chips">${[7,30,90,365].map(n=>btn('goal',n+' Tage','chip'+(h.target===n?' on':''),n)).join('')}</div><div class="row add"><input id="newgoal" type="number" inputmode="numeric" min="1" max="3650" placeholder="Eigene Zahl" data-enter="goalown">${btn('goalown','✓','plus')}</div>`)}
  ${card('Meilensteine',`<div class="path">${[...new Set([...S.marks,h.target])].sort((a,b)=>a-b).map(m=>`<div class="${days(h)>=m?'got':m===n?'cur':''}"><i>${days(h)>=m?'✓':''}</i>Tag ${m}${RANKS.find(r=>r[0]===m)?' · '+RANKS.find(r=>r[0]===m)[1]:''}${m===h.target?' · dein Ziel':''}</div>`).join('')}</div><input id="mark" type="number" inputmode="numeric" min="1" placeholder="Eigener Meilenstein (Tage)">${btn('addmark','Hinzufügen')}`)}
  ${daily?'':card('Rückschläge',h.history.slice(-5).reverse().map(e=>`<div class="item"><span>${new Date(e.at).toLocaleDateString('de-DE')} · nach ${Math.floor(e.ms/DAY)} ${Math.floor(e.ms/DAY)===1?'Tag':'Tagen'}${[e.when,e.where,e.before,e.what].some(Boolean)?'<br><small class="muted">'+esc([e.when,e.where,e.before,e.what].filter(Boolean).join(' · '))+'</small>':''}</span></div>`).join('')||'<p class="muted">Keine eingetragen.</p>')}
  ${daily?'':btn('back','Rückschlag eintragen')}${btn('edit','Bearbeiten')}`);
}
function editor(h){
  form=h?{...h}:{id:'',name:'',icon:'🎯',color:S.habits.length%COLORS.length,start:Date.now(),target:30};
  form.r=newRule(form.name);if(h){form.r.mode=h.mode;if(h.mode==='daily'){const t=h.rule.match(/\d\d:\d\d/),m=h.rule.match(/([\d,]+) (Minute|Stunde)/);if(t)form.r.bed=t[0];if(m)form.r.limit=parseFloat(m[1].replace(',','.'))*(m[2]==='Stunde'?60:1);form.r.text=h.rule}}drawEditor();
}
function drawEditor(){
  layer(`<h1>${form.id?'Bearbeiten':'Neues Ziel'}</h1><input id="name" placeholder="Name" value="${esc(form.name)}"><div class="chips">${['🎯','🛡️','🧠','📱','🍭','🌙','💪','📚','🚭'].map(i=>btn('emoji',i,'chip'+(form.icon===i?' on':''),i)).join('')}</div><div class="chips">${COLORS.map((c,i)=>`<button class="dot${form.color===i?' on':''}" style="background:${c}" data-a="color" data-v="${i}" aria-label="Farbe ${i+1}"></button>`).join('')}</div><p class="q">So wird gezählt</p>${ruleFields(form.r,form.name,'e')}${form.r.mode==='daily'?'':`<p class="muted">Erster Tag (ab hier zählt der Timer)</p><input id="start" type="date" max="${dk()}" value="${dk(form.start)}">`}<p class="muted">Wie viele Tage willst du schaffen?</p><input id="target" type="number" inputmode="numeric" min="1" value="${form.target}">${btn('savehabit','Speichern','pri')}`);
}
function readEditor(){form.name=$('#name').value.trim();readRule(form.r);const d=$('#start')?.value;if(d&&d!==dk(form.start))form.start=d===dk()?Date.now():new Date(d+'T00:00').getTime();form.target=Math.max(1,num($('#target').value,30))}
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
  const plan=S.plans[Math.floor(Math.random()*S.plans.length)],h=main(),d=h?days(h):0,n=nextRank(d)?.[0],won=S.sos.length;
  layer(`<h1 class="center">Stopp. Atme kurz.</h1><p class="center muted">Der Drang ist eine Welle, sie geht vorbei.</p>
  <button class="sosbig" data-a="routine"><b>Sofort-Programm</b><small>4 Schritte · unter 3 Minuten · einfach folgen</small></button>
  <div class="row">${btn('random','🎲 Zufall')}${btn('act','🌬️ Atmen','',BREATHE)}</div>
  ${h?`<section class="stake"><p>Das steht auf dem Spiel</p><b><i>🔥</i>${d} ${d===1?'Tag':'Tage'}</b>${n?`<div class="bar"><i style="width:${Math.min(100,age(h)/DAY/n*100)}%"></i></div><small>${toRank(d)}</small>`:''}${won?`<small>🌊 ${won} ${won===1?'Welle':'Wellen'} schon überstanden</small>`:''}</section>`:''}
  ${S.motivation?whyCard(false):''}${plan?card('Dein Plan',`<p>Wenn <b>${esc(plan.t)}</b>, dann ${esc(plan.plan)}</p>`):''}`);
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
toggle:v=>{S.opt[v]=!S.opt[v];touch();save()},
opt:v=>{const[k,x]=v.split('|');S.opt[k]=+x;touch();save()},
theme:v=>{const t=THEMES.find(t=>t[0]===v);if(points()<t[2])return toast(`Noch ${t[2]-points()} Sterne bis „${t[1]}“`);S.opt.theme=v;touch();save()},
savename:()=>{S.name=$('#myname').value.trim();touch();save();toast('Gespeichert')},
claim:v=>{const c=challenges().find(c=>c.key===v);if(!c||!c.done||c.claimed)return;const before=points();S.claimed[v]=c.pts;save();party();const t=THEMES.find(t=>t[2]>before&&t[2]<=points());toast(t?`Neues Farbthema: ${t[1]}!`:`+${c.pts} Punkte`)},
backmain:()=>{opened=main().id;A.back()},
linkview:()=>{draft.link=!draft.link},
link:async()=>{const t=$('#token').value.trim(),p=$('#pass').value;status('Verbinde …');try{await connect(t,p);draft.link=false;toast('Verbunden');render()}catch(e){status(e instanceof TypeError?'Keine Verbindung':e.message)}},
syncnow:()=>{sync()},
unlink:()=>{if(!confirm('Dieses Gerät trennen? Deine Daten bleiben hier.'))return;cfg=null;syncState='';localStorage.removeItem(SK)},
go:v=>{tab=v},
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
savehabit:()=>{readEditor();if(!form.name)return toast('Gib dem Timer einen Namen');const i=S.habits.findIndex(h=>h.id===form.id),old=S.habits[i],h=habit({...form,...ruleOf(form.r,form.name),id:form.id||uid(),mod:Date.now()});
  if(old&&old.mode!=='daily'&&h.mode==='daily')for(let n=1;n<=Math.min(days(old),400);n++)h.checks[back(n+(h.ask==='yesterday'?0:0))]=1;if(i<0)S.habits.push(h);else S.habits[i]=h;save();layer('');win()},
del:()=>{const h=find(opened);if(confirm('„'+h.name+'“ wirklich löschen?')){S.habits=S.habits.filter(x=>x!==h);S.gone.push(h.id);render.skip=true;save();layer('')}},
addmark:()=>{const n=Math.floor(num($('#mark').value));if(n>0&&!S.marks.includes(n))S.marks.push(n);touch();save();detail(opened)},
back:()=>layer(`<h1>Gut, dass du ehrlich bist.</h1><p class="muted">Dein Bestwert und dein Verlauf bleiben. Eine Versuchung allein zählt nicht.</p><textarea id="what" rows="3" placeholder="Was war los? (freiwillig)"></textarea>${btn('logback','Eintragen und neu starten','pri')}`),
logback:()=>{const h=find(opened);h.history.push({at:Date.now(),ms:age(h),what:$('#what').value.trim()});h.start=h.mod=Date.now();save();layer('');SFX.again();toast('Neuer Anlauf. Du weißt jetzt mehr als vorher.')},
sos:pause,
close:()=>layer(''),
month:v=>{month=new Date(month.getFullYear(),month.getMonth()+ +v,1)},
whyedit:drawWhy,
whyadd:()=>{const t=$('#newwhy').value.trim();if(t)setWhys([...whys(),t])},
whychip:v=>setWhys([...whys(),v]),
whydel:v=>setWhys(whys().filter((_,i)=>i!==+v)),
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
  setTimeout(()=>{if(typed===S.pin){locked=false;SFX.unlock();render()}else{typed='';const d=$('#pindots');d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');dots();SFX.wrong()}},180)},
keydel:()=>{typed=typed.slice(0,-1);dots()},
unlock:()=>{if($('#unlock').value===S.pin)locked=false;else toast('PIN stimmt nicht')},
export:()=>copy(JSON.stringify(S)),
import:()=>{const t=prompt(cfg?'Sicherung einfügen. Mit Sync wird sie mit deinen vorhandenen Daten zusammengeführt:':'Sicherung einfügen (ersetzt alles):');if(!t)return;try{S=clean(JSON.parse(t));save();toast('Importiert')}catch(e){toast('Keine gültige Sicherung')}},

sound:()=>{S.sound=!S.sound;save();SFX.tap()}};
function copy(t){navigator.clipboard.writeText(t).then(()=>toast('Kopiert'),()=>toast('Kopieren nicht möglich'))}
const rerender=['openday','go','toggle','opt','theme','savename','claim','pick','target','prev','next','pledge','savehabit','del','logback','close','month','savewhy','addplan','delplan','addsite','delsite','setpin','unlock','import','sound','linkview','unlink'];
const SOUND={claim:'',savename:'save',whyadd:'save',whychip:'save',whydel:'remove',go:'tab',jtab:'tab',jrange:'tab',keydel:'erase',sos:'calm',random:'dice',close:'close',open:'open',jevening:'open',evening:'open',whyedit:'open',routine:'open',addplan:'save',savehabit:'save',jrenok:'save',jaddh:'save',jaddg:'save',jaddt:'save',delplan:'remove',delsite:'remove',jdelh:'remove',jdelg:'remove',jdelt:'remove',jhabit:'',jgoal:'',pledge:'',efinish:'',logback:'',result:''};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,s=a in SOUND?SOUND[a]:'tap';if(a==='key')SFX.key();else if(s)SFX[s]();A[a](b.dataset.v);if(rerender.includes(a))render()});
document.addEventListener('input',e=>{if(e.target.id==='urge')$('#uv').textContent=e.target.value});
/* Neuer Tag und erneutes Sperren nach einer Minute im Hintergrund */
let today=dk(),hiddenAt=0;
function newDay(){if(dk()===today)return;if(jDate===today)jDate=dk();today=dk();month=new Date();if($('#layer').hidden)render()}
setInterval(newDay,15000);
function lockNow(){if(!S.pin||locked)return;locked=true;document.querySelector('.fx')?.remove();layer('');render()}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hiddenAt=Date.now();resetAudio();if(!S.opt.lock)lockNow();return}
  newDay();
  if(S.opt.lock&&hiddenAt&&Date.now()-hiddenAt>S.opt.lock*60000)lockNow();
  hiddenAt=0;
});
addEventListener('pageshow',e=>{if(e.persisted){resetAudio();lockNow()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#layer').hidden){layer('');render()}});
addEventListener('DOMContentLoaded',()=>{render();sync()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
