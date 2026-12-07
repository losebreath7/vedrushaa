const mount = document.querySelector('#journal-mount');
const previous = document.querySelector('#journal-prev');
const next = document.querySelector('#journal-next');
const count = document.querySelector('#journal-count');
const single = matchMedia('(max-width: 767px), (orientation: portrait)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const titles = [
  'Методика Vedrusha’s English School', 'Английский для жизни',
  'Английский, который нужен тебе', 'Живой английский',
  'Твоя жизнь — материал урока', 'Repeat', 'Дриллы',
  'Слова учим в действии', 'Произношение', 'Короткая домашка каждый день',
  'Преподаватель — собеседник', 'Для кого это работает',
  'Единые стандарты и форматы', 'Vedrusha’s — Real Life'
];
let first = 0;
let gesture;
let turning;
let generation = 0;
const images = new Map();

function getImage(page) {
  if (!images.has(page)) {
    const img = new Image();
    img.alt = titles[page];
    img.draggable = false;
    img.src = new URL('journal-v2-' + String(page + 1).padStart(2, '0') + '.png', import.meta.url);
    images.set(page, img);
  }
  return images.get(page);
}

function spread(page) {
  if (single.matches || page === 0) return [null, page];
  return [page, page + 1 < titles.length ? page + 1 : null];
}

function destination(dir) {
  const step = single.matches || (first === 0 && dir > 0) ? 1 : 2;
  return Math.max(0, Math.min(titles.length - 1, first + dir * step));
}

function draw(pages) {
  mount.replaceChildren();
  pages.forEach((page, side) => {
    if (page === null) return;
    const leaf = document.createElement('div');
    leaf.className = 'journal-page';
    leaf.dataset.side = side ? 'right' : 'left';
    leaf.append(getImage(page).cloneNode());
    mount.append(leaf);
  });
}

function update() {
  const visible = spread(first).filter(page => page !== null);
  count.textContent = visible.map(page => page + 1).join('–') + ' / ' + titles.length;
  previous.disabled = first === 0;
  next.disabled = visible.at(-1) === titles.length - 1;
  for (const dir of [-1, 1]) {
    spread(destination(dir)).forEach(page => { if (page !== null) getImage(page); });
  }
}

function rotate(turn, progress) {
  turn.progress = Math.max(0, Math.min(1, progress));
  const angle = single.matches ? 90 : 180;
  turn.sheet.style.transform = 'rotateY(' + (-turn.dir * angle * turn.progress) + 'deg)';
}

async function begin(dir) {
  const target = destination(dir);
  if (turning || target === first) return null;
  const token = ++generation;
  const current = spread(first);
  const upcoming = spread(target);
  const sheet = document.createElement('div');
  const turn = {dir, target, sheet, progress: 0};
  turning = turn;
  try {
    await Promise.all(upcoming.filter(n => n !== null).map(n => getImage(n).decode()));
  } catch {
    if (token === generation) {
      upcoming.forEach(n => images.delete(n));
      count.textContent = 'Не загрузилось. Попробуй ещё раз';
      turning = null;
    }
    return null;
  }
  if (token !== generation) return null;
  const forward = dir > 0;
  const side = forward ? 1 : 0;
  sheet.className = 'journal-sheet';
  sheet.dataset.side = forward ? 'right' : 'left';
  sheet.setAttribute('aria-hidden', 'true');
  sheet.append(getImage(single.matches ? first : current[side]).cloneNode());
  if (single.matches) {
    draw(upcoming);
  } else {
    sheet.append(getImage(upcoming[1 - side]).cloneNode());
    const base = current.slice();
    base[side] = upcoming[side];
    draw(base);
  }
  mount.append(sheet);
  rotate(turn, 0);
  return turn;
}

async function settle(turn, commit) {
  if (!turn || turn !== turning) return;
  const from = turn.sheet.style.transform;
  const distance = Math.abs((commit ? 1 : 0) - turn.progress);
  rotate(turn, commit ? 1 : 0);
  if (!reducedMotion.matches && distance > 0) {
    const animation = turn.sheet.animate([{transform: from}, {transform: turn.sheet.style.transform}],
      {duration: 480 * distance, easing: 'ease-out'});
    await animation.finished.catch(() => {});
  }
  if (turn !== turning) return;
  if (commit) first = turn.target;
  turning = null;
  draw(spread(first));
  update();
}

async function turnBy(dir) {
  if (!gesture) await settle(await begin(dir), true);
}
previous.addEventListener('click', () => turnBy(-1));
next.addEventListener('click', () => turnBy(1));
mount.parentElement.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  turnBy(event.key === 'ArrowRight' ? 1 : -1);
});

mount.addEventListener('pointerdown', event => {
  const leaf = event.target.closest('.journal-page');
  if (!leaf || turning || gesture || event.button !== 0 || !event.isPrimary) return;
  const rect = leaf.getBoundingClientRect();
  const back = single.matches ? event.clientX < rect.left + rect.width * .3 : leaf.dataset.side === 'left';
  gesture = {id: event.pointerId, x: event.clientX, y: event.clientY, width: rect.width, tap: back ? -1 : 1};
  mount.setPointerCapture(event.pointerId);
});

mount.addEventListener('pointermove', async event => {
  const drag = gesture;
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  if (!drag.pending) {
    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - drag.y)) return;
    drag.dir = dx < 0 ? 1 : -1;
    drag.pending = begin(drag.dir);
  }
  drag.progress = Math.max(0, -drag.dir * dx / drag.width);
  const turn = await drag.pending;
  if (turn && gesture === drag) rotate(turn, drag.progress);
});

async function release(event, cancelled) {
  const drag = gesture;
  if (!drag || drag.id !== event.pointerId) return;
  gesture = null;
  if (drag.pending) {
    await settle(await drag.pending, !cancelled && drag.progress > .12);
  } else if (!cancelled && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 12) {
    turnBy(drag.tap);
  }
}
mount.addEventListener('pointerup', event => release(event, false));
mount.addEventListener('pointercancel', event => release(event, true));
mount.addEventListener('lostpointercapture', event => release(event, true));
single.addEventListener('change', () => {
  generation++;
  gesture = turning = null;
  if (!single.matches && first > 0 && first % 2 === 0) first--;
  draw(spread(first));
  update();
});
const observer = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    update();
    observer.disconnect();
  }
}, {rootMargin: '300px'});
observer.observe(mount);
