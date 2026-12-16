(() => {
  const section = document.getElementById('gallery');
  if(!section)return;
  // Set data-team-mode on #gallery to change the default. Preview with ?team=video#gallery.
  const mode=new URLSearchParams(location.search).get('team');
  if(mode==='video'||mode==='cards')section.dataset.teamMode=mode;
  const withVideo=section.dataset.teamMode==='video';
  const people=section.querySelector('.people'), profile=section.querySelector('.team-profile');
  const buttons=[...people.querySelectorAll('.team-person')];
  const names=['Кейт','NEO','Арин','Ирада','Полина','Рима','Джули','Лиона'];
  const name=profile.querySelector('.team-name'), neo=profile.querySelector('.team-neo'), count=profile.querySelector('.team-count');
  let figure=profile.querySelector('.team-figure');
  const copy=profile.querySelector('.team-copy');
  const phone=profile.querySelector('.team-phone'), play=phone.querySelector('.team-phone-play'), status=phone.querySelector('.team-phone-status');
  const slugs=['01-kate','02-neo','03-arin','04-irada','05-polina','06-rima','07-julie','08-liona'];
  const phoneSlugs=[slugs[0],slugs[1],slugs[2],slugs[6],slugs[4],slugs[3],slugs[7],slugs[5]];
  function phoneURL(index){
    const width=Math.min(innerWidth*.417,innerHeight*.89);
    const size=innerWidth>700 && width*devicePixelRatio>960 ? 1600 : 960;
    return 'team-fast/team-phone-'+phoneSlugs[index]+'-'+size+'.webp';
  }
  function portraitURL(index){
    const img=buttons[index].querySelector('img');
    return img.currentSrc || img.src;
  }
  let content = null;
  function renderDetails(index){
    const t=content?.teachers?.find(t=>t.id===index);
    if(!t)return;
    name.textContent=t.name;
    const meta=neo.querySelector('.team-meta'), desc=neo.querySelector('p');
    meta.replaceChildren();
    [t.experience,t.education,t.level].filter(Boolean).forEach((value,i)=>{
      if(i){const sep=document.createElement('span');sep.textContent='//';meta.append(sep);}
      const b=document.createElement('b');b.textContent=value;meta.append(b);
    });
    meta.hidden=!meta.childElementCount;
    desc.replaceChildren();
    [t.style,t.specialization,t.students].filter(Boolean).join('\n').split('\n').forEach((line,i)=>{
      if(i)desc.append(document.createElement('br'));desc.append(document.createTextNode(line));
    });
    neo.hidden=!meta.childElementCount&&!desc.textContent;
  }
  fetch('/api/content',{cache:'no-store',signal:AbortSignal.timeout(4000)}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
    if(!Array.isArray(data.teachers))return;
    content=data;
    data.teachers.forEach(t=>{if(buttons[t.id]&&typeof t.name==='string'){names[t.id]=t.name;buttons[t.id].setAttribute('aria-label',t.name);}});
    if(!profile.hidden)renderDetails(active);
  }).catch(()=>{});
  let art=phone.querySelector('.team-phone-art');
  async function prepareImage(template,src){
    const image=new Image();
    image.className=template.className;
    image.alt=template.alt;
    image.decoding='sync';
    image.src=src;
    await image.decode();
    return image;
  }
  let profileRequest=0;
  let requestedIndex=0;
  let transitioning=false;
  let video=phone.querySelector('video');
  const players=new Map();
  // Temporary stock footage: Vanessa Garcia / Pexels 6324558.
  const demoVideo='team-demo.mp4';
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
    if(!profile.hidden && !mobileProfile.matches && compact.matches && !reduced.matches && matchMedia('(pointer:coarse)').matches){
      const progress=Math.min(1,Math.max(0,-r.top / (h * .65)));
      phone.style.transform=progress ? 'translateX('+(-100*progress)+'%)' : '';
    }else{
      phone.style.transform='';
    }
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
  window.addEventListener('vedrushaa:scene-change',schedule);
  compact.addEventListener('change',()=>{reveal(entered);schedule();});
  reduced.addEventListener('change',()=>reveal(entered));
  reveal(false);schedule();
  function cancel(){motion.forEach(a=>a.cancel());motion=[];}
  function animate(node, x, delay=0){
    if(reduced.matches)return;
    motion.push(node.animate([{translate:x+'px 0'},{translate:'0px 0'}],{duration:520,delay,easing:'cubic-bezier(.18,.75,.22,1)',fill:'backwards'}));
  }
  // Each published clip is declared on its button. Reuse the shared demo.
  function prepareVideo(index){
    const {video:source=demoVideo,poster='team-demo.jpg'}=buttons[index].dataset;
    if(players.has(source))return players.get(source);
    const player=video.cloneNode(false);
    player.muted=true;
    player.loop=source===demoVideo;
    player.poster=poster;
    player.preload=player.loop?'auto':'metadata';
    player.src=source;
    players.set(source,player);
    return player;
  }

  // Inactive scenes are display:none, so viewport-based lazy loading alone is too late.
  const portraits=buttons.map(button=>button.querySelector('img'));
  const warmArt=new Map();
  function warmImage(url){
    if(warmArt.has(url))return;
    const image=new Image();
    image.fetchPriority='low';
    image.src=url;
    warmArt.set(url,image);
    image.decode().catch(()=>warmArt.delete(url));
    if(warmArt.size>5)warmArt.delete(warmArt.keys().next().value);
  }
  function warmCard(index){
    warmImage(phoneURL(index));
    warmImage(buttons[index].dataset.poster||'team-demo.jpg');
  }
  let lastScene;
  function warmTeam(id){
    if(lastScene===id)return;
    lastScene=id;
    if(!['journal','feedback','gallery','money'].includes(id))return;
    for(const image of portraits){
      image.fetchPriority=id==='gallery'?'high':id==='journal'?'low':'auto';
      image.loading='eager';
      if(id!=='journal')image.decode().catch(()=>{});
    }
    if(withVideo && (id==='feedback'||id==='gallery')){
      warmImage('team-demo.jpg');
      warmImage('team-fast/neo-poster.webp');
      if(!mobileProfile.matches && !navigator.connection?.saveData){
        warmCard(0);
        prepareVideo(0);
      }
    }
  }
  window.addEventListener('vedrushaa:scene-change',e=>warmTeam(e.detail.id));
  buttons.forEach((button,index)=>{
    if(!withVideo)return;
    const hint=()=>{
      warmCard(index);
      if(!navigator.connection?.saveData)prepareVideo(index);
    };
    button.addEventListener('pointerenter',hint);
    button.addEventListener('focus',hint);
  });
  function playVideo(player){
    player.hidden=false;
    play.hidden=true;
    if(section.inert || section.dataset.sceneState==='inactive')return;
    player.play().catch(()=>{
      if(video!==player || profile.hidden)return;
      play.hidden=false;
      status.hidden=true;
    });
  }
  function displayVideo(player){
    if(player!==video){
      video.pause();
      video.replaceWith(player);
      video=player;
    }
    const demo=video.getAttribute('src')===demoVideo;
    status.textContent=demo?'Демо-видео':'';
    status.hidden=!demo;
    play.querySelector('small').textContent=demo?'Демо-видео':'Видеовизитка';
    playVideo(player);
  }
  play.addEventListener('click',()=>{
    video.muted=false;
    if(video.error)video.load();
    playVideo(video);
  });
  // Animate the common parent so the video and frame move together.
  // Leave the mobile centering translate untouched.
  function revealPhone(){
    return phone.animate([
      {transform:'translateY(14%)',opacity:0},
      {transform:'translateY(0)',opacity:1}
    ],{duration:540,easing:'cubic-bezier(.22,.75,.22,1)',id:'team-phone-entry'});
  }
  function slideCard(entering,first=false){
    if(reduced.matches)return Promise.resolve();
    const bounds=section.getBoundingClientRect();
    if(!withVideo){
      motion.push(...[figure,copy].map(node=>{
        const rect=node.getBoundingClientRect();
        const offset=node===figure ? bounds.left-rect.right : bounds.right-rect.left;
        const outside={translate:offset+'px 0px'},center={translate:'0px 0px'};
        return node.animate(entering?[outside,center]:[center,outside],{
          duration:entering?340:260,easing:entering?'cubic-bezier(.16,1,.3,1)':'ease-in',fill:'both'
        });
      }));
      return Promise.all(motion.map(a=>a.finished.catch(()=>{})));
    }
    const left=Math.max(phone.getBoundingClientRect().right,copy.getBoundingClientRect().right)-bounds.left;
    const right=bounds.right-figure.getBoundingClientRect().left;
    const center={translate:'0px 0px'};
    const animations=[phone,copy,figure].map(node=>{
      if(first && node===phone)return revealPhone();
      const offset=node===figure?right:-left;
      const outside={translate:offset+'px 0px'};
      return node.animate(entering?[outside,center]:[center,outside],{
        duration:entering?340:260,
        easing:entering?'cubic-bezier(.16,1,.3,1)':'cubic-bezier(.55,0,.85,.45)',
        fill:'both'
      });
    });
    motion.push(...animations);
    return Promise.all(animations.map(a=>a.finished.catch(()=>{})));
  }

  const mobileProfile=matchMedia('(max-width:700px)');
  const mobileVideoButton=profile.querySelector('.team-video-toggle');
  let mobileVideoRequest=0;
  if(window.vedrushaaScenes)warmTeam(window.vedrushaaScenes.id);
  function setMobileMode(mode){
    if(mode==='card')phone.getAnimations().filter(a=>a.id==='team-phone-entry').forEach(a=>a.cancel());
    profile.dataset.mobileMode=mode;
    window.dispatchEvent(new Event('vedrushaa:edge-settled'));
  }
  async function openMobileVideo(){
    if(!mobileProfile.matches||profile.hidden)return;
    const token=++mobileVideoRequest,index=active;
    try{
      const nextArt=await prepareImage(art,phoneURL(index));
      if(token!==mobileVideoRequest||profile.hidden||active!==index)return;
      art.replaceWith(nextArt);art=nextArt;
      video.pause();video.hidden=true;play.hidden=true;
      status.textContent='Загрузка…';status.hidden=false;
      setMobileMode('video');
      if(!reduced.matches)revealPhone();
      const player=prepareVideo(index);
      if(token!==mobileVideoRequest||profile.hidden||active!==index||profile.dataset.mobileMode!=='video')return;
      displayVideo(player);
    }catch(error){console.warn('Team video could not be prepared',error);}
  }
  function closeMobileVideo(){
    mobileVideoRequest++;
    video.pause();
    setMobileMode('card');
    mobileVideoButton.focus({preventScroll:true});
  }
  if(withVideo)mobileVideoButton.addEventListener('click',openMobileVideo);
  function showMobile(index){
    const target=(index+names.length)%names.length;
    mobileVideoRequest++;profileRequest++;cancel();video.pause();
    active=requestedIndex=target;transitioning=false;
    name.textContent=names[active];profile.dataset.person=String(active);
    const preview=portraitURL(target);
    figure.src=preview;
    // Keep the decoded thumbnail until the larger card image is ready.
    const token=profileRequest;
    if(innerWidth*.51*devicePixelRatio>480 && preview.endsWith('-480.webp') && !navigator.connection?.saveData){
      const large=preview.replace('-480.webp','-960.webp');
      prepareImage(figure,large).then(()=>{
        if(token===profileRequest && !profile.hidden)figure.src=large;
      }).catch(()=>{});
    }
    neo.hidden=active!==1;renderDetails(active);count.textContent=String(active+1).padStart(2,'0')+' / 08';
    people.hidden=true;profile.hidden=false;setMobileMode('card');
    animate(figure,innerWidth);
    // Warm the next state without making the first card wait for video.
    if(withVideo)warmCard(target);
    return Promise.resolve();
  }

  async function show(index){
    if(mobileProfile.matches)return showMobile(index);
    const target=(index+names.length)%names.length;
    requestedIndex=target;
    if(transitioning)return;
    if(!profile.hidden && target===active)return;
    transitioning=true;
    const request=++profileRequest;
    const figureSrc=portraitURL(target);
    try{
      // Keep the current card visible until both incoming images are decoded.
      const player=withVideo?prepareVideo(target):null;
      const [nextArt,nextFigure]=await Promise.all([
        withVideo?prepareImage(art,phoneURL(target)):null,prepareImage(figure,figureSrc)
      ]);
      if(request!==profileRequest)return;
      const first=profile.hidden;
      cancel();
      if(!first){
        await slideCard(false);
        if(request!==profileRequest)return;
      }
      // Swap content only while the outgoing elements are outside the viewport.
      active=target;
      name.textContent=names[active];
      profile.dataset.person=String(active);
      if(nextArt){art.replaceWith(nextArt);art=nextArt;}
      figure.replaceWith(nextFigure);
      figure=nextFigure;
      neo.hidden=active!==1;renderDetails(active);
      count.textContent=String(active+1).padStart(2,'0')+'/08';
      people.hidden=true;profile.hidden=false;
      cancel();
      const incoming=slideCard(true,first);
      if(player)displayVideo(player);
      await incoming;
      if(withVideo && request===profileRequest && !navigator.connection?.saveData){
        warmCard((target+1)%names.length);
        warmCard((target+names.length-1)%names.length);
      }
      if(request!==profileRequest)return;
      cancel();
    }catch(error){
      requestedIndex=active;
      console.warn('Team card could not be prepared',error);
    }finally{
      if(request===profileRequest){
        transitioning=false;
        if(!profile.hidden && requestedIndex!==active)show(requestedIndex);
      }
    }
  }
  function back(){
    mobileVideoRequest++;setMobileMode('card');
    profileRequest++;
    transitioning=false;
    requestedIndex=active;
    cancel();video.pause();
    profile.hidden=true;people.hidden=false;stopTimer();entered=true;reveal(true);
    buttons.forEach((button,i)=>animate(button,i%2?innerWidth:-innerWidth,i*25));
    buttons[active].focus({preventScroll:true});
  }
  buttons.forEach((button,i)=>button.addEventListener('click',event=>{
    const keyboard=event.detail===0;
    show(i).then(()=>{
      if(profile.hidden || (!withVideo && !keyboard))return;
      (withVideo && mobileProfile.matches ? mobileVideoButton : overview)?.focus({preventScroll:true});
    });
  }));
  prev.addEventListener('click',()=>show(requestedIndex-1));
  next.addEventListener('click',()=>show(requestedIndex+1));
  overview.addEventListener('click',back);
  profile.querySelector('.team-mobile-return')?.addEventListener('click',()=>{if(mobileProfile.matches&&profile.dataset.mobileMode==='video')closeMobileVideo();else back();});
  section.addEventListener('keydown',e=>{
    if(profile.hidden||e.target===video)return;
    if(e.key==='Escape'){e.preventDefault();if(mobileProfile.matches&&profile.dataset.mobileMode==='video')closeMobileVideo();else back();}
    if((!mobileProfile.matches||profile.dataset.mobileMode!=='video')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();show(requestedIndex+(e.key==='ArrowLeft'?-1:1));}
  });
})();
