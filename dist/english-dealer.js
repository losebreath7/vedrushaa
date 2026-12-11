(()=>{'use strict';
const root=document.getElementById('english-dealer'), dialog=document.getElementById('ed-lesson');if(!root||!dialog)return;
const names=['SPEAK UP','NO FILTER','GRAMMAR','HOT TALK','NO PANIC','SMALL TALK','BAD HABITS','EXCUSES','SAY IT','FLIRT','REAL TALK','GET LOST','NO SHAME','GOSSIP','BIG MOOD','STORY TIME','WILD WORDS','AFTER DARK','NO DRAMA','CHILL OUT','GO OFF','MY TYPE','OH SHIT','BE BOLD','LEVEL UP','GOOD LUCK','NO LIMITS','FEEL IT','LAST CALL','FLUENT'];
const testMode=new URLSearchParams(location.search).get('dealer-test')==='1';
const tested=new Set();
const grid=root.querySelector('.ed-window'),tray=root.querySelector('.ed-tray'),progress=root.querySelector('.ed-progress'),status=root.querySelector('.ed-next'),title=dialog.querySelector('h2');let done=0,busy=false,selected=-1,timer;
const num=i=>String(i+1).padStart(2,'0');
// Product sequence follows the approved palette and silhouettes, not exported artwork.
const productStyles=['star','redstar','blob','silver','oval','foil','star','silver','redcan','plain','plain','foil','star','redcan','blob','plain','silver','oval','foil','redstar','blob','silver','plain','redstar','oval','foil','star','redcan','blob','plain'];
let packSerial=0;
function pack(i,className) {
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 104 129');svg.setAttribute('class',className);
 svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 const id='edp'+(++packSerial),style=productStyles[i],can=style==='silver'||style==='redcan',foil=style==='foil',red=style==='redstar'||style==='redcan';
 svg.dataset.packShape=style;
 const light=red?'#c33023':'#ddc9b8',mid=red?'#9b251a':'#b9a493',dark=red?'#4b100b':'#786458';
 const star='<path d="M52 56v46 M29 79h46 M36 63l32 32 M68 63L36 95" stroke="'+(red?'#e1cfc1':'#29231f')+'" stroke-width="3.1" fill="none"/>';
 const mark=style==='star'||style==='redstar'?star:style==='oval'?'<ellipse cx="52" cy="79" rx="26" ry="12" transform="rotate(-38 52 79)" fill="none" stroke="#9e2c22" stroke-width="4"/>':style==='blob'?'<path d="M69 31Q102 27 91 56Q81 72 62 57Q42 40 69 31ZM9 67Q29 51 39 70Q50 84 32 102L10 110Z" fill="#24201d"/>':'';
 const outline=can?'M24 13 Q24 7 52 7 Q80 7 80 13 L86 24 V119 Q52 129 18 119 V24 Z':foil?'M10 5 L94 5 L88 22 Q83 57 90 104 L94 122 L10 122 L14 104 Q21 57 16 22 Z':'M18 5 Q16 5 16 8 L16 18 L10 30 L10 120 Q52 127 94 120 L94 30 L88 18 L88 8 Q88 5 86 5 Z';
 svg.innerHTML=`
 <defs>
 <linearGradient id="${id}paper" x1="0" x2="1"><stop stop-color="${dark}"/><stop offset=".07" stop-color="${mid}"/><stop offset=".18" stop-color="${light}"/><stop offset=".68" stop-color="${mid}"/><stop offset=".93" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
 <linearGradient id="${id}metal" x1="0" x2="1"><stop stop-color="${red?'#400b09':'#332a25'}"/><stop offset=".09" stop-color="${red?'#922018':'#76675d'}"/><stop offset=".19" stop-color="${red?'#e84d36':'#efe0d3'}"/><stop offset=".31" stop-color="${red?'#a8271b':'#958377'}"/><stop offset=".48" stop-color="${red?'#781910':'#63544d'}"/><stop offset=".68" stop-color="${red?'#9c2018':'#8c796d'}"/><stop offset=".84" stop-color="${red?'#f24a36':'#e6d4c3'}"/><stop offset=".94" stop-color="${red?'#a1261a':'#76655c'}"/><stop offset="1" stop-color="${red?'#390a07':'#302822'}"/></linearGradient>
 <linearGradient id="${id}fold" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="${red?'#ee5642':'#eee0d5'}"/><stop offset=".35" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
 <linearGradient id="${id}foil" x1="0" y1="0" x2="1" y2=".1"><stop stop-color="#655e58"/><stop offset=".14" stop-color="#b9b0a8"/><stop offset=".33" stop-color="#dbd4cc"/><stop offset=".64" stop-color="#a79e96"/><stop offset=".86" stop-color="#d0c7bf"/><stop offset="1" stop-color="#6c625a"/></linearGradient>
 <linearGradient id="${id}shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff5df" stop-opacity=".13"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity=".03"/><stop offset="1" stop-color="#20130b" stop-opacity=".39"/></linearGradient>
 <clipPath id="${id}clip"><path d="${outline}"/></clipPath>
 </defs>
 <ellipse cx="52" cy="125" rx="39" ry="3" fill="#000" opacity=".8"/>
 <path d="${outline}" fill="url(#${id}${can?'metal':foil?'foil':'paper'})" stroke="#382a23" stroke-width=".7"/>
 <g clip-path="url(#${id}clip)">
 ${can?`<path d="M18 24 Q52 17 86 24 M18 118Q52 127 86 118" fill="none" stroke="#eddbcd" stroke-opacity=".48" stroke-width="1.5"/><ellipse cx="52" cy="9" rx="28" ry="3.6" fill="#ac9a8d"/><ellipse cx="52" cy="8" rx="25" ry="2.1" fill="#716057"/><path d="M20 26Q52 22 84 26" stroke="#fff3dc" opacity=".38" fill="none"/>`:foil?`<path d="M10 5H94V14H10ZM10 113H94V122H10Z" fill="#b9b0a8"/><path d="M10 7H94M10 11H94M10 115H94M10 119H94" stroke="#eee6dd" opacity=".65" stroke-width=".8"/><path d="M14 15L42 34L52 28L62 34L90 15L75 41L52 45L29 41Z" fill="#645a52" opacity=".28"/><path d="M14 15L42 34L52 28L62 34L90 15" fill="none" stroke="#fff4e8" stroke-opacity=".8" stroke-width="1.7"/><path d="M17 25Q24 65 16 103L28 114M87 25Q80 65 88 103L76 114" fill="none" stroke="#f1e7de" stroke-opacity=".45" stroke-width="1.3"/><path d="M10 113L28 107L52 111L76 107L94 113" stroke="#f2e8de" opacity=".45" fill="none"/>`:`<path d="M16 5H88V18L94 30H10L16 18Z" fill="url(#${id}fold)"/><path d="M16 18H88M10 30H94" fill="none" stroke="#fff1df" stroke-opacity=".38"/><path d="M83 31H94V120L83 123Z" fill="#3a2418" opacity=".19"/>${mark}`}
 <rect width="104" height="129" fill="url(#${id}shade)"/>
 </g>`;
 return svg;
}
const slots = names.map((name, i) => {
 const button = document.createElement('button');
 button.type = 'button';
 button.className = 'ed-slot';
 const label = document.createElement('span');
 label.textContent = num(i);
 const lock=document.createElement('span');lock.className='ed-lock';lock.setAttribute('aria-hidden','true');lock.hidden=true;lock.innerHTML='<svg viewBox="0 0 16 18" width="16" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="7.5" width="10" height="8" rx="1.6" stroke="currentColor" stroke-width="1.35"/><path d="M5 7.5V5a3 3 0 0 1 6 0v2.5M8 11v1.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>';button.append(pack(i,'ed-pack'), label,lock);
 button.addEventListener('click', () => select(i));
 grid.append(button);
 return button;
});
const meter = root.querySelector('.ed-meter');
const segments = Array.from({length: 30}, () => document.createElement('span'));
meter.replaceChildren(...segments);
const vend = root.querySelector('.ed-vend');
vend.onclick = () => { if(pickupReady) openPickup(); else if(!testMode&&done>0)showAccess('purchase'); else select(testMode?(tested.size===slots.length?0:slots.findIndex((_,i)=>!tested.has(i))):0); };

function updateProgress() {
 progress.textContent = String(done).padStart(2,'0') + ' / ' + slots.length;
 root.querySelector('.ed-count').textContent = progress.textContent;
 segments.forEach((segment, i) => segment.classList.toggle('is-complete', i < done));
}

function render() {
 updateProgress();
 vend.disabled = (busy&&!pickupReady) || done === slots.length;
 status.textContent = busy ? 'УРОК ' + num(selected) : done === slots.length ? 'ГОТОВО' : done>0&&!testMode ? 'ОТКРОЙ ВСЁ' : 'ВЫБЕРИ УРОК';
 if (!busy && done < slots.length && (testMode||done===0)) {
   const arrow = document.createElement('span');
   arrow.className = 'ed-next-arrow';
   arrow.setAttribute('aria-hidden', 'true');
   arrow.textContent = '↗';
   status.append(arrow);
 }
 slots.forEach((slot, i) => {
   const available = (!busy || (testMode && pickupReady)) && (testMode || (i === 0 && done === 0));
   slot.disabled = !available;
   const locked=!testMode&&i>0;
   slot.classList.toggle('is-locked',locked);
   slot.querySelector('.ed-lock').hidden=!locked;
   slot.classList.toggle('is-empty', (!testMode && i < done) || i === selected);
   if (available) slot.setAttribute('aria-current', 'step');
   else slot.removeAttribute('aria-current');

   slot.setAttribute('aria-label', (available ? 'Забрать урок ' : locked ? 'Заблокирован урок ' : 'Урок ') + num(i) + ' — ' + names[i]);
 });
}
const lessons = [
 {description: 'Посмотри фрагмент и скажи по-английски, кого видишь в кадре.',
  task: 'Кого ты видишь на поляне? Ответь по-английски: начни с I see и назови животное.',
  accepts: /^i (?:can )?see (?:a|the) (?:(?:big|large|white|grey|gray|fluffy|fat) )*(?:rabbit|bunny)(?: (?:in the (?:field|video|meadow)|on the grass))?$/,
  hint: 'Начни с I see. Кролик — rabbit или bunny. Перед одним животным нужен артикль: a rabbit.',
  explanation: 'Принято! I see a rabbit — «Я вижу кролика». Можно уточнить его размер: a big rabbit.'},
 {description: 'Посмотри на героев и вырази своё впечатление через I think.',
  task: 'Как тебе кролик в ролике? Начни с I think the rabbit is и добавь одно слово: cute, funny или scary.',
  accepts: /^i think (?:that )?the (?:rabbit|bunny) is (?:very )?(?:cute|funny|scary)$/,
  hint: 'После I think the rabbit нужен глагол is, а затем одно из трёх прилагательных из задания.',
  explanation: 'Принято! После I think можно высказать мнение целым предложением: the rabbit is funny.'}
];
const workspace = root.querySelector('.ed-workspace');
const machine = root.querySelector('.ed-machine');
const video = root.querySelector('video');
const controls = root.querySelector('.ed-controls');
const homework = root.querySelector('.ed-homework');
const chat = root.querySelector('.ed-chat');
const log = chat.querySelector('.ed-log');
const messages=chat.querySelector('.ed-messages');
const form = chat.querySelector('form');
const input = form.querySelector('textarea');
const back = chat.querySelector('.ed-back');
const start = dialog.querySelector('.ed-start');
let playing = false;
let dispenseRun=0, fallbackAnimations=[], pickupReady=false;
const testStatus=document.createElement('div');testStatus.className='ed-test-status';testStatus.hidden=!testMode;testStatus.setAttribute('role','status');machine.append(testStatus);
function testMessage(message=''){if(testMode)testStatus.textContent='TEST / '+tested.size+' OF 30'+(message?' · '+message:' · CLICK ANY PRODUCT');}
testMessage();
const pickup=document.createElement('button');pickup.type='button';pickup.className='ed-pickup';pickup.hidden=true;pickup.setAttribute('aria-label','Забрать упаковку и открыть урок');pickup.textContent='';machine.append(pickup);
const vendLabel=vend.innerHTML;
// The canvas is a sibling of the glass, so slot z-index cannot rise above it.
// Place lock artwork in a separate machine-level layer with measured centers.
const lockLayer=document.createElement('div');lockLayer.className='ed-lock-layer';lockLayer.setAttribute('aria-hidden','true');machine.append(lockLayer);
const lockMarkers=slots.map((slot,i)=>{const el=document.createElement('span');el.className='ed-lock-marker';el.innerHTML=slot.querySelector('.ed-lock').innerHTML;el.hidden=testMode||i===0;lockLayer.append(el);return el;});
function positionLocks(){
 const r=machine.getBoundingClientRect();if(!r.width||!r.height)return;
 slots.forEach((slot,i)=>{const b=slot.getBoundingClientRect();lockMarkers[i].style.left=((b.left+b.width*.5-r.left)/r.width*100)+'%';lockMarkers[i].style.top=((b.top+b.height*.5-r.top)/r.height*100)+'%';});
}
new ResizeObserver(positionLocks).observe(machine);requestAnimationFrame(positionLocks);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const access=document.getElementById('ed-access'), accessTitle=access.querySelector('h2'), accessDescription=access.querySelector('.ed-access-description'), accessForm=access.querySelector('form'), emailField=access.querySelector('.ed-email-field'), codeField=access.querySelector('.ed-code-field'), emailInput=emailField.querySelector('input'), codeInput=codeField.querySelector('input'), accessSubmit=access.querySelector('.ed-access-submit'), telegram=access.querySelector('.ed-telegram'), accessNotice=access.querySelector('.ed-access-notice'), accessSwitch=access.querySelector('.ed-access-switch');
let accessStep='purchase';
function showAccess(step){
 accessStep=step;access.dataset.step=step;accessNotice.textContent='';
 const purchase=step==='purchase',code=step==='code';
 accessTitle.textContent=purchase?'ОТКРОЙ ВСЁ':code?'ВВЕДИ КОД':'С ВОЗВРАЩЕНИЕМ';
 accessDescription.textContent=purchase?'30 уроков. Видео и практика.\nВесь курс в одном автомате.':code?'На этом экране будет ввод одноразового кода из письма.':'Введи почту, которую указал при покупке курса.';
 accessForm.hidden=purchase;telegram.hidden=!purchase;emailField.hidden=code;codeField.hidden=!code;
 emailInput.required=!purchase&&!code;emailInput.disabled=purchase||code;codeInput.required=code;codeInput.disabled=!code;access.dataset.nodeId=purchase?'397:347':'397:402';
 accessSubmit.textContent=code?'ВОЙТИ':'ПОЛУЧИТЬ КОД';
 accessSwitch.textContent=purchase?'Уже купил? Войти':code?'Изменить почту':'Ещё нет доступа? Открыть всё';
 if(!access.open)access.showModal();
}
root.querySelector('.ed-unlock').onclick=()=>showAccess('purchase');
root.querySelector('.ed-login').onclick=()=>showAccess('login');
access.querySelector('.ed-access-close').onclick=()=>access.close();
accessSwitch.onclick=()=>showAccess(accessStep==='purchase'||accessStep==='code'?'login':'purchase');
accessForm.onsubmit=e=>{
 e.preventDefault();
 if(accessStep==='login'){showAccess('code');accessNotice.textContent='Демо: введи любые 6 цифр, чтобы посмотреть состояние с почтой. Письмо не отправлено.';}
 else {
  // Visual-only preview: no account verification, payment or lesson entitlement.
  const account=root.querySelector('.ed-account-email');
  account.textContent='//'+emailInput.value.trim();account.title=account.textContent;account.hidden=false;
  root.querySelector('.ed-login').hidden=true;
  access.close();codeInput.value='';
 }
};
telegram.onclick=()=>{accessNotice.textContent='Переход к оплате пока не подключён.';};


// CSS/SVG fallback follows the same release, accelerated descent and landing
// sequence if the browser cannot initialize WebGL. Each layer clips to its opening.
function fallbackDispense(i,run){
 const slot=slots[i].getBoundingClientRect(),opening=root.querySelector('.ed-glass'),g=opening.getBoundingClientRect(),t=tray.getBoundingClientRect();
 const reduced=reducedMotion.matches,w=slot.width,h=slot.height;
 const tx=slot.left+w/2,ty=t.top+t.height*.86-w*.42;
 const layer=(parent,bounds)=>{
  const div=document.createElement('div');div.className='ed-flight-fallback';
  const product=pack(i,'ed-flight-product');div.append(product);parent.append(div);
  product.style.width=w+'px';product.style.height=h+'px';return product;
 };
 const shaft=layer(opening,g),bay=layer(tray,t);
 const sx=slot.left-g.left,sy=slot.top-g.top,ex=tx-w/2-t.left,ey=ty-h/2-t.top;
 const lower=reduced?0:368,push=reduced?0:460,tip=reduced?0:138;
 const drop=reduced?0:Math.round(Math.sqrt(2*Math.max(0,g.bottom-slot.top)/(h*19))*1000);
 const duration=lower+push+tip+drop;
 const at=ms=>duration?ms/duration:1;
 const shaftFrames=[
  {offset:0,transform:'translate('+sx+'px,'+sy+'px) rotate(0deg)'},
  {offset:at(lower),transform:'translate('+sx+'px,'+sy+'px) rotate(0deg)'},
  {offset:at(lower+push),transform:'translate('+sx+'px,'+sy+'px) rotate(0deg) scale(1.04)'},
  {offset:at(lower+push+tip),transform:'translate('+sx+'px,'+(sy+h*.035)+'px) rotate(-4deg)'},
  {offset:at(lower+push+tip+drop*.5),transform:'translate('+sx+'px,'+(sy+(g.height+h-sy)*.25)+'px) rotate(-28deg)'},
  {offset:1,transform:'translate('+sx+'px,'+(g.height+h)+'px) rotate(-86deg)'}
 ];
 slots[i].classList.add('ed-gate-cycle');
 const bayFrames=[
  {offset:0,transform:'translate('+ex+'px,'+(-h*1.15)+'px) rotate(-82deg)',opacity:0},
  {offset:.03,transform:'translate('+ex+'px,'+(-h*1.15)+'px) rotate(-82deg)',opacity:1},
  {offset:.46,transform:'translate('+ex+'px,'+ey+'px) rotate(-90deg)',opacity:1},
  {offset:.63,transform:'translate('+ex+'px,'+(ey-h*.065)+'px) rotate(-86deg)',opacity:1},
  {offset:1,transform:'translate('+ex+'px,'+ey+'px) rotate(-90deg)',opacity:1}
 ];

 const a=shaft.animate(shaftFrames,{duration,fill:'forwards',easing:'linear'});
 const b=bay.animate(bayFrames,{delay:reduced?0:duration+170,duration:reduced?0:420,fill:'both'});
 fallbackAnimations.push(a,b);
 return Promise.all([a.finished.catch(()=>{}),b.finished.catch(()=>{})]).then(()=>run===dispenseRun);
}
function cancelDispense(){
 dispenseRun++;
 root.edCancelDispense?.();
 fallbackAnimations.forEach(a=>a.cancel());fallbackAnimations=[];
 root.querySelectorAll('.ed-flight-fallback').forEach(el=>el.remove());
 slots.forEach(s=>s.classList.remove('ed-gate-cycle'));
 root.classList.remove('ed-dispensing','ed-pickup-ready');
 pickupReady=false;pickup.hidden=true;vend.innerHTML=vendLabel;
}
function openPickup(){
 if(!pickupReady||selected<0||dialog.open)return;
 if(testMode){leaveLesson();testMessage();return;}
 title.textContent=names[selected];
 dialog.querySelector('.ed-modal-number').textContent='УРОК '+num(selected)+' /';
 dialog.querySelector('.ed-modal-access').textContent=selected===0?'FREE':'LESSON';
 dialog.querySelector('.ed-description').textContent=selected===0?'Первый урок бесплатно. Посмотри видео\nи выполни задание с ИИ-помощником.':lessons[selected]?.description||'Материалы урока готовятся.';
 dialog.querySelector('.ed-modal-note').textContent=selected===0?'///  Можно начать без оплаты.':'///  Урок '+num(selected);
 start.hidden=!lessons[selected];dialog.showModal();
}
pickup.onclick=openPickup;
async function select(i) {
 if(testMode && pickupReady) leaveLesson();
 if (busy || i<0 || i>=slots.length || (!testMode && (i !== 0 || done !== 0))) return;
 busy = true;
 selected = i;
 const run=++dispenseRun;
 root.classList.add('ed-dispensing');
 testMessage('DISPENSING '+num(i));
 render();
 const animation=root.edDispense?.(i);
 let landed=await (animation||fallbackDispense(i,run));
 if(!landed&&run===dispenseRun&&busy)landed=await fallbackDispense(i,run);
 if(run!==dispenseRun||!busy||!landed)return;
 root.classList.remove('ed-dispensing');
 pickupReady=true;pickup.hidden=false;root.classList.add('ed-pickup-ready');
 vend.innerHTML='<span class="ed-vend-content"><span class="ed-vend-label">ЗАБРАТЬ УРОК</span><span class="ed-vend-arrow" aria-hidden="true"><img src="ed-vend-arrow.svg" width="25" height="22" alt="" draggable="false"></span></span>';vend.disabled=false;
 status.textContent='ЗАБЕРИ УПАКОВКУ';
 if(testMode){tested.add(i);testMessage(num(i)+' READY · '+(root.dataset.edDispensePhase==='landed'?'3D':'SVG')+' · CLICK TRAY OR NEXT PRODUCT');render();vend.innerHTML='<span class="ed-vend-content"><span class="ed-vend-label">ЗАБРАТЬ УРОК</span><span class="ed-vend-arrow" aria-hidden="true"><img src="ed-vend-arrow.svg" width="25" height="22" alt="" draggable="false"></span></span>';status.textContent='ЗАБЕРИ УПАКОВКУ';}

}

function leaveLesson() {
 cancelDispense();
 clearTimeout(timer);
 video.pause();
 video.removeAttribute('src');
 video.load();
 playing = busy = false;
 homework.hidden = homework.disabled = false;
 selected = -1;
 root.classList.remove('ed-playing');
 workspace.classList.remove('ed-review');
 video.hidden = controls.hidden = chat.hidden = true;
 vend.hidden = false;
 messages.replaceChildren();
 input.value = '';
 tray.replaceChildren();
 render();
 fitChatToViewport();
 slots[Math.min(done, slots.length - 1)].focus({preventScroll:true});
}

dialog.querySelector('.ed-close').onclick = () => dialog.close();
dialog.addEventListener('close', () => { if (!playing && pickupReady) pickup.focus({preventScroll:true}); });
start.onclick = () => {
 playing = true;
 cancelDispense();
 dialog.close();
 root.classList.add('ed-playing');
 vend.hidden = true;
 video.hidden = controls.hidden = false;
 video.src = 'bunny-lesson-demo.mp4';
 status.textContent='УРОК '+num(selected);
 video.play().catch(() => {});
 fitChatToViewport();
 if(mobileDealer.matches&&!reducedMotion.matches)machine.animate([{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
 homework.focus({preventScroll:true});
};
controls.querySelector('.ed-return').onclick = () => returnFromPractice(true);
window.addEventListener('vedrushaa:scene-change', event => {
 if (event.detail.target === root || !busy) return;
 video.pause();
 if (!playing && !dialog.open) leaveLesson();
});

function updateChatScrollEdges(){
 const remaining=log.scrollHeight-log.clientHeight-log.scrollTop;
 log.style.setProperty('--ed-fade-top',log.scrollTop>2?'14px':'0px');
 log.style.setProperty('--ed-fade-bottom',remaining>2?'14px':'0px');
}
function scrollChatToEnd(){
 log.scrollTop=log.scrollHeight;
 updateChatScrollEdges();
}
log.addEventListener('scroll',updateChatScrollEdges,{passive:true});
const chatScrollObserver=new ResizeObserver(updateChatScrollEdges);
chatScrollObserver.observe(log);
chatScrollObserver.observe(messages);
function message(text, user = false) {
 const entry=document.createElement('div');entry.className=user?'ed-message ed-message-user':'ed-message ed-message-assistant';
 if(!user){const author=document.createElement('span');author.className='ed-message-author';author.textContent='ассистент';entry.append(author);}
 const bubble=document.createElement('p');if(user)bubble.className='ed-reply';bubble.textContent=text;entry.append(bubble);messages.append(entry);
 scrollChatToEnd();requestAnimationFrame(scrollChatToEnd);
}

const mobileDealer=matchMedia('(max-width:760px) and (orientation:portrait)');
const mobileBack=root.querySelector('.ed-mobile-back');
function updateMobileNavigation(){
 const practice=workspace.classList.contains('ed-review');
 mobileBack.hidden=!mobileDealer.matches||!playing;
 mobileBack.querySelector('span').textContent=practice?(done>selected?'К ВИТРИНЕ':'К ВИДЕО'):'НАЗАД';
}
mobileBack.onclick=()=>{if(practiceMotion)return;if(!chat.hidden)returnFromPractice(done>selected);else leaveLesson();};
function fitChatToViewport() {
 if (window.visualViewport && (mobileDealer.matches||!chat.hidden)) {
   root.style.setProperty('--ed-visible-height', window.visualViewport.height + 'px');
 }
 if(mobileDealer.matches)root.classList.toggle('ed-keyboard',document.activeElement===input&&window.visualViewport&&window.innerHeight-window.visualViewport.height>90);
 else root.classList.remove('ed-keyboard');
 updateMobileNavigation();
}
mobileDealer.addEventListener('change',fitChatToViewport);
input.addEventListener('focus',fitChatToViewport);
input.addEventListener('blur',fitChatToViewport);
window.visualViewport?.addEventListener('resize', fitChatToViewport);
log.addEventListener('wheel',e=>e.stopPropagation());
log.addEventListener('touchmove',e=>e.stopPropagation(),{passive:true});
input.addEventListener('input',()=>{input.style.height='26px';input.style.height=Math.min(96,Math.max(26,input.scrollHeight))+'px';});

// FLIP: animate the same live machine and video, never a cloned player.
// Uniform scale preserves the cabinet, typography and video proportions.
let practiceMotion=null;
const practiceTiming={duration:650,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'};
function stopPracticeMotion(){
 if(!practiceMotion)return;
 for(const animation of practiceMotion)animation.cancel();
 practiceMotion=null;
 delete workspace.dataset.edTransition;
}
function animateMachine(from,to){
 if(!from.width||!to.width)return null;
 const scale=from.width/to.width;
 return machine.animate([
  {transformOrigin:'0 0',transform:'translate('+ (from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+scale+')'},
  {transformOrigin:'0 0',transform:'none'}
 ],practiceTiming);
}
function transitionPractice(open,complete){
 if(practiceMotion)return;
 const motion= !reducedMotion.matches && innerWidth>760 && typeof machine.animate==='function';
 if(!motion){
  workspace.classList.toggle('ed-review',open);chat.hidden=!open;updateMobileNavigation();
  if(mobileDealer.matches&&!reducedMotion.matches){const target=open?chat:machine;target.animate([{opacity:0,transform:'translateX('+(open?24:-24)+'px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'});}
  complete();return;
 }
 const from=machine.getBoundingClientRect();
 const chatFrom=chat.getBoundingClientRect();
 workspace.classList.toggle('ed-review',open);
 if(open)chat.hidden=false;
 else chat.hidden=true;
 const to=machine.getBoundingClientRect();
 const animations=[];
 const move=animateMachine(from,to);if(move)animations.push(move);
 if(open){
  animations.push(chat.animate([{opacity:0,transform:'translateX(64px)'},{opacity:1,transform:'none'}],practiceTiming));
 }else{
  // Keep the real panel visually in place while it exits the flex layout.
  chat.hidden=false;
  const previous=chat.getAttribute('style');
  const restore=()=>{if(previous===null)chat.removeAttribute('style');else chat.setAttribute('style',previous);};
  Object.assign(chat.style,{position:'fixed',left:chatFrom.left+'px',top:chatFrom.top+'px',width:chatFrom.width+'px',height:chatFrom.height+'px',maxHeight:'none',margin:'0',zIndex:'5',pointerEvents:'none'});
  const out=chat.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(64px)'}],practiceTiming);
  animations.push(out);
  out.finished.then(()=>{chat.hidden=true;restore();},()=>{chat.hidden=true;restore();});
 }
 practiceMotion=animations;workspace.dataset.edTransition=open?'opening':'closing';
 Promise.allSettled(animations.map(animation=>animation.finished)).then(()=>{
  if(practiceMotion!==animations)return;
  stopPracticeMotion();complete();
 });
}
homework.onclick = () => {
 if (!chat.hidden||practiceMotion||!lessons[selected]) return;
 homework.hidden=true;video.pause();
 status.textContent='ВЫПОЛНИ ЗАДАНИЕ';
 chat.querySelector('h3').textContent=names[selected]+'.';
 chat.querySelector('.ed-chat-index').textContent=num(selected)+' / PRACTICE';
 if(!messages.children.length)message(selected===0?'Кого ты видишь на поляне?\nНачни ответ с I see и назови животное.':lessons[selected].task);
 form.hidden=false;back.hidden=false;back.textContent='К видео';back.classList.add('ed-back-practice');
 transitionPractice(true,()=>{
  fitChatToViewport();scrollChatToEnd();
  chat.querySelector('h3').focus({preventScroll:true});
 });
 fitChatToViewport();
};

function returnFromPractice(toGallery=false){
 if(practiceMotion)return;
 if(chat.hidden){if(toGallery)leaveLesson();return;}
 transitionPractice(false,()=>{
  if(toGallery||done>selected){leaveLesson();return;}
  status.textContent='УРОК '+num(selected);
  homework.hidden=false;homework.focus({preventScroll:true});
 });
}
back.onclick=()=>returnFromPractice(done>selected);

input.addEventListener('keydown', event => {
 if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
   event.preventDefault();
   form.requestSubmit();
 }
});

form.onsubmit = event => {
 event.preventDefault();
 const raw = input.value.trim();
 if (!raw || selected !== done) return;
 input.value = '';input.style.height='26px';
 message(raw, true);
 const normalized = raw.toLowerCase().replace(/’/g,"'").replace(/[.!?,]/g,' ').replace(/\s+/g,' ').trim();
 const lesson = lessons[selected];
 if (!lesson.accepts.test(normalized)) {
   message(selected===0&&/^i (?:can )?see (?:rabbit|bunny)$/.test(normalized)?'Почти! Перед rabbit нужен артикль a.\nПопробуй ещё раз: I see a …':lesson.hint);
   input.focus();
   return;
 }
 done++;
 message(lesson.explanation);
 updateProgress();
 status.textContent = 'ДОСТУПЕН ' + num(done);
 form.hidden = true;
 homework.disabled = true;
 back.textContent = 'К витрине';back.hidden=false;back.classList.remove('ed-back-practice');
 updateMobileNavigation();
 if(mobileDealer.matches)mobileBack.focus({preventScroll:true});else back.focus({preventScroll:true});
};
render();
fitChatToViewport();
})();
