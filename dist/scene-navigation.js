(() => {
  'use strict';
  const root=document.documentElement;
  const story=window.vedrushaaStory;
  const ids=['home','kate','check','journal','feedback','gallery','money','money-talks','english-dealer','site-footer'];
  const sections=ids.map(id=>document.getElementById(id)).filter(el=>el&&!el.hidden);
  if(!story||!sections.length)return;
  const scenes=sections.flatMap(el=>el.id==='kate'
    ? Array.from({length:story.count},(_,i)=>({id:i?'kate:'+i:'kate',el,step:i}))
    : [{id:el.id,el}]);
  let index=-1, frame=0, pinned=false;
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const active=()=>scenes[index];
  const marker=document.createElement('span');
  marker.setAttribute('aria-hidden','true');
  marker.style.cssText='position:absolute;top:var(--scene-overscan);left:0;width:0;height:0;pointer-events:none;visibility:hidden';
  document.body.append(marker);
  function origin(){return parseFloat(getComputedStyle(marker).top)||0;}
  function pinViewport(){
    frame=0;
    const target=Math.max(0,origin());
    if(Math.abs(scrollY-target)>1||Math.abs(scrollX)>1){
      window.scrollTo({top:target,left:0,behavior:'instant'});
    }
    pinned=true;
  }
  function schedulePin(){if(Math.abs(scrollX)<=1&&Math.abs(scrollY-origin())<=1)return;if(!frame)frame=requestAnimationFrame(pinViewport);}
  function emit(){
    const scene=active();
    window.dispatchEvent(new CustomEvent('vedrushaa:scene-change',{detail:{target:scene.el,id:scene.id,index}}));
    window.dispatchEvent(new Event('vedrushaa:edge-settled'));
  }
  const desktop=matchMedia('(min-width:701px)');
  const footerLead=sections[sections.findIndex(el=>el.id==='site-footer')-1];
  const footer=document.getElementById('site-footer');
  let footerMotion=[];
  function finishFooter(){
    const running=footerMotion;
    footerMotion=[];
    running.forEach(a=>a.finish());
    if(footer.dataset.sceneState==='leaving')footer.dataset.sceneState='inactive';
  }
  function syncFooterLead(){
    if(active()?.el===footerLead)return;
    const adjacent=desktop.matches && active()?.el===footer;
    footerLead.dataset.sceneState=adjacent?'adjacent':'inactive';
    footerLead.inert=!adjacent;
  }
  desktop.addEventListener('change',()=>{
    if(active()?.el===footer || footerMotion.length){
      finishFooter();
      syncFooterLead();
    }
  });
  // Return to the preceding scene when its visible part is clicked.
  footerLead.addEventListener('click',()=>{
    if(footerLead.dataset.sceneState==='adjacent')go(footerLead.id);
  },true);
  function slideFooter(open,animate,done){
    syncFooterLead();
    if(!animate || motion.matches){done();return;}
    const distance=footer.offsetHeight;
    const frames=[0,1].map(t=>open?1-t:t);
    const options={duration:460,easing:'cubic-bezier(.22,.75,.22,1)'};
    const pair=[
      footerLead.animate(frames.map(t=>({transform:'translateY('+((t-1)*distance)+'px)'})),options),
      footer.animate(frames.map(t=>({transform:'translateY('+(t*distance)+'px)'})),options)
    ];
    footerMotion=pair;
    pair[1].onfinish=()=>{
      if(footerMotion!==pair)return;
      footerMotion=[];
      done();
    };
  }
  function go(target,{animate=true}={}){
    const next=typeof target==='number'?target:scenes.findIndex(s=>s.id===target);
    if(next<0||next>=scenes.length)return false;
    if(next===index)return true;
    story.finish();
    if(footerMotion.length)finishFooter();
    const previous=active(), destination=scenes[next];
    const oldPage=previous?.el.id==='kate'?story.page:previous?.el;
    const same=previous?.el===destination.el;
    index=next;
    root.dataset.activeScene=destination.id;
    if(same){
      story.select(destination.step,animate&&!motion.matches);
      emit();
      return true;
    }
    if(previous?.el.contains(document.activeElement))document.activeElement.blur();
    destination.el.dataset.sceneState='active';
    destination.el.inert=false;
    if(destination.el.id==='kate')story.select(destination.step,false);
    if(previous){
      previous.el.dataset.sceneState='leaving';
      previous.el.inert=true;
    }
    const newPage=destination.el.id==='kate'?story.page:destination.el;
    if(!pinned||Math.abs(scrollX)>1||Math.abs(scrollY-origin())>1)pinViewport();
    emit();
    const done=()=>{
      if(previous&&previous.el!==active()?.el)previous.el.dataset.sceneState='inactive';
      emit();
    };
    if(desktop.matches && (destination.el===footer || previous?.el===footer)){
      const open=destination.el===footer;
      if(open && previous?.el===footerLead || !open && destination.el===footerLead){
        slideFooter(open,animate,()=>{if(!open)done();});
      }else{
        syncFooterLead();
        done();
      }
    }else if(previous&&animate&&!motion.matches)story.transition(oldPage,newPage,previous.el,done);
    else done();
    return true;
  }
  function blocked(){
    return !!document.querySelector('dialog[open],#intro:not([hidden]),#links:not([hidden])');
  }
  function localInput(target){
    return target instanceof Element&&!!target.closest('input,textarea,select,[contenteditable=true],video[controls],.mp-copy,.folder-paper,.mp-sheet,.ed-chat,#reader');
  }
  function localScroll(target,dir){
    if(!(target instanceof Element))return false;
    for(let el=target;el&&el!==document.body;el=el.parentElement){
      const style=getComputedStyle(el);
      if(/auto|scroll/.test(style.overflowY)&&el.scrollHeight>el.clientHeight+2){
        if(dir>0&&el.scrollTop+el.clientHeight<el.scrollHeight-2||dir<0&&el.scrollTop>2)return true;
      }
    }
    return false;
  }
  function advance(dir){
    // During homework the learner exits through the video or shelf controls.
    // A gesture outside the message list must not dismiss the exercise.
    const page=active()?.el;
    if(page?.id==='english-dealer' && page.querySelector('.ed-review'))return false;
    return go(index+dir);
  }
  // Wheel packets, including trackpad inertia, are one gesture until a quiet gap.
  let wheelLast=-Infinity,wheelUsed=false,wheelDistance=0,wheelLocal=false;
  window.addEventListener('wheel',e=>{
    if(blocked()||e.ctrlKey||!e.deltaY)return;
    // Rendering the journal can delay dispatch without a pause in the gesture.
    const now=e.timeStamp;
    if(now-wheelLast>240){
      wheelUsed=false;wheelDistance=0;
      wheelLocal=Math.abs(e.deltaX)>Math.abs(e.deltaY)||localInput(e.target)||localScroll(e.target,Math.sign(e.deltaY));
    }
    wheelLast=now;
    if(wheelLocal||e.defaultPrevented)return;
    if(e.cancelable)e.preventDefault();
    if(wheelUsed)return;
    wheelDistance+=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1);
    if(Math.abs(wheelDistance)<20)return;
    wheelUsed=true;
    advance(Math.sign(wheelDistance));
  },{passive:false});
  // Each finger lift starts a fresh gesture, even during an existing animation.
  // Read defaultPrevented after the local canvas/journal handlers: holding a
  // paper to drag it and horizontal book gestures must never turn the scene.
  let touch=null;
  window.addEventListener('touchstart',e=>{
    touch=e.touches.length===1&&!blocked()&&!localInput(e.target)
      ? {x:e.touches[0].clientX,y:e.touches[0].clientY,target:e.target,used:false,local:false}:null;
  },{passive:true,capture:true});
  window.addEventListener('touchmove',e=>{
    if(!touch||e.touches.length!==1||blocked()||touch.local)return;
    if(touch.used){if(e.cancelable)e.preventDefault();return;}
    if(e.defaultPrevented){touch.local=true;return;}
    const dx=e.touches[0].clientX-touch.x,dy=touch.y-e.touches[0].clientY;
    if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
    if(Math.abs(dx)>=Math.abs(dy)||localScroll(touch.target,Math.sign(dy))){touch.local=true;return;}
    if(e.cancelable)e.preventDefault();
    touch.used=true;
    advance(Math.sign(dy));
  },{passive:false});
  for(const event of ['touchend','touchcancel'])window.addEventListener(event,()=>{touch=null;},{passive:true,capture:true});
  window.addEventListener('keydown',e=>{
    if(blocked()||e.altKey||e.ctrlKey||e.metaKey||e.target instanceof Element&&e.target.closest('input,textarea,select,button,a,[contenteditable=true],video'))return;
    const dir=['PageDown','ArrowDown'].includes(e.key)?1:['PageUp','ArrowUp'].includes(e.key)?-1:e.key===' '?(e.shiftKey?-1:1):0;
    if(!dir||localScroll(e.target,dir))return;
    e.preventDefault();
    if(!e.repeat)advance(dir);
  });
  const fromHash=()=>{
    const id=location.hash.slice(1);
    if(id)go(id,{animate:false});
    else go('home',{animate:false});
  };
  window.vedrushaaScenes={go,advance,get index(){return index;},get id(){return active()?.id;},get count(){return scenes.length;}};
  for(const el of sections){el.dataset.sceneState='inactive';el.inert=true;}
  root.classList.add('scene-mode');
  fromHash();
  if(index<0)go('home',{animate:false});
  window.addEventListener('hashchange',fromHash);
  window.addEventListener('popstate',fromHash);
  window.addEventListener('scroll',schedulePin,{passive:true});
  window.addEventListener('resize',schedulePin,{passive:true});
  window.addEventListener('pageshow',schedulePin);
  window.visualViewport?.addEventListener('resize',schedulePin);
  new ResizeObserver(schedulePin).observe(document.body);
  schedulePin();
})();
