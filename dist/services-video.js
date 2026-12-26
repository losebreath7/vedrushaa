(() => {
  const section = document.getElementById('money');
  if (!section) return;
  const layer = document.createElement('div');
  layer.className = 'services-video';
  layer.setAttribute('aria-hidden', 'true');
  section.prepend(layer);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  const connection = navigator.connection;
  let frame, player, near = false, running, queue = Promise.resolve();
  let ceiling=720, selected, stallTimer, retry, retryCount=0;
  function target(){
    const slow=connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType);
    return Math.min(ceiling,slow?360:mobile.matches?480:720);
  }
  function waitForBuffer(){
    if(stallTimer||!wanted()||target()<=360)return;
    stallTimer=setTimeout(()=>{
      stallTimer=undefined;
      if(!wanted())return;
      ceiling=target()>480?480:360;
      sync();
    },2500);
  }
  function cancelWait(){
    clearTimeout(stallTimer);stallTimer=undefined;
  }
  function playing(){
    cancelWait();clearTimeout(retry);
    retryCount=0;
    running=true;
    if(!wanted())sync();
  }
  // An unanswered iframe command must not block later scene changes.
  async function command(promise){
    let timer;
    try{return await Promise.race([promise,new Promise((_,fail)=>{timer=setTimeout(fail,4000)})])}
    finally{clearTimeout(timer)}
  }
  function wanted() { return near && !document.hidden && !motion.matches; }
  function sync() {
    if(!wanted()){cancelWait();clearTimeout(retry);retryCount=0}
    if (!frame && wanted()) mount();
    if (!player) return;
    queue = queue.then(async () => {
      const active = wanted();
      if (running !== active) {
        try {
          await command(active?player.play():player.pause());
          running = active;
        } catch (_) {
          running=undefined;
          if(wanted()&&retryCount++<2){clearTimeout(retry);retry=setTimeout(sync,900)}
        }
      }
      if(!wanted()||selected===target())return;
      const quality=target();
      try{
        await command(player.setVideoQuality(quality));
        selected=quality;
        layer.dataset.quality=String(quality);
      }catch(_){layer.dataset.qualityStatus='unverified'}
    }).catch(() => {});
  }
  function mount() {
    if (frame) return;
    if(mobile.matches && (!layer.clientWidth || !layer.clientHeight))return;
    window.onKinescopeIframeAPIReady = factory => {
      try {
        factory.on(factory.Events.Created, ({data: instance}) => {
          if (player) return;
          player = instance;
          layer.dataset.apiStatus = 'connected';
          const events=player.Events||{};
          if(events.Loaded)player.on(events.Loaded,()=>{selected=running=undefined;sync()});
          if(events.Playing)player.on(events.Playing,playing);
          if(events.Waiting)player.on(events.Waiting,waitForBuffer);
          if(events.Pause)player.on(events.Pause,()=>{
            running=false;cancelWait();
            if(wanted()&&retryCount++<2){clearTimeout(retry);retry=setTimeout(sync,900)}
          });
          sync();
        });
      } catch (_) { layer.dataset.apiStatus = 'unavailable'; }
    };
    frame = document.createElement('iframe');
    frame.id = 'services-kinescope-player';
    frame.title = '';
    frame.tabIndex = -1;
    frame.allow = 'autoplay; encrypted-media';
    frame.src = 'https://kinescope.io/embed/tNrNfKsCagVMDsbkt6A9TG?background=1&playsinline=1&quality=' + target() + '&enableIframeApi';
    const crop = document.createElement('div');
    crop.className = 'services-crop';
    crop.append(frame);
    layer.append(crop);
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
    if(!frame && !mobile.matches && (id==='gallery'||id==='money-talks') &&
       !motion.matches && !document.hidden && !navigator.connection?.saveData)mount();
    sync();
  }
  window.addEventListener('vedrushaa:scene-change',prepareScene);
  if('ResizeObserver' in window)new ResizeObserver(()=>{if(!frame && wanted())sync()}).observe(layer);
  prepareScene();
  if (!window.vedrushaaScenes && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { near = entry.isIntersecting; sync(); }, {rootMargin:'100% 0px'}).observe(section);
  } else if(!window.vedrushaaScenes){ near = true; sync(); }
  document.addEventListener('visibilitychange', ()=>{running=undefined;sync()});
  window.addEventListener('pageshow',()=>{running=undefined;sync()});
  mobile.addEventListener('change',sync);
  connection?.addEventListener?.('change',sync);
  motion.addEventListener('change', sync);

})();