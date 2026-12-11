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

async function openJournal() {
  const { LeafThrough } = await import('./vendor/leafthrough-0.1.8.js');
  new LeafThrough(mount, {
    pages,
    label: 'Vedrushaa — The Method Issue',
    layout: 'auto',
    bleed: matchMedia('(max-width:700px)').matches,
    pageAspect: 1377 / 1000,
    loop: false,
    preload: 2,
    paper: { showThrough: 0.015 }
  });
}

const observer = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    observer.disconnect();
    openJournal();
  }
}, { rootMargin: '400px' });
observer.observe(mount);
