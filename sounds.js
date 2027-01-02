/* Klang-Werkzeuge: v = ein Ton, air = gefiltertes Rauschen. echo: 0..1 = Anteil Hall */
const buses=new WeakMap();
function bus(ac){
  let b=buses.get(ac);if(b)return b;
  const out=ac.createDynamicsCompressor(),m=ac.createGain(),d=ac.createDelay(1),fb=ac.createGain(),wet=ac.createGain();
  m.gain.value=1.5;out.connect(m);m.connect(ac.destination);d.delayTime.value=.17;fb.gain.value=.3;wet.gain.value=.3;d.connect(fb);fb.connect(d);d.connect(wet);wet.connect(out);
  buses.set(ac,b={out,d});return b;
}
function kit(ac,t0){
  const{out,d}=bus(ac);
  const env=(g,t,dur,vol,att)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur)};
  const v=(f,at,dur,vol,{type='sine',to=0,glide=0,att=.005,echo=0,det=0,lp=0}={})=>{
    const o=ac.createOscillator(),g=ac.createGain(),t=t0+at;o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;
    if(to)o.frequency.exponentialRampToValueAtTime(to,t+(glide||dur));env(g,t,dur,vol,att);
    if(lp){const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.value=lp;o.connect(q);q.connect(g)}else o.connect(g);
    g.connect(out);if(echo){const s=ac.createGain();s.gain.value=echo;g.connect(s);s.connect(d)}o.start(t);o.stop(t+dur+.05)};
  const air=(at,dur,from,to,vol,{peak=.1,q=1.2,type='bandpass'}={})=>{
    const n=Math.ceil(ac.sampleRate*dur),b=ac.createBuffer(1,n,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=t0+at;s.buffer=b;f.type=type;f.Q.value=q;
    f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+dur);env(g,t,dur,vol,Math.max(.002,dur*peak));s.connect(f);f.connect(g);g.connect(out);s.start(t)};
  return{v,air};
}
const PENTA=[587.33,659.25,739.99,880,987.77,1174.66];
const pick=l=>l[Math.random()*l.length|0];
let row=0,rowAt=0;
/* [Kennung, Name, wo in der App, Klang] */
const SOUNDS=[
['intro','Willkommen','Beim ersten Betreten (schon in der App)',({v,air})=>{const end=3;
  v(130,0,.7,.22,{to:52,glide:.4});air(0,end,250,5200,.09,{peak:.96});[146.83,220,293.66].forEach((f,i)=>v(f,0,end+.25,.035,{type:'triangle',att:end*.9,det:i*4-4}));
  for(let n=2;n<30;n++)v(900+n*38,end*(n-1.5)/29,.028,.028+n*.0009);
  [293.66,369.99,440,493.88,587.33,659.25,739.99].forEach((f,i)=>{const at=.4+i*.22;v(f,at,.32,.11,{echo:1});v(f*2,at,.12,.035)});
  v(110,end,.9,.34,{to:46,glide:.4});air(end,.5,5000,1500,.08,{peak:.04});
  [293.66,369.99,440,554.37,659.25,880].forEach((f,i)=>[-7,7].forEach(c=>v(f,end+i*.018,2.1,.04,{type:i<3?'triangle':'sine',det:c,echo:1})));
  [1174.66,1479.98,1760,2349.32].forEach((f,i)=>v(f,end+.22+i*.09,.6,.028,{echo:1}))}],
['tap','Antippen','Normale Knöpfe',({v,air})=>{v(420,0,.07,.16,{to:260,glide:.05});air(0,.015,3800,3000,.12)}],
['tab','Seite wechseln','Leiste unten und Reiter im Journal',({v,air})=>{air(0,.12,700,2600,.07,{peak:.5});v(392,.02,.11,.11,{to:587.33,glide:.08})}],
['select','Auswählen','Ziele, Farben, Antworten antippen',({v})=>{v(739.99,0,.13,.12,{echo:.4});v(1479.98,0,.05,.035)}],
['switch','Schalter','Töne und andere Schalter umlegen',({v,air})=>{air(0,.018,2400,2400,.25,{q:3});v(330,0,.05,.12);v(660,.065,.09,.12)}],
['flip','Blättern','Datum, Monat und Zeitraum wechseln',({v,air})=>{air(0,.16,1200,4200,.11,{peak:.6,q:.9});v(520,.1,.05,.05)}],
['step','Weiter','Nächster Schritt bei der Einrichtung',({v})=>{v(440,0,.14,.13,{echo:.3});v(659.25,.075,.22,.13,{echo:.5});v(1318.5,.075,.08,.025)}],
['stepback','Zurück','Einen Schritt zurück',({v})=>{v(554.37,0,.12,.11);v(369.99,.07,.18,.11,{echo:.25})}],
['key','Code-Taste','Zahlen beim Code eingeben',({v,air})=>{air(0,.012,4200,3200,.35,{q:.8});v(1050,0,.035,.1,{to:760,glide:.03});v(210,0,.05,.12)}],
['erase','Ziffer löschen','Löschen-Taste beim Code',({v,air})=>{air(0,.012,2600,1800,.28,{q:.8});v(700,0,.06,.11,{to:420,glide:.05})}],
['unlock','Entsperrt','Richtiger Code oder Passwort',({v,air})=>{v(98,0,.35,.25,{to:65,glide:.25});air(0,.3,800,5000,.07,{peak:.7});[440,554.37,659.25,880].forEach((f,i)=>v(f,.07+i*.055,.5,.09,{echo:.7}))}],
['wrong','Falsch','Falscher Code oder fehlende Eingabe',({v})=>{[0,.13].forEach(at=>{v(155.56,at,.1,.17,{type:'triangle',lp:900});v(164.81,at,.1,.12,{type:'triangle',lp:900})})}],
['check','Abhaken','Etwas erledigt (jeder Haken klingt höher)',({v,air})=>{const d=J().days[jDate],n=d?Object.keys(d.done).length+d.goals.filter(g=>g.done).length:1,f=PENTA[(Math.max(1,n)-1)%PENTA.length];air(0,.015,3000,3000,.05,{q:2});v(f*.5,0,.08,.05,{to:f,glide:.05});v(f,.04,.28,.07,{echo:.4});v(f*2,.04,.1,.012)}],
['uncheck','Haken entfernen','Erledigtes wieder zurücknehmen',({v})=>{v(392,0,.1,.05,{to:246.94,glide:.08})}],
['grab','Anfassen','Eintrag zum Verschieben festhalten',({v,air})=>{v(180,0,.1,.18,{to:360,glide:.08});air(0,.05,900,1800,.06,{peak:.5})}],
['drop','Ablegen','Verschobenen Eintrag loslassen',({v,air})=>{v(240,0,.14,.28,{to:80,glide:.1});air(0,.04,1500,600,.14)}],
['remove','Löschen','Eintrag entfernen',({v,air})=>{air(0,.25,3500,300,.15,{peak:.08,q:.8});v(330,0,.22,.1,{to:82,glide:.22,type:'triangle'})}],
['open','Öffnen','Fenster geht auf',({v,air})=>{air(0,.18,400,2400,.08,{peak:.65});v(293.66,.02,.18,.08,{att:.04});v(440,.08,.22,.08,{att:.03,echo:.3})}],
['close','Schließen','Fenster geht zu',({v,air})=>{air(0,.14,2200,350,.08,{peak:.15});v(440,0,.1,.08);v(293.66,.06,.14,.08)}],
['save','Gespeichert','Ziel, Grund oder Plan speichern',({v})=>{v(587.33,0,.25,.12,{echo:.4});v(880,.09,.45,.12,{echo:.7});v(146.83,.09,.25,.1)}],
['sparkle','Shop','Sternen-Shop und Farbthemen',({v,air})=>{air(0,.35,5000,9000,.04,{peak:.4,q:2});[1174.66,1567.98,1975.53,2637].forEach((f,i)=>v(f,i*.055,.28,.055,{echo:.8}))}],
['calm','Notfall','Notfall-Knopf: beruhigend',({v,air})=>{[110,164.81,220,277.18].forEach((f,i)=>v(f,i*.12,3,.075-i*.008,{att:.9,det:i%2?5:-5}));air(0,2.8,250,700,.035,{peak:.5,q:.7})}],
['dice','Zufall','Zufällige Idee ziehen',({v,air})=>{[0,.06,.13,.22,.33].forEach((at,i)=>{air(at,.025,1400+i*250,1200,.18,{q:3});v(300+i*70,at,.04,.07)});const f=pick(PENTA);v(f,.46,.4,.15,{echo:.7});v(f*1.5,.46,.25,.05,{echo:.5})}],
['win','Geschafft','Erfolg: Versprechen, Challenge, Notfall überstanden',({v,air})=>{v(130.81,0,.4,.2,{to:65,glide:.2});[523.25,659.25,783.99,1046.5].forEach((f,i)=>{v(f,i*.07,.35,.11,{echo:.6});v(f*2,i*.07,.1,.025)});[523.25,659.25,783.99].forEach(f=>v(f,.3,.8,.05,{type:'triangle',echo:.5}));air(.28,.4,6000,9000,.035,{peak:.2})}],
['rank','Neuer Rang','Neuer Rang oder Belohnung (das Größte)',({v,air})=>{air(0,.55,300,6000,.1,{peak:.95});[196,246.94,293.66].forEach((f,i)=>v(f,i*.18,.28,.1,{type:'triangle'}));
  v(98,.55,1,.35,{to:49,glide:.5});air(.55,.6,7000,2000,.08,{peak:.04});[392,493.88,587.33,739.99,987.77].forEach((f,i)=>[-6,6].forEach(c=>v(f,.55+i*.02,1.8,.04,{det:c,echo:.8,type:i<2?'triangle':'sine'})));[1567.98,1975.53,2349.32,2959.96].forEach((f,i)=>v(f,.8+i*.1,.5,.028,{echo:1}))}],
['night','Tag beendet','Abends den Tag abschließen',({v})=>{[880,739.99,587.33,440].forEach((f,i)=>v(f,i*.22,.9,.09,{att:.02,echo:.7}));[146.83,220].forEach(f=>v(f,.6,1.8,.06,{att:.5}))}],
['again','Neustart','Nach einem Rückschlag: Mut machen',({v,air})=>{[196,246.94,293.66].forEach(f=>v(f,0,1.2,.065,{type:'triangle',att:.25,lp:1200}));[392,493.88,587.33,783.99].forEach((f,i)=>v(f,.45+i*.17,.6,.09,{echo:.7}));air(.3,.9,500,3000,.03,{peak:.7})}],
['fling','Weggeweht','Die Figuren werden weggeblasen',({v,air})=>{air(0,1.5,200,1800,.3,{peak:.55,q:.8});air(.25,1.2,900,250,.15,{peak:.4,q:3});v(700,.5,.9,.07,{to:150,glide:.9});v(760,.62,.8,.04,{to:170,glide:.8})}],
['kin','Figur antippen','Strichmännchen antippen (jedes Mal anders)',({v})=>{const f=pick([330,392,440,523]);v(f,0,.09,.14,{to:f*1.7,glide:.07});v(f*1.5,.11,.13,.12,{to:f*pick([1.2,2.4]),glide:.1,echo:.3})}],
['scrub','Statistik ziehen','Mit dem Finger über die Journal-Linie fahren',({v,air})=>{v(1250,0,.03,.07);air(0,.008,5000,5000,.08)}]
];

/* Alle Klänge an die App hängen (neue Audio-Ausgabe weckt tone()) */
SOUNDS.forEach(([id,,,fn])=>SFX[id]=()=>{if(!S.sound)return;tone(1,.001,0);try{fn(kit(ac,ac.currentTime+.02))}catch(e){}});
