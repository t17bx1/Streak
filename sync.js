/* Sync zwischen eigenen Geräten: verschlüsselt in einem geheimen GitHub-Gist */
const SK='klar-sync',FILE='klar-sync.json';
let cfg=read(SK),busy=false,again=false,syncTimer,syncState=cfg?'Verbunden':'';
const b64=a=>{let s='';new Uint8Array(a).forEach(x=>s+=String.fromCharCode(x));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function cryptKey(pass,salt){
  const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function seal(data,pass){
  const s=crypto.getRandomValues(new Uint8Array(16)),i=crypto.getRandomValues(new Uint8Array(12));
  const d=await crypto.subtle.encrypt({name:'AES-GCM',iv:i},await cryptKey(pass,s),new TextEncoder().encode(JSON.stringify(data)));
  return JSON.stringify({s:b64(s),i:b64(i),d:b64(d)});
}
async function unseal(text,pass){
  const o=JSON.parse(text);
  try{return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(o.i)},await cryptKey(pass,unb64(o.s)),unb64(o.d))))}
  catch(e){throw Error('Das Sync-Passwort ist falsch')}
}
async function gh(path,token,method='GET',body){
  const r=await fetch('https://api.github.com'+path,{method,cache:'no-store',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});
  if(!r.ok)throw Error(r.status===401?'Der Schlüssel ist ungültig oder abgelaufen':r.status===404?'Online-Kopie nicht gefunden. Trenne das Gerät und verbinde neu.':r.status===403?'Dem Schlüssel fehlt das Recht „Gists“':'GitHub meldet Fehler '+r.status);
  return r.status===204?null:r.json();
}
/* Ein Tag: pro Feld gewinnt die neuere Änderung */
function mergeDay(a,b){
  const[n,o]=b.mod>=a.mod?[b,a]:[a,b],out=structuredClone(n),t={...o.t};
  for(const[k,v]of Object.entries(n.t))t[k]=Math.max(v,t[k]||0);
  const pick=(k,x,y)=>{const tx=n.t[k]||0,ty=o.t[k]||0;return ty>tx||(ty===tx&&!x)?y:x};
  FIELDS.forEach(f=>out[f]=pick(f,n[f],o[f]));
  out.thanks=[0,1,2].map(i=>pick('thanks'+i,n.thanks[i],o.thanks[i]));
  out.done={};for(const id of new Set([...Object.keys(n.done),...Object.keys(o.done)]))if(pick('done:'+id,n.done[id],o.done[id]))out.done[id]=1;
  const g=d=>new Map(d.goals.map(x=>[x.id,x])),x=g(n),y=g(o);
  out.goals=[...new Set([...y.keys(),...x.keys()])].map(id=>pick('goal:'+id,x.get(id),y.get(id))).filter(Boolean);
  out.carried=a.carried||b.carried;out.mod=Math.max(a.mod,b.mod);out.t=t;return out;
}
/* Führt zwei Stände zusammen, ohne Einträge zu verlieren */
function merge(local,remote,first){
  const gone=[...new Set([...local.gone,...remote.gone])],map=new Map();
  const names=new Set(remote.habits.map(h=>h.name.toLowerCase()));
  const mine=first?local.habits.filter(h=>!names.has(h.name.toLowerCase())):local.habits;
  for(const h of [...remote.habits,...mine]){
    const o=map.get(h.id);if(!o){map.set(h.id,h);continue}
    const win=h.mod>o.mod?h:o,lose=win===h?o:h,hist=new Map();
    for(const e of [...lose.history,...win.history]){const x=hist.get(e.at)||{};hist.set(e.at,{...x,...Object.fromEntries(Object.entries(e).filter(([,v])=>v!==''))})}
    map.set(h.id,{...win,checks:{...lose.checks,...win.checks},history:[...hist.values()].sort((a,b)=>a.at-b.at)});
  }
  const set=first||remote.mod>=local.mod?remote:local,other=set===remote?local:remote;
  const checkins={...local.checkins};
  for(const[k,c]of Object.entries(remote.checkins))if(!checkins[k]||c.at>=checkins[k].at)checkins[k]=c;
  const lj=local.journal,rj=remote.journal,days={...lj.days};
  for(const[k,d]of Object.entries(rj.days))days[k]=days[k]?mergeDay(days[k],d):d;
  const list=(first&&rj.habits.length)||(!first&&rj.mod>=lj.mod)?rj:lj;
  const reviews={...local.reviews};
  for(const[k,r]of Object.entries(remote.reviews))if(!reviews[k]||r.at>=reviews[k].at)reviews[k]=r;
  return clean({...local,reviews,seen:Math.max(local.seen,remote.seen),rewards:set.rewards,spent:{...local.spent,...remote.spent},journal:{days,habits:list.habits,mod:list.mod},habits:[...map.values()].filter(h=>!gone.includes(h.id)),gone,checkins,
    pledges:{...local.pledges,...remote.pledges},
    sos:[...new Map([...local.sos,...remote.sos].map(e=>[e.at,e])).values()].sort((a,b)=>a.at-b.at),
    mod:set.mod,opt:set.opt,claimed:{...local.claimed,...remote.claimed},cheered:{...local.cheered,...remote.cheered},about:(remote.about.at||0)>=(local.about.at||0)?remote.about:local.about,motivation:set.motivation||(first?other.motivation:''),name:set.name||other.name,plans:set.plans,sites:set.sites,marks:set.marks});
}
const canon=s=>{const{pin,sound,...rest}=s;return JSON.stringify(rest,(k,v)=>v&&v.constructor===Object?Object.fromEntries(Object.entries(v).sort()):v)};
function status(t){syncState=t;const e=$('#sync');if(e)e.textContent=t}
async function sync(first){
  if(!cfg)return;
  if(busy){again=true;return}
  busy=true;status('Synchronisiere …');
  const c=cfg;
  try{
    const g=await gh('/gists/'+c.id,c.token),f=g.files[FILE];
    const remote=clean(await unseal(f.truncated?await(await fetch(f.raw_url)).text():f.content,c.pass));
    if(cfg!==c)return;
    const before=canon(S);
    S=merge(S,remote,first);store();
    if(canon(S)!==canon(remote))await gh('/gists/'+c.id,c.token,'PATCH',{files:{[FILE]:{content:await seal({...S,pin:''},c.pass)}}});
    status('Zuletzt synchronisiert: '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}));
    if(canon(S)!==before&&!document.activeElement?.matches('input,textarea'))render();
  }catch(e){status(e instanceof TypeError?'Keine Verbindung. Wird später nachgeholt.':e.message)}
  finally{busy=false;if(again){again=false;sync()}}
}
async function connect(token,pass){
  if(!token||pass.length<8)throw Error('Schlüssel und Passwort (mind. 8 Zeichen) eingeben');
  const all=await gh('/gists?per_page=100',token);
  let id=all.find(g=>g.files[FILE])?.id;
  if(id){const g=await gh('/gists/'+id,token),f=g.files[FILE];await unseal(f.truncated?await(await fetch(f.raw_url)).text():f.content,pass)}
  else id=(await gh('/gists',token,'POST',{description:'Klarivour Sync (verschlüsselt)',public:false,files:{[FILE]:{content:await seal({...S,pin:''},pass)}}})).id;
  cfg={token,pass,id};localStorage.setItem(SK,JSON.stringify(cfg));
  await sync(true);
}
const queueSync=()=>{if(cfg){clearTimeout(syncTimer);syncTimer=setTimeout(sync,1500)}};
document.addEventListener('visibilitychange',()=>{if(cfg)sync()});
window.addEventListener('online',()=>sync());
