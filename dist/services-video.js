(() => {
  const section = document.getElementById('money');
  if (!section) return;
  const layer = document.createElement('div');
  layer.className = 'services-video';
  layer.setAttribute('aria-hidden', 'true');
  section.prepend(layer);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  let frame, player, near = false, running, selected, queue = Promise.resolve();
  function wanted() { return near && !document.hidden && !motion.matches; }
  function sync() {
    if (!frame && wanted()) mount();
    if (!player) return;
    queue = queue.then(async () => {
      const active = wanted();
      if (running !== active) {
        try {
          if (active) await player.play(); else await player.pause();
          running = active;
        } catch (_) {}
      }
      if (!active || selected === mobile.matches) return;
      try {
        const list = await player.getVideoQualityList();
        const levels = list.filter(q => typeof q === 'number' && (!mobile.matches || q <= 720));
        const quality = levels.length ? Math.max(...levels) : 'auto';
        const current = await player.getVideoQuality();
        if (current !== quality) await player.setVideoQuality(quality);
        layer.dataset.availableQualities = list.join(',');
        layer.dataset.quality = String(await player.getVideoQuality());
        selected = mobile.matches;
      } catch (_) { layer.dataset.qualityStatus = 'unverified'; }
    }).catch(() => {});
  }
  function mount() {
    if (frame) return;
    window.onKinescopeIframeAPIReady = factory => {
      try {
        factory.on(factory.Events.Created, ({data: instance}) => {
          if (player) return;
          player = instance;
          layer.dataset.apiStatus = 'connected';
          if (player.Events && player.Events.Loaded) player.on(player.Events.Loaded, sync);
          sync();
        });
      } catch (_) { layer.dataset.apiStatus = 'unavailable'; }
    };
    frame = document.createElement('iframe');
    frame.id = 'services-kinescope-player';
    frame.title = '';
    frame.tabIndex = -1;
    frame.allow = 'autoplay; encrypted-media';
    frame.src = 'https://kinescope.io/embed/tNrNfKsCagVMDsbkt6A9TG?background=1&playsinline=1&quality=' + (mobile.matches ? '720' : '1080') + '&enableIframeApi';
    layer.append(frame);
    const script = document.createElement('script');
    script.src = 'https://player.kinescope.io/latest/iframe.player.js?auto';
    script.async = true;
    script.onerror = () => { layer.dataset.apiStatus = 'unavailable'; };
    document.head.append(script);
    // Never replace an already-playing iframe, even if API connection fails.
  }
  // The next scene is display:none. Its intersection cannot signal advance loading.
  function prepareScene(){
    const id=window.vedrushaaScenes?.id;
    if(!id)return;
    near=id==='money';
    if(!frame && (id==='gallery'||id==='money-talks') &&
       !motion.matches && !document.hidden && !navigator.connection?.saveData)mount();
    sync();
  }
  window.addEventListener('vedrushaa:scene-change',prepareScene);
  prepareScene();
  if (!window.vedrushaaScenes && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { near = entry.isIntersecting; sync(); }, {rootMargin:'100% 0px'}).observe(section);
  } else if(!window.vedrushaaScenes){ near = true; sync(); }
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  mobile.addEventListener('change', sync);
})();