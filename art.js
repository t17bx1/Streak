/* Farbthemen mit Effekten, eigene Begleiter, Willkommensstart */
const FX={violet:['dot',8],ocean:['bubble',18],emerald:['fly',24],ember:['ember',34],gold:['dust',40],galaxy:['star',70]};
const THEMEINFO={violet:'Ruhiges Lila',ocean:'Wellen und Blasen',emerald:'Glühwürmchen und Nordlicht',ember:'Funkenflug und Glut',gold:'Goldstaub und Glanzrahmen',galaxy:'Sterne, Nebel, Sternschnuppen'};
function themeFx(id){
  let el=$('#themefx');if(!el){el=document.createElement('div');el.id='themefx';el.setAttribute('aria-hidden','true');document.body.prepend(el)}
  if(el.dataset.t===id)return;el.dataset.t=id;
  const[kind,n]=FX[id]||FX.violet,r=(a,b)=>(a+Math.random()*(b-a)).toFixed(1);
  el.innerHTML='<u></u>'+[...Array(n)].map((_,i)=>`<i class="p-${kind}${i%7===0?' p-big':''}" style="--x:${r(0,100)}%;--y:${r(0,100)}%;--s:${r(.5,1.4)};--d:${r(6,15)}s;--w:${r(-15,0)}s;--m:${r(-60,60)}px"></i>`).join('')+(id==='galaxy'?'<s></s><s></s>':'');
}
/* Gesperrtes Thema kurz ausprobieren */
let peek=0;
function previewTheme(id){
  const t=THEMES.find(t=>t[0]===id);if(points()>=t[2])return false;
  clearTimeout(peek);setTimeout(()=>{document.documentElement.dataset.theme=id;themeFx(id);peek=setTimeout(render,7000)});
  toast(`Vorschau „${t[1]}“ · noch ${t[2]-points()} ⭐`);return true;
}
{const pickTheme=A.theme;A.theme=v=>{if(!previewTheme(v))pickTheme(v)};
 A.shoptheme=v=>{if(points()<THEMES.find(t=>t[0]===v)[2]){A.close();render();previewTheme(v)}else{pickTheme(v);render();shop()}}}

