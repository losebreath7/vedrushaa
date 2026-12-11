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
  src: new URL('journal-v2-' + String(index + 1).padStart(2, '0') + '.png', import.meta.url).href
}));

const mobile = matchMedia('(max-width:700px)');
const section = document.querySelector('#journal');
let book, pending = false;
function ready() { mount.dataset.journalReady = ''; }
async function openJournal() {
  if (pending || book) return;
  pending = true;
  try {
    const { LeafThrough } = await import('./vendor/leafthrough-0.1.8.js?v=tight-single1');
    const small = mobile.matches;
    book = new LeafThrough(mount, {
      pages, label: 'Vedrushaa — The Method Issue',
      layout: small ? 'single' : 'auto',
      tightSingle: small, pageAspect: 1377 / 1000,
      loop: false, preload: 2, paper: { showThrough: 0.015 },
      onReady: ready
    });
    let fallbackTimer;
    function checkReady() {
      clearTimeout(fallbackTimer);
      if (!mobile.matches || section.dataset.sceneState === 'inactive' || mount.hasAttribute('data-journal-ready')) return;
      fallbackTimer = setTimeout(() => {
        if (section.dataset.sceneState !== 'inactive' && !mount.hasAttribute('data-journal-ready')) book.update({plain:true});
      }, 5000);
    }
    window.addEventListener('vedrushaa:scene-change', checkReady);
    mobile.addEventListener('change', () => {
      book.update({layout: mobile.matches ? 'single' : 'auto', tightSingle: mobile.matches});
      checkReady();
    });
    checkReady();
  } catch (error) {
    console.error('Journal initialization failed', error);
  } finally { pending = false; }
}
const observer = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) openJournal();
}, { rootMargin: '400px' });
observer.observe(mount);
window.addEventListener('vedrushaa:scene-change', () => {
  if (section.dataset.sceneState === 'active') openJournal();
});
if (section.dataset.sceneState === 'active' || location.hash === '#journal') openJournal();
