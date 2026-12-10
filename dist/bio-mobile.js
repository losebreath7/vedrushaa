/* Track only the visible introduction panel; do not modify story scroll stops. */
(()=>{
  const panel=document.querySelector('#kate .bio-panel');
  if(!panel)return;
  const mobile=matchMedia('(max-width:700px)');
  const root=document.documentElement;
  const note=panel.querySelector('.bio-note'),intro=panel.querySelector('.bio-intro'),heading=panel.querySelector('h2');
  let frame=0;
  function fitArt(){
    if(!mobile.matches||panel.hidden||!panel.clientHeight)return;
    for(const [name,node] of [['heading',heading],['intro',intro],['note',note]]){
      const value=(node.offsetTop+node.offsetHeight)+'px';
      const key='--bio-'+name+'-bottom';
      if(panel.style.getPropertyValue(key)!==value)panel.style.setProperty(key,value);
    }
  }
  function update(){
    frame=0;
    fitArt();
    const rect=panel.getBoundingClientRect();
    const vv=window.visualViewport;
    const y=vv?.offsetTop||0,h=vv?.height||innerHeight;
    const active=root.classList.contains('scene-mode')?root.dataset.activeScene==='kate':rect.top<=y+4&&rect.bottom>y+h*.65;
    root.classList.toggle('bio-mobile-active',mobile.matches&&!panel.hidden&&active);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  for(const e of ['scroll','resize','pageshow','vedrushaa:after-jump','vedrushaa:scene-change','vedrushaa:edge-settled'])window.addEventListener(e,schedule,{passive:true});
  mobile.addEventListener('change',schedule);
  window.visualViewport?.addEventListener('resize',schedule);
  window.visualViewport?.addEventListener('scroll',schedule);
  new MutationObserver(schedule).observe(panel,{attributes:true,attributeFilter:['hidden','class']});
  if('ResizeObserver' in window){const ro=new ResizeObserver(schedule);ro.observe(panel);if(note)ro.observe(note);if(intro)ro.observe(intro);if(heading)ro.observe(heading);}
  document.fonts?.ready.then(schedule);
  update();
})();
