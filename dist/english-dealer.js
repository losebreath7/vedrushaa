(()=>{'use strict';
const root=document.getElementById('english-dealer'), dialog=document.getElementById('ed-lesson');if(!root||!dialog)return;
const names=['SPEAK UP','NO FILTER','GRAMMAR','HOT TALK','NO PANIC','SMALL TALK','BAD HABITS','EXCUSES','SAY IT','FLIRT','REAL TALK','GET LOST','NO SHAME','GOSSIP','BIG MOOD','STORY TIME','WILD WORDS','AFTER DARK','NO DRAMA','CHILL OUT','GO OFF','MY TYPE','OH SHIT','BE BOLD','LEVEL UP','GOOD LUCK','NO LIMITS','FEEL IT','LAST CALL','FLUENT'];
const grid=root.querySelector('.ed-window'),tray=root.querySelector('.ed-tray'),progress=root.querySelector('.ed-progress'),status=root.querySelector('.ed-next'),title=dialog.querySelector('h2');let done=0,busy=false,selected=-1,timer;
const num=i=>String(i+1).padStart(2,'0');
function pack(i, className) {
 const image = document.createElement('img');
 image.alt = '';
 image.className = className;
 image.src = 'dealer-art/product' + num(i) + '.webp';
 image.loading = 'eager';
 image.decoding = 'async';
 return image;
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

dialog.querySelector('.ed-close').onclick = () => dialog.close();
dialog.addEventListener('close', () => { if (!playing) leaveLesson(); });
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
