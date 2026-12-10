(()=>{'use strict';
const root=document.getElementById('english-dealer'), dialog=document.getElementById('ed-lesson');if(!root||!dialog)return;
const names=['SPEAK UP','NO FILTER','GRAMMAR','HOT TALK','NO PANIC','SMALL TALK','BAD HABITS','EXCUSES','SAY IT','FLIRT','REAL TALK','GET LOST','NO SHAME','GOSSIP','BIG MOOD','STORY TIME','WILD WORDS','AFTER DARK','NO DRAMA','CHILL OUT','GO OFF','MY TYPE','OH SHIT','BE BOLD','LEVEL UP','GOOD LUCK','NO LIMITS','FEEL IT','LAST CALL','FLUENT'];
const grid=root.querySelector('.ed-window'),tray=root.querySelector('.ed-tray'),progress=root.querySelector('.ed-progress'),status=root.querySelector('.ed-next'),title=dialog.querySelector('h2'),answer=dialog.querySelector('textarea');let done=0,busy=false,selected=-1,timer;
const num=i=>String(i+1).padStart(2,'0');
const palettes=[['#f5e8ce','#bfb49e','#fff8e9'],['#e89cae','#b96880','#ffd3d9'],['#a6b9cf','#7189a7','#d8e6f4'],['#b7a2ca','#82729f','#e3d5f3'],['#c4cda0','#87976a','#eef3d8'],['#e7b480','#b97c51','#ffe0b9']];
const outline='#352523';
function pack(i,cl){
 const p=document.createElement('span');p.className=cl;
 const [base,shade,light]=palettes[(i+Math.floor(i/3))%palettes.length];
 const type=i%3;
 const bottle=`<path d="M37 15h26v12c0 12 13 21 13 34v28q0 8-8 8H32q-8 0-8-8V61c0-13 13-22 13-34Z" fill="${base}"/><path d="M61 27c0 15 10 24 10 35v25q0 6-7 6H53q9-4 9-12V58c0-12-5-21-5-31Z" fill="${shade}" stroke="none"/><path d="M37 25h26l2 11H35Z" fill="#c8d6db" stroke="none"/><rect x="34" y="8" width="32" height="12" rx="3" fill="#a5a3a2"/><path d="M39 11h20" stroke="#e9e1d8" stroke-width="2"/><path d="M34 53q-5 8-5 19v12" fill="none" stroke="${light}" stroke-width="4"/>`;
 const can=`<path d="M28 17h44l7 13v53l-5 10H26l-5-10V30Z" fill="${base}"/><path d="M65 19h7l7 12v51l-5 10H62q7-6 7-14V34Z" fill="${shade}" stroke="none"/><ellipse cx="50" cy="17" rx="23" ry="7" fill="#b9b5b2"/><ellipse cx="50" cy="17" rx="10" ry="3" fill="#77736f"/><path d="M26 87q24 6 48 0l-3 6H29Z" fill="#aaa5a1"/><path d="M29 36v25" stroke="${light}" stroke-width="4" fill="none"/>`;
 const bar=`<g transform="rotate(-13 50 51)"><path d="M13 31l5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 4 4v31l-4 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4Z" fill="${base}"/><path d="M25 35l5 9v14l-5 8M75 35l-5 9v14l5 8" fill="none" stroke="${shade}" stroke-width="3"/><path d="M30 59h40l5 7H25Z" fill="${shade}" stroke="none"/><path d="M35 42h24" stroke="${light}" stroke-width="4" fill="none"/></g>`;
 const bounds = ['16 3 68 96', '12 4 76 92', '8 6 84 75'];
 p.innerHTML=`<svg viewBox="${bounds[type]}" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="${outline}" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">${[bottle,can,bar][type]}</g></svg>`;
 return p;
}
const slots=names.map((name,i)=>{const b=document.createElement('button');b.type='button';b.className='ed-slot';b.append(pack(i,'ed-pack'));const tag=document.createElement('span');tag.textContent=num(i);b.append(tag);b.addEventListener('click',()=>select(i));grid.append(b);return b});
const keypad = root.querySelector('.ed-keys');
const vend = keypad.querySelector('[value="vend"]');
let code = '';

function renderKeypad() {
 const locked = busy || done === slots.length;
 const next = num(done);
 const valid = code !== '' && Number(code) === done + 1;
 status.textContent = locked ? (busy ? 'ВЫДАЧА' : 'ГОТОВО') : 'ДОСТУПЕН ' + next;
 if (code && !locked) {
   status.textContent = 'КОД ' + code;
   if (!valid && code.length === 2) status.textContent += ' · ДОСТУПЕН ' + next;
 }
 for (const key of keypad.querySelectorAll('button')) key.disabled = locked;
 vend.disabled = locked || !valid;
 keypad.querySelector('[value="erase"]').disabled = locked || !code;
}

keypad.addEventListener('click', event => {
 const key = event.target.closest('button');
 if (!key || key.disabled) return;
 if (key === vend) {
   select(Number(code) - 1);
   return;
 }
 if (key.value === 'erase') code = code.slice(0, -1);
 else code = (code.length === 2 ? '' : code) + key.value;
 renderKeypad();
});

function render() {
 progress.textContent = done + '/' + slots.length;
 renderKeypad();
 slots.forEach((slot, i) => {
   const available = !busy && i === done;
   slot.disabled = !available;
   slot.classList.toggle('is-empty', i < done || i === selected);
   if (available) slot.setAttribute('aria-current', 'step');
   else slot.removeAttribute('aria-current');
   slot.lastElementChild.textContent = num(i) + (available ? ' Забрать' : '');
   slot.setAttribute('aria-label', (available ? 'Забрать урок ' : 'Урок ') + num(i) + ' — ' + names[i]);
 });
}
function select(i){if(busy||i!==done)return;busy=true;code='';selected=i;render();tray.replaceChildren(pack(i,'ed-drop'));timer=setTimeout(()=>{title.textContent='DAY '+num(i)+' / '+names[i];answer.value='';dialog.showModal()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:600)}
dialog.querySelector('.ed-close').addEventListener('click',()=>dialog.close());
dialog.querySelector('.ed-pass').addEventListener('click',()=>{if(selected===done){done++;dialog.close()}});
dialog.addEventListener('close',()=>{clearTimeout(timer);selected=-1;busy=false;tray.replaceChildren();render();slots[Math.min(done,29)].focus({preventScroll:true})});
render();
})();