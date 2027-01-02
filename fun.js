/* Spaß: Familie, Rang-Momente, perfekter Tag, eigene Belohnungen */

/* ---------- Familie: pro Tag der Serie ein Mitglied ---------- */
const rnd=(seed)=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%2147483000,7)+1;
const SKIN=['#5eead4','#8b7bff','#ff7ac3','#fbbf24','#fb7a3c','#38bdf8','#a3e635','#f87171','#c084fc','#e8e6f5'];
const HATS={
  none:'',
  cap:'<path d="M19 17q11-14 22 0z" fill="#ef4444"/><path d="M38 17h10v-3H36z" fill="#ef4444"/>',
  top:'<path d="M22 14V1h16v13h5v3H17v-3z" fill="#111827" stroke="#9ca3af"/><path d="M22 10h16v3H22z" fill="#ef4444"/>',
  crown:'<path d="M20 16l-1-12 6 6 5-8 5 8 6-6-1 12z" fill="#facc15"/>',
  party:'<path d="M22 16L30 0l8 16z" fill="#f472b6"/><circle cx="30" cy="1" r="3" fill="#fde68a"/><path d="M25 10h10" stroke="#fde68a" stroke-width="2"/>',
  beanie:'<path d="M19 18q0-15 11-15t11 15z" fill="#22c55e"/><circle cx="30" cy="3" r="3.5" fill="#bbf7d0"/>',
  cowboy:'<path d="M12 16q18 7 36 0-4-2-10-2l-2-10q-6 4-12 0l-2 10q-6 0-10 2z" fill="#a16207"/>',
  chef:'<path d="M22 17V9q-8-2-4-7 4-3 7 1 5-6 10 0 3-4 7-1 4 5-4 7v8z" fill="#fff"/>',
  wizard:'<path d="M18 17L33-2l1 9 8 10z" fill="#4f46e5"/><path d="M15 17h30" stroke="#4f46e5" stroke-width="3"/><circle cx="31" cy="8" r="2" fill="#fde047"/>',
  viking:'<path d="M20 17q0-13 10-13t10 13z" fill="#94a3b8"/><path d="M21 11q-10 0-9-10 3 6 11 5zM39 11q10 0 9-10-3 6-11 5z" fill="#fef3c7"/>',
  phones:'<path d="M18 22q0-18 12-18t12 18" fill="none" stroke="#e5e7eb" stroke-width="3"/><rect x="15" y="19" width="6" height="11" rx="3" fill="#f43f5e"/><rect x="39" y="19" width="6" height="11" rx="3" fill="#f43f5e"/>',
  prop:'<path d="M20 17q10-13 20 0z" fill="#3b82f6"/><path d="M30 9V4" stroke="#fde047" stroke-width="2"/><path d="M21 3q4-3 9 1 5-4 9-1-4 4-9 1-5 3-9-1z" fill="#ef4444"/>',
  sombrero:'<ellipse cx="30" cy="15" rx="22" ry="4" fill="#f59e0b"/><path d="M22 15q1-14 8-14t8 14z" fill="#f59e0b"/><path d="M23 11h14" stroke="#16a34a" stroke-width="3"/>'};
const ITEMS={
  none:'',none2:'',none3:'',
  balloon:'<path d="M47 52q6-10 5-22" fill="none" stroke="#cbd5e1"/><ellipse cx="52" cy="22" rx="7" ry="9" fill="#f43f5e"/>',
  weight:'<path d="M42 52h14" stroke="#e5e7eb" stroke-width="3"/><path d="M43 46v12M55 46v12" stroke="#94a3b8" stroke-width="5"/>',
  gloves:'<circle cx="13" cy="52" r="6" fill="#dc2626"/><circle cx="47" cy="52" r="6" fill="#dc2626"/>',
  flower:'<path d="M47 52V40" stroke="#22c55e" stroke-width="2"/><circle cx="47" cy="38" r="5" fill="#f9a8d4"/><circle cx="47" cy="38" r="2" fill="#fde047"/>',
  book:'<path d="M40 48h16v11H40z" fill="#38bdf8"/><path d="M48 48v11" stroke="#fff"/>'};
