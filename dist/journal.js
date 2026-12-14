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
      if(rendered && !rendered.hasAttribute('data-plain') && book?.canvas?.width>1 && book.canvas.height>1 && book.canvas.getBoundingClientRect().width>1 && book.canvas.getBoundingClientRect().height>1) mount.dataset.journalReady='';
    }));
  }
}
function ready() { readySignal = true; syncReady(); }
function loadReader() {
  if (!importPromise) {
    const url = './vendor/leafthrough-0.1.8.js?v=safari-composite1' +
      (importAttempt ? '&retry=' + importAttempt : '');
    importPromise = import(url).catch(error => {
      importPromise = null; importAttempt++; throw error;
    });
  }
  return importPromise;
}
function warmJournal() {
  if (cover) cover.loading = 'eager';
  loadReader().catch(() => {});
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

async function openJournal() {
  if (pending || book) return;
  pending = true;
  try {
    warmJournal();
    const { LeafThrough } = await loadReader();
    if(section.dataset.sceneState!=='active' && !mount.getBoundingClientRect().width)return;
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
      requestAnimationFrame(() => { readySignal = true; book.layoutBox(); syncReady(); });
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
    if(book){book.layoutBox();book.retry();syncReady();}
    else openJournal();
  }
});
if (section.dataset.sceneState === 'active' || location.hash === '#journal') openJournal();

mobile.addEventListener('change',()=>{if(section.dataset.sceneState==='active')openJournal();});
