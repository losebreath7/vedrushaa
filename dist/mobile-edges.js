(() => {
  const mobile = matchMedia('(pointer: coarse), (max-width: 700px)');
  const root = document.documentElement;
  const theme = document.querySelector('meta[name="theme-color"]');
  const initialTheme = theme.content;
  const sections = '#intro, #links, #home, #kate, #check, #journal, #feedback, #gallery, #money, #money-talks, #english-dealer, #site-footer';
  // Preserve the bottom chrome fallback, but leave the document above
  // the viewport uncovered so Safari can sample the actual page content.
  const footer = document.getElementById('site-footer');
  const pricing = document.getElementById('money');
  const nativeIOS = CSS.supports('-webkit-touch-callout', 'none');
  const edges = document.createElement('div');
  edges.className = 'mobile-glass-edges';
  edges.setAttribute('aria-hidden', 'true');
  document.body.append(edges);
  let frame = 0;

  function edgeColor(x, y) {
    for (const element of document.elementsFromPoint(x, y)) {
      const section = element.closest(sections);
      if (!section) continue;
      switch (section.id) {
        case 'home': return matchMedia('(max-width:700px)').matches ? '#060606' : '#090909';
        case 'intro': return '#ffffff';
        case 'links': return '#060606';
        case 'feedback': {
          const bounds = section.getBoundingClientRect();
          const floor = parseFloat(getComputedStyle(section).getPropertyValue('--feedback-floor-line')) || 40;
          return y < bounds.top + bounds.height * floor / 100 ? '#000000' : '#a8a8a8';
        }
        case 'money':
          if (element.closest('.file-3, .mp-folder[data-index="3"]') && !element.closest('.folder-paper, .mp-sheet')) return '#e2d1b5';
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
    const visibleHeight = viewport?.height || innerHeight;
    const start = scrollY + y;
    const end = start + visibleHeight;
    const home = document.getElementById('home');
    const homeBounds = home.getBoundingClientRect();
    const heroAtTop = matchMedia('(max-width:700px)').matches &&
      (root.classList.contains('scene-mode') ? root.dataset.activeScene==='home' :
        homeBounds.top <= y+4 && homeBounds.bottom > y+visibleHeight*.65);
    // Keep the decorative layer inside the existing scroll range, including
    // at the footer, so that the layer never creates more scrollable space.
    const documentEnd = scrollY + (root.classList.contains('scene-mode') ? document.body : footer).getBoundingClientRect().bottom;
    const bottomRoom = Math.max(0, documentEnd - end);
    edges.style.top = start + 'px';
    edges.style.height = visibleHeight + 'px';
    edges.style.setProperty('--paint-below', Math.min(256, bottomRoom) + 'px');
    // Keep both Safari chrome surfaces dark while the first screen occupies the viewport.
    if (heroAtTop) {
      edges.style.removeProperty('display');
      edges.style.setProperty('--mobile-edge-bottom','#060606');
      root.style.setProperty('--mobile-edge-top','#060606');
      root.style.setProperty('--mobile-edge-bottom','#060606');
      if (theme.content !== '#060606') theme.content = '#060606';
      return;
    }
    // In the pricing experiment, let Safari sample genuine scrolling pixels.
    const bounds = pricing.getBoundingClientRect();
    const video = pricing.querySelector('.services-video')?.getBoundingClientRect();
    const pricingVisible = nativeIOS && pricing.classList.contains('mp-ready') &&
      bounds.top <= y + 6 && video && video.bottom > y + 6;
    if (pricingVisible) {
      // Keep the upper video pixels exposed. Paint only below the viewport,
      // using an element-local variable so the beige folder cannot tint body.
      edges.style.removeProperty('display');
      const lowerY = y + visibleHeight - 1;
      const folder = pricing.querySelector('.mp-folder[data-index="3"]');
      const folderBounds = folder?.getBoundingClientRect();
      const bottom = folderBounds && lowerY >= folderBounds.top && lowerY <= bounds.bottom + 2
        ? '#e2d1b5' : edgeColor(x, lowerY);
      edges.style.setProperty('--mobile-edge-bottom', bottom);
      root.style.removeProperty('--mobile-edge-top');
      root.style.removeProperty('--mobile-edge-bottom');
      if (theme.content !== initialTheme) theme.content = initialTheme;
      return;
    }
    // Illustrated story scenes already paint both overscan bands. Do not
    // cover the lower artwork with the generic solid-colour fallback.
    const storyArt = nativeIOS && root.classList.contains('scene-mode') &&
      matchMedia('(max-width:700px)').matches &&
      (document.querySelector('#kate.story-illustrated[data-scene-state="active"]') || root.dataset.activeScene==='kate') &&
      !document.querySelector('#links:not([hidden]),#intro:not([hidden])');
    const teamArt=nativeIOS && root.classList.contains('scene-mode') && matchMedia('(max-width:700px)').matches && document.querySelector('#gallery[data-scene-state="active"] .team-profile:is([data-mobile-mode="video"],[data-mobile-mode="card"]):not([hidden])') && !document.querySelector('#links:not([hidden]),#intro:not([hidden])');
    if(storyArt||teamArt) {
      const paper='#f4f1e9';
      edges.style.display='none';
      edges.style.removeProperty('--mobile-edge-bottom');
      // Keep genuine artwork unobstructed; use paper only for any
      // native Safari chrome beyond the illustrated document area.
      root.style.setProperty('--mobile-edge-top',paper);
      root.style.setProperty('--mobile-edge-bottom',paper);
      if(theme.content!==paper) theme.content=paper;
      return;
    }
    edges.style.removeProperty('display');
    edges.style.removeProperty('--mobile-edge-bottom');
    const activeScene=document.querySelector('[data-scene-state="active"]');
    const solidScene=activeScene&&['gallery','journal','money-talks','english-dealer','site-footer'].includes(activeScene.id)&&!document.querySelector('#links:not([hidden]),#intro:not([hidden])');
    const solidColor=solidScene?getComputedStyle(activeScene).backgroundColor:null;
    const top = solidColor||edgeColor(x, y + 1);
    const bottom = solidColor||edgeColor(x, y + (viewport?.height || innerHeight) - 1);
    if (nativeIOS && matchMedia('(max-width:700px)').matches) {
      // Keep the lower color local instead of tinting the document body.
      edges.style.setProperty('--mobile-edge-bottom', bottom);
      root.style.setProperty('--mobile-edge-top', top);
      root.style.setProperty('--mobile-edge-bottom', top);
      if (theme.content !== top) theme.content = top;
      return;
    }
    root.style.setProperty('--mobile-edge-top', top);
    root.style.setProperty('--mobile-edge-bottom', bottom);
    if (theme.content !== top) theme.content = top;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  for (const event of ['scroll', 'scrollend', 'resize', 'pageshow', 'vedrushaa:after-jump', 'vedrushaa:scene-change', 'vedrushaa:edge-settled']) {
    window.addEventListener(event, schedule, {passive:true});
  }
  window.visualViewport?.addEventListener('resize', schedule);
  window.visualViewport?.addEventListener('scroll', schedule);
  window.visualViewport?.addEventListener('scrollend', schedule);
  mobile.addEventListener('change', schedule);
  const observer = new MutationObserver(schedule);
  for (const element of [root, document.querySelector('#intro'), document.querySelector('#links')]) {
    observer.observe(element, {attributes:true, attributeFilter:['class', 'hidden']});
  }
  update();
})();
