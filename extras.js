/* Sicherung, Aufgabe wechseln, eigene Pfeile, Schieberegler */
const BACKUP='klar-backup';
function markBackup(){try{localStorage.setItem(BACKUP,Date.now())}catch(e){}}
function backupCard(){
  try{
    if(localStorage.getItem('klar-sync')||!S.habits.length)return'';
    const t=+localStorage.getItem(BACKUP);if(!t){markBackup();return''}
    if(Date.now()-t<14*DAY)return'';
    return card('Kurz sichern?',`<p class="muted">Deine Daten liegen nur auf diesem Gerät. Eine Datei schützt sie, falls etwas passiert.</p>${btn('sendfile','Datei sichern','pri')}${btn('backuplater','Später','ghost')}`);
  }catch(e){return''}
}
/* Lila Pfeile statt der weißen vom System */
const CHEV=d=>`<svg viewBox="0 0 16 10" aria-hidden="true"><path d="${d}"/></svg>`;
function stepArrows(){
  document.querySelectorAll('input[type=number]:not([data-st])').forEach(i=>{
    i.dataset.st=1;const w=document.createElement('div'),s=document.createElement('div');w.className='stepper';s.className='steps';
    i.replaceWith(w);w.append(i,s);
    [[1,'M2 8l6-6 6 6','Mehr'],[-1,'M2 2l6 6 6-6','Weniger']].forEach(([dir,d,label])=>{
      const b=document.createElement('button');b.type='button';b.innerHTML=CHEV(d);b.setAttribute('aria-label',label);
      b.onclick=()=>{const lo=i.min===''?-Infinity:+i.min,hi=i.max===''?Infinity:+i.max,v=i.value===''?(dir>0?Math.max(1,lo>-Infinity?lo:1):lo>-Infinity?lo:0):+i.value+dir;
        i.value=Math.min(hi,Math.max(lo,v));i.dispatchEvent(new Event('input',{bubbles:true}));SFX.tap()};
      s.append(b)});
  });
}
new MutationObserver(stepArrows).observe(document.body,{childList:true,subtree:true});stepArrows();
/* Regler: beim Loslassen weich auf die volle Zahl */
document.addEventListener('pointerdown',e=>{if(e.target.id==='urge')e.target.parentElement.classList.add('drag')});
['pointerup','pointercancel','change'].forEach(n=>document.addEventListener(n,e=>{if(e.target.id!=='urge')return;const i=e.target,w=i.parentElement;w.classList.remove('drag');i.value=Math.round(i.value);w.style.setProperty('--p',i.value/10);$('#uv').textContent=i.value}));
Object.assign(A,{
  swaptask:()=>{const s=skips();s[jDate]=(s[jDate]||0)+1;try{localStorage.setItem('klar-task',JSON.stringify(s))}catch(e){}render()},
  backuplater:()=>{try{localStorage.setItem(BACKUP,Date.now()-11*DAY)}catch(e){}render()}});
Object.assign(SOUND,{swaptask:'dice',backuplater:'close'});
render();
