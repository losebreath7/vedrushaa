(() => {
  const section = document.getElementById('kate');
  const panel = section.querySelector('.bio-panel');
  const classroom = section.querySelector('.classroom');
  const trigger = document.getElementById('speech-trigger');
  const bubble = document.getElementById('speech');
  function speech(show) {
    bubble.hidden = !show;
    trigger.setAttribute('aria-expanded', String(show));
  }
  trigger.onpointerenter = e => { if (e.pointerType === 'mouse') speech(true); };
  trigger.onpointerleave = e => { if (e.pointerType === 'mouse') speech(false); };
  trigger.onfocus = () => { if (trigger.matches(':focus-visible')) speech(true); };
  trigger.onblur = () => speech(false);
  trigger.onclick = e => speech(e.pointerType === 'mouse' || bubble.hidden);
  document.addEventListener('pointerdown', e => { if (!trigger.contains(e.target)) speech(false); });

  const pin = section.querySelector('.story-pin');
  const mobile = matchMedia('(max-width:700px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const scenes = window.kateScenes;
  const pages = [panel, classroom];
  const transcript = classroom.querySelector('.story-transcript');
  classroom.querySelector('.caption').textContent = transcript.textContent.trim();
  const classActors = classroom.querySelectorAll('.class-art');
  classActors.forEach(image => {
    image.dataset.from = image.matches('.teacher,.front') ? 'right' : image.matches('.left') ? 'left' : 'bottom';
  });
  const sceneLayout = scene => scene[mobile.matches ? 'mobile' : 'desktop'];
  function place(node, [x, y, w, h]) {
    Object.assign(node.style, {left:x+'px', top:y+'px', width:w+'px', height:h+'px'});
  }
  function populate(article, scene) {
    if (article.firstChild) return;
    const board = document.createElement('div');
    board.className = 'story-board';
    const layout = sceneLayout(scene);
    for (const layer of layout.layers) {
      const image = new Image();
      image.alt = '';
      image.decoding = 'async';
      image.src = 'story-art/'+layer.src;
      if (layer.from) image.dataset.from = layer.from;
      place(image, layer.box);
      board.append(image);
    }
    const caption = document.createElement('p');
    caption.className = 'story-copy';
    place(caption, layout.caption.box);
    caption.style.fontSize = layout.caption.size+'px';
    for (const [words, style] of layout.caption.runs) {
      const span = document.createElement('span');
      span.textContent = words;
      if (style.includes('Bold')) span.style.fontWeight = '700';
      if (style.includes('Italic')) span.style.fontStyle = 'italic';
      caption.append(span);
    }
    board.append(caption);
    article.append(board);
  }
  for (const scene of scenes) {
    const article = document.createElement('article');
    article.setAttribute('aria-label', scene.title);
    pin.append(article);
    pages.push(article);
  }
  section.classList.add('story-ready');
  pages.forEach(page => {
    page.classList.add('story-page');
    page.hidden = true;
    page.inert = true;
  });
  let active = -1;
  let busyUntil = 0;
  let animations = [];
  let outgoing = null;
  let height = 0;
  function show(next, animate) {
    if (next === active) return;
    const old = pages[active];
    const page = pages[next];
    const direction = next > active ? 1 : -1;
    animations.forEach(a => a.cancel());
    animations = [];
    if (outgoing) outgoing.hidden = true;
    outgoing = old;
    if (old) old.inert = true;
    speech(false);
    active = next;
    pin.dataset.step = next;
    // Loading one scene ahead keeps the initial page light on mobile.
    for (let i=Math.max(2,next-1); i<=Math.min(pages.length-1,next+1); i++) {
      populate(pages[i], scenes[i-2]);
    }
    page.hidden = false;
    page.inert = false;
    if (!old || !animate || reduced.matches) {
      if (old) old.hidden = true;
      outgoing = null;
      busyUntil = 0;
      return;
    }
    const move = (el, frames, options) => {
      const a = el.animate(frames, {easing:'ease-in-out', ...options});
      animations.push(a);
      return a;
    };
    old.style.zIndex = '2';
    page.style.zIndex = '1';
    const exit = move(old, [{transform:'none'},{transform:'translateX('+(-100*direction)+'%)'}], {duration:420});
    exit.onfinish = () => { old.hidden = true; old.style.zIndex = ''; };
    const actors = Array.from(page.querySelectorAll('[data-from]'));
    actors.forEach((actor,i) => {
      const edge = actor.dataset.from;
      const start = edge === 'bottom' ? 'translateY(105vh)' : edge === 'left' ? 'translateX(-105vw)' : 'translateX(105vw)';
      move(actor,[{transform:start,opacity:0},{transform:'none',opacity:1}],{delay:400+i*100,duration:480,fill:'backwards'});
    });
    const caption = page.querySelector('.story-copy,.caption');
    const end = actors.length ? 880+(actors.length-1)*100 : 420;
    if (caption) move(caption,[{opacity:0},{opacity:1}],{delay:end,duration:170,fill:'backwards'});
    busyUntil = performance.now()+end+(caption ? 170 : 0);
  }
  function readScroll(animate=true) {
    const position = -section.getBoundingClientRect().top / height;
    show(Math.max(0, Math.min(pages.length-1, Math.round(position))), animate);
  }
  function resize() {
    height = pin.clientHeight;
    if (!height) return;
    section.style.height = (height*pages.length)+'px';
    const w = mobile.matches ? 400 : 1920, h = mobile.matches ? 700 : 900;
    pin.style.setProperty('--board-width',w+'px');
    pin.style.setProperty('--board-height',h+'px');
    pin.style.setProperty('--board-scale',Math.min(pin.clientWidth/w,height/h));
    readScroll(false);
  }
  mobile.addEventListener('change',() => {
    pages.slice(2).forEach(p=>p.replaceChildren());
    if(active>=2) populate(pages[active],scenes[active-2]);
    resize();
  });
  resize();
  new ResizeObserver(resize).observe(pin);
  window.addEventListener('scroll',()=>readScroll(),{passive:true});
  // Wheel, keys and touch share the same stops, including the first and last.
  const blocked = () => document.querySelector('dialog[open],#intro:not([hidden]),#links:not([hidden])');
  function advance(dir, travel) {
    if (blocked()) return false;
    const bounds = section.getBoundingClientRect();
    const offset = -bounds.top;
    const last = (pages.length-1)*height;
    let next;
    if (offset < -2) {
      if(dir<0 || -offset>Math.max(travel,height+2)) return false;
      next=0;
    } else if(offset>last+2) {
      if(dir>0 || offset-last>Math.max(travel,height+2)) return false;
      next=pages.length-1;
    } else {
      if(performance.now()<busyUntil) return true;
      next=Math.round(offset/height)+dir;
    }
    window.scrollTo({top:window.scrollY+bounds.top+next*height,behavior:'instant'});
    readScroll();
    return true;
  }
  let wheelTime = -Infinity, wheelDirection = 0, caughtWheel = false;
  window.addEventListener('wheel',e=>{
    if(e.ctrlKey || !e.deltaY || Math.abs(e.deltaX)>Math.abs(e.deltaY) || blocked()) return;
    const now=performance.now(), dir=Math.sign(e.deltaY);
    if(now-wheelTime>180 || dir!==wheelDirection) caughtWheel=false;
    wheelTime=now; wheelDirection=dir;
    const factor=e.deltaMode===1 ? 18 : e.deltaMode===2 ? height : 1;
    if(caughtWheel || advance(dir,Math.abs(e.deltaY)*factor)) {caughtWheel=true;e.preventDefault();}
  },{passive:false});
  let start=null, consumed=false;
  window.addEventListener('touchstart',e=>{
    consumed=false;
    start=e.touches.length===1 ? [e.touches[0].clientX,e.touches[0].clientY] : null;
  },{passive:true});
  window.addEventListener('touchmove',e=>{
    if(!start || e.touches.length!==1 || blocked()) return;
    const dy=start[1]-e.touches[0].clientY;
    if(Math.abs(dy)<8 || Math.abs(dy)<Math.abs(start[0]-e.touches[0].clientX)) return;
    const b=section.getBoundingClientRect();
    const within = b.top<=2 && b.bottom>=height-2;
    const entering = dy>0 ? b.top>2 && b.top<=height+2 : b.bottom<height-2 && b.bottom>=-2;
    if(consumed || within || entering) {
      if(e.cancelable)e.preventDefault();
      if(!consumed && Math.abs(dy)>=32) consumed=advance(Math.sign(dy),Math.abs(dy));
    }
  },{passive:false});
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,button,a,[contenteditable=true]'))return;
    const dir = ['PageDown','ArrowDown'].includes(e.key) ? 1 : ['PageUp','ArrowUp'].includes(e.key) ? -1 : e.key===' ' ? (e.shiftKey?-1:1) : 0;
    if(dir && !e.repeat && advance(dir,height)) e.preventDefault();
  });
})();
