/* Track only the visible introduction panel; do not modify story scroll stops. */
(()=>{
  const panel=document.querySelector('#kate .bio-panel');
  if(!panel)return;
  const mobile=matchMedia('(max-width:700px)');
  const root=document.documentElement;
  const note=panel.querySelector('.bio-note'),intro=panel.querySelector('.bio-intro');
  let frame=0;
  function fitArt(){
    if(!mobile.matches){panel.style.removeProperty('--bio-art-fit');return;}
    if(panel.hidden||!panel.clientHeight||!note||!intro)return;
    const textBottom=Math.max(note.offsetTop+note.offsetHeight,intro.offsetTop+intro.offsetHeight);
    const maxWidth=Math.max(0,(panel.clientHeight-textBottom-8)*402/480);
    const value=maxWidth.toFixed(3)+'px';
    if(panel.style.getPropertyValue('--bio-art-fit')!==value)panel.style.setProperty('--bio-art-fit',value);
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
  if('ResizeObserver' in window){const ro=new ResizeObserver(schedule);ro.observe(panel);if(note)ro.observe(note);if(intro)ro.observe(intro);}
  document.fonts?.ready.then(schedule);
  update();
})();