const NAMES=['Onkel Bernd','Tante Uschi','Opa Kurt','Baby Bo','Cousin Kevin','Schwester Mia','Bruder Ben','Oma Gerda','Großonkel Horst','Cousine Lina','Nachbar Uwe','Kumpel Ali','Tante Rosi','Opa Heinz','Neffe Timo','Nichte Ella'];
const SAYS=['Stark, Chef!','Ich bin nur wegen dir hier.','Bleib sauber, ich hab gerade erst ausgepackt.','Gibt es was zu essen?','Mein Hut und ich glauben an dich.','Noch einer mehr, dann wird es eng hier.','Handy weg, wir wollen reden.','Ich erzähle allen von dir.','Liegestütze? Ich zähle mit.','Du schaffst das. Wirklich.'];
function member(seed,i){
  const r=rnd(hash(seed+':'+i)),pick=o=>{const k=Object.keys(o);return o[k[r()*k.length|0]]};r();r();
  const name=NAMES[r()*NAMES.length|0],dog=i%10===9,color=SKIN[r()*SKIN.length|0],hat=pick(HATS),item=pick(ITEMS),mood=r();
  const eyes='<circle cx="26" cy="23" r="1.8" fill="#14121c"/><circle cx="34" cy="23" r="1.8" fill="#14121c"/>';
  if(dog)return{name:'Familienhund',svg:`<svg viewBox="0 -4 60 94"><g stroke="${color}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M16 68h24M18 68v16M38 68v16M16 68l-8-10"/></g><circle cx="42" cy="55" r="12" fill="${color}"/><path d="M33 47l-3 13M51 47l3 13" stroke="${color}" stroke-width="6" stroke-linecap="round"/><circle cx="38" cy="53" r="1.8" fill="#14121c"/><circle cx="46" cy="53" r="1.8" fill="#14121c"/><ellipse cx="42" cy="60" rx="3" ry="2" fill="#14121c"/></svg>`};
  const mouth=mood<.6?'<path d="M25 28q5 5 10 0" fill="none" stroke="#14121c" stroke-width="1.8" stroke-linecap="round"/>':mood<.82?'<path d="M25 28h10q-5 8-10 0z" fill="#14121c"/>':'<circle cx="30" cy="30" r="2.5" fill="#14121c"/>';
  const baby=name.startsWith('Baby');
  return{name,small:baby||/Neffe|Nichte/.test(name),svg:`<svg viewBox="0 -4 60 94"><g stroke="${color}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M30 36v28M30 43L15 53M30 43l15 10M30 64L20 84M30 64l10 20"/></g><circle cx="30" cy="24" r="13" fill="${color}"/>${eyes}${mouth}${hat}${item}</svg>`};
}
const familySeed=h=>h.id+':'+(h.history.length+misses(h));
function family(h){
  const n=days(h),from=Math.max(0,n-60),list=[...Array(n-from)].map((_,i)=>[from+i,member(familySeed(h),from+i)]);
  return `<section class="card family"><div class="bhead"><h2>Deine Familie</h2><span>${n}</span></div>${n?`<div class="clan">${list.map(([i,m])=>`<button class="kin${m.small?' small':''}" data-a="kin" data-v="${i}" style="--d:${(i%7)*.23}s" aria-label="${m.name}, Tag ${i+1}">${m.svg}</button>`).join('')}</div>${from?`<p class="muted center">+ ${from} weitere im Hintergrund</p>`:''}<p class="muted center" id="say">Jeder saubere Tag bringt jemanden dazu. Tipp sie an.</p>`:'<p class="muted center">Noch ist es leer hier. Morgen zieht der Erste ein.</p>'}</section>`;
}
/* Rückschlag: ein Wirbelsturm fegt die Familie weg */
function blowAway(seed,n){
  if(!n||S.opt.calm)return;
  const count=Math.min(n,24),el=fx(`<div class="storm">🌪️</div><div class="crowd">${[...Array(count)].map((_,i)=>{const x=(i%6)*16+6,y=Math.floor(i/6)*17;return `<span style="left:${x}%;bottom:${y}%;--d:${.35+(i%6)*.16}s;--tx:${40+Math.random()*90}vw;--ty:${-30-Math.random()*70}vh;--r:${(Math.random()<.5?-1:1)*(540+Math.random()*900)}deg">${member(seed,n-count+i).svg}</span>`}).join('')}</div><h1>Die Familie ist weggeweht.</h1><p>Sie kommt wieder. Tag für Tag.</p>`,'fling');
  SFX.fling();setTimeout(()=>el.remove(),3000);
}

/* ---------- Vollbild-Momente ---------- */
function fx(html,cls){
  document.querySelector('.fx')?.remove();
  const el=document.createElement('div');el.className='fx '+cls;el.innerHTML=html;document.body.append(el);
  el.addEventListener('click',()=>el.remove());return el;
}
function rankMoment(r){
  fx(`<div class="rays" style="--c:${r[2]}"></div>${emblem(r,true,'huge')}<small>Neuer Rang</small><h1>${r[1]}</h1><p>${r[0]} ${r[0]===1?'Tag':'Tage'} durchgezogen.</p><em>Zum Fortfahren antippen</em>`,'win');party('rank');
}
function checkRank(){
  if(locked||!$('#layer').hidden||document.hidden||!S.habits.length||document.querySelector('.fx'))return;
  const h=main(),r=rankOf(best(h));
  if(r&&r[0]>S.seen){S.seen=r[0];save();rankMoment(r)}
}
/* Alles für heute erledigt: einmal pro Tag feiern, +10 Punkte */
function checkPerfect(){
  const t=dk();if(jDate!==t||S.claimed['perfect:'+t])return;
  const d=day(t),hs=J().habits,total=hs.length+d.goals.length;
  if(!total||!hs.every(h=>d.done[h.id])||!d.goals.every(g=>g.done)||(S.opt.task&&!d.done.daily))return;
  S.claimed['perfect:'+t]=10;save();
  fx(`<div class="rays" style="--c:#2dd4bf"></div><div class="bigcheck">✓</div><h1>Alles erledigt</h1><p>Perfekter Tag · +10 ⭐</p><em>Zum Fortfahren antippen</em>`,'win');party('rank');
}

