const host=document.querySelector('.journal-book');
const mount=document.querySelector('#journal-mount');
const prev=document.querySelector('#journal-prev');
const next=document.querySelector('#journal-next');
const count=document.querySelector('#journal-count');
const titles=["Методика Vedrusha’s English School","Английский для жизни — фотография","Английский, который нужен тебе, а не учебнику","Живой английский — фотографии","Учимся на живом английском. Твоя жизнь — это материал урока","Repeat — повторение","Дриллы. Сначала понимание, потом речь","Слова учим в действии","Произношение — часть каждого урока","Короткая домашка каждый день","Преподаватель — собеседник, а не экзаменатор","Для кого это работает особенно хорошо","Единые стандарты и форматы","Vedrusha’s — Real Life"];
const pages=titles.map((alt,i)=>({src:new URL('journal-v2-'+String(i+1).padStart(2,'0')+'.png',import.meta.url).href,alt}));
const media=matchMedia('(max-width:767px),(orientation:portrait)');
let index=0,busy=false;
const cache=new Map();
function load(i){
 if(!pages[i])return Promise.resolve();
 if(!cache.has(i)){
  const img=new Image();img.src=pages[i].src;
  const p=img.decode().then(()=>img).catch(e=>{cache.delete(i);throw e;});
  cache.set(i,p);
 }
 return cache.get(i);
}
function slots(i){return media.matches?[i]:i===0?[null,0]:[i,i+1<pages.length?i+1:null];}
function step(i,d){if(media.matches)return Math.max(0,Math.min(pages.length-1,i+d));return d>0?(i===0?1:Math.min(pages.length-1,i+2)):Math.max(0,i-2);}
function frame(i){
 const el=document.createElement('div');el.className='journal-spread';
 for(const n of slots(i)){const leaf=document.createElement('div');leaf.className='journal-leaf';if(n!==null){const img=document.createElement('img');img.src=pages[n].src;img.alt=pages[n].alt;img.draggable=false;leaf.append(img);leaf.dataset.page=String(n);}el.append(leaf);}
 return el;
}
function update(){const visible=slots(index).filter(n=>n!==null);count.textContent=(visible.length===2?(visible[0]+1)+'–'+(visible[1]+1):String(visible[0]+1))+' / '+pages.length;prev.disabled=index===0;next.disabled=visible.at(-1)===pages.length-1;for(const n of slots(step(index,1)).concat(slots(step(index,-1))))if(n!==null)load(n).catch(()=>{});}
async function turn(d){
 if(busy)return;const target=step(index,d);if(target===index)return;busy=true;
 try{
 await Promise.all(slots(target).filter(n=>n!==null).map(load));
 const old=mount.firstElementChild, fresh=frame(target);
 mount.append(fresh);
 const current=slots(index).filter(n=>n!==null);
 const turning=d>0?current.at(-1):current[0];
 const back=slots(target).filter(n=>n!==null)[d>0?0:slots(target).filter(n=>n!==null).length-1];
 const page=document.createElement('div');page.className='journal-turn '+(d>0?'forward':'backward');
 for(const [n,side] of [[turning,'front'],[back,'back']]){const face=document.createElement('div');face.className='journal-face '+side;const img=document.createElement('img');img.src=pages[n].src;img.alt='';face.append(img);page.append(face);}
 old?.remove();mount.append(page);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const anim=page.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(d>0?-180:180)+'deg)'}],{duration:540,easing:'ease-in-out',fill:'forwards'});await anim.finished.catch(()=>{});}
 page.remove();index=target;update();
 }catch(e){console.warn('Journal page failed to load',e);}finally{busy=false;}
}
prev.addEventListener('click',()=>turn(-1));next.addEventListener('click',()=>turn(1));
let startX=null,startY=null;
mount.addEventListener('pointerdown',e=>{startX=e.clientX;startY=e.clientY;});
mount.addEventListener('pointercancel',()=>{startX=null;});
mount.addEventListener('pointerup',e=>{if(startX===null)return;const dx=e.clientX-startX,dy=e.clientY-startY;startX=null;if(Math.abs(dy)>35&&Math.abs(dy)>Math.abs(dx))return;if(Math.abs(dx)>25){turn(dx<0?1:-1);return;}const leaf=e.target.closest('.journal-leaf[data-page]');if(!leaf)return;turn(media.matches?(e.clientX<mount.getBoundingClientRect().left+mount.clientWidth*.25?-1:1):Number(leaf.dataset.page)===index&&index!==0?-1:1);});
host.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1);}});
media.addEventListener('change',()=>{if(!media.matches&&index>0&&index%2===0)index--;mount.replaceChildren(frame(index));update();});
mount.tabIndex=0;mount.setAttribute('aria-label','Перелистывание журнала');
mount.replaceChildren(frame(0));
load(0).then(()=>{host.classList.add('is-ready');update();}).catch(()=>{host.classList.add('has-error');});
