const titles = [
  'Методика Vedrusha’s English School', 'Английский для жизни',
  'Английский, который нужен тебе', 'Живой английский',
  'Твоя жизнь — материал урока', 'Repeat', 'Дриллы',
  'Слова учим в действии', 'Произношение', 'Короткая домашка каждый день',
  'Преподаватель — собеседник', 'Для кого это работает',
  'Единые стандарты и форматы', 'Vedrusha’s — Real Life'
];

const mount = document.querySelector('#journal-mount');
const pages = titles.map((alt, index) => ({
  alt,
  src: new URL('journal-v2-' + String(index + 1).padStart(2, '0') + '.webp', import.meta.url).href
}));

const mobile = matchMedia('(max-width:700px)');
const section = document.querySelector('#journal');
let book, pending = false, importPromise, importAttempt = 0;
let readySignal = false, coverLoaded = false, retryTimer;
const cover = mount.parentElement.querySelector('.journal-loading');
// Keep the cover outside the library-owned mount; initialization may replace its children.
cover.loading='eager';cover.fetchPriority='high';
let readyFrame=0;
function showFallback(){delete mount.dataset.journalReady;cancelAnimationFrame(readyFrame);}

function syncReady() {
  if (readySignal && coverLoaded) {
    cancelAnimationFrame(readyFrame);
    readyFrame=requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const rendered=mount.querySelector('[data-leafthrough][data-state="ready"]');
      if(rendered && rendered.getBoundingClientRect().width>0 && rendered.getBoundingClientRect().height>0) mount.dataset.journalReady='';
    }));
  }
}
function ready() { readySignal = true; syncReady(); }
function loadReader() {
  if (!importPromise) {
    const url = './vendor/leafthrough-0.1.8.js?v=original2' +
      (importAttempt ? '&retry=' + importAttempt : '');
    importPromise = import(url).catch(error => {
      importPromise = null; importAttempt++; throw error;
    });
  }
  return importPromise;
}
function warmJournal() {
  if (cover) cover.loading = 'eager';
  if(!mobile.matches)loadReader().catch(() => {});
}
function retryJournal() {
  if (retryTimer) return;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    if (section.dataset.sceneState !== 'active') return;
    if (book) book.retry();
    else openJournal();
  }, 2500);
}
function addMobileInput() {
  const zones = ['prev','next'].map(dir => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'journal-turn journal-' + dir;
    button.setAttribute('aria-label', dir === 'prev' ? 'Предыдущая страница' : 'Следующая страница');
    mount.append(button);
    let start, suppressClick = false;
    button.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      start = {id:e.pointerId,x:e.clientX,y:e.clientY};
      suppressClick = false;
      try { button.setPointerCapture(e.pointerId); } catch {}
    });
    button.addEventListener('pointerup', e => {
      if (!start || start.id !== e.pointerId) return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      start=null;
      if(Math.abs(dx)>25 && Math.abs(dx)>Math.abs(dy)*1.2){
        suppressClick=true;
        if(!book.turning) dx<0 ? book.next() : book.prev();
      } else if(Math.abs(dy)>18) suppressClick=true;
    });
    button.addEventListener('pointercancel',()=>{start=null;suppressClick=true;});
    button.addEventListener('click', e => {
      if(suppressClick){suppressClick=false;return;}
      if(!book.turning) dir==='prev' ? book.prev() : book.next();
    });
    return button;
  });
  const sync=()=>zones.forEach(z=>z.hidden=!mobile.matches);
  mobile.addEventListener('change',sync);sync();
}

/* Mobile Safari: render the real page images as DOM surfaces. Never require
   a GPU texture or a WebGL readiness callback to make the book visible. */
