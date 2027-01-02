/* Aufgabe des Tages, Wochen-Challenges, gesparte Zeit und Feed */
const TASKS=['Mach jemandem ein ehrliches Kompliment','Räum dein Zimmer 10 Minuten auf','Tu jemandem einen Gefallen, ohne gefragt zu werden','Schreib einem Freund, den du länger nicht gehört hast','Bleib 30 Minuten am Stück ohne Handy','Geh 15 Minuten spazieren, ohne Kopfhörer','Sag heute jemandem Danke','Lies 10 Seiten in einem Buch','Lern 5 neue Wörter in einer Sprache deiner Wahl','Koch dir selbst eine gute Mahlzeit','Trink heute 2 Liter Wasser','Mach 30 saubere Liegestütze über den Tag','Dehn dich 10 Minuten','Fang ein Gespräch mit jemandem an, mit dem du selten redest','Miste 5 Dinge aus, die du nicht brauchst','Schreib deine 3 wichtigsten Ziele auf Papier','Ruf jemanden aus der Familie an','Nimm die Treppe statt den Aufzug','Iss heute ein Stück Obst oder Gemüse extra','Leg dein Handy eine Stunde vor dem Schlafen weg','Erledige eine Sache, die du schon lange aufschiebst','Halte jemandem die Tür auf oder biete Hilfe an','Mach dein Bett richtig ordentlich','Hör jemandem zu, ohne zu unterbrechen','Putz eine Sache, die sonst keiner putzt','Plane den morgigen Tag in 3 Punkten','Geh 20 Minuten an die frische Luft','Probier etwas, das du noch nie gemacht hast','Sortiere deine Fotos 10 Minuten','Sag höflich Nein zu einer Sache, die dir nicht guttut','Mach eine Minute Plank','Schreib auf, worauf du diese Woche stolz bist','Verbring Zeit mit jemandem, ohne aufs Handy zu schauen','Lösch 3 Apps oder Konten, die nur Zeit fressen','Erzähl jemandem etwas Positives von deinem Tag','Steh beim ersten Wecker auf','Lies 5 Minuten laut vor','Bring etwas, das dir wichtig ist, einen kleinen Schritt weiter','Bring den Müll raus, bevor jemand fragt','Lächle 3 Leute an','Zeichne, bau oder bastle 15 Minuten etwas','Pack deine Sachen schon am Abend für morgen','Kalt abduschen für 30 Sekunden','Schreib eine nette Nachricht an jemanden, den du schätzt','Sitz 5 Minuten still und atme ruhig','Frag jemanden, wie es ihm wirklich geht','Räum deinen Schreibtisch leer','Lern 15 Minuten etwas, das dich neugierig macht','Trink direkt nach dem Aufstehen ein Glas Wasser','Hör ein ganzes Lied, ohne nebenbei etwas zu tun','Mach ein Foto von etwas Schönem','Öffne das Fenster und atme 2 Minuten frische Luft','Schreib 3 Dinge auf, für die du dankbar bist','Iss eine Mahlzeit ganz ohne Bildschirm','Wirf oder verschenk eine Sache, die nur rumliegt','Mach 20 Kniebeugen','Leg dir für morgen Kleidung zurecht','Mach jemandem eine kleine Freude','Schau 5 Minuten in den Himmel','Beantworte eine Nachricht, die du aufgeschoben hast'];
const dayNo=k=>Math.floor(Date.parse(k+'T12:00Z')/DAY);
const skips=()=>{try{return JSON.parse(localStorage.getItem('klar-task'))||{}}catch(e){return{}}};
const taskFor=k=>TASKS[(dayNo(k)*23+(skips()[k]||0))%TASKS.length];

/* Gesparte Zeit: volle saubere Tage aller Serien mal Minuten pro Tag */
function savedMinutes(){const h=main();return h?h.mode==='daily'?Object.values(h.checks).filter(v=>v===1).length*S.opt.perDay:(h.history.reduce((a,e)=>a+Math.floor(e.ms/DAY),0)+days(h))*S.opt.perDay:0}
const duration=m=>m<60?m+' Min':Math.floor(m/60)+' Std'+(m%60?' '+m%60+' Min':'');

