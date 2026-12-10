/* Original lightweight perspective projection; no Space Type Generator code or dependencies.
   Letters are single-stroke vector paths on the tangent planes of a virtual cylinder. */
(() => {
  const canvas = document.querySelector('.hero-mobile-ring');
  const home = document.getElementById('home');
  if (!canvas || !home) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const mobile = matchMedia('(max-width:700px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const phrase = 'GOOD ENGLISH IS FUCKING SEXY ';
  // Simple, independently drawn monoline glyphs in a 12 × 20 grid.
  const glyphs = {
    G:[[[11,3],[9,0],[3,0],[0,3],[0,17],[3,20],[9,20],[12,17],[12,11],[7,11]]],
    O:[[[3,0],[9,0],[12,3],[12,17],[9,20],[3,20],[0,17],[0,3],[3,0]]],
    D:[[[0,0],[6,0],[10,2],[12,6],[12,14],[10,18],[6,20],[0,20],[0,0]]],
    E:[[[12,0],[0,0],[0,20],[12,20]],[[0,10],[9,10]]],
    N:[[[0,20],[0,0],[12,20],[12,0]]],
    L:[[[0,0],[0,20],[12,20]]],
    I:[[[1,0],[11,0]],[[6,0],[6,20]],[[1,20],[11,20]]],
    S:[[[12,3],[9,0],[3,0],[0,3],[0,7],[3,10],[9,10],[12,13],[12,17],[9,20],[3,20],[0,17]]],
    H:[[[0,0],[0,20]],[[12,0],[12,20]],[[0,10],[12,10]]],
    F:[[[0,20],[0,0],[12,0]],[[0,10],[9,10]]],
    U:[[[0,0],[0,16],[3,20],[9,20],[12,16],[12,0]]],
    C:[[[12,3],[9,0],[3,0],[0,3],[0,17],[3,20],[9,20],[12,17]]],
    K:[[[0,0],[0,20]],[[12,0],[0,11],[12,20]]],
    X:[[[0,0],[12,20]],[[12,0],[0,20]]],
    Y:[[[0,0],[6,10],[12,0]],[[6,10],[6,20]]]
  };
  const W=358,H=142,R=149, tilt=15*Math.PI/180, focal=680, scale=1.38;
  const tau=Math.PI*2;
  let frame=0,last=0,angle=-.55,visible=true;
  function projection(a,u,v) {
    // tangent plane is rotated with each letter; perspective mirrors the rear face.
    const x=R*Math.sin(a)+u*Math.cos(a);
    const z=R*Math.cos(a)-u*Math.sin(a);
    const y=v*Math.cos(tilt)-z*Math.sin(tilt);
    const depth=z*Math.cos(tilt)+v*Math.sin(tilt);
    const k=focal/(focal-depth);
    return [W/2+x*k,H/2+y*k];
  }
  function resize() {
    const rect=canvas.getBoundingClientRect();
    if(!rect.width || !rect.height) return;
    const dpr=Math.min(devicePixelRatio||1,2);
    const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  }
  function draw() {
    if(!canvas.width||!canvas.height) return;
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    ctx.clearRect(0,0,W,H);
    ctx.lineWidth=1.05;ctx.lineJoin='round';ctx.lineCap='round';
    const letters=Array.from(phrase,(char,i)=>({char,a:angle+tau*i/phrase.length}));
    letters.sort((a,b)=>Math.cos(a.a)-Math.cos(b.a));
    for(const {char,a} of letters){
      const paths=glyphs[char];if(!paths)continue;
      const front=Math.cos(a)>=0;
      // The rear arc passes behind the head area. Mask only its central lower portion;
      // the outer letters and the readable upper/front arc remain visible.
      ctx.save();
      if(!front){
        ctx.beginPath();ctx.rect(0,0,W,H);
        ctx.ellipse(W/2,H+12,W*.32,H*.69,0,0,tau);
        ctx.clip('evenodd');
      }
      ctx.strokeStyle=front?'rgba(244,241,233,.92)':'rgba(244,241,233,.35)';
      for(const path of paths){
        ctx.beginPath();
        path.forEach(([x,y],i)=>{
          const p=projection(a,(x-6)*scale,(y-10)*scale);
          if(i)ctx.lineTo(...p);else ctx.moveTo(...p);
        });
        ctx.stroke();
      }
      ctx.restore();
    }
    canvas.dataset.angle=angle.toFixed(5);
  }
  function animate(t){
    frame=0;
    if(last)angle=(angle-Math.min(t-last,50)*tau/18000)%tau;
    last=t;draw();
    if(mobile.matches&&visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(animate);
  }
  function sync(){
    if(frame)cancelAnimationFrame(frame);frame=0;last=0;
    if(!mobile.matches||!visible||document.hidden)return;
    resize();draw();
    if(!reduced.matches)frame=requestAnimationFrame(animate);
  }
  if('ResizeObserver' in window)new ResizeObserver(sync).observe(canvas);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(home);
  mobile.addEventListener('change',sync);reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',sync,{passive:true});sync();
})();
