(() => {
  const section = document.getElementById('gallery');
  if(!section)return;
  const people=section.querySelector('.people'), profile=section.querySelector('.team-profile');
  const buttons=[...people.querySelectorAll('.team-person')];
  const names=['Кейт','NEO','Арин','Ирада','Полина','Рима','Джули','Лиона'];
  const name=profile.querySelector('.team-name'), neo=profile.querySelector('.team-neo'), count=profile.querySelector('.team-count');
  const figure=profile.querySelector('.team-figure'), copy=profile.querySelector('.team-copy');
  const phone=profile.querySelector('.team-phone'), art=phone.querySelector('.team-phone-art'), video=phone.querySelector('video'), play=phone.querySelector('.team-phone-play'), status=phone.querySelector('.team-phone-status');
  const slugs=['01-kate','02-neo','03-arin','04-irada','05-polina','06-rima','07-julie','08-liona'];
  let videoRequest=0;
  const availableVideos=new Map();
  // Temporary stock footage: Vanessa Garcia / Pexels 6324558.
  const demoVideo='https://www.pexels.com/download/video/6324558/';
  let selectedVideo=demoVideo;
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
      if(!profile.hidden)video.pause();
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
  function resetVideo(){
    videoRequest++;
    video.pause();video.removeAttribute('src');video.load();
    video.hidden=true;play.hidden=true;status.hidden=true;play.disabled=false;
  }
  function videoUrl(index){return 'team-video-'+slugs[index]+'.mp4';}
  async function checkVideo(index,request){
    const url=videoUrl(index);
    try{
      if(!availableVideos.has(url)){
        const response=await fetch(url,{method:'HEAD',cache:'no-cache'});
        availableVideos.set(url,response.ok && /^(video\/|application\/octet-stream)/i.test(response.headers.get('content-type')||''));
      }
      if(request===videoRequest && !profile.hidden){
        selectedVideo=availableVideos.get(url)?url:demoVideo;
        play.querySelector('small').textContent=selectedVideo===demoVideo?'Демо-видео':'Видеовизитка';
        play.hidden=false;
      }
    }catch{if(request===videoRequest && !profile.hidden){selectedVideo=demoVideo;play.querySelector('small').textContent='Демо-видео';play.hidden=false;}}
  }
  play.addEventListener('click',()=>{
    videoRequest++;
    const request=videoRequest;
    status.hidden=true;play.hidden=true;video.hidden=false;
    video.src=selectedVideo;
    video.play().catch(error=>{
      if(request!==videoRequest)return;
      video.hidden=true;play.hidden=false;status.hidden=true;
    });
  });
  video.addEventListener('error',()=>{if(!video.getAttribute('src'))return;video.hidden=true;play.hidden=false;status.hidden=true;});
  function show(index){
    cancel();resetVideo();
    active=(index+names.length)%names.length;
    name.textContent=names[active];
    profile.dataset.person=String(active);
    art.src='team-phone-'+slugs[active]+'.png';
    figure.src=buttons[active].querySelector('img').getAttribute('src');
    neo.hidden=active!==1;
    count.textContent=String(active+1).padStart(2,'0')+'/08';
    people.hidden=true;profile.hidden=false;
    checkVideo(active,videoRequest);
    animate(phone,-innerWidth);animate(copy,-innerWidth*.25,50);animate(figure,innerWidth,50);
  }
  function back(){
    cancel();resetVideo();
    profile.hidden=true;people.hidden=false;stopTimer();entered=true;reveal(true);
    buttons.forEach((button,i)=>animate(button,i%2?innerWidth:-innerWidth,i*25));
    buttons[active].focus({preventScroll:true});
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{show(i);overview.focus({preventScroll:true});}));
  prev.addEventListener('click',()=>show(active-1));
  next.addEventListener('click',()=>show(active+1));
  overview.addEventListener('click',back);
  section.addEventListener('keydown',e=>{
    if(profile.hidden||e.target===video)return;
    if(e.key==='Escape'){e.preventDefault();back();}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(active+(e.key==='ArrowLeft'?-1:1));}
  });
})();