/* Woche von Montag bis heute */
function weekKeys(){const t=dk(),back=(new Date(t+'T12:00').getDay()+6)%7;return [...Array(back+1)].map((_,i)=>shift(t,i-back))}
const inWeek=(keys,at)=>keys.includes(dk(at));
const POOL=[
  ['closed','Tagesabschluss',4,40,'An 4 Tagen eintragen, wie dein Tag war',k=>k.filter(d=>J().days[d]?.closed).length],
  ['habits','Macher',20,40,'20 Gewohnheiten abhaken',k=>k.reduce((a,d)=>a+J().habits.filter(h=>J().days[d]?.done[h.id]).length,0)],
  ['tasks','Aufgabenjäger',4,50,'4 Tagesaufgaben erledigen',k=>k.filter(d=>J().days[d]?.done.daily).length],
  ['pledge','Wort halten',5,30,'5 Mal dein Versprechen geben',k=>k.filter(d=>S.pledges[d]).length],
  ['goals','Zielstrebig',6,40,'6 Tagesziele erledigen',k=>k.reduce((a,d)=>a+(J().days[d]?.goals.filter(g=>g.done).length||0),0)],
  ['thanks','Dankbar',3,30,'An 3 Tagen Dankbarkeit aufschreiben',k=>k.filter(d=>J().days[d]?.thanks.some(x=>x.trim())).length],
  ['clean','Saubere Woche',7,70,'Alle 7 Tage ohne Rückschlag',k=>{const h=main();if(!h)return 0;if(h.mode==='daily')return k.filter(d=>h.checks[d]===1).length;const bad=new Set(h.history.map(e=>dk(e.at))),from=dk(h.history[0]?h.history[0].at-h.history[0].ms:h.start);return k.filter(d=>d>=from&&!bad.has(d)).length}],
  ['good','Rückblick',3,30,'3 Mal „Was lief gut?“ ausfüllen',k=>k.filter(d=>J().days[d]?.good.trim()).length]];
function challenges(){
  const keys=weekKeys(),week=keys[0],n=Math.floor(dayNo(week)/7);
  return [0,3,5].map(o=>POOL[(n*3+o)%POOL.length]).map(([id,name,goal,pts,text,count])=>{const have=Math.min(goal,count(keys)),key=week+':'+id;return{key,name,goal,pts,text,have,done:have>=goal,claimed:key in S.claimed}});
}
const points=()=>Object.values(S.claimed).reduce((a,b)=>a+b,0);
const THEMES=[['violet','Violett',0,'#a855f7'],['ocean','Ozean',100,'#38a5f8'],['emerald','Smaragd',250,'#22c58b'],['ember','Glut',500,'#ff7a45'],['gold','Gold',1000,'#e0a526'],['galaxy','Galaxie',2000,'#b794ff']];

const LINES=['Du musst nicht perfekt sein, nur heute dranbleiben.','Ein Drang dauert Minuten. Deine Ziele dauern länger.','Jedes Nein jetzt ist ein Ja zu dir.','Langeweile ist kein Befehl.','Kleine Schritte zählen auch dann, wenn keiner zusieht.','Der schwerste Teil ist oft nur das Aufstehen.','Ein Rückschlag löscht nicht, was du gelernt hast.','Disziplin ist Übung, kein Talent.','Heute Abend wirst du froh sein, stark geblieben zu sein.','Wenn es im Kopf eng wird, wechsel den Raum.'];
function feed(){
  const h=main(),d=h?days(h):0,t=dk(),out=[],open=challenges().filter(c=>c.done&&!c.claimed);
  if(open.length)out.push(['🎁',open.length===1?'Eine Belohnung wartet':open.length+' Belohnungen warten','Bei Erfolge abholen','wins']);
  if(h&&RANKS.some(r=>r[0]===d))out.push(['🛡️','Neuer Rang: '+rankOf(d)[1],'Heute erreicht','wins']);
  else if(nextRank(d)&&nextRank(d)[0]-d<=2)out.push(['⏳','Bald: '+nextRank(d)[1],'Noch '+(nextRank(d)[0]-d===1?'1 Tag':'2 Tage'),'wins']);
  const y=J().days[shift(t,-1)],hs=J().habits;
  if(y&&hs.length){const n=hs.filter(x=>y.done[x.id]).length;if(n)out.push(['✅',`Gestern ${n} von ${hs.length} Gewohnheiten`,n===hs.length?'Alles geschafft. Gut gemacht.':'Heute geht noch mehr.','journal'])}
  const waves=S.sos.filter(e=>Date.now()-e.at<7*DAY).length;
  if(waves)out.push(['🌊',waves===1?'1 Welle überstanden':waves+' Wellen überstanden','In den letzten 7 Tagen','stats']);
  const min=S.opt.saved&&timeGoal(main())?savedMinutes():0;if(min>=60)out.push(['⌛',duration(min)+' gespart','Zeit, die jetzt dir gehört','home']);
  out.push(['💬',LINES[dayNo(t)%LINES.length],'Gedanke des Tages','home']);
  return out.slice(0,4);
}
