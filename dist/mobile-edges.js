(() => {
  const mobile = matchMedia('(pointer: coarse), (max-width: 700px)');
  const root = document.documentElement;
  const theme = document.querySelector('meta[name="theme-color"]');
  const initialTheme = theme.content;
  const sections = '#intro, #links, #home, #kate, #check, #journal, #feedback, #gallery, #money, #money-talks, #site-footer';
  let frame = 0;

  function edgeColor(x, y) {
    for (const element of document.elementsFromPoint(x, y)) {
      const section = element.closest(sections);
      if (!section) continue;
      switch (section.id) {
        case 'home': return '#090909';
        case 'intro': return '#ffffff';
        case 'links': return '#060606';
        case 'feedback': {
          const bounds = section.getBoundingClientRect();
          const floor = parseFloat(getComputedStyle(section).getPropertyValue('--feedback-floor-line')) || 40;
          return y < bounds.top + bounds.height * floor / 100 ? '#000000' : '#a8a8a8';
        }
        case 'money':
          if (element.closest('.file-3, .mp-folder[data-index="3"]') && !element.closest('.folder-paper, .mp-sheet')) return '#fff674';
          break;
      }
      return getComputedStyle(section).backgroundColor;
    }
    return initialTheme;
  }

  function update() {
    frame = 0;
    if (!mobile.matches) {
      root.style.removeProperty('--mobile-edge-top');
      root.style.removeProperty('--mobile-edge-bottom');
      theme.content = initialTheme;
      return;
    }
    const viewport = window.visualViewport;
    const x = (viewport?.offsetLeft || 0) + (viewport?.width || innerWidth) / 2;
    const y = viewport?.offsetTop || 0;
    const top = edgeColor(x, y + 1);
    const bottom = edgeColor(x, y + (viewport?.height || innerHeight) - 1);
    root.style.setProperty('--mobile-edge-top', top);
    root.style.setProperty('--mobile-edge-bottom', bottom);
    if (theme.content !== top) theme.content = top;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  for (const event of ['scroll', 'resize', 'pageshow', 'vedrushaa:after-jump']) {
    window.addEventListener(event, schedule, {passive:true});
  }
  window.visualViewport?.addEventListener('resize', schedule);
  window.visualViewport?.addEventListener('scroll', schedule);
  mobile.addEventListener('change', schedule);
  const observer = new MutationObserver(schedule);
  for (const element of [root, document.querySelector('#intro'), document.querySelector('#links')]) {
    observer.observe(element, {attributes:true, attributeFilter:['class', 'hidden']});
  }
  update();
})();
