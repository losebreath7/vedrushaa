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
  const mobile = matchMedia('(max-width:700px), (orientation:portrait)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const scenes = window.kateScenes;
  classroom.remove();
  const pages = [panel];
  const sceneLayout = scene => scene[mobile.matches ? 'mobile' : 'desktop'];
  // Lay out each exported layer in viewport coordinates, not a letterboxed artboard.
  const geometry = new WeakMap();
  function place(node, box, kind, size) {
    geometry.set(node, {box,kind,size});
  }
  function layoutBoard(board) {
    const W = pin.clientWidth, H = pin.clientHeight;
    if (!W || !H) return;
    const dw = mobile.matches ? 400 : 1920, dh = mobile.matches ? 700 : 900;
    const sx = W/dw, sy = H/dh, contain = Math.min(sx,sy);
    const edge = 2;
    for (const node of board.children) {
      const data = geometry.get(node);
      if (!data) continue;
      const [x,y,w,h] = data.box;
      let left,top,width,height;
      if (data.kind === 'caption') {
        const font = Math.max(mobile.matches ? 14 : 16, data.size*contain);
        width = Math.min(W-24, Math.max(w*sx, w*contain));
        left = Math.max(12, Math.min(x*sx,W-width-12));
        top = Math.max(mobile.matches ? 56 : 24,y*sy);
        Object.assign(node.style,{left:left+'px',top:top+'px',width:width+'px',height:'auto',fontSize:font+'px',whiteSpace:'pre-line'});
        continue;
      }
      const l = x<=edge, r = x+w>=dw-edge, t = y<=edge, b = y+h>=dh-edge;
      // Preserve aspect ratio. Edge-spanning scenery covers its allocated region;
      // interior actors retain contain scale and their relative ground/contact point.
      const spanning = data.kind !== 'actor' && ((l&&r)||(t&&b));
      const scale = spanning ? Math.max(sx,sy) : contain;
      width=w*scale; height=h*scale;
      left=(x+w/2)*sx-width/2;
      top=(y+h)*sy-height;
      if(l&&!r)left=0;
      if(r&&!l)left=W-width;
      if(t&&!b)top=0;
      if(b&&!t)top=H-height;
      if(l&&r)left=(W-width)/2;
      if(t&&b)top=(H-height)/2;
      Object.assign(node.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
    }
  }
  function populate(article, scene) {
    if (article.firstChild) return;
    const board = document.createElement('div');
    board.className = 'story-board';
    board.style.isolation = 'isolate';
    const layout = sceneLayout(scene);
    for (const layer of layout.layers) {
      const image = new Image();
      image.alt = '';
      image.decoding = 'async';
      image.src = 'story-art/'+layer.src;
      const [x,y,w,h] = layer.box;
      const width = mobile.matches ? 400 : 1920;
      const height = mobile.matches ? 700 : 900;
      image.dataset.from = layer.from || (y+h < height*.4 ? 'top' :
        x+w/2 < width*.48 ? 'left' : x+w/2 > width*.52 ? 'right' : 'bottom');
      // Keep scenery behind the main artwork regardless of the export order.
      // Explicit depth overrides are available for intentional foreground details.
      image.style.zIndex = String(layer.depth ?? (layer.from ? 30 : 10));
      place(image, layer.box, layer.from ? 'actor' : 'scenery');
      board.append(image);
    }
    const caption = document.createElement('p');
    caption.className = 'story-copy';
    caption.style.zIndex = '50';
    place(caption, layout.caption.box, 'caption', layout.caption.size);
    for (const [words, style] of layout.caption.runs) {
      const span = document.createElement('span');
      span.textContent = words;
      if (style.includes('Bold')) span.style.fontWeight = '700';
      if (style.includes('Italic')) span.style.fontStyle = 'italic';
      caption.append(span);
    }
    board.append(caption);
    article.append(board);
    layoutBoard(board);
  }
  for (const scene of scenes) {
    const article = document.createElement('article');
    article.setAttribute('aria-label', scene.title);
    pin.append(article);
    pages.push(article);
  }
  const responsiveStyle = document.createElement('style');
  responsiveStyle.textContent = '#kate.story-ready .story-board{inset:0;width:100%;height:100%;transform:none;overflow:visible}';
  document.head.append(responsiveStyle);
  section.classList.add('story-ready');
  pages.forEach(page => {
    page.classList.add('story-page');
    page.hidden = true;
    page.inert = true;
  });
  const storyControl = document.createElement('button');
  storyControl.type = 'button';
  storyControl.className = 'story-skip-control';
  storyControl.hidden = true;
  pin.append(storyControl);
  let skipping = false;
  function updateStoryControl() {
    const last = active === pages.length-1;
    storyControl.hidden = active < 1 || skipping;
    storyControl.classList.toggle('is-return',last);
    storyControl.textContent = last ? 'в начало' : 'пропустить';
    storyControl.setAttribute('aria-label',last?'Вернуться к первой сцене истории':'Пропустить историю');
  }
  storyControl.addEventListener('click',()=>{
    if(skipping || active<1 || finishMotion) return;
    if(active===pages.length-1){
      document.documentElement.classList.add('story-overlap');
      window.scrollTo({top:scrollY+section.getBoundingClientRect().top+height,behavior:'instant'});
      show(1,true);
      document.documentElement.classList.remove('story-overlap');
      return;
    }
    // Jump directly to the next section, keeping the currently visible artwork
    // until its exit animation finishes. Never play intermediate story pages.
    skipping=true;
    updateStoryControl();
    document.documentElement.classList.add('story-overlap');
    goToStop(check);
    if(reduced.matches){
      skipping=false;
      document.documentElement.classList.remove('story-overlap');
      readScroll(false);
      return;
    }
    crossBoundary(check,false,()=>{
      skipping=false;
      readScroll(false);
      updateStoryControl();
    });
  });
  let active = -1;
  let busyUntil = 0;
  let height = 0, layoutWidth = 0, layoutMobile = null;
  let finishMotion = null;
  let boundaryTarget = null;
  const home = document.getElementById('home');
  const check = document.getElementById('check');
  // Match menu navigation on iPhone, including the pricing video's negative
  // scroll-margin. Keep the existing desktop and internal story coordinates.
  const iosStops = () => CSS.supports('-webkit-touch-callout','none') && matchMedia('(max-width:700px)').matches;
  const stopOffset = el => iosStops() ? (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) : 0;
  const stopDelta = el => el.getBoundingClientRect().top - stopOffset(el);
  function goToStop(el) {
    if(iosStops()) el.scrollIntoView({block:'start',behavior:'instant'});
    else window.scrollTo({top:scrollY+el.getBoundingClientRect().top,behavior:'instant'});
  }
  function edgeSettled() {
    if(iosStops()) window.dispatchEvent(new Event('vedrushaa:edge-settled'));
  }
  function layers(page) {
    if (page.id === 'gallery') return Array.from(page.querySelectorAll('.team-person,.team-copy,.team-figure,.team-controls,.team-phone')).filter(el=>el.getClientRects().length);
    if (page.id === 'money-talks') return Array.from(page.querySelectorAll('.mt-scene > *, .mt-drawer:not([inert]) > *')).filter(el=>!el.closest('[inert]') && el.getClientRects().length);
    if (page === panel || page.matches('#home,#check,#journal,#feedback,#money'))
      return Array.from(page.children).filter(el => !el.hidden &&
        !el.matches('.hero-photo,#stars') && el.getClientRects().length);
    return Array.from(page.querySelectorAll('[data-from]'));
  }
  function animateChange(old, page, external, cleanup) {
    const animations = [];
    function move(node, frames, delay, duration, easing) {
      animations.push(node.animate(frames,{delay,duration,easing,fill:'both'}));
    }
    function slide(scene, entering, delay) {
      const items = layers(scene);
      if (!entering) items.reverse();
      const stagger = Math.min(65,180/Math.max(1,items.length-1));
      items.forEach((item,i) => {
        const rect = item.getBoundingClientRect();
        const edge = item.dataset.from || (rect.top+rect.height/2 < height*.25 ? 'top' :
          rect.left+rect.width/2 < pin.clientWidth*.4 ? 'left' :
          rect.left+rect.width/2 > pin.clientWidth*.6 ? 'right' : 'bottom');
        const scale = 1;
        const dx = edge==='left' ? -rect.right-3 : edge==='right' ? innerWidth-rect.left+3 : 0;
        const dy = edge==='top' ? -rect.bottom-3 : edge==='bottom' ? innerHeight-rect.top+3 : 0;
        const outside = {translate:dx/scale+'px '+dy/scale+'px'};
        const rest = {translate:'0px 0px'};
        move(item,entering?[outside,rest]:[rest,outside],delay+i*stagger,
          entering?520:430,entering?'cubic-bezier(.18,.75,.22,1)':'cubic-bezier(.55,.02,.82,.4)');
      });
      return delay+Math.max(0,items.length-1)*stagger+(entering?520:430);
    }
    const before = old?.querySelector('.story-copy,.caption');
    const after = page.querySelector('.story-copy,.caption');
    if (before) move(before,[{opacity:1},{opacity:0}],0,120,'ease-out');
    const departed = old ? slide(old,false,before?90:0) : 0;
    const arrived = slide(page,true,old ? departed-160 : 0);
    if (after) move(after,[{opacity:0},{opacity:1}],arrived,150,'ease-out');
    if (external) {
      const entering = page===external;
      const phoneExit=external.id==='gallery' && page.id==='money' &&
        external.querySelector('.team-profile:not([hidden])');
      move(external,entering?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}],
        phoneExit?departed:80,phoneExit?160:departed+100,'ease-in-out');
    }
    busyUntil = performance.now()+arrived+(after?150:0);
    function finish() {
      animations.forEach(a=>a.cancel());
      cleanup();
      finishMotion=null;
      busyUntil=0;
      edgeSettled();
    }
    finishMotion=finish;
    Promise.allSettled(animations.map(a=>a.finished)).then(()=>{if(finishMotion===finish)finish();});
  }
  function show(next, animate) {
    if(next===active)return;
    if(finishMotion)finishMotion();
    const old=pages[active], page=pages[next];
    speech(false);
    active=next;
    pin.dataset.step=next;
    updateStoryControl();
    for(let i=Math.max(1,next-1);i<=Math.min(pages.length-1,next+1);i++) populate(pages[i],scenes[i-1]);
    page.hidden=false;
    page.inert=false;
    if(!old)return;
    old.inert=true;
    if(!animate || reduced.matches){old.hidden=true;return;}
    // Both compositions share the paper background while their layers cross.
    page.classList.add('story-entering');
    old.classList.add('story-leaving');
    animateChange(old,page,null,()=>{
      old.hidden=true;
      old.classList.remove('story-leaving');
      page.classList.remove('story-entering');
    });
  }
  function crossBoundary(external, entering, after) {
    if(reduced.matches)return;
    // Scroll is already at its destination. Align the two live sections for
    // the overlap, keeping their original layout and interactive controls.
    document.documentElement.classList.add('story-overlap');
    external.style.translate='0 '+(-external.getBoundingClientRect().top)+'px';
    pin.style.translate='0 '+(-pin.getBoundingClientRect().top)+'px';
    external.classList.add('story-boundary');
    boundaryTarget=scrollY;
    const story=pages[active];
    animateChange(entering?external:story,entering?story:external,external,()=>{
      external.classList.remove('story-boundary');
    document.documentElement.classList.add('story-overlap');
      external.style.translate='';
      pin.style.translate='';
      boundaryTarget=null;
      document.documentElement.classList.remove('story-overlap');
      if(after)queueMicrotask(after);
    });
  }
  function readScroll(animate=true) {
    if(finishMotion)return;
    if(skipping)return;
    const position = -section.getBoundingClientRect().top / height;
    show(Math.max(0, Math.min(pages.length-1, Math.round(position))), animate);
  }
  function resize() {
    const nextHeight=pin.clientHeight;
    if(!nextHeight)return;
    const nextWidth=pin.clientWidth;
    if(nextHeight===height && nextWidth===layoutWidth && mobile.matches===layoutMobile)return;
    if(finishMotion)finishMotion();
    height=nextHeight;
    layoutWidth=nextWidth;
    layoutMobile=mobile.matches;
    section.style.height = (height*pages.length)+'px';
    const w = mobile.matches ? 400 : 1920, h = mobile.matches ? 700 : 900;
    pin.style.setProperty('--board-width',w+'px');
    pin.style.setProperty('--board-height',h+'px');
    pin.style.setProperty('--board-scale',1);
    pin.querySelectorAll('.story-board').forEach(layoutBoard);
    readScroll(false);
  }
  mobile.addEventListener('change',() => {
    pages.slice(1).forEach(p=>p.replaceChildren());
    if(active>=1) populate(pages[active],scenes[active-1]);
    resize();
  });
  resize();
  new ResizeObserver(resize).observe(pin);
  window.addEventListener('vedrushaa:before-jump',()=>{if(finishMotion)finishMotion();});
  window.addEventListener('vedrushaa:after-jump',event=>{
    readScroll(false);
    const target=event.detail?.target;
    if(!target || reduced.matches)return;
    const page=target===section ? pages[active] : target;
    if(!page || !layers(page).length)return;
    if(finishMotion)finishMotion();
    document.documentElement.classList.add('story-overlap');
    boundaryTarget=scrollY;
    // The same layer selection, edge offsets, stagger and easing as scroll.
    // No outgoing or intermediate section is animated on a direct jump.
    animateChange(null,page,null,()=>{
      boundaryTarget=null;
      document.documentElement.classList.remove('story-overlap');
    });
  });
  window.addEventListener('scroll',()=>readScroll(),{passive:true});
  // Wheel, keys and touch share the same stops, including the first and last.
  const blocked = () => document.querySelector('dialog[open],#intro:not([hidden]),#links:not([hidden])');
  // Adjacent full-screen blocks use the same layer motion as the story boundaries.
  const outerPages = () => Array.from(document.querySelectorAll('#check,#journal,#feedback,#gallery,#money,#money-talks')).filter(el=>!el.hidden && el.getClientRects().length);
  function outerPair(dir) {
    const list = outerPages();
    const tolerance=Math.max(3,Math.min(16,innerHeight*.02));
    const current = list.findIndex(el=>Math.abs(stopDelta(el))<=tolerance);
    const old = list[current], next = list[current+dir];
    if(current<0 || !next || !old || Math.abs(old.clientHeight+Math.min(0,stopOffset(old))-innerHeight)>Math.max(40,innerHeight*.15))return null;
    return [old,next];
  }
  function outerTransition(dir) {
    const pair = outerPair(dir);
    if(!pair || reduced.matches)return false;
    const [old,next]=pair;
    if(finishMotion)finishMotion();
    const saved = [old,next].map(el=>[el,el.style.translate,el.style.zIndex,el.style.pointerEvents]);
    document.documentElement.classList.add('story-overlap');
    goToStop(next);
    old.style.translate='0 '+(-old.getBoundingClientRect().top)+'px';
    old.style.zIndex='3';
    old.style.pointerEvents='none';
    next.style.pointerEvents='none';
    boundaryTarget=scrollY;
    animateChange(old,next,old,()=>{
      saved.forEach(([el,translate,zIndex,pointerEvents])=>{el.style.translate=translate;el.style.zIndex=zIndex;el.style.pointerEvents=pointerEvents;});
      boundaryTarget=null;
      document.documentElement.classList.remove('story-overlap');
    });
    return true;
  }
  function advance(dir, travel) {
    if (blocked()) return false;
    if(finishMotion)return true;
    if(outerTransition(dir))return true;
    const bounds = section.getBoundingClientRect();
    const offset = -bounds.top;
    const last = (pages.length-1)*height;
    let next, external=null, entering=false;
    if (offset < -2) {
      if(dir<0 || -offset>Math.max(travel,height+2)) return false;
      external=home; entering=true; next=0;
    } else if(offset>last+2) {
      if(dir>0 || offset-last>Math.max(travel,height+2)) return false;
      external=check; entering=true; next=pages.length-1;
    } else {
      next=Math.round(offset/height)+dir;
      if(next<0)external=home;
      if(next>=pages.length)external=check;
    }
    if(finishMotion)finishMotion();
    if(external && !entering) goToStop(external);
    else window.scrollTo({top:scrollY+bounds.top+next*height,behavior:'instant'});
    readScroll(!external);
    if(external && !reduced.matches)crossBoundary(external,entering);
    return true;
  }
  let wheelTime = -Infinity, wheelDirection = 0, caughtWheel = false;
  window.addEventListener('wheel',e=>{
    if(e.target instanceof Element && e.target.closest('.folder-paper, .mp-sheet, #reader, #links')) return;
    if(e.ctrlKey || !e.deltaY || Math.abs(e.deltaX)>Math.abs(e.deltaY) || blocked()) return;
    const now=performance.now(), dir=Math.sign(e.deltaY);
    // Inertial events belong to the same gesture, including small sign changes.
    if(now-wheelTime>300) caughtWheel=false;
    wheelTime=now; wheelDirection=dir;
    const factor=e.deltaMode===1 ? 18 : e.deltaMode===2 ? height : 1;
    if(!e.cancelable)return;
    if(caughtWheel){e.preventDefault();return;}
    if(advance(dir,Math.abs(e.deltaY)*factor)){caughtWheel=true;e.preventDefault();}
  },{passive:false});
  let start=null, consumed=false, nativeTeamScroll=false;
  window.addEventListener('touchstart',e=>{
    consumed=false;
    nativeTeamScroll=false;
    start=e.touches.length===1 ? [e.touches[0].clientX,e.touches[0].clientY] : null;
  },{passive:true});
  window.addEventListener('touchmove',e=>{
    if(e.target instanceof Element && e.target.closest('.folder-paper, .mp-sheet, #reader, #links')) return;
    if(!start || e.touches.length!==1 || blocked() || !e.cancelable) return;
    if(consumed){e.preventDefault();return;}
    const dy=start[1]-e.touches[0].clientY;
    if(Math.abs(dy)<8 || Math.abs(dy)<Math.abs(start[0]-e.touches[0].clientX)) return;
    if(!consumed && !nativeTeamScroll){
      const team=document.getElementById('gallery').getBoundingClientRect();
      const prices=document.getElementById('money').getBoundingClientRect();
      const priceStop=prices.top-stopOffset(document.getElementById('money'));
      nativeTeamScroll=(team.top<=3 && priceStop>3 && dy>0) ||
        (team.top < -3 && priceStop>=-3 && dy<0);
    }
    if(nativeTeamScroll)return;
    const b=section.getBoundingClientRect();
    const within = b.top<=2 && b.bottom>=height-2;
    const entering = dy>0 ? b.top>2 && b.top<=height+2 : b.bottom<height-2 && b.bottom>=-2;
    if((within || entering || outerPair(Math.sign(dy))) && Math.abs(dy)>=12) {
      consumed=advance(Math.sign(dy),Math.abs(dy));
      if(consumed)e.preventDefault();
    }
  },{passive:false});
  for(const type of ['touchend','touchcancel'])window.addEventListener(type,()=>{start=null;consumed=false;nativeTeamScroll=false;},{passive:true});
  window.addEventListener('vedrushaa:before-jump',()=>{caughtWheel=false;wheelTime=-Infinity;start=null;consumed=false;});
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,button,a,[contenteditable=true]'))return;
    const dir = ['PageDown','ArrowDown'].includes(e.key) ? 1 : ['PageUp','ArrowUp'].includes(e.key) ? -1 : e.key===' ' ? (e.shiftKey?-1:1) : 0;
    if(dir && e.repeat){e.preventDefault();return;}
    if(dir && advance(dir,height)) e.preventDefault();
  });
})();