/* ---------- Eigene Belohnungen ---------- */
const spent=()=>Object.values(S.spent).reduce((a,b)=>a+b,0),balance=()=>points()-spent();
const starBtn=n=>`<button class="stars" data-a="shop" aria-label="${n} Sterne, Belohnungen ansehen">⭐ ${n} ›</button>`;
const rewardRow=(r,have,del)=>`<div class="chal reward${have>=r.cost?' done':''}"><div><b>${esc(r.name)}</b><small>${Math.min(have,r.cost)} / ${r.cost} ⭐</small><div class="bar"><i style="width:${Math.max(0,Math.min(100,have/r.cost*100))}%"></i></div></div>${btn('redeem','Einlösen','claim'+(have>=r.cost?'':' short'),r.id)}${del?`<button class="mini" data-a="delreward" data-v="${r.id}" aria-label="${esc(r.name)} löschen">✕</button>`:''}</div>`;
function shop(){
  const have=balance(),pts=points();
  layer(`<h1>Sternen-Shop</h1><div class="starbig">⭐ ${have}</div><p class="muted center">${nextUnlock()}</p>
  ${shopCards()}
  ${card('Deine Belohnungen',S.rewards.length?S.rewards.map(r=>rewardRow(r,have)).join(''):'<p class="muted">Noch keine. Leg bei „Erfolge“ unter „Eigene Belohnung“ fest, was du dir gönnen willst.</p>')}
  ${card('Farbthemen',`<p class="muted">Schalten sich frei, je mehr Sterne du insgesamt gesammelt hast (${pts}). Sie kosten nichts.</p><div class="themes">${THEMES.map(([id,n,need,c])=>`<button class="${S.opt.theme===id?'on':''}" data-a="shoptheme" data-v="${id}" style="--c:${c}"><i>${pts<need?'🔒':''}</i>${n}<small>${pts<need?need+' ⭐':S.opt.theme===id?'Aktiv':'Frei'}</small></button>`).join('')}</div>`)}
  ${btn('close','Fertig','pri')}`);
}
function rewardsCard(){
  const have=balance();
  return card('',`<div class="bhead"><h2>Deine Belohnungen</h2>${starBtn(have)}</div><p class="muted">Sterne gibt es für Challenges und perfekte Tage.</p>${S.rewards.map(r=>rewardRow(r,have,true)).join('')}<details class="addr"><summary>+ Eigene Belohnung</summary><input id="rname" placeholder="z. B. neues Gym-Shirt" aria-label="Name der Belohnung"><input id="rcost" type="number" inputmode="numeric" min="10" placeholder="Preis in Sternen, z. B. 600" aria-label="Preis in Sternen">${btn('addreward','Hinzufügen','pri')}</details>`,'rewards');
}

Object.assign(A,{
kin:v=>{const h=find(opened),m=member(familySeed(h),+v),b=document.querySelector(`.kin[data-v="${v}"]`);b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');$('#say').innerHTML=`<b>${m.name}</b> (Tag ${+v+1}): „${SAYS[(+v+Math.random()*SAYS.length|0)%SAYS.length]}“`},
addreward:()=>{const name=$('#rname').value.trim(),cost=Math.round(num($('#rcost').value));if(!name||cost<10)return toast('Name und mindestens 10 Sterne');S.rewards.push({id:uid(),name,cost});touch();save()},
delreward:v=>{if(confirm('Belohnung löschen?')){S.rewards=S.rewards.filter(r=>r.id!==v);touch();save()}},
redeem:v=>{const r=S.rewards.find(r=>r.id===v);if(!r)return;if(balance()<r.cost)return toast(`Dir fehlen noch ${r.cost-balance()} Sterne`);if(!confirm(`„${r.name}“ für ${r.cost} Sterne einlösen?`))return;S.spent[uid()]=r.cost;save();if(!$('#layer').hidden)shop();
  fx(`<div class="rays" style="--c:#fbbf24"></div><div class="bigcheck">🎁</div><small>Verdient</small><h1>${esc(r.name)}</h1><p>Gönn sie dir. Du hast sie dir erarbeitet.</p><em>Zum Fortfahren antippen</em>`,'win');party('rank')},
showrank:v=>{const r=RANKS.find(r=>r[0]===+v);if(r)rankMoment(r)}});
rerender.push('addreward','delreward','redeem');
Object.assign(SOUND,{kin:'kin',addreward:'save',delreward:'remove',redeem:'',showrank:''});
for(const a of ['jhabit','jgoal']){const old=A[a];A[a]=v=>{old(v);checkPerfect()}}
setInterval(checkRank,1200);
