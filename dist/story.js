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
    if(active<1)return;
    if(active===pages.length-1) deckGo('kate',1);
    else deckGo('check');
  });
  let active = -1;
  let busyUntil = 0;
  let height = 0, layoutWidth = 0, layoutMobile = null;
  let finishMotion = null;
  let boundaryTarget = null;
  const home = document.getElementById('home');
  const check = document.getElementById('check');
  function edgeSettled() {
    window.dispatchEvent(new Event('vedrushaa:edge-settled'));
  }
  function layers(page) {
    if (page.id === 'home') {
      const selector=matchMedia('(max-width:700px)').matches
        ? '.hero-mobile-ring,.hero-mobile-portrait,.fig-title,.hero-cta'
        : '.hero-note,.type-ring,.fig-title,.hero-cta';
      return Array.from(page.querySelectorAll(selector)).filter(el=>el.getClientRects().length);
    }
    if (page.id === 'money') return Array.from(page.querySelectorAll('.mp-folder,.file')).filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
    if (page.id === 'english-dealer') return Array.from(page.querySelectorAll('.ed-machine,.ed-chat:not([hidden])')).filter(el=>el.getClientRects().length);
    if (page.id === 'site-footer') return Array.from(page.querySelectorAll('.footer-art,.footer-center')).filter(el=>el.getClientRects().length);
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
  function resize() {
    const nextHeight=pin.clientHeight;
    if(!nextHeight)return;
    const nextWidth=pin.clientWidth;
    if(nextHeight===height && nextWidth===layoutWidth && mobile.matches===layoutMobile)return;
    if(finishMotion)finishMotion();
    height=nextHeight;
    layoutWidth=nextWidth;
    layoutMobile=mobile.matches;
    // Story pages occupy one viewport; their index is independent of scroll.
    const w = mobile.matches ? 400 : 1920, h = mobile.matches ? 700 : 900;
    pin.style.setProperty('--board-width',w+'px');
    pin.style.setProperty('--board-height',h+'px');
    pin.style.setProperty('--board-scale',1);
    pin.querySelectorAll('.story-board').forEach(layoutBoard);
  }
  mobile.addEventListener('change',() => {
    pages.slice(1).forEach(p=>p.replaceChildren());
    if(active>=1) populate(pages[active],scenes[active-1]);
    resize();
  });
  // One controller for every input. Only active and departing scenes are on screen.
  const sceneIds=['home','kate','check','journal','feedback','gallery','money','money-talks','english-dealer','site-footer'];
  const sceneElements=sceneIds.map(id=>document.getElementById(id)).filter(Boolean);
  const sceneList=()=>sceneElements.filter(el=>!el.hidden);
  let current=sceneElements[0], departing=null;
  const root=document.documentElement;
  function setState(el,state){
    el.dataset.deckState=state;
    el.inert=state!=='active';
    el.setAttribute('aria-hidden',String(state!=='active'));
  }
  function sync(){
    sceneElements.forEach(el=>setState(el,el===current?'active':el===departing?'leaving':'off'));
    if(!document.getElementById('intro').hidden) current.inert=true;
  }
  function alignOrigin(){
    const origin=parseFloat(getComputedStyle(sceneElements[0]).top)||0;
    if(Math.abs(scrollY-origin)>1||scrollX)window.scrollTo({top:origin,left:0,behavior:'instant'});
  }
  function publish(){
    alignOrigin();
    root.dataset.activeScene=current.id;
    root.dataset.storyStep=String(active);
    window.dispatchEvent(new CustomEvent('vedrushaa:scene-change',{detail:{target:current,storyStep:active}}));
    window.dispatchEvent(new CustomEvent('vedrushaa:after-jump',{detail:{target:current}}));
    edgeSettled();
  }
  function updateHash(){
    const hash='#'+current.id;
    if(location.hash!==hash)history.replaceState(history.state,'',hash);
  }
  function deckGo(id,storyStep=0,options={}){
    const target=sceneList().find(el=>el.id===id);
    if(!target)return false;
    // An independent gesture interrupts motion and advances from the logical
    // destination, not from an old animation's temporary coordinates.
    if(finishMotion)finishMotion();
    const old=current;
    const animate=options.animate!==false&&!reduced.matches;
    const index=Math.max(0,Math.min(pages.length-1,storyStep));
    if(target===old){
      if(target===section)show(index,animate);
      if(options.hash!==false)updateHash();
      publish();
      return true;
    }
    const oldPage=old===section?pages[active]:old;
    if(target===section)show(index,false);
    const newPage=target===section?pages[active]:target;
    current=target;
    departing=animate?old:null;
    sync();
    if(options.hash!==false)updateHash();
    publish();
    if(animate&&oldPage&&newPage){
      animateChange(oldPage,newPage,old,()=>{
        departing=null;
        sync();
        edgeSettled();
      });
    }
    return true;
  }
  function step(dir){
    if(finishMotion)finishMotion();
    if(current===section){
      const next=active+dir;
      if(next>=0&&next<pages.length)return deckGo('kate',next);
    }
    const list=sceneList(),target=list[list.indexOf(current)+dir];
    if(!target)return false;
    return deckGo(target.id,target===section&&dir<0?pages.length-1:0);
  }
  window.sceneDeck={go:(id,options={})=>deckGo(id,0,options),step,sync,
    get current(){return current.id},get storyStep(){return active}};
  sceneElements.forEach(el=>setState(el,el===current?'active':'off'));
  root.classList.add('scene-deck');
  resize();
  show(0,false);
  new ResizeObserver(resize).observe(pin);
  sync();
  publish();
  const route=()=>{
    const id=location.hash.slice(1)||'home';
    deckGo(id,0,{animate:false,hash:false});
    alignOrigin();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',route,{once:true});
  else route();
  window.addEventListener('popstate',route);
  window.addEventListener('hashchange',route);
  window.addEventListener('resize',alignOrigin,{passive:true});
  window.addEventListener('load',alignOrigin,{once:true});
  window.addEventListener('scroll',()=>{
    // Focused form fields may require Safari's own keyboard adjustment.
    if(document.activeElement?.matches('input,textarea,[contenteditable=true]'))return;
    alignOrigin();
  },{passive:true});

  const blocked=()=>document.querySelector('dialog[open],#intro:not([hidden]),#links:not([hidden])');
  const local=(target,dir)=>{
    if(!(target instanceof Element))return false;
    if(target.closest('.folder-paper,.mp-sheet,.ed-log,.mt-drawer,#reader,dialog,input,textarea,select,[contenteditable=true],video'))return true;
    for(let el=target;el&&el!==document.body;el=el.parentElement){
      if(!['auto','scroll'].includes(getComputedStyle(el).overflowY))continue;
      if(el.scrollHeight-el.clientHeight<=2)continue;
      if(dir>0&&el.scrollTop+el.clientHeight<el.scrollHeight-2 || dir<0&&el.scrollTop>2)return true;
    }
    return false;
  };
  let wheelTime=-Infinity,wheelUsed=false,wheelSum=0;
  window.addEventListener('wheel',e=>{
    if(e.ctrlKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)||blocked())return;
    const now=performance.now(),dir=Math.sign(e.deltaY);
    if(now-wheelTime>240){wheelUsed=false;wheelSum=0;}
    wheelTime=now;
    if(local(e.target,dir)){wheelUsed=true;return;}
    if(e.cancelable)e.preventDefault();
    if(wheelUsed)return;
    const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1);
    wheelSum+=delta;
    if(Math.abs(wheelSum)<12)return;
    wheelUsed=true;
    step(Math.sign(wheelSum));
  },{passive:false});
  let gesture=null;
  window.addEventListener('touchstart',e=>{
    gesture=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,target:e.target,used:false,local:false}:null;
  },{passive:true});
  window.addEventListener('touchmove',e=>{
    if(!gesture||e.touches.length!==1||blocked())return;
    if(gesture.local)return;
    if(gesture.used){if(e.cancelable)e.preventDefault();return;}
    const dy=gesture.y-e.touches[0].clientY,dx=gesture.x-e.touches[0].clientX;
    if(Math.abs(dy)<20||Math.abs(dy)<Math.abs(dx)*1.25)return;
    if(local(gesture.target,Math.sign(dy))){gesture.local=true;return;}
    gesture.used=true;
    if(e.cancelable)e.preventDefault();
    step(Math.sign(dy));
  },{passive:false});
  for(const type of ['touchend','touchcancel'])window.addEventListener(type,()=>{gesture=null;},{passive:true});
  window.addEventListener('keydown',e=>{
    if(blocked()||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select,button,a,[contenteditable=true]'))return;
    const dir=['PageDown','ArrowDown'].includes(e.key)?1:['PageUp','ArrowUp'].includes(e.key)?-1:e.key===' '?(e.shiftKey?-1:1):0;
    if(!dir||local(e.target,dir))return;
    e.preventDefault();
    if(!e.repeat)step(dir);
  });
})();
