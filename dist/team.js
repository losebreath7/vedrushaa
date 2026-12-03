(() => {
  const section = document.getElementById('gallery');
  if(!section)return;
  const people=section.querySelector('.people'), profile=section.querySelector('.team-profile');
  const buttons=[...people.querySelectorAll('.team-person')];
  const names=['Кейт','NEO','Арин','Ирада','Полина','Рима','Джули','Лиона'];
  const name=profile.querySelector('.team-name'), neo=profile.querySelector('.team-neo'), count=profile.querySelector('.team-count');
  const figure=profile.querySelector('.team-figure'), copy=profile.querySelector('.team-copy');
  const video=profile.querySelector('.team-video-slot'), toggle=profile.querySelector('.team-video-toggle');
  const prev=profile.querySelector('.team-prev'), next=profile.querySelector('.team-next');
  const overview=profile.querySelector('.team-overview');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0, motion=[];
  const compact=matchMedia('(max-width:700px), (orientation:portrait)');
  let revealTimer=0, frame=0, entered=false;
  function reveal(open){
    people.classList.toggle('is-spread',open||compact.matches||reduced.matches);
  }
  function stopTimer(){clearTimeout(revealTimer);revealTimer=0;}
  function aligned(){
    const r=section.getBoundingClientRect();
    const h=document.documentElement.clientHeight;
    return Math.abs(r.top)<=3 && r.bottom>=h-3;
  }
  function check(){
    frame=0;
    const r=section.getBoundingClientRect();
    const h=document.documentElement.clientHeight;
    if(r.bottom<=0 || r.top>=h){
      stopTimer();entered=false;
      if(profile.hidden)reveal(false);
      return;
    }
    if(entered||!profile.hidden)return;
    if(!aligned()){stopTimer();return;}
    if(!revealTimer){
      revealTimer=setTimeout(()=>{
        revealTimer=0;
        if(!aligned()||!profile.hidden)return;
        entered=true;reveal(true);
      },2000);
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(check);}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  compact.addEventListener('change',()=>{reveal(entered);schedule();});
  reduced.addEventListener('change',()=>reveal(entered));
  reveal(false);schedule();
  function cancel(){motion.forEach(a=>a.cancel());motion=[];}
  function animate(node, x, delay=0){
    if(reduced.matches)return;
    motion.push(node.animate([{translate:x+'px 0'},{translate:'0px 0'}],{duration:520,delay,easing:'cubic-bezier(.18,.75,.22,1)',fill:'backwards'}));
  }
  function videoOpen(open){
    profile.classList.toggle('is-video',open);
    video.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    if(open){animate(video,0);video.querySelector('button').focus({preventScroll:true});}
  }
  function show(index){
    cancel();
    active=(index+names.length)%names.length;
    videoOpen(false);
    name.textContent=names[active];
    figure.src=buttons[active].querySelector('img').getAttribute('src');
    neo.hidden=active!==1;
    count.textContent=String(active+1).padStart(2,'0')+'/08';
    people.hidden=true;
    profile.hidden=false;
    animate(copy,-innerWidth);
    animate(figure,innerWidth,50);
  }
  function back(){
    cancel();videoOpen(false);
    profile.hidden=true;people.hidden=false;stopTimer();entered=true;reveal(true);
    buttons.forEach((button,i)=>animate(button,i%2?innerWidth:-innerWidth,i*25));
    buttons[active].focus({preventScroll:true});
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{show(i);overview.focus({preventScroll:true});}));
  prev.addEventListener('click',()=>show(active-1));
  next.addEventListener('click',()=>show(active+1));
  overview.addEventListener('click',back);
  toggle.addEventListener('click',()=>videoOpen(true));
  video.querySelector('button').addEventListener('click',()=>{videoOpen(false);toggle.focus({preventScroll:true});});
  section.addEventListener('keydown',e=>{
    if(profile.hidden)return;
    if(e.key==='Escape'){e.preventDefault();if(!video.hidden){videoOpen(false);toggle.focus({preventScroll:true});}else back();}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(active+(e.key==='ArrowLeft'?-1:1));}
  });
})();
