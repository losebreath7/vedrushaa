(()=>{'use strict';
const root=document.getElementById('english-dealer'), dialog=document.getElementById('ed-lesson');if(!root||!dialog)return;
const names=['SPEAK UP','NO FILTER','GRAMMAR','HOT TALK','NO PANIC','SMALL TALK','BAD HABITS','EXCUSES','SAY IT','FLIRT','REAL TALK','GET LOST','NO SHAME','GOSSIP','BIG MOOD','STORY TIME','WILD WORDS','AFTER DARK','NO DRAMA','CHILL OUT','GO OFF','MY TYPE','OH SHIT','BE BOLD','LEVEL UP','GOOD LUCK','NO LIMITS','FEEL IT','LAST CALL','FLUENT'];
const colors=['#efb7cf','#efca68','#a4b8e7','#f2e4c4','#a8ca99','#ed936a'];
const grid=root.querySelector('.ed-window'),tray=root.querySelector('.ed-tray'),progress=root.querySelector('.ed-progress'),status=root.querySelector('.ed-next'),title=dialog.querySelector('h2'),answer=dialog.querySelector('textarea');let done=0,busy=false,selected=-1,timer;
const num=i=>String(i+1).padStart(2,'0');
function pack(i,cl){const p=document.createElement('span');p.className=cl;p.style.setProperty('--pack',colors[i%colors.length]);const name=document.createElement('span');name.textContent=names[i];const n=document.createElement('b');n.textContent=num(i);p.append(name,n);return p}
const slots=names.map((name,i)=>{const b=document.createElement('button');b.type='button';b.className='ed-slot';b.append(pack(i,'ed-pack'));const tag=document.createElement('span');tag.textContent=num(i);b.append(tag);b.addEventListener('click',()=>select(i));grid.append(b);return b});
function render(){progress.textContent=done+'/30';status.textContent=done===30?'COMPLETE':'NEXT '+num(done);slots.forEach((b,i)=>{b.disabled=busy||i>done||i<done;b.classList.toggle('is-empty',i<done||i===selected);if(i===done)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.setAttribute('aria-label','Урок '+num(i)+': '+names[i]+(i<done?' — пройден':i>done?' — закрыт':' — доступен'))})}
function select(i){if(busy||i!==done)return;busy=true;selected=i;render();tray.replaceChildren(pack(i,'ed-drop'));timer=setTimeout(()=>{title.textContent='DAY '+num(i)+' / '+names[i];answer.value='';dialog.showModal()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:600)}
dialog.querySelector('.ed-close').addEventListener('click',()=>dialog.close());
dialog.querySelector('.ed-pass').addEventListener('click',()=>{if(selected===done){done++;dialog.close()}});
dialog.addEventListener('close',()=>{clearTimeout(timer);selected=-1;busy=false;tray.textContent='COLLECT YOUR ENGLISH HERE ↓';render();slots[Math.min(done,29)].focus({preventScroll:true})});
render();
})();