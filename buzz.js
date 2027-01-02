/* Nur wichtige Momente klingen. Alle Klicks vibrieren stattdessen.
   Android: navigator.vibrate. iPhone: Safari kennt das nicht; dort löst nur ein echtes Antippen
   eines Schalters das kurze Ticken aus, deshalb liegt in jedem Knopf ein unsichtbarer Schalter. */
const LOUD=new Set(['intro','unlock','calm','win','rank','night','again','fling','check','uncheck']);
const BUZZ={wrong:[40,60,40],remove:25,check:18,key:8,scrub:0};
const canVibrate=typeof navigator.vibrate==='function',iosTick=!canVibrate&&'switch' in HTMLInputElement.prototype;
for(const[id]of SOUNDS)if(!LOUD.has(id))SFX[id]=()=>{const ms=BUZZ[id]??10;if(S.opt.buzz!==false&&canVibrate&&ms)try{navigator.vibrate(ms)}catch(e){}};
/* Abhaken im Journal: Klang und auf Android zusätzlich Vibration */
for(const id of['check','uncheck']){const play=SFX[id];SFX[id]=()=>{play();if(S.opt.buzz!==false&&canVibrate)try{navigator.vibrate(12)}catch(e){}}}
if(iosTick){
  const add=()=>document.querySelectorAll('button[data-a]').forEach(b=>{
    const old=b.querySelector(':scope>.hap');
    if(S.opt.buzz===false){old?.remove();return}
    if(old)return;
    if(getComputedStyle(b).position==='static')b.style.position='relative';
    const l=document.createElement('label');l.className='hap';l.setAttribute('aria-hidden','true');l.innerHTML='<input type="checkbox" switch tabindex="-1">';b.append(l);
  });
  new MutationObserver(add).observe(document.body,{childList:true,subtree:true});add();
  /* Der Klick auf die Fläche schaltet nur den Schalter um; erst dessen Klick führt die Aktion aus. So passiert nichts doppelt. */
  addEventListener('click',e=>{if(e.target.classList?.contains('hap'))e.stopPropagation()},true);
}
/* Ton beim Antippen wecken, damit die wichtigen Klänge auch später noch kommen */
addEventListener('click',()=>{if(S.sound)tone(1,.001,0)},true);
