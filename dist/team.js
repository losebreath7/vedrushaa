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
  const phoneSlugs=[slugs[0],slugs[1],slugs[2],slugs[6],slugs[4],slugs[3],slugs[7],slugs[5]];
  const phoneImages=phoneSlugs.map(slug=>'team-phone-'+slug+'.png');
  const imageCache=new Map();
  function readyImage(src){
    if(!imageCache.has(src)){
      const img=new Image();img.src=src;
      imageCache.set(src,img.decode().catch(()=>{imageCache.delete(src);}));
    }
    return imageCache.get(src);
  }
  let profileRequest=0;
  let requestedIndex=0;
  let transitioning=false;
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
  function startVideo(source,request,muted){
    if(request!==videoRequest || profile.hidden)return;
    selectedVideo=source;
    video.muted=muted;
    video.loop=source===demoVideo;
    video.playsInline=true;
    video.hidden=false;play.hidden=true;
    status.textContent=source===demoVideo?'Демо-видео':'';
    status.hidden=source!==demoVideo;
    video.src=source;
    video.play().catch(()=>{
      if(request!==videoRequest)return;
      video.hidden=true;play.hidden=false;status.hidden=true;
    });
  }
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
        startVideo(selectedVideo,request,true);
      }
    }catch{if(request===videoRequest && !profile.hidden){selectedVideo=demoVideo;play.querySelector('small').textContent='Демо-видео';startVideo(demoVideo,request,true);}}
  }
  play.addEventListener('click',()=>{
    startVideo(selectedVideo,++videoRequest,false);
  });
  video.addEventListener('error',()=>{if(!video.getAttribute('src'))return;video.hidden=true;play.hidden=false;status.hidden=true;});
  // Move all three visual groups together. Keep the navigation outside the motion.
  function slideCard(entering){
    if(reduced.matches)return Promise.resolve();
    const distance=Math.ceil(section.getBoundingClientRect().width)+16;
    const groups=[[phone,-distance],[copy,-distance],[figure,distance]];
    const duration=entering?340:260;
    const easing=entering?'cubic-bezier(.16,1,.3,1)':'cubic-bezier(.55,0,.85,.45)';
    const animations=groups.map(([node,x])=>node.animate(
      entering?[{translate:x+'px 0'},{translate:'0px 0'}]:
      [{translate:'0px 0'},{translate:x+'px 0'}],
      {duration,easing,fill:'both'}
    ));
    motion.push(...animations);
    return Promise.all(animations.map(a=>a.finished.catch(()=>{})));
  }
  async function show(index){
    const target=(index+names.length)%names.length;
    requestedIndex=target;
    if(transitioning)return;
    if(!profile.hidden && target===active)return;
    transitioning=true;
    const request=++profileRequest;
    const figureSrc=buttons[target].querySelector('img').getAttribute('src');
    try{
      // Keep the current card visible until both incoming images are decoded.
      await Promise.all([readyImage(phoneImages[target]),readyImage(figureSrc)]);
      if(request!==profileRequest)return;
      const first=profile.hidden;
      cancel();
      if(!first){
        await slideCard(false);
        if(request!==profileRequest)return;
      }
      // Swap content only while the outgoing elements are outside the viewport.
      resetVideo();
      active=target;
      name.textContent=names[active];
      profile.dataset.person=String(active);
      art.src=phoneImages[active];
      figure.src=figureSrc;
      neo.hidden=active!==1;
      count.textContent=String(active+1).padStart(2,'0')+'/08';
      people.hidden=true;profile.hidden=false;
      cancel();
      const incoming=slideCard(true);
      checkVideo(active,videoRequest);
      await incoming;
      if(request!==profileRequest)return;
      cancel();
    }finally{
      if(request===profileRequest){
        transitioning=false;
        if(!profile.hidden && requestedIndex!==active)show(requestedIndex);
      }
    }
  }
  function back(){
    profileRequest++;
    transitioning=false;
    requestedIndex=active;
    cancel();resetVideo();
    profile.hidden=true;people.hidden=false;stopTimer();entered=true;reveal(true);
    buttons.forEach((button,i)=>animate(button,i%2?innerWidth:-innerWidth,i*25));
    buttons[active].focus({preventScroll:true});
  }
  function warmImages(){phoneImages.forEach(readyImage);buttons.forEach(b=>readyImage(b.querySelector('img').getAttribute('src')));}
  if('requestIdleCallback' in window)requestIdleCallback(warmImages,{timeout:1500});else setTimeout(warmImages,500);
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{show(i).then(()=>{if(!profile.hidden)overview.focus({preventScroll:true});});}));
  prev.addEventListener('click',()=>show(requestedIndex-1));
  next.addEventListener('click',()=>show(requestedIndex+1));
  overview.addEventListener('click',back);
  section.addEventListener('keydown',e=>{
    if(profile.hidden||e.target===video)return;
    if(e.key==='Escape'){e.preventDefault();back();}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(requestedIndex+(e.key==='ArrowLeft'?-1:1));}
  });
})();
