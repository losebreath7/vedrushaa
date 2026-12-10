/* Track only the visible introduction panel; do not modify story scroll stops. */
(()=>{
  const panel=document.querySelector('#kate .bio-panel');
  if(!panel)return;
  const mobile=matchMedia('(max-width:700px)');
  const root=document.documentElement;
  let frame=0;
  function update(){
    frame=0;
    const rect=panel.getBoundingClientRect();
    const vv=window.visualViewport;
    const y=vv?.offsetTop||0,h=vv?.height||innerHeight;
    root.classList.toggle('bio-mobile-active',mobile.matches&&!panel.hidden&&rect.top<=y+4&&rect.bottom>y+h*.65);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  for(const e of ['scroll','resize','pageshow','vedrushaa:after-jump'])window.addEventListener(e,schedule,{passive:true});
  mobile.addEventListener('change',schedule);
  window.visualViewport?.addEventListener('resize',schedule);
  window.visualViewport?.addEventListener('scroll',schedule);
  new MutationObserver(schedule).observe(panel,{attributes:true,attributeFilter:['hidden','class']});
  update();
})();