let mobileReader;
function openMobileReader(){
  if(mobileReader)return;
  const root=mount.parentElement;
  const reader=document.createElement('div');reader.className='journal-paper-reader';
  const base=document.createElement('img');base.className='journal-paper-base';base.alt=pages[0].alt;
  base.decoding='async';base.src=pages[0].src;
  const live=document.createElement('span');live.className='journal-paper-status';live.setAttribute('aria-live','polite');live.textContent='1 / '+pages.length;
  reader.append(base,live);root.append(reader);
  let index=0,turning=false;
  const cache=new Map();
  function load(i){
    if(cache.has(i))return cache.get(i);
    const img=new Image();img.decoding='async';img.src=pages[i].src;
    const promise=(img.decode?img.decode():new Promise((resolve,reject)=>{if(img.complete&&img.naturalWidth)resolve();else{img.onload=resolve;img.onerror=reject;}})).then(()=>img).catch(e=>{cache.delete(i);throw e;});
    cache.set(i,promise);return promise;
  }
  function warm(){for(const i of [index-1,index+1])if(i>=0&&i<pages.length)load(i).catch(()=>{});}
  function sync(){live.textContent=(index+1)+' / '+pages.length;prev.setAttribute('aria-disabled',String(index===0));next.setAttribute('aria-disabled',String(index===pages.length-1));warm();}
  async function turn(delta){
    const target=index+delta;if(turning||target<0||target>=pages.length)return;
    turning=true;
    try{
      const img=await load(target);
      if(!mobile.matches)return;
      const sheet=document.createElement('div');sheet.className='journal-paper-turn '+(delta>0?'forward':'backward');
      const front=document.createElement('img');front.src=delta>0?pages[index].src:img.src;front.alt='';
      const back=document.createElement('div');back.className='journal-paper-back';
      sheet.append(front,back);
      if(delta>0){base.src=img.src;base.alt=pages[target].alt;}
      reader.append(sheet);
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&sheet.animate){
        const angle=delta>0?-180:0;
        const motion=sheet.animate([{transform:'rotateY('+(delta>0?0:-180)+'deg)'},{transform:'rotateY('+angle+'deg)'}],{duration:540,easing:'cubic-bezier(.35,.05,.22,1)',fill:'forwards'});
        await motion.finished.catch(()=>{});
      }
      base.src=img.src;base.alt=pages[target].alt;sheet.remove();index=target;sync();
    }catch(error){console.warn('Journal page load failed',error);}
    finally{turning=false;}
  }
  const button=(dir,label)=>{const b=document.createElement('button');b.type='button';b.className='journal-turn journal-'+dir;b.setAttribute('aria-label',label);reader.append(b);return b;};
  const prev=button('prev','Предыдущая страница'),next=button('next','Следующая страница');
  let touch=null,suppress=false;
  reader.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;touch={id:e.pointerId,x:e.clientX,y:e.clientY};suppress=false;});
  reader.addEventListener('pointerup',e=>{if(!touch||touch.id!==e.pointerId)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;if(Math.abs(dx)>25&&Math.abs(dx)>Math.abs(dy)*1.2){suppress=true;turn(dx<0?1:-1);}else if(Math.abs(dy)>18)suppress=true;});
  reader.addEventListener('pointercancel',()=>{touch=null;suppress=true;});
  prev.addEventListener('click',()=>{if(!suppress)turn(-1);suppress=false;});
  next.addEventListener('click',()=>{if(!suppress)turn(1);suppress=false;});
  base.addEventListener('load',()=>{reader.dataset.paperReady='';});
  if(base.complete&&base.naturalWidth)reader.dataset.paperReady='';
  mobileReader=reader;sync();
}

async function openJournal() {
  if(mobile.matches){openMobileReader();return;}
  if (pending || book) return;
  pending = true;
  try {
    warmJournal();
    const { LeafThrough } = await loadReader();
    book = new LeafThrough(mount, {
      pages, label: 'Vedrushaa — The Method Issue',
      layout: mobile.matches ? 'single' : 'auto',
      pageAspect: 1377 / 1000, loop: false, preload: 1, maxPixelRatio: 1.75,
      paper: { showThrough: 0.015 }, onReady: ready,
      onPageLoad: index => { if (index === 0) { coverLoaded = true; syncReady(); } },
      onError: () => { showFallback(); retryJournal(); }
    });
    book.canvas?.addEventListener('webglcontextlost', () => {
      showFallback();
      readySignal = false;
    });
    book.canvas?.addEventListener('webglcontextrestored', () => {
      requestAnimationFrame(() => { readySignal = true; syncReady(); });
    });
    addMobileInput();
    mobile.addEventListener('change',()=>book.update({layout:mobile.matches?'single':'auto'}));
  } catch (error) {
    console.error('Journal initialization failed', error);
    retryJournal();
  } finally { pending = false; }
}
const observer = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) openJournal();
}, { rootMargin: '400px' });
observer.observe(mount);
window.addEventListener('vedrushaa:scene-change', event => {
  if (event.detail?.id === 'check') warmJournal();
  if (section.dataset.sceneState === 'active') {
    if(mobile.matches)openMobileReader();
    else if (book && !mount.hasAttribute('data-journal-ready')) book.retry();
    else openJournal();
  }
});
if (section.dataset.sceneState === 'active' || location.hash === '#journal') openJournal();

mobile.addEventListener('change',()=>{if(section.dataset.sceneState==='active')openJournal();});
