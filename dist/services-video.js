(() => {
  const section = document.getElementById('money');
  if (!section) return;
  const layer = document.createElement('div');
  layer.className = 'services-video';
  layer.setAttribute('aria-hidden', 'true');
  section.prepend(layer);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  const desired = () => mobile.matches ? 720 : 1080;
  let frame = null, player = null, near = false, loading = false, fallback = false;
  let applied = null, running = null, queue = Promise.resolve();
  const url = api => 'https://kinescope.io/embed/tNrNfKsCagVMDsbkt6A9TG?background=1&playsinline=1&quality=' + desired() + (api ? '&enableIframeApi=1' : '');
  function wanted() { return near && !document.hidden && !motion.matches; }
  function mount(useApi) {
    const node = document.createElement('iframe');
    node.id = 'services-kinescope-player';
    node.title = '';
    node.tabIndex = -1;
    node.allow = 'autoplay; encrypted-media';
    node.src = url(useApi);
    layer.append(node);
    frame = node;
  }
  function remove() {
    if (frame) frame.remove();
    frame = null;
  }
  function sync() {
    if (!player) {
      if (fallback) {
        if (wanted() && !frame) mount(false);
        else if (!wanted()) remove();
      } else if (wanted() && !loading) start();
      return;
    }
    queue = queue.then(async () => {
      const active = wanted();
      if (active && applied !== desired()) {
        const requested = desired();
        try {
          const list = await player.getVideoQualityList();
          const levels = list.filter(q => typeof q === 'number' && q <= requested);
          const chosen = levels.length ? Math.max(...levels) : 'auto';
          await player.setVideoQuality(chosen);
          applied = requested;
          layer.dataset.quality = String(await player.getVideoQuality());
        } catch (_) { /* URL already requests HD; playback should still continue. */ }
      }
      const next = wanted();
      if (running !== next) {
        try {
          if (next) await player.play(); else await player.pause();
          running = next;
        } catch (_) { /* autoplay can be restricted by the browser */ }
      }
    }).catch(() => {});
  }
  function start() {
    loading = true;
    mount(true);
    let timer;
    function fail() {
      if (player || fallback) return;
      clearTimeout(timer);
      fallback = true;
      remove();
      sync();
    }
    window.onKinescopeIframeAPIReady = factory => {
      if (fallback) return;
      try {
        factory.on(factory.Events.Created, ({data: instance}) => {
          if (fallback || player) return;
          clearTimeout(timer);
          player = instance;
          sync();
        });
      } catch (_) { fail(); }
    };
    const script = document.createElement('script');
    script.src = 'https://player.kinescope.io/latest/iframe.player.js?auto';
    script.async = true;
    script.onerror = fail;
    timer = setTimeout(fail, 15000);
    document.head.append(script);
  }
  function observe() {
    if (!('IntersectionObserver' in window)) { near = true; sync(); return; }
    new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      sync();
    }, {rootMargin:'100% 0px'}).observe(section);
  }
  observe();
  document.addEventListener('visibilitychange', sync);
  if (motion.addEventListener) motion.addEventListener('change', sync);
  if (mobile.addEventListener) mobile.addEventListener('change', sync);
})();
