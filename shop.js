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
/* Willkommensklang: Zeiten passen zu showcase() – Ring füllt sich in DIAL Sekunden, Figuren ploppen bei .3+i*.22 */
SFX.intro=()=>{
  if(!S.sound)return;tone(1,.001,0);
  try{
    const t0=ac.currentTime+.02,out=ac.createDynamicsCompressor(),echo=ac.createDelay(1),fb=ac.createGain(),wet=ac.createGain();
    out.connect(ac.destination);echo.delayTime.value=.19;fb.gain.value=.34;wet.gain.value=.3;echo.connect(fb);fb.connect(echo);echo.connect(wet);wet.connect(out);
    const voice=(f,at,dur,vol,{type='sine',to=0,attack=.006,space=false,detune=0}={})=>{
      const o=ac.createOscillator(),g=ac.createGain(),t=t0+at;o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=detune;if(to)o.frequency.exponentialRampToValueAtTime(to,t+Math.min(dur,.4));
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(out);if(space)g.connect(echo);o.start(t);o.stop(t+dur+.05)};
    const air=(at,dur,from,to,vol,peak)=>{
      const n=Math.ceil(ac.sampleRate*dur),buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
      const s=ac.createBufferSource(),fi=ac.createBiquadFilter(),g=ac.createGain(),t=t0+at;s.buffer=buf;fi.type='bandpass';fi.Q.value=1.1;fi.frequency.setValueAtTime(from,t);fi.frequency.exponentialRampToValueAtTime(to,t+dur);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*peak);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fi);fi.connect(g);g.connect(out);s.start(t)};
    const end=DIAL/1000;
    /* Start: weicher tiefer Impuls, dann steigende Luft und Fläche, während der Ring läuft */
    voice(130,0,.7,.22,{to:52});
    air(0,end,250,5200,.09,.96);
    [146.83,220,293.66].forEach((f,i)=>voice(f,0,end+.25,.035,{type:'triangle',attack:end*.9,detune:i*4-4}));
    /* ein leiser Tick für jeden Tag, den die Zahl hochzählt */
    for(let n=2;n<30;n++)voice(900+n*38,end*(n-1.5)/29,.028,.028+n*.0009);
    /* jede Figur bekommt einen Ton, sobald sie auftaucht */
    [293.66,369.99,440,493.88,587.33,659.25,739.99].forEach((f,i)=>{const at=.4+i*.22;voice(f,at,.32,.11,{space:true});voice(f*2,at,.12,.035)});
    /* 30 Tage: Treffer mit Bass, breitem Akkord und Glitzern */
    voice(110,end,.9,.34,{to:46});air(end,.5,5000,1500,.08,.04);
    [293.66,369.99,440,554.37,659.25,880].forEach((f,i)=>[-7,7].forEach(c=>voice(f,end+i*.018,2.1,.04,{type:i<3?'triangle':'sine',detune:c,space:true})));
    [1174.66,1479.98,1760,2349.32].forEach((f,i)=>voice(f,end+.22+i*.09,.6,.028,{space:true}));
  }catch(e){}
};
function introOnce(){
  try{if(localStorage.getItem('klar-intro'))return false;localStorage.setItem('klar-intro','1')}catch(e){}
  SFX.intro();return true;
}
/* Willkommen noch einmal ansehen und anhören (Einstellungen) */
const replay=()=>{layer(`<div class="center"><h1>Werde klar.</h1></div>${showcase()}${btn('close','Schließen','ghost')}`);SFX.intro()};
Object.assign(A,{buy,replay});
Object.assign(SOUND,{buy:'',replay:''});
