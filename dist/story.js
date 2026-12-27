(() => {
  const section = document.getElementById('kate');
  const panel = section.querySelector('.bio-panel');
  const classroom = section.querySelector('.classroom');
  const trigger = document.getElementById('speech-trigger');
  const bubble = document.getElementById('speech');
  const staticBio = matchMedia('(max-width:700px), (hover:none) and (pointer:coarse)');
  function speech(show) {
    show = show && !staticBio.matches;
    bubble.hidden = !show;
    trigger.setAttribute('aria-expanded', String(show));
  }
  function syncBioMode(){
    trigger.inert = staticBio.matches;
    speech(false);
  }
  staticBio.addEventListener('change',syncBioMode);
  syncBioMode();
  trigger.onpointerenter = e => { if (e.pointerType === 'mouse') speech(true); };
  trigger.onpointerleave = e => { if (e.pointerType === 'mouse') speech(false); };
  trigger.onfocus = () => { if (trigger.matches(':focus-visible')) speech(true); };
  trigger.onblur = () => speech(false);
  trigger.onclick = e => speech(e.pointerType === 'mouse' || bubble.hidden);
  document.addEventListener('pointerdown', e => { if (!trigger.contains(e.target)) speech(false); });

  const pin = section.querySelector('.story-pin');
  const mobile = matchMedia('(max-width:700px), (orientation:portrait)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const iosIllustration = () => CSS.supports('-webkit-touch-callout','none') && matchMedia('(max-width:700px)').matches;
  const scenes = window.kateScenes;
  classroom.remove();
  const pages = [panel];
  const sceneLayout = scene => scene[mobile.matches ? 'mobile' : 'desktop'];
  // Lay out each exported layer in viewport coordinates, not a letterboxed artboard.
  const geometry = new WeakMap();
  function place(node, box, kind, size, visibleRight) {
    geometry.set(node, {box,kind,size,visibleRight});
  }
  // --scene-overscan is a CSS max() expression. The positioned section's
  // computed top resolves it to px even before the initial scroll pin.
  function storyInset() {
    return iosIllustration() && document.documentElement.classList.contains('scene-mode')
      ? Math.max(0, parseFloat(getComputedStyle(section).top) || 0) : 0;
  }
  function storyBottom() {
    // Resolve the independent bottom inset before any layers animate.
    return Math.max(0, document.body.clientHeight - pin.clientHeight - storyInset());
  }
  function layoutBoard(board) {
    const W = pin.clientWidth, H = pin.clientHeight;
    if (!W || !H) return;
    const dw = mobile.matches ? 400 : 1920, dh = mobile.matches ? 800 : 900;
    const sx = W/dw, sy = H/dh, contain = Math.min(sx,sy);
    const edge = 2, bleed = storyInset(), lower = bleed ? storyBottom() : 0;
    const step = Number(board.dataset.storyStep);
    // Keep freestanding figures above Safari's controls. Only continuous ground
    // and backgrounds extend to the bottom of the document.
    const floor = H + ([5,8,9,11,12].includes(step) ? lower : 0);
    const artScale = Math.min(sx,floor/dh);
    const header = mobile.matches ? document.querySelector('#menu').getBoundingClientRect().bottom-pin.getBoundingClientRect().top+12 : 24;
    const mobileFont = Math.max(12, Math.min(geometry.get(board.querySelector('.story-copy')).size*sx, 17*sy));
    let nextParagraph = header;
    for (const node of board.children) {
      const data = geometry.get(node);
      if (!data) continue;
      const [x,y,w,h] = data.box;
      let left,top,width,height;
      if (data.kind === 'caption') {
        const font = mobile.matches ? mobileFont : Math.max(16, data.size*contain);
        width = Math.min(W-24, Math.max(w*sx, w*contain));
        left = Math.max(12, Math.min(x*sx,W-width-12));
        top = Math.max(header,y*sy);
        if(mobile.matches){
          width = Math.min(w*sx, W-16);
          left = Math.max(8, Math.min(x*sx,W-width-8));
        }
        // The airport paragraph sits immediately above the traveller's head.
        const size = mobile.matches && step===9
          ? Math.max(12, Math.min(font, (floor-473*artScale-top-10)/15)) : font;
        Object.assign(node.style,{left:left+'px',top:top+'px',width:width+'px',height:'auto',fontSize:size+'px',whiteSpace:'pre-line'});
        if (mobile.matches && (step===10 || step===11)) {
          const gap = step===10 ? 10 : 6;
          node.style.top = Math.max(top,nextParagraph)+'px';
          nextParagraph = Math.max(top,nextParagraph)+Math.max(h*size/16,node.offsetHeight)+gap*sy;
        }
        continue;
      }
      const l = x<=edge, r = x+w>=dw-edge, t = y<=edge, b = y+h>=dh-edge;
      if(mobile.matches){
        // Scale the composition as a unit so hands, props and furniture stay aligned.
        const ground = data.kind !== 'actor' && l && r && b;
        const facade = step===10 && l && r;
        const k = ground || facade ? sx : artScale;
        width=w*k; height=h*k;
        left=(W-dw*k)/2+x*k;
        top=floor-(dh-y)*artScale;
        if(l && (!r || step===2))left=0;
        if(r&&!l)left=W-width;
        // Both café layers have a 20px offset in the 400×800 design.
        // Keep that offset in CSS pixels on shorter screens too.
        if(step===10)top+=20*(1-artScale);
        // The first palm leaf under the six lines of copy starts 75px
        // inside its transparent image. Leave room below the last line.
        if(step===8 && l && !r)top=Math.max(top,header+6*1.25*mobileFont-75*artScale+10);
        if(b)top=floor-height;
        if(t)top=-bleed;
        if(t && (b || step===9)){
          const cover=Math.max(sx,(floor+bleed)/dh);
          width=w*cover; height=h*cover;
          left=(x+w/2)*sx-width/2;
        }
        if(step===9 && l && r && (bleed || floor>dh*sx)){
          width=w*Math.max(sx,(floor+bleed)/h);
          height=width*h/w;
          left=(W-width)/2; top=floor-height;
        }
      }else{
        // Preserve aspect ratio. Edge-spanning scenery covers its allocated region;
        // interior actors retain contain scale and their relative ground/contact point.
        const spanning = data.kind !== 'actor' && ((l&&r)||(t&&b));
        const scale = spanning ? Math.max(sx,sy) : contain;
        width=w*scale; height=h*scale;
        left=(x+w/2)*sx-width/2;
        top=(y+h)*sy-height;
        if(l&&!r)left=0;
        if(r&&!l)left=W-width;
        // Anchor the visible edge of the foliage, excluding transparent padding.
        if(data.visibleRight)left=Math.min(0,data.visibleRight*(sx-scale));
        if(t&&!b)top=y*scale;
        if(b&&!t)top=H-height;
        if(l&&r)left=(W-width)/2;
        if(t&&b)top=(H-height)/2;
      }
      Object.assign(node.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});

    }
  }
  // Keep short connectors with the next word, even across bold spans.
  function bindWords(text) {
    return text.replace(/(?<!\p{L})(а|и|но|да|или|либо|что|как|когда|чтобы|пока|если|в|во|к|ко|на|по|о|об|от|до|за|из|у|с|со|без|для|под|над|про|при|через|перед|не|to|in|of|by|and|a|the)(?: |\n(?!\n))/giu, '$1\u00a0');
  }
  function populate(article, scene) {
    if (article.firstChild) return;
    const board = document.createElement('div');
    board.className = 'story-board';
    board.dataset.storyStep=String(scenes.indexOf(scene)+1);
    board.style.isolation = 'isolate';
    const layout = sceneLayout(scene);
    for (const layer of layout.layers) {
      const image = new Image();
      image.alt = '';
      image.decoding = 'async';
      image.src = 'story-art/'+layer.src+(mobile.matches?'?v=story801':'');
      const [x,y,w,h] = layer.box;
      const width = mobile.matches ? 400 : 1920;
      const height = mobile.matches ? 800 : 900;
      let node = image;
      if(iosIllustration()) {
        node = document.createElement('div');
        node.className = 'story-edge-layer';
        node.append(image);

      }
      node.dataset.from = layer.from || (y+h < height*.4 ? 'top' :
        x+w/2 < width*.48 ? 'left' : x+w/2 > width*.52 ? 'right' : 'bottom');
      // Keep scenery behind the main artwork regardless of the export order.
      // Explicit depth overrides are available for intentional foreground details.
      node.style.zIndex = String(layer.depth ?? (layer.from ? 30 : 10));
      place(node, layer.box, layer.from ? 'actor' : 'scenery', null, layer.visibleRight);
      board.append(node);
    }
    for (const copy of [layout.caption, ...(layout.extraCaptions || [])]) {
      const caption = document.createElement('p');
      caption.className = 'story-copy';
      caption.style.zIndex = '50';
      place(caption, copy.box, 'caption', copy.size);
      for (const [words, style] of copy.runs) {
        const span = document.createElement('span');
        // Explicit Figma breaks separate lines before automatic word binding.
        words.split('\n').forEach((line,i) => {
          if (i) span.append(document.createElement('br'));
          span.append(bindWords(line));
        });
        if (style.includes('Bold')) span.style.fontWeight = '700';
        if (style.includes('Italic')) span.style.fontStyle = 'italic';
        caption.append(span);
      }
      board.append(caption);
    }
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
  function updateStoryControl() {
    const last = active === pages.length-1;
    storyControl.hidden = active < 1;
    storyControl.classList.toggle('is-return',last);
    storyControl.textContent = last ? 'в начало' : 'пропустить';
    storyControl.setAttribute('aria-label',last?'Вернуться к первой сцене истории':'Пропустить историю');
  }
  storyControl.addEventListener('click',()=>{
    if(active<1)return;
    const controller=window.vedrushaaScenes;
    if(!controller)return;
    controller.go(active===pages.length-1?'kate:1':'check');
  });
  let active = -1;
  let busyUntil = 0;
  let height = 0, layoutWidth = 0, layoutMobile = null;
  let finishMotion = null;
  function edgeSettled() {
    window.dispatchEvent(new Event('vedrushaa:edge-settled'));
  }
  function layers(page) {
    if (page.id === 'gallery') return Array.from(page.querySelectorAll('.team-person,.team-copy,.team-figure,.team-controls,.team-phone')).filter(el=>el.getClientRects().length);
    if (page.id === 'money-talks') return Array.from(page.querySelectorAll('.mt-scene > *, .mt-drawer:not([inert]) > *')).filter(el=>!el.closest('[inert]') && el.getClientRects().length);
    if(page.id==='journal')return Array.from(page.children).filter(el=>!el.hidden&&el.getClientRects().length);
    if (page === panel || page.matches('#home,#check,#feedback,#money'))
      return Array.from(page.children).filter(el => !el.hidden &&
        !el.matches('.hero-photo,#stars,.services-video,#feedback-paper-scene') && el.getClientRects().length);
    if(page.id==='english-dealer')return Array.from(page.querySelectorAll('.ed-workspace > :not([hidden])')).filter(el=>el.getClientRects().length);
    if(page.id==='site-footer')return Array.from(page.querySelectorAll('.footer-art,.footer-mobile,.footer-actions,.footer-privacy')).filter(el=>el.getClientRects().length);
    return Array.from(page.querySelectorAll('[data-from]'));
  }
  function animateChange(old, page, external, cleanup) {
    const animations = [];
    const bioTransition = !external && mobile.matches && (old === panel || page === panel);

    function move(node, frames, delay, duration, easing) {
      animations.push(node.animate(frames,{delay,duration,easing,fill:'both'}));
    }
    function slide(scene, entering, delay) {
      const items = layers(scene);
      if (bioTransition && scene !== panel) items.push(...scene.querySelectorAll('.story-copy'));
      if (!entering) items.reverse();
      const stagger = Math.min(65,180/Math.max(1,items.length-1));
      items.forEach((item,i) => {
        const rect = item.getBoundingClientRect();
        const viewportW=document.documentElement.clientWidth, viewportH=window.visualViewport?.height||innerHeight;
        const direction = bioTransition && (scene === panel
          ? item === trigger ? 'bottom' : item.matches('.bio-note') ? 'right' : 'left'
          : item.matches('.story-copy') ? 'left' : null);
        const edge = direction || item.dataset.from || (rect.top+rect.height/2 < viewportH*.25 ? 'top' :
          rect.left+rect.width/2 < viewportW*.4 ? 'left' :
          rect.left+rect.width/2 > viewportW*.6 ? 'right' : 'bottom');
        const scale = 1;
        // On iOS the visible document includes the stationary Safari overscan.
        // Move the entire painted layer (including its overscan) beyond it.
        const storyLayer = iosIllustration() && scene.closest('#kate') &&
          (bioTransition || item.classList.contains('story-edge-layer'));
        const bounds = storyLayer ? pin.getBoundingClientRect() : null;
        const topBleed = storyLayer ? storyInset() : 0;
        const bottomBleed = storyLayer ? storyBottom() : 0;
        const paintedTop = rect.top;
        const paintedBottom = rect.bottom;
        const dx = edge==='left' ? (bounds ? bounds.left : 0)-rect.right-3 : edge==='right' ? (bounds ? bounds.right : viewportW)-rect.left+3 : 0;
        const dy = edge==='top' ? (bounds ? bounds.top-topBleed : 0)-paintedBottom-3 : edge==='bottom' ? (bounds ? bounds.bottom+bottomBleed : viewportH)-paintedTop+3 : 0;
        const outside = {translate:dx/scale+'px '+dy/scale+'px'};
        const rest = {translate:'0px 0px'};
        move(item,entering?[outside,rest]:[rest,outside],delay+i*stagger,
          entering?520:430,entering?'cubic-bezier(.18,.75,.22,1)':'cubic-bezier(.55,.02,.82,.4)');
      });
      return delay+Math.max(0,items.length-1)*stagger+(entering?520:430);
    }
    const captions = scene => bioTransition || !scene ? [] : scene.querySelectorAll('.story-copy,.caption');
    const before = captions(old), after = captions(page);
    for (const el of before) move(el,[{opacity:1},{opacity:0}],0,120,'ease-out');
    const departed = old ? slide(old,false,before.length?90:0) : 0;
    const arrived = slide(page,true,old ? departed-160 : 0);
    for (const el of after) move(el,[{opacity:0},{opacity:1}],arrived,150,'ease-out');
    if (external) {
      const entering = page===external;
      const phoneExit=external.id==='gallery' && page.id==='money' &&
        external.querySelector('.team-profile:not([hidden])');
      move(external,entering?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}],
        phoneExit?departed:80,phoneExit?160:departed+100,'ease-in-out');
    }
    busyUntil = performance.now()+arrived+(after.length?150:0);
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
    const returning = next===0 && old && animate && !reduced.matches && mobile.matches;
    section.classList.toggle('story-illustrated',next>0 || !!returning);
    updateStoryControl();
    for(let i=Math.max(1,next-1);i<=Math.min(pages.length-1,next+1);i++) populate(pages[i],scenes[i-1]);
    page.hidden=false;
    // A preloaded hidden board has no measurable line boxes.
    if (mobile.matches && (next===10 || next===11)) layoutBoard(page.querySelector('.story-board'));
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
      if(returning)section.classList.remove('story-illustrated');
      page.classList.remove('story-entering');
    });
  }
  let layoutInset = '';
  function resize() {
    const nextHeight=pin.clientHeight;
    if(!nextHeight)return;
    const nextWidth=pin.clientWidth;
    const inset=storyInset()+':'+document.body.clientHeight;
    if(inset===layoutInset && nextHeight===height && nextWidth===layoutWidth && mobile.matches===layoutMobile)return;
    if(finishMotion)finishMotion();
    layoutInset=inset;
    height=nextHeight;
    layoutWidth=nextWidth;
    layoutMobile=mobile.matches;
    // The scene controller owns viewport height; story pages share one board.
    const w = mobile.matches ? 400 : 1920, h = mobile.matches ? 800 : 900;
    pin.style.setProperty('--board-width',w+'px');
    pin.style.setProperty('--board-height',h+'px');
    pin.style.setProperty('--board-scale',1);
    pin.querySelectorAll('.story-board').forEach(layoutBoard);
    if(active<0)show(0,false);
  }
  mobile.addEventListener('change',() => {
    pages.slice(1).forEach(p=>p.replaceChildren());
    if(active>=1) populate(pages[active],scenes[active-1]);
    resize();
  });
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(pin);
  observer.observe(document.body);
  window.vedrushaaStory = {
    count:pages.length,
    get active(){return active;},
    get page(){return pages[active];},
    select(index,animate=false){
      if(index<0||index>=pages.length)return;
      show(index,animate);
      resize();
    },
    finish(){if(finishMotion)finishMotion();},
    transition(old,page,outgoing,cleanup){
      if(finishMotion)finishMotion();
      if(reduced.matches){cleanup();edgeSettled();return;}
      animateChange(old,page,outgoing,cleanup);
    }
  };
})();
