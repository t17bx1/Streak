/* Sternen-Shop, Freischaltbares und der Willkommensklang */
const UNLOCKS={
  flame:{title:'Flammenfarbe',info:'Für die Flamme in deinem Kreis',list:[['orange','Feuer',0,'#ff6a2b'],['blue','Eisfeuer',40,'#2f9bff'],['purple','Magie',80,'#9b5cff'],['green','Giftgrün',120,'#22c55e'],['pink','Neonpink',160,'#ff3d9a'],['gold','Goldfeuer',300,'#f5b301']]},
  buddy:{title:'Begleiter',info:'Dreht seine Runden um deinen Kreis',list:[['','Keiner',0,'–'],['dog','Hund',60,'🐶'],['cat','Katze',60,'🐱'],['fox','Fuchs',120,'🦊'],['rocket','Rakete',200,'🚀'],['dragon','Drache',400,'🐉']]},
  bg:{title:'Hintergrund',info:'Für die ganze App',list:[['none','Schlicht',0,'⬛'],['stars','Sternenhimmel',100,'✨'],['aurora','Polarlicht',180,'🌌'],['mountain','Berge bei Nacht',250,'🏔️']]},
  conf:{title:'Konfetti',info:'Wenn du ein Ziel erreichst',list:[['color','Bunt',0,'🎊'],['hearts','Herzen',50,'💜'],['party','Party',90,'🥳'],['stars','Sternenregen',150,'🌟']]}
};
const itemKey=(c,id)=>`item:${c}:${id}`,owned=(c,id,price)=>!price||itemKey(c,id) in S.spent;
const chosen=c=>UNLOCKS[c].list.find(i=>i[0]===S.opt[c])||UNLOCKS[c].list[0];
const buddy=()=>S.opt.buddy?`<span class="buddy" aria-hidden="true"><span>${chosen('buddy')[3]}</span></span>`:'';
function nextUnlock(){
  const have=balance(),open=Object.entries(UNLOCKS).flatMap(([c,g])=>g.list.filter(i=>!owned(c,i[0],i[2])).map(i=>[c,...i])).sort((a,b)=>a[3]-b[3]);
  if(!open.length)return'Alles freigeschaltet. Stark!';
  const[c,,name,price]=open[0];
  return have>=price?`Du kannst dir jetzt „${name}“ (${UNLOCKS[c].title}) holen.`:`Noch ${price-have} ⭐ bis „${name}“ (${UNLOCKS[c].title}).`;
}
const shopCards=()=>Object.entries(UNLOCKS).map(([c,g])=>card(g.title,`<p class="muted">${g.info}</p><div class="items">${g.list.map(([id,name,price,look])=>{
  const have=owned(c,id,price),on=S.opt[c]===id;
  return `<button class="item-${c}${on?' on':''}${have?'':' shut'}" data-a="buy" data-v="${c}|${id}"><i ${c==='flame'?`style="--c:${look}"`:''}>${c==='flame'?'🔥':look}</i><b>${name}</b><small>${on?'Aktiv':have?'Benutzen':'⭐ '+price}</small></button>`}).join('')}</div>`)).join('');
function buy(v){
  const[c,id]=v.split('|'),[,name,price]=UNLOCKS[c].list.find(i=>i[0]===id);
  if(!owned(c,id,price)){
    if(balance()<price){SFX.wrong();return toast(`Noch ${price-balance()} ⭐ bis „${name}“`)}
    if(!confirm(`„${name}“ für ${price} Sterne freischalten?`))return;
    S.spent[itemKey(c,id)]=price;S.opt[c]=id;SFX.rank();confetti();
  }else SFX.select();
  S.opt[c]=id;touch();save();render();shop();
}
/* Aussehen anwenden */
function applyLook(){
  const d=document.documentElement.dataset;d.flame=S.opt.flame;d.bg=S.opt.bg;
  if(!$('#bgfx'))document.body.insertAdjacentHTML('afterbegin','<div id="bgfx" aria-hidden="true"><i></i><i></i></div>');
}
/* Willkommensklang: einmal, beim ersten Betreten (rund 4 Sekunden) */
function swell(f,delay,dur,vol){
  if(!S.sound)return;tone(f,.001,0);
  try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+.02+delay;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+dur*.4);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur+.05)}catch(e){}
}
SFX.intro=()=>{
  [131,196,262,330].forEach((f,i)=>swell(f,i*.12,3.6,.07));
  [392,494,587,659,784].forEach((f,i)=>mallet(f,.5+i*.22,.04,.7));
  noise(900,1.5,.07,.4,4200,1.2);
  [523,659,784].forEach(f=>bell(f,1.75,.022,2.4));bell(1047,1.95,.018,2.2);
};
function introOnce(){
  try{if(localStorage.getItem('klar-intro'))return false;localStorage.setItem('klar-intro','1')}catch(e){}
  SFX.intro();return true;
}
Object.assign(A,{buy});
Object.assign(SOUND,{buy:''});
