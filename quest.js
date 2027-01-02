/* Zufall im Notfall: eine Quest gegen Langeweile */
const QUESTS=[
['🗺️','Entdecker','Geh raus und nimm einen Weg, den du noch nie gegangen bist.',900],
['📸','Fotojagd','Fotografiere fünf Dinge in derselben Farbe.',600],
['✈️','Flugmeister','Falte einen Papierflieger und schaffe mit ihm möglichst viele Meter.',300],
['🃏','Kartentrick','Lerne einen Kartentrick und führe ihn jemandem vor.'],
['🪙','Münzprobe','Lass eine Münze über deine Finger wandern. Übe, bis es einmal klappt.',300],
['🎯','Zielwurf','Wirf Papierkugeln in einen Becher. Triff fünfmal in Folge.'],
['👨‍🍳','Küchenchef','Mach aus drei Zutaten, die da sind, etwas Essbares.'],
['🧠','Merkmeister','Lerne die Hauptstädte von zehn Ländern.',600],
['🤹','Jongleur','Übe mit zwei oder drei Socken zu jonglieren.',420],
['🧦','Gleichgewicht','Steh eine Minute auf einem Bein mit geschlossenen Augen. Halte dich in der Nähe von etwas Festem.',60],
['🖊️','Andere Hand','Schreib deinen Namen und einen Satz mit der anderen Hand.'],
['🎨','Blindzeichner','Zeichne etwas in deinem Zimmer, ohne aufs Blatt zu schauen.',180],
['🏗️','Baumeister','Baue einen möglichst hohen Turm aus Karten, Büchern oder Bechern.',600],
['🗣️','Zungenbrecher','Sag „Fischers Fritz fischt frische Fische“ fünfmal schnell und fehlerfrei.'],
['📜','Brief an später','Schreib dir selbst, wo du in einem Jahr stehen willst.',600],
['🌳','Naturforscher','Finde draußen drei verschiedene Blätter und finde heraus, von welchen Bäumen sie sind.',900],
['🧹','Schatzsuche','Räum eine Schublade aus und finde etwas, das du vergessen hattest.',600],
['💪','Rekordversuch','Zähle, wie lange du an der Wand im Sitzen durchhältst. Schlag den Wert einmal.'],
['🎵','Taktgefühl','Klopfe den Rhythmus eines Liedes und lass jemanden raten, welches es ist.'],
['♟️','Stratege','Lerne eine Schacheröffnung.',600],
['🤝','Gute Tat','Hilf jemandem in deiner Nähe, ohne dass er fragt.'],
['🔤','Wortschatz','Lerne zehn Wörter in einer neuen Sprache und sag sie laut.',600],
['🪢','Knotenkunde','Lerne einen neuen Knoten, zum Beispiel den Palstek.',300],
['🌅','Beobachter','Setz dich ans Fenster und zähle, was dir in fünf Minuten neu auffällt.',300]];
let questBag=[],questNow=-1;
function quest(){
  if(!questBag.length)questBag=QUESTS.map((_,i)=>i).filter(i=>i!==questNow);
  questNow=questBag.splice(Math.random()*questBag.length|0,1)[0];
  const[i,t,text,sec]=QUESTS[questNow];
  layer(`<div class="center"><span class="badge">Deine Quest gegen Langeweile</span>${sec?dial(i):`<div class="bigicon">${i}</div>`}<h1>${t}</h1><p class="muted">${text}</p></div>${btn('rate','Quest erledigt','pri',HELP.length)}${btn('random','Andere Quest')}${btn('sos','Zurück','ghost')}`);
  if(sec)countdown(sec,win);
}
A.random=quest;
