(() => {
  'use strict';
  // Boxes are relative to the Figma card, in [left, top, width, height] order.
  const scenes = [
  {
    id: 0,
    title: "Полный ноль",
    prompt: "Что мы делаем?",
    answers: [{"id":"a","text":"Показываем паспорт"},{"id":"b","text":"Спрашиваем, где туалет"},{"id":"c","text":"Показываем фотку, где мы на паспорт не похожи, зато красивые"}],
    correct: "a",
    question: {"desktop":{"panel":[1433,726],"art":{"sign":["sign",-60,0,485,162],"bubble":["passport",467,72,297,223],"actor":["reception-question",14,268,686,458]},"prompt":[984,136,201,29],"choices":[[822,205,570,135],[822,380,570,85],[822,505,570,85]]},"mobile":{"panel":[325,658],"art":{"sign":["sign",-21,0,207,69],"bubble":["passport",178,48,136,102],"actor":["reception-question",6,154,295,197]},"prompt":[87,378,126,18],"choices":[[14,414,295,70],[14,504,295,44],[14,569,295,48]]}},
    passed: {"note":"Ты уже прошла паспортный контроль. Английский официально не нулевой.","desktop":{"panel":[1433,726],"art":{"sign":["sign",-60,0,485,162],"actor":["reception-passed",14,268,686,458],"stamp":["passed",887,72,440,205]},"action":[957,497,300,70],"note":[822,354,570,58]},"mobile":{"panel":[325,658],"art":{"sign":["sign",-21,0,207,69],"actor":["reception-passed",6,142,313,209],"stamp":["passed",26,373,272,127]},"action":[14,583,296,48],"note":[14,517,296,36]}},
    failed: {"note":"Мимо! Can I see your passport? — просьба показать паспорт.","desktop":{"panel":[1433,726],"art":{"sign":["sign",-60,0,485,162],"actor":["reception-failed",14,268,686,458],"stamp":["failed",790,40,634,228]},"action":[886,497,450,70],"note":[822,349,570,58]},"mobile":{"panel":[325,658],"art":{"sign":["sign",-21,0,207,69],"actor":["reception-failed",6,142,313,209],"stamp":["failed",-34,346,392,141]},"action":[14,583,296,48],"note":[14,493,296,36]}}
  },
  {
    id: 1,
    title: "Хочу живой английский и сленг",
    prompt: "Что означает её фраза?",
    answers: [{"id":"a","text":"Поставила ступню вниз и позвонила ему с улицы"},{"id":"b","text":"Сказала «хватит», прямо указала ему на его враньё и решила больше не соглашаться на меньшее"},{"id":"c","text":"Сафонов, оплатить"}],
    correct: "b",
    question: {"desktop":{"panel":[1433,726],"art":{"actor":["slang-girl-question",-65,236,666,490],"bubble":["slang",354,45,480,206]},"prompt":[962,91,291,29],"choices":[[822,160,570,135],[822,335,570,180],[822,555,570,80]]},"mobile":{"panel":[350,660],"art":{"actor":["slang-girl-question",24,165,238,175],"bubble":["slang-mobile",-3,10,360,155]},"prompt":[86,356,182,18],"choices":[[24,387,305,72],[24,481,305,96],[24,598,305,43]]}},
    passed: {"note":"Ни одна ступня не пострадала. Put my foot down = настоять на своём.","desktop":{"panel":[1433,726],"art":{"stamp":["passed",887,74,440,205],"actor":["slang-girl-passed",30,250,521,476]},"action":[822,537,570,70],"note":[822,375,570,58]},"mobile":{"panel":[350,660],"art":{"actor":["slang-girl-passed",11,17,327,299],"stamp":["passed",22,356,308,144]},"action":[28,583,296,48],"note":[28,517,296,36]}},
    failed: {"note":"Мимо, но ступню жалко. Put my foot down = настоять на своём.","desktop":{"panel":[1433,726],"art":{"stamp":["failed",790,42,634,228],"actor":["slang-girl-failed",61,250,521,476]},"action":[822,537,570,70],"note":[822,370,570,58]},"mobile":{"panel":[350,660],"art":{"actor":["slang-girl-failed",15,24,320,292],"stamp":["failed",-40,321,431,155]},"action":[28,583,296,48],"note":[28,493,296,36]}}
  },
  {
    id: 2,
    title: "Хочу говорить как герцог",
    prompt: "Как герцог скажет:\n«Зря я не лёг пораньше»?",
    answers: [{"id":"a","text":"I should go to bed earlier"},{"id":"b","text":"I should have went to bed earlier"},{"id":"c","text":"I should’ve gone to bed earlier"}],
    correct: "c",
    question: {"desktop":{"panel":[1433,726],"art":{"actor":["duke-question",-60,96,945,630],"bubble":["reels",444,51,404,168]},"prompt":[950,121,315,58],"choices":[[822,219,570,135],[822,394,570,85],[822,519,570,85]]},"mobile":{"panel":[325,658],"art":{"actor":["duke-question",-22,98,334,223],"bubble":["reels",138,51,203,85]},"prompt":[64,354,197,36],"choices":[[13,405,298,71],[13,497,298,44],[13,562,298,44]]}},
    passed: {"note":"Ваше Сиятельство, should’ve gone — это про то, что стоило сделать, но уже поздно.","desktop":{"panel":[1433,726],"art":{"stamp":["passed",887,74,440,205],"actor":["duke-passed",0,154,778,572]},"action":[822,537,570,70],"note":[822,359,570,87]},"mobile":{"panel":[325,658],"art":{"actor":["duke-passed",6,91,313,230],"stamp":["passed",8,329,308,144]},"action":[14,583,296,48],"note":[14,517,296,54]}},
    failed: {"note":"Ваше Сиятельство, после should have нужна третья форма глагола: gone.","desktop":{"panel":[1433,726],"art":{"stamp":["failed",790,42,634,228],"actor":["duke-failed",0,169,757,557]},"action":[822,537,570,70],"note":[822,370,570,58]},"mobile":{"panel":[325,658],"art":{"actor":["duke-failed",12,99,302,222],"stamp":["failed",-54,321,431,155]},"action":[14,583,296,48],"note":[14,493,296,36]}}
  },
  {
    id: 3,
    title: "Уши не понимают",
    prompt: "Во сколько она придёт?",
    answers: [{"id":"a","text":"Будет в семь"},{"id":"b","text":"Будет в восемь"},{"id":"c","text":"Всё отменяется, можно снимать джинсы"}],
    correct: "b",
    audio: "quiz/message.mp3",
    question: {"desktop":{"panel":[1433,726],"art":{"player":["player",431,78,440,147],"actor":["headphones-question",11,196,705,530]},"prompt":[939,196,291,29],"choices":[[822,265,570,85],[822,390,570,85],[822,515,570,85]]},"mobile":{"panel":[325,658],"art":{"player":["player",148,70,177,59],"actor":["headphones-question",-6,137,301,226]},"prompt":[71,394,182,18],"choices":[[10,431,305,45],[10,498,305,45],[10,565,305,48]]}},
    passed: {"note":"Джинсы пока оставляем. I won’t make it till eight = раньше восьми не успею.","desktop":{"panel":[1433,726],"art":{"actor":["headphones-passed",43,196,705,530],"stamp":["passed",887,74,440,205]},"action":[822,537,570,70],"note":[822,369,570,87]},"mobile":{"panel":[325,658],"art":{"actor":["headphones-passed",6,78,313,235],"stamp":["passed",8,354,308,144]},"action":[14,583,296,48],"note":[14,517,296,54]}},
    failed: {"note":"Не спеши снимать джинсы. Till eight = до восьми. Переслушай голосовуху.","desktop":{"panel":[1433,726],"art":{"actor":["headphones-failed",0,196,705,530],"stamp":["failed",790,42,634,228]},"action":[822,537,570,70],"note":[822,359,570,87]},"mobile":{"panel":[325,658],"art":{"actor":["headphones-failed",6,78,313,235],"stamp":["failed",-54,321,431,155]},"action":[14,583,296,48],"note":[14,493,296,36]}}
  },
  {
    id: 4,
    title: "Свободно говорю, нужна практика",
    prompt: "Выбери свою позицию",
    answers: [{"id":"a","text":"Защищаю голосовухи"},{"id":"b","text":"Требую оглавление"}],
    question: {"desktop":{"panel":[1433,726],"art":{"actor":["host-question",0,205,570,521],"bubble":["voice",378,54,474,204]},"prompt":[969,228,275,29],"choices":[[822,297,570,80],[822,417,570,80]]},"mobile":{"panel":[325,658],"art":{"actor":["host-question",0,162,262,239],"bubble":["voice-mobile",-5,14,345,148]},"prompt":[77,438,172,18],"choices":[[10,487,305,45],[10,552,305,45]]}},
    recording: {"note":"Говори вслух. Аудио не сохраняется.","desktop":{"panel":[1433,726],"art":{"actor":["host-recording",-2,149,577,576]},"action":[822,537,570,70],"note":[822,417,570,29],"status":[822,187,570,58],"time":[822,263,570,29],"wave":[975,317,265,64]},"mobile":{"panel":[325,658],"art":{"actor":["host-recording",6,87,313,312]},"action":[14,583,296,48],"note":[14,534,296,18],"status":[14,415,296,29],"time":[14,449,296,18],"wave":[88,482,149,32]}},
    completed: {"note":"Если уже начала спорить с экраном, тебе пора в разговорный клуб.","desktop":{"panel":[1433,726],"art":{"actor":["host-completed",0,149,572,577]},"action":[822,537,570,70],"note":[822,354,570,58],"status":[822,254,570,58]},"mobile":{"panel":[325,658],"art":{"actor":["host-completed",6,83,313,316]},"action":[14,583,296,48],"note":[14,467,296,36],"status":[14,419,296,29]}}
  }
  ];
  const speech = [
    'Can I see your passport?',
    'I finally put my foot down, called him out on his bullshit, and decided I wasn’t going to settle for less anymore.',
    'Вчера в три ночи я всё ещё листал рилсы.',
    '',
    'Voice notes longer than two minutes should come with a table of contents. You have 20 seconds to change my mind.'
  ];
  const dialog = document.querySelector('#english-quiz');
  const card = dialog.querySelector('.eq-card');
  const content = card.querySelector('.eq-content');
  const close = dialog.querySelector('.eq-close');
  const triggers = document.querySelectorAll('#check .chip');
  const portrait = matchMedia('(max-width: 900px), (orientation: portrait)');
  const layout = () => portrait.matches ? 'mobile' : 'desktop';
  let scene, opener, audio, timer, start, state='closed', revision=0;

  const url = name => 'quiz/'+name+'.webp'+(name.startsWith('host-')?'?v=176':'');
  const cache = new Map();
  function warm(name) {
    if (!cache.has(name)) {
      const img = new Image();
      img.decoding='async';
      img.src=url(name);
      cache.set(name,img);
    }
    return cache.get(name);
  }
  function preload(view) {
    for(const [name] of Object.values(view[layout()].art)) if(name!=='player') warm(name);
  }
  function approach() {
    if(!portrait.matches) warm('space');
    scenes.forEach(s=>preload(s.question));
  }
  window.addEventListener('vedrushaa:scene-change',({detail})=>{
    if(detail.id==='check'||detail.id==='kate:'+window.kateScenes.length) approach();
    if(dialog.open && detail.id!=='check') dismiss();
  });
  function resetMedia(){
    clearInterval(timer);
    if(audio){
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audio=null;
    }
  }
  function dismiss(){
    if(!dialog.open)return;
    ++revision;
    resetMedia();
    dialog.close();
    content.replaceChildren();
    dialog.dataset.state=state='closed';
    opener.setAttribute('aria-expanded','false');
    opener.focus({preventScroll:true});
  }
  close.onclick=dismiss;
  dialog.oncancel=e=>{e.preventDefault();dismiss();};
  dialog.onclick=e=>{if(e.target===dialog)dismiss();};
  dialog.querySelector('.eq-menu').onclick=()=>{dismiss();document.querySelector('#menu').click();};

  function player(button){
    const sound=audio=new Audio();
    sound.preload='metadata';
    const duration=document.createElement('span');
    duration.className='eq-duration';
    // The exported player had Play and a fixed timestamp baked into it.
    // Draw the two states in the same coordinate system as the message.
    const bars=[9,15,12,22,10,14,24,32,21,10,15,9,21,29,18,11,16,10,7]
      .map((h,i)=>`<rect x="${58+i*4.25}" y="${30-h/2}" rx="1.25" width="2.5" height="${h}"/>`).join('');
    button.innerHTML=`<svg viewBox="0 0 180 60" aria-hidden="true">
      <path d="M5 52Q13 46 11 39C5 23 14 8 30 8H153C182 8 182 52 153 52H31Q23 52 17 48Q13 52 5 52Z"
        fill="#f9e6d7" stroke="#441f15" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="32" cy="30" r="15" fill="#914839"/>
      <path class="eq-symbol" fill="#fff2e5"/>
      <g fill="#442117">${bars}</g>
      <clipPath id="eq-played"><rect class="eq-progress" x="58" width="0" height="60"/></clipPath>
      <g clip-path="url(#eq-played)" fill="#c14c42">${bars}</g>
    </svg>`;
    button.append(duration);
    const symbol=button.querySelector('.eq-symbol');
    const progress=button.querySelector('.eq-progress');
    function update(){
      const playing=!sound.paused && !sound.ended;
      button.setAttribute('aria-label',playing?'Пауза':'Прослушать сообщение');
      symbol.setAttribute('d',playing?'M26 23h4v14h-4z M34 23h4v14h-4z':'M28 22L40 30L28 38Z');
      const total=Number.isFinite(sound.duration)?sound.duration:0;
      const seconds=Math.ceil(Math.max(0,total-sound.currentTime));
      duration.textContent='0:'+String(seconds).padStart(2,'0');
      progress.setAttribute("width",total?79*sound.currentTime/total:0);
    }
    sound.onloadedmetadata=sound.onplay=sound.onpause=sound.ontimeupdate=update;
    sound.onended=()=>{sound.currentTime=0;update();};
    button.onclick=async()=>{
      if(!sound.paused){sound.pause();update();return;}
      try { await sound.play();update(); }
      catch { if(audio===sound){duration.textContent='↻';button.setAttribute('aria-label','Повторить загрузку');sound.load();} }
    };
    update();
    sound.src=scene.audio;
  }

  function show(next){
    const id=++revision;
    const changing=next!==state;
    resetMedia();
    dialog.dataset.state=state=next;
    const view=scene[next], mobile=portrait.matches;
    const spec=view[layout()];
    const [w,h]=spec.panel;
    card.style.setProperty('--width',w+'px');
    card.style.setProperty('--height',h+'px');
    const before=content.querySelector('.eq-actor');
    const fragment=document.createDocumentFragment();
    function add(tag,role,[x,y,width,height],text){
      const el=document.createElement(tag);
      el.className='eq-'+role;
      if(tag==='button')el.type='button';
      if(text)el.textContent=text;
      // Centre wrapped text on its design baseline, leaving space for extra lines.
      if(['note','prompt','status','time'].includes(role))y+=height/2;
      Object.assign(el.style,{left:x/w*100+'%',top:y/h*100+'%',width:width/w*100+'%',height:height/h*100+'%'});
      fragment.append(el);
      return el;
    }
    for(const [role,[name,...box]] of Object.entries(spec.art)){
      if(role==='player'){
        player(add('button',role,box));
        continue;
      }
      const img=add('img',role,box);
      img.alt=role==='bubble'?speech[scene.id]:role==='stamp'?name.toUpperCase():role==='sign'?'Reception':'';
      img.src=warm(name).src;
      if(role==='actor' && before && before.src!==img.src){
        img.style.opacity='0';
        fragment.append(before);
        img.decode().then(()=>{
          if(revision!==id)return;
          img.style.opacity='1';
          before.style.opacity='0';
          before.getAnimations().length ? Promise.allSettled(before.getAnimations().map(a=>a.finished)).then(()=>before.remove()) : before.remove();
        }).catch(()=>{if(revision===id){img.remove();before.style.opacity='1';}});
      }
    }
    if(scene.id===4 && (next==='question'||!mobile)){
      const [x,y,width,height]=spec.art.actor.slice(1);
      const tail=mobile?20:44;
      add('span','desk',[x+width-2,y+height-(mobile?15:33),tail,mobile?15:33]);
    }
    if(next==='question'){
      const [x,y,width,height]=spec.prompt;
      const available=spec.choices[0][2];
      add('h3','prompt',[x+(width-available)/2,y,available,height],scene.prompt);
      scene.answers.forEach(({text,id},i)=>{
        const answer=add('button','answer',spec.choices[i],text);
        answer.dataset.id=id;
        answer.onclick=()=>show(scene.correct ? (id===scene.correct?'passed':'failed') : 'recording');
      });
    }else{
      if(spec.status)add('h3','status',spec.status,next==='recording'?'Recording…':'TIME’S UP!');
      const note=add('p','note',spec.note,view.note);
      note.setAttribute('role','status');
      const action=add('button','action',spec.action,next==='failed'?'Попробовать ещё раз':next==='recording'?'Stop recording':'Вернуться');
      action.onclick=next==='failed'?()=>show('question'):next==='recording'?()=>show('completed'):dismiss;
      if(next==='recording'){
        const time=add('span','time',spec.time);
        const wave=add('span','wave',spec.wave);
        wave.setAttribute('aria-hidden','true');
        [14,27,45,22,54,37,64,40,23,50,31,61,38,19,45,27,13].forEach((value,i)=>{
          const bar=document.createElement('i');
          bar.style.height=value/64*100+'%';
          bar.style.animationDelay=-(i*0.17)+'s';
          wave.append(bar);
        });
        if(changing)start=performance.now();
        function tick(){
          const sec=Math.min(20,Math.floor((performance.now()-start)/1000));
          time.textContent='0:'+String(sec).padStart(2,'0')+' / 0:20';
          if(sec===20){clearInterval(timer);wave.classList.add('stopped');}
        }
        timer=setInterval(tick,200);
        tick();
      }
    }
    content.replaceChildren(fragment);
    if(dialog.open)content.querySelector('.eq-action,.eq-answer')?.focus({preventScroll:true});
  }
  for(const trigger of triggers){
    const item=scenes[Number(trigger.dataset.answer)];
    trigger.removeAttribute('aria-pressed');
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-controls',dialog.id);
    trigger.setAttribute('aria-expanded','false');
    trigger.addEventListener('pointerenter',()=>preload(item.question));
    trigger.addEventListener('focus',()=>preload(item.question));
    trigger.addEventListener('click',e=>{
      e.stopImmediatePropagation();
      if(dialog.open)return;
      opener=trigger;
      scene=item;
      dialog.setAttribute('aria-label',scene.title);
      trigger.setAttribute('aria-expanded','true');
      show('question');
      dialog.showModal();
      card.focus({preventScroll:true});
      preload(scene.passed||scene.recording);
      preload(scene.failed||scene.completed);
    },true);
  }
  portrait.addEventListener('change',()=>{if(dialog.open)show(state);});
})();
