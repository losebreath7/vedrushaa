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
    return 'team-fast/team-phone-'+(phoneSlugs[skinAt(index)]??phoneSlugs[0])+'-'+size+'.webp';
  }
  function portraitURL(index){
    const img=buttons[index].querySelector('img');
    return img.currentSrc || img.src;
  }
  let content = null;
  function renderDetails(index){
    const t=content?.teachers?.[index];
    if(!t)return;
    name.textContent=t.name;
    figure.alt=t.name;
    copy.scrollTop=0;
    neo.scrollTop=0;
    const meta=neo.querySelector('.team-meta'), desc=neo.querySelector('p');
    meta.replaceChildren();
    [t.experience,t.education,t.level].filter(Boolean).forEach((value,i)=>{
      if(i){const sep=document.createElement('span');sep.textContent='//';meta.append(sep);}
      const b=document.createElement('b');b.textContent=value;meta.append(b);
    });
    meta.hidden=!meta.childElementCount;
    desc.replaceChildren();
    const extended=!!(t.about||t.results);
    profile.classList.toggle('has-bio',extended);
    for(const [text,label] of [[t.about,''],[t.style,''],[t.specialization,'Специализация'],[t.students,'Уровни учеников'],[t.results,'Результаты учеников']]){
      if(!text)continue;
      if(desc.childNodes.length)desc.append(document.createElement('br'));
      const line=document.createElement('span');
      if(label&&extended){
        const heading=document.createElement('b');
        heading.textContent=label+' · ';
        line.append(heading);
      }
      line.append(document.createTextNode(text));
      desc.append(line);
    }
    neo.hidden=!meta.childElementCount&&!desc.textContent;
  }
  // Keep the original eight cut-outs and their associated media together.
  // Match the single-source cut-outs on phones. The old 25vw srcset hint
  // is smaller than the 45vw two-column cells and the 83vw single column.
  const phoneGrid=matchMedia('(max-width:700px)');
  const responsive=buttons.map(b=>b.querySelector('img[srcset]')).filter(Boolean)
    .map(img=>({img,src:img.getAttribute('src'),set:img.srcset,sizes:img.sizes}));
  function syncGridImages(){
    for(const {img,src,set,sizes} of responsive){
      if(phoneGrid.matches){
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
        img.src=src.replace('-480.webp','-960.webp');
      }else{
        img.sizes=sizes;
        img.srcset=set;
        img.src=src;
      }
    }
  }
  if(phoneGrid.matches)syncGridImages();
  phoneGrid.addEventListener('change',syncGridImages);
  const pool=buttons.slice();
  // Extra skins are available independently of the eight teacher slots.
  for(let n=9;n<=16;n++){
    const button=document.createElement('button');
    button.type='button';
    button.className='team-person';
    const img=new Image();
    img.alt='';
    img.loading='lazy';
    img.decoding='async';
    img.dataset.src='team-fast/team-'+String(n).padStart(2,'0')+'-man.webp';
    button.append(img);
    pool.push(button);
  }
  pool.forEach((b,i)=>b.dataset.skin=i);
  const skinAt=i=>Number(buttons[i].dataset.skin);
  function numberLabel(){
    return [active+1,buttons.length].map(n=>String(n).padStart(2,'0')).join(' / ');
  }
  // Depth follows each cut-out's current vertical position, even mid-transition.
  // Read all positions before writing layers; equal heights keep the roster order.
  let depthFrame=0;
  const moving=new Set();
  function updateDepth(){
    depthFrame=0;
    if(people.hidden||!people.getClientRects().length)return;
    const order=buttons.map(b=>({b,y:b.getBoundingClientRect().top}));
    order.sort((a,b)=>a.y-b.y).forEach(({b},i)=>{
      const layer=String(i+1);
      if(b.style.zIndex!==layer)b.style.zIndex=layer;
    });
    if(moving.size)queueDepth();
  }
  function queueDepth(){
    if(!depthFrame)depthFrame=requestAnimationFrame(updateDepth);
  }
  function trackDepth(event){
    if(event.propertyName!=='top'||!event.target.matches('.team-person'))return;
    if(event.type==='transitionrun')moving.add(event.target);
    else moving.delete(event.target);
    queueDepth();
  }
  for(const type of ['transitionrun','transitionend','transitioncancel']){
    people.addEventListener(type,trackDepth);
  }
  window.addEventListener('resize',queueDepth,{passive:true});
  window.addEventListener('vedrushaa:scene-change',queueDepth);
  queueDepth();
  function position(button,i,n){
    button.dataset.person=i;
    if(n===8)return;
    const rows=n<=4?1:2,cols=Math.ceil(n/rows);
    const row=Math.floor(i/cols),col=i%cols;
    const len=Math.min(cols,n-row*cols);
    const pitch=Math.min(34,94/cols),w=Math.min(pitch-1,rows===1?38:20);
    const x=50+(col-(len-1)/2)*pitch+(rows===2&&len===cols&&n%2===0?(row?-3:3):0);
    const h=rows===1?80:44,y=rows===1?11+(i%2)*3:6+row*45;
    const mobileRows=n===1?1:Math.max(2,Math.ceil(n/2));
    const mobileCols=n<=2?1:2,mrow=Math.floor(i/mobileCols);
    const lastSolo=n%2&&i===n-1;
    const mw=n<=2?83:45,mh=89/mobileRows;
    const mx=mobileCols===1||lastSolo?50:(i%2?73:27)+(mrow%2?-3:3);
    const values={ex:x-w/2,ey:y,ew:w,eh:h,sx:50+(x-50)*.72-w*.7,sy:row?38:18+(i%2)*5,
      sw:w*1.4,sh:rows===1?100:75,mx:mx-mw/2,my:8+mh*mrow,mw,mh:mh-1};
    for(const [k,v] of Object.entries(values))button.style.setProperty('--'+k,v+'%');
  }
  let pending=null,loading=false;
  function applyRoster(list){
    if(!profile.hidden||transitioning){pending=list;return}
    pending=null;
    if(JSON.stringify(content?.teachers)===JSON.stringify(list))return;
    const nextButtons=list.map(t=>pool[t.skin??t.id]);
    if(!list.length||nextButtons.includes(undefined)||new Set(nextButtons).size!==list.length)return;
    content={teachers:list};
    active=requestedIndex=0;
    names.splice(0,names.length,...list.map(t=>t.name));
    buttons.splice(0,buttons.length,...nextButtons);
    buttons.forEach((b,i)=>{
      b.removeAttribute('style');
      const img=b.querySelector('img');
      if(img.dataset.src&&!img.src)img.src=img.dataset.src;
      position(b,i,list.length);
      b.setAttribute('aria-label',names[i]);
    });
    moving.clear();
    people.replaceChildren(...buttons);
    queueDepth();
    people.classList.toggle('custom-roster',list.length!==8);
    prev.hidden=next.hidden=list.length===1;
    profile.classList.toggle('solo',list.length===1);
    lastScene=null;warmTeam(window.vedrushaaScenes?.id);
    schedule();
  }
  let lastPricing;
  function renderPricing(p){
    if(!p||JSON.stringify(p)===lastPricing)return;
    const lessons=new Intl.PluralRules('ru');
    function units(n,forms){
      return n+' '+forms[{one:0,few:1,many:2}[lessons.select(n)]];
    }
    const count=n=>units(n,['занятие','занятия','занятий']);
    const minutes=n=>units(n,['минута','минуты','минут']);
    function money(node,amount,currency,suffix=''){
      const value=amount.toLocaleString('ru-RU',{maximumFractionDigits:2}).replace(/^(\d)(\d{3})(?=,|$)/,'$1 $2');
      node.textContent=value+' '+currency+suffix;
    }
    for(const mobile of [false,true]){
      const prefix=mobile?'#mp-paper-':'#pricing-paper-';
      for(const [i,t] of [p.trial,p.kate,p.groups,p.team].entries()){
        const paper=document.querySelector(prefix+i);
        if(!paper)continue;
        const terms=paper.querySelector(mobile?'.mp-terms':'.paper-terms').children;
        terms[0].textContent=i===2?count(t.count):minutes(t.minutes);
        if(i<2)money(terms[1],t.price,t.currency);
        else terms[1].textContent=i===2?t.period:t.frequency;
        terms[2].textContent=t.format;
        if(i===2){
          (mobile?paper.querySelector('.mp-schedule'):terms[3]).textContent=t.zone;
          const rows=paper.querySelector(mobile?'.mp-groups':'.groups').children;
          p.courses.forEach((g,j)=>{
            const [name,desc,time,size,price,extra]=rows[j].children;
            name.textContent=g.name;desc.textContent=g.desc;
            desc.style.whiteSpace=mobile?'normal':'pre-line';
            time.textContent=g.schedule;
            size.textContent='до '+units(g.limit,['человека','человек','человек']);
            money(price,g.price,g.currency);extra.textContent=pricingCurrency(g.extra);
          });
        }
        if(i===3){
          const rows=paper.querySelector(mobile?'.mp-packages':'.packages').children;
          p.packages.forEach((pkg,j)=>{
            const [label,price,,total]=rows[j].children;
            label.textContent=count(pkg.count);
            money(price,pkg.total/pkg.count,'₽');
            money(total,pkg.total,'₽',' за пакет');
          });
        }
      }
    }
    lastPricing=JSON.stringify(p);
  }
  let lastRates;
  function renderRates(list){
    const rates=list.filter(t=>Number.isSafeInteger(t.lessonPrice)&&t.lessonPrice>0);
    const key=JSON.stringify([list.length,rates.map(t=>[t.name,t.lessonPrice])]);
    if(key===lastRates)return;
    lastRates=key;
    for(const box of document.querySelectorAll('#money [data-lesson-rates]')){
      box.replaceChildren(...rates.map(t=>{
        const row=document.createElement('div'), price=document.createElement('span');
        price.textContent=String(t.lessonPrice).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽ за урок';
        row.append(t.name+' — ',price);
        return row;
      }));
      box.nextElementSibling.textContent=rates.length&&rates.length<list.length?
        'Пакеты с другими преподавателями':'Пакеты занятий';
    }
  }
  async function refreshTeachers(){
    if(loading||document.hidden)return;
    loading=true;
    try{
      const response=await fetch('/api/content',{cache:'no-store'});
      if(!response.ok)return;
      const data=await response.json();
      if(Array.isArray(data.teachers)){
        const list=data.teachers.filter(t=>t.visible!==false);
        renderPricing(data.pricing??list[0]?.pricing);
        renderRates(list);
        applyRoster(list);
      }
    }catch{/* Leave the last working lineup in place when offline. */}
    finally{loading=false}
  }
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
    people.classList.toggle('is-spread',open||reduced.matches||(compact.matches&&!phoneGrid.matches)||buttons.length===1);
    queueDepth();
  }
  function stopTimer(){clearTimeout(revealTimer);revealTimer=0;}
  function aligned(){
    if(section.dataset.sceneState)return section.dataset.sceneState==='active';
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
    if(section.dataset.sceneState==='leaving'){stopTimer();return;}
    if(section.dataset.sceneState==='inactive'||r.bottom<=0 || r.top>=h){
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
  phoneGrid.addEventListener('change',()=>{reveal(entered);schedule();});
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
    for(const button of buttons){
      const image=button.querySelector('img');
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
  pool.forEach((button,index)=>{
    if(!withVideo)return;
    const hint=()=>{
      index=buttons.indexOf(button);
      if(index<0)return;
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
  // Choose a single ink for each whole label, including across patterned clothes.
  const sample=document.createElement('canvas');
  sample.width=24;sample.height=6;
  const brush=sample.getContext('2d',{willReadFrequently:true});
  function pagerInk(){
    if(!mobileProfile.matches||withVideo||profile.hidden||!figure.naturalWidth||!figure.clientHeight||!brush)return;
    const frame=figure.offsetParent.getBoundingClientRect();
    const scale=Math.min(figure.clientWidth/figure.naturalWidth,figure.clientHeight/figure.naturalHeight);
    const w=figure.naturalWidth*scale,h=figure.naturalHeight*scale;
    const x=frame.left+figure.offsetLeft+(figure.clientWidth-w)/2;
    const y=frame.top+figure.offsetTop+figure.clientHeight-h;
    const flipped=[1,4].includes(Number(profile.dataset.person));
    for(const button of [prev,overview,next]){
      const box=button.getBoundingClientRect();
      if(!box.width)continue;
      brush.setTransform(1,0,0,1,0,0);
      brush.fillStyle='#f4f1e9';brush.fillRect(0,0,24,6);
      brush.scale(24/box.width,6/14);
      brush.translate(x-box.left+(flipped?w:0),y-box.top-box.height/2+7);
      if(flipped)brush.scale(-1,1);
      brush.drawImage(figure,0,0,w,h);
      const pixels=brush.getImageData(0,0,24,6).data;
      let sum=0;
      for(let i=0;i<pixels.length;i+=4)sum+=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2];
      button.classList.toggle('on-dark',sum/(24*6)<145);
    }
  }
  profile.addEventListener('load',event=>{if(event.target===figure)pagerInk()},true);
  if('ResizeObserver' in window)new ResizeObserver(pagerInk).observe(profile.querySelector('.team-profile-layout'));
  window.addEventListener('resize',pagerInk,{passive:true});
  document.fonts?.ready.then(pagerInk);
  function showMobile(index){
    const target=(index+names.length)%names.length;
    mobileVideoRequest++;profileRequest++;cancel();video.pause();
    active=requestedIndex=target;transitioning=false;
    name.textContent=names[active];profile.dataset.person=String(skinAt(active));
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
    neo.hidden=active!==1;renderDetails(active);count.textContent=numberLabel();
    people.hidden=true;profile.hidden=false;setMobileMode('card');
    requestAnimationFrame(pagerInk);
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
      profile.dataset.person=String(skinAt(active));
      if(nextArt){art.replaceWith(nextArt);art=nextArt;}
      figure.replaceWith(nextFigure);
      figure=nextFigure;
      neo.hidden=active!==1;renderDetails(active);
      count.textContent=numberLabel();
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
    if(pending)applyRoster(pending);
    buttons.forEach((button,i)=>animate(button,i%2?innerWidth:-innerWidth,i*25));
    buttons[active].focus({preventScroll:true});
  }
  pool.forEach(button=>button.addEventListener('click',event=>{
    const keyboard=event.detail===0;
    show(buttons.indexOf(button)).then(()=>{
      if(profile.hidden || (!withVideo && !keyboard))return;
      (withVideo && mobileProfile.matches ? mobileVideoButton : overview)?.focus({preventScroll:true});
    });
  }));
  refreshTeachers();
  document.addEventListener('visibilitychange',refreshTeachers);
  setInterval(refreshTeachers,60000);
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
