(()=>{'use strict';
const root=document.getElementById('english-dealer'), dialog=document.getElementById('ed-lesson');if(!root||!dialog)return;
const names=['SPEAK UP','NO FILTER','GRAMMAR','HOT TALK','NO PANIC','SMALL TALK','BAD HABITS','EXCUSES','SAY IT','FLIRT','REAL TALK','GET LOST','NO SHAME','GOSSIP','BIG MOOD','STORY TIME','WILD WORDS','AFTER DARK','NO DRAMA','CHILL OUT','GO OFF','MY TYPE','OH SHIT','BE BOLD','LEVEL UP','GOOD LUCK','NO LIMITS','FEEL IT','LAST CALL','FLUENT'];
const grid=root.querySelector('.ed-window'),tray=root.querySelector('.ed-tray'),progress=root.querySelector('.ed-progress'),status=root.querySelector('.ed-next'),title=dialog.querySelector('h2');let done=0,busy=false,selected=-1,timer;
const num=i=>String(i+1).padStart(2,'0');
// Original vector packaging, constructed from geometry rather than imported art.
const palettes=[
 ['#d7c6a2','#9d382d','#352b25'],['#ba372e','#e9d8b7','#442322'],['#59746a','#e9dec6','#182f2c'],
 ['#d6a64f','#a3392d','#4b2b1d'],['#7f9091','#e9d8bd','#29383c'],['#d9b8a5','#732f39','#48252d'],
 ['#a8a47a','#dcd2ae','#383d27'],['#aa4238','#edcda0','#58221e'],['#d3c4a7','#535e71','#313a48'],['#a77b54','#e6d5aa','#4a3324']
];
let packSerial=0;
function pack(i,className) {
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 104 129');
 svg.setAttribute('class',className);
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('focusable','false');
 const id='edp'+(++packSerial),[main,accent,dark]=palettes[(i+Math.floor(i/10)*3)%palettes.length];
 const kind=(i*7+Math.floor(i/10))%5;
 const x=kind===2?10:kind===3?18:22,w=104-2*x;
 const y=kind===2?28:kind===3?6:9,h=119-y;
 const label=names[i].split(' ');
 const outline=kind===1?'M22 30 L30 19 L30 10 Q52 5 74 10 L74 19 L82 30 L85 113 Q52 124 19 113 Z':kind===3?'M24 24 L40 16 L40 5 H64 V16 L80 24 L84 111 Q52 123 20 111 Z':kind===2?'M10 28 L94 28 L92 119 L12 119 Z':kind===4?'M24 14 L80 14 L88 25 L84 118 L20 118 L16 25 Z':'M22 13 Q52 5 82 13 L82 112 Q52 124 22 112 Z';
 const shape=kind===0?'can':kind===1?'bottle':kind===2?'box':kind===3?'carton':'pouch';
 svg.dataset.packShape=shape;
 svg.innerHTML=`
 <defs>
 <linearGradient id="${id}body" x1="0" x2="1"><stop stop-color="${dark}"/><stop offset=".13" stop-color="${main}"/><stop offset=".32" stop-color="${main}"/><stop offset=".55" stop-color="${main}"/><stop offset=".83" stop-color="${dark}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
 <linearGradient id="${id}shine"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".27" stop-color="#fff" stop-opacity=".29"/><stop offset=".39" stop-color="#fff" stop-opacity=".06"/><stop offset=".8" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
 <linearGradient id="${id}metal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d8d1be"/><stop offset=".35" stop-color="#746f65"/><stop offset=".55" stop-color="#f0e7ce"/><stop offset="1" stop-color="#48433b"/></linearGradient>
 <clipPath id="${id}clip"><path d="${outline}"/></clipPath>
 </defs>
 <ellipse cx="52" cy="122" rx="39" ry="5" fill="#000" opacity=".62"/>
 <path d="${outline}" fill="url(#${id}body)" stroke="${dark}" stroke-width="1.1"/>
 <g clip-path="url(#${id}clip)">
 <path d="M0 39 L104 24 V51 L0 66 Z" fill="${accent}" opacity=".94"/>
 <path d="M0 93 L104 76 V102 L0 119 Z" fill="${accent}" opacity=".82"/>
 <path d="M0 43 L104 28 M0 96 L104 79" stroke="#fff4dd" stroke-width=".8" opacity=".6"/>
 <path d="M${x+4} 50 H${104-x-4} V91 H${x+4} Z" fill="${main}" opacity=".88"/>
 <text x="52" y="58" text-anchor="middle" fill="${dark}" font-family="Arial,sans-serif" font-size="5.6" font-weight="700" letter-spacing="1.1">VEDRUSHAA</text>
 <text x="52" y="71" text-anchor="middle" fill="${dark}" font-family="Arial,sans-serif" font-size="${label[0].length>7?10:12}" font-weight="900">${label[0]}</text>
 <text x="52" y="83" text-anchor="middle" fill="${dark}" font-family="Arial,sans-serif" font-size="10" font-weight="900">${label[1]||'ENGLISH'}</text>
 <text x="52" y="106" text-anchor="middle" fill="${dark}" font-family="monospace" font-size="6">LESSON / ${num(i)}</text>
 <rect x="0" y="0" width="104" height="129" fill="url(#${id}shine)"/>
 <path d="M${x+5} ${y+8} V${h+y-8}" stroke="#fff" stroke-opacity=".24" stroke-width="1.4"/>
 </g>
 ${kind===0?`<ellipse cx="52" cy="13" rx="30" ry="6" fill="url(#${id}metal)" stroke="#403b35"/><ellipse cx="52" cy="13" rx="19" ry="3.3" fill="none" stroke="#55534b"/><path d="M47 11 h10 v3 h-10z" fill="#535048"/><path d="M22 112 Q52 121 82 112" fill="none" stroke="url(#${id}metal)" stroke-width="4"/>`:kind===1?`<rect x="31" y="8" width="42" height="12" rx="3" fill="url(#${id}metal)"/><path d="M36 9v9m6-9v9m6-9v9m6-9v9m6-9v9m6-9v9" stroke="#554e44" opacity=".7"/>`:kind===3?`<rect x="40" y="3" width="24" height="10" rx="2" fill="${accent}"/><path d="M24 24 L52 29 L80 24 M52 29 V114" fill="none" stroke="#fff" opacity=".18"/>`:`<path d="M${x} ${y} H${x+w} M${x} 116 H${x+w}" stroke="#fff" opacity=".25" stroke-width="2"/>`}
 `;
 return svg;
}
const slots = names.map((name, i) => {
 const button = document.createElement('button');
 button.type = 'button';
 button.className = 'ed-slot';
 const label = document.createElement('span');
 label.textContent = num(i);
 button.append(pack(i,'ed-pack'), label);
 button.addEventListener('click', () => select(i));
 grid.append(button);
 return button;
});
const meter = root.querySelector('.ed-meter');
const segments = Array.from({length: 30}, () => document.createElement('span'));
meter.replaceChildren(...segments);
const vend = root.querySelector('.ed-vend');
vend.onclick = () => select(done);

function updateProgress() {
 progress.textContent = String(done).padStart(2,'0') + ' / ' + slots.length;
 root.querySelector('.ed-count').textContent = progress.textContent;
 segments.forEach((segment, i) => segment.classList.toggle('is-complete', i < done));
}

function render() {
 updateProgress();
 vend.disabled = busy || done === slots.length;
 status.textContent = busy ? 'УРОК ' + num(selected) : done === slots.length ? 'ГОТОВО' : 'ВЫБЕРИ УРОК';
 if (!busy && done < slots.length) {
   const arrow = document.createElement('span');
   arrow.className = 'ed-next-arrow';
   arrow.setAttribute('aria-hidden', 'true');
   arrow.textContent = '↗';
   status.append(arrow);
 }
 slots.forEach((slot, i) => {
   const available = !busy && i === done;
   slot.disabled = !available;
   slot.classList.toggle('is-empty', i < done || i === selected);
   if (available) slot.setAttribute('aria-current', 'step');
   else slot.removeAttribute('aria-current');

   slot.setAttribute('aria-label', (available ? 'Забрать урок ' : 'Урок ') + num(i) + ' — ' + names[i]);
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
const form = chat.querySelector('form');
const input = form.querySelector('textarea');
const back = chat.querySelector('.ed-back');
const start = dialog.querySelector('.ed-start');
let playing = false;

function select(i) {
 if (busy || i !== done) return;
 busy = true;
 selected = i;
 render();
 tray.replaceChildren(pack(i, 'ed-drop'));
 timer = setTimeout(() => {
   title.textContent = num(i) + ' / ' + names[i];
   dialog.querySelector('.ed-description').textContent = lessons[i]?.description || 'Материалы урока готовятся.';
   start.hidden = !lessons[i];
   dialog.showModal();
 }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500);
}

function leaveLesson() {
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
 log.replaceChildren();
 input.value = '';
 tray.replaceChildren();
 render();
 slots[Math.min(done, slots.length - 1)].focus({preventScroll:true});
}

dialog.querySelector('.ed-close').onclick = () => { dialog.close(); if (!playing && busy) leaveLesson(); };
dialog.addEventListener('close', () => { if (!playing && busy) leaveLesson(); });
start.onclick = () => {
 playing = true;
 dialog.close();
 root.classList.add('ed-playing');
 vend.hidden = true;
 video.hidden = controls.hidden = false;
 video.src = 'bunny-lesson-demo.mp4';
 video.play().catch(() => {});
 homework.focus({preventScroll:true});
};
controls.querySelector('.ed-return').onclick = leaveLesson;
window.addEventListener('vedrushaa:scene-change', event => {
 if (event.detail.target === root || !busy) return;
 video.pause();
 if (!playing && !dialog.open) leaveLesson();
});

function message(text, user = false) {
 const bubble = document.createElement('p');
 if (user) bubble.className = 'ed-reply';
 bubble.textContent = text;
 log.append(bubble);
 log.scrollTop = log.scrollHeight;
}

function fitChatToViewport() {
 if (!chat.hidden && window.visualViewport) {
   chat.style.setProperty('--ed-visible-height', window.visualViewport.height + 'px');
 }
}
window.visualViewport?.addEventListener('resize', fitChatToViewport);

homework.onclick = () => {
 if (!chat.hidden) return;
 homework.hidden = true;
 video.pause();
 const before = machine.getBoundingClientRect();
 workspace.classList.add('ed-review');
 chat.hidden = false;
 fitChatToViewport();
 const after = machine.getBoundingClientRect();
 if (after.width && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
   machine.animate([{transformOrigin:'left center',transform:'translateX(' + (before.x-after.x) + 'px) scaleX(' + before.width/after.width + ')'}, {transformOrigin:'left center',transform:'none'}], {duration:420,easing:'ease-out'});
   chat.animate([{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}], {duration:420});
 }
 chat.querySelector('h3').textContent = num(selected) + ' / ' + names[selected];
 chat.querySelector('.ed-task').textContent = lessons[selected].task;
 form.hidden = false;
 back.textContent = 'К видео';
 chat.querySelector('h3').focus({preventScroll:true});
};

back.onclick = () => {
 if (done > selected) return leaveLesson();
 workspace.classList.remove('ed-review');
 chat.hidden = true;
 homework.hidden = false;
 homework.focus({preventScroll:true});
};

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
 input.value = '';
 message(raw, true);
 const normalized = raw.toLowerCase().replace(/’/g,"'").replace(/[.!?,]/g,' ').replace(/\s+/g,' ').trim();
 const lesson = lessons[selected];
 if (!lesson.accepts.test(normalized)) {
   message(lesson.hint);
   input.focus();
   return;
 }
 done++;
 message(lesson.explanation);
 updateProgress();
 status.textContent = 'ДОСТУПЕН ' + num(done);
 form.hidden = true;
 homework.disabled = true;
 back.textContent = 'К витрине';
 back.focus({preventScroll:true});
};
render();
})();