/* Begleiter: eigene Zeichnungen */
const eyes=(a,b,y,c='#1b1030')=>`<g class="blink"><circle cx="${a}" cy="${y}" r="3.6" fill="${c}"/><circle cx="${b}" cy="${y}" r="3.6" fill="${c}"/><circle cx="${a+1.2}" cy="${y-1.2}" r="1.2" fill="#fff"/><circle cx="${b+1.2}" cy="${y-1.2}" r="1.2" fill="#fff"/></g>`;
const flamelet=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="lick"><path d="M0-10C2-3 8-1 7 5C6 11-6 11-7 5C-8 0-3-2-3-5C-2-2-1-1 0-1C-2-4-1-7 0-10Z" fill="#fb923c"/><path d="M0 0C3 3 4 5 3 7C2 10-3 10-3 7C-4 4-1 3 0 0Z" fill="#fde68a"/></g></g>`;
const pet=h=>`<svg class="pet" viewBox="0 0 64 64">${h}</svg>`;
const BUDDY={
 funki:pet(`<path class="lick" d="M33 3C36 17 54 24 52 42C51 55 42 61 31 60C19 59 12 51 13 40C14 31 21 27 24 21C24 28 27 31 30 31C26 21 28 11 33 3Z" fill="#c084fc"/><path d="M33 26C38 34 45 38 44 47C43 55 37 58 31 58C23 58 19 52 20 46C21 39 30 36 33 26Z" fill="#f5d0fe"/>${eyes(27,38,45)}<path d="M29 51q3.5 3 7 0" stroke="#1b1030" stroke-width="2" fill="none" stroke-linecap="round"/>`),
 dog:pet(`<path class="wag" d="M48 47q14-2 11-16q-2 9-13 9z" fill="#d99a5b"/><ellipse cx="32" cy="48" rx="17" ry="13" fill="#e7ad6c"/><ellipse cx="32" cy="51" rx="9" ry="9" fill="#fde7c7"/><circle cx="32" cy="27" r="18" fill="#e7ad6c"/><path d="M17 14C6 14 5 32 11 37C17 39 20 28 22 18Z" fill="#9a5f32"/><path d="M47 14C58 14 59 32 53 37C47 39 44 28 42 18Z" fill="#9a5f32"/><ellipse cx="32" cy="35" rx="10" ry="8" fill="#fde7c7"/>${eyes(25,39,26)}<ellipse cx="32" cy="32" rx="4" ry="3" fill="#1b1030"/><path d="M29 38q3 7 6 0z" fill="#fb7185"/><path d="M18 42q14 8 28 0" stroke="#a855f7" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="32" cy="47" r="3.2" fill="#fcd34d"/>`),
 cat:pet(`<path class="wag" d="M47 55q17-1 12-22q-2 13-14 14z" fill="#8b7bb8"/><ellipse cx="32" cy="48" rx="15" ry="13" fill="#a797d1"/><path d="M15 27L13 5L29 14Z M49 27L51 5L35 14Z" fill="#a797d1"/><path d="M18 20L17 10L25 15Z M46 20L47 10L39 15Z" fill="#f9a8d4"/><ellipse cx="32" cy="29" rx="19" ry="17" fill="#a797d1"/><path d="M32 13v8M26 14l2 6M38 14l-2 6" stroke="#6d5a9c" stroke-width="2.4" stroke-linecap="round"/>${eyes(24,40,29)}<path d="M30 35h4l-2 3z" fill="#f472b6"/><path d="M27 40q2.5 3 5 0q2.5 3 5 0" stroke="#1b1030" stroke-width="1.6" fill="none"/><path d="M6 31l11 3M6 39l11-2M58 31l-11 3M58 39l-11-2" stroke="#e9e4ff" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="32" cy="53" rx="7" ry="7" fill="#e9e4ff"/>`),
 fox:pet(`<g class="wag"><path d="M44 54C60 62 66 42 56 30C58 42 50 45 42 45Z" fill="#f97316"/><path d="M56 30C63 38 62 46 58 50C57 42 55 38 53 37Z" fill="#fff7ed"/></g><ellipse cx="31" cy="48" rx="14" ry="13" fill="#f97316"/><ellipse cx="31" cy="51" rx="7" ry="9" fill="#fff7ed"/><path d="M12 28L9 3L29 15Z M50 28L53 3L33 15Z" fill="#f97316"/><path d="M14 16L12 8L21 13Z M48 16L50 8L41 13Z" fill="#431407"/><path d="M31 11C45 11 54 24 54 31L31 47L8 31C8 24 17 11 31 11Z" fill="#fb8a2e"/><path d="M8 31Q20 28 31 38Q42 28 54 31L31 47Z" fill="#fff7ed"/>${eyes(22,40,28)}<ellipse cx="31" cy="44" rx="4" ry="3" fill="#1b1030"/>`),
 rocket:pet(`<g transform="rotate(35 32 32)">${flamelet(32,55,1)}<path d="M21 38L10 52L22 49Z M43 38L54 52L42 49Z" fill="#a855f7"/><path d="M32 2C45 13 46 33 42 50H22C18 33 19 13 32 2Z" fill="#f1ecff"/><path d="M32 2C38 7 41 12 42 17H22C23 12 26 7 32 2Z" fill="#f472b6"/><circle cx="32" cy="28" r="9" fill="#3b1d75"/><circle cx="32" cy="28" r="6.5" fill="#67e8f9"/><circle cx="29.5" cy="25.5" r="2" fill="#fff"/><rect x="24" y="48" width="16" height="4" rx="2" fill="#7c3aed"/></g>`),
 dragon:pet(`<g class="flap"><path d="M22 34C8 16 1 22 1 22C7 24 6 30 6 30C11 29 12 35 12 35C17 34 19 40 22 42Z M42 34C56 16 63 22 63 22C57 24 58 30 58 30C53 29 52 35 52 35C47 34 45 40 42 42Z" fill="#a855f7"/></g><path class="wag" d="M42 54q16 6 18-9l-6 2q0 7-10 2z" fill="#34d399"/><ellipse cx="32" cy="47" rx="14" ry="14" fill="#34d399"/><ellipse cx="32" cy="50" rx="8" ry="10" fill="#fde68a"/><path d="M20 15L15 2L27 10Z M44 15L49 2L37 10Z" fill="#fcd34d"/><ellipse cx="32" cy="24" rx="17" ry="15" fill="#4ade80"/><ellipse cx="32" cy="31" rx="10" ry="7" fill="#86efac"/>${eyes(25,39,21)}<circle cx="28.5" cy="30" r="1.3" fill="#14532d"/><circle cx="35.5" cy="30" r="1.3" fill="#14532d"/><path d="M27 34q5 4 10 0" stroke="#14532d" stroke-width="1.8" fill="none" stroke-linecap="round"/>${flamelet(54,55,.8)}`)
};
{const l=UNLOCKS.buddy.list;l.splice(1,0,['funki','Funki',50,'']);l.forEach(i=>{if(BUDDY[i[0]])i[3]=BUDDY[i[0]]})}

/* Start: Klang und Animation bei jedem Öffnen. Browser erlauben Ton erst nach einem Tipp. */
let greeted=false;
function greet(){
  const s=$('#app .ob .show');if(!s){greeted=false;$('#tapstart')?.remove();return}
  if(greeted)return;greeted=true;if(!S.sound)return;
  if(navigator.userActivation?.isActive){SFX.intro();return}
  const o=document.createElement('button');o.id='tapstart';o.innerHTML='<img src="icon.png?v=23" alt=""><b>Klarivour</b><span>Antippen zum Starten</span>';
  o.onclick=()=>{o.remove();const a=$('#app .ob .show');if(a){const n=a.cloneNode(true);n.querySelector('.dial').classList.remove('done');a.replaceWith(n)}SFX.intro()};
  document.body.append(o);
}
new MutationObserver(greet).observe($('#app'),{childList:true,subtree:true});greet();
render();
