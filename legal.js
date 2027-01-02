/* Nutzungsbedingungen und Datenschutz */
const LEGALDATE='2. Januar 2027';
const LEGAL={
terms:['Nutzungsbedingungen',[
['1. Worum es geht',`Klarivour ist eine kostenlose Web-App zum Verfolgen persönlicher Ziele mit Journal und Notfall-Ideen. Sie befindet sich in der Testphase. Kontakt: ${MAIL}. Mit der Nutzung akzeptierst du diese Bedingungen.`],
['2. Kosten','Die App ist kostenlos, ohne Werbung und ohne Käufe. Sterne sind reine Spielpunkte ohne Geldwert.'],
['3. Kein medizinischer Rat','Klarivour ersetzt keine ärztliche oder psychologische Beratung und keine Therapie. Wenn dich eine Gewohnheit stark belastet, wende dich an eine Ärztin, einen Arzt oder eine Beratungsstelle, in einem Notfall an den Notruf.'],
['4. Übungen und Quests','Alle Vorschläge sind freiwillig. Mach nur, was zu deiner Gesundheit und deiner Situation passt, und brich bei Schmerzen oder Unwohlsein ab.'],
['5. Deine Daten','Deine Einträge liegen auf deinem Gerät. Für Sicherungen bist du selbst verantwortlich. Löschst du die Browserdaten, sind die Einträge weg.'],
['6. Verfügbarkeit','In der Testphase kann sich die App ändern, Fehler haben, zeitweise ausfallen oder eingestellt werden. Ein Anspruch auf bestimmte Funktionen besteht nicht.'],
['7. Haftung','Bei Vorsatz, grober Fahrlässigkeit und bei Schäden an Leben, Körper oder Gesundheit wird nach dem Gesetz gehaftet. Bei leichter Fahrlässigkeit wird nur für die Verletzung wesentlicher Pflichten gehaftet, begrenzt auf den typischen, vorhersehbaren Schaden. Das Produkthaftungsgesetz bleibt unberührt.'],
['8. Minderjährige','Wenn du noch nicht volljährig bist, nutze die App nur mit Einverständnis deiner Eltern oder Sorgeberechtigten.'],
['9. Schluss','Es gilt deutsches Recht. Zwingende Verbraucherschutzvorschriften bleiben bestehen.']]],
privacy:['Datenschutz',[
['Verantwortlich',`Betreiber der App Klarivour, erreichbar unter ${MAIL}.`],
['Auf deinem Gerät','Name, Ziele, Stimmung, Journal, Pläne und Einstellungen werden im Speicher deines Browsers abgelegt. Diese Inhalte werden nicht an den Betreiber übertragen. Die App kann offline Dateien zwischenspeichern.'],
['Hosting','Die App liegt bei GitHub Pages (GitHub, USA). Beim Aufruf verarbeitet GitHub technische Daten wie deine IP-Adresse, um die Seite auszuliefern und zu schützen (berechtigtes Interesse, Art. 6 Abs. 1 lit. f DSGVO). Näheres steht in der Datenschutzerklärung von GitHub: docs.github.com.'],
['Synchronisieren (freiwillig)','Wenn du es einschaltest, werden deine Daten verschlüsselt in deinem eigenen GitHub-Konto gespeichert. Der Schlüssel bleibt auf deinem Gerät.'],
['Dateien und Teilen','Sicherungsdateien und geteilte Antworten gibst nur du selbst weiter. Sicherungsdateien sind nicht verschlüsselt.'],
['Feedback','Schreibst du eine E-Mail, werden deine Adresse und Nachricht nur genutzt, um dein Anliegen zu bearbeiten, und danach gelöscht, sobald sie nicht mehr gebraucht werden.'],
['Kein Tracking','Keine Cookies, keine Werbung, keine Analyse-Dienste.'],
['Deine Rechte','Du hast Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch sowie auf Beschwerde bei einer Datenschutzbehörde. Die Daten auf deinem Gerät löschst du unter Einstellungen, Daten, „Alles löschen“.']]]};
const legalLinks=()=>`<div class="legal">${btn('legal','Nutzungsbedingungen','link','terms')}${btn('legal','Datenschutz','link','privacy')}</div>`;
const agreeBox=()=>`<label class="tick"><input type="checkbox" id="agree"${draft.agree?' checked':''}><span>Ich akzeptiere die Nutzungsbedingungen und habe die Datenschutzhinweise gelesen.</span></label>${legalLinks()}`;
A.legal=v=>{const[t,parts]=LEGAL[v];layer(`<h1>${t}</h1><p class="muted">Stand: ${LEGALDATE}</p>${parts.map(([h,p])=>card(h,`<p>${p}</p>`)).join('')}${btn('close','Schließen','pri')}`);$('#layer').scrollTop=0};
SOUND.legal='open';

/* Wischen auf der Seite selbst: zur Nachbarseite, von jeder Seite aus */
{const PAGES=['home','journal','stats','wins'];let s=null;
addEventListener('touchstart',e=>{s=null;if(e.touches.length!==1||locked||!S.habits.length||!$('#layer').hidden||e.target.closest('#nav,input,textarea,select,summary,.beam,.line,.grip,.chips'))return;
  const t=e.touches[0];if(t.clientX<24||t.clientX>innerWidth-24)return;s={x:t.clientX,y:t.clientY,at:Date.now()}},{passive:true});
addEventListener('touchend',e=>{if(!s)return;const t=e.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y,quick=Date.now()-s.at<700;s=null;
  if(!quick||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*2)return;
  if(tab==='me'||tab==='settings'){if(dx<0)return;tab=tab==='settings'?'me':'home'}
  else{const n=PAGES[PAGES.indexOf(tab)+(dx<0?1:-1)];if(!n)return;tab=n}
  render()},{passive:true});
}
