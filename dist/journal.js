const host=document.querySelector('.journal-book');
const mount=document.querySelector('#journal-mount');
const cover=document.querySelector('#journal-cover');
const prev=document.querySelector('#journal-prev');
const next=document.querySelector('#journal-next');
const count=document.querySelector('#journal-count');
const titles=["Методика Vedrusha’s English School","Английский для жизни — фотография","Английский, который нужен тебе, а не учебнику","Живой английский — фотографии","Учимся на живом английском. Твоя жизнь — это материал урока","Repeat — повторение","Дриллы. Сначала понимание, потом речь","Слова учим в действии","Произношение — часть каждого урока","Короткая домашка каждый день","Преподаватель — собеседник, а не экзаменатор","Для кого это работает особенно хорошо","Единые стандарты и форматы","Vedrusha’s — Real Life"];
const pages=titles.map((alt,i)=>({src:new URL('journal-v2-'+String(i+1).padStart(2,'0')+'.png',import.meta.url).href,alt}));
let book=null,index=0,started=false;
let failed=false, ready=false, timer;
function fallback(error){
  if(failed)return; failed=true; clearTimeout(timer);
  host.classList.remove('is-ready'); host.classList.add('has-error');
  cover.src=pages[index].src; cover.alt=pages[index].alt; update();
  queueMicrotask(()=>{book?.dispose();book=null;mount.replaceChildren();});
  console.warn('Journal fallback',error);
}
function showReady(){if(failed)return;ready=true;clearTimeout(timer);requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!failed)host.classList.add('is-ready');}));}
function update(visible=[index]){
  const first=visible[0]??index,last=visible.at(-1)??first;
  index=first;
  count.textContent=(first===last?String(first+1):(first+1)+'–'+(last+1))+' / '+pages.length;
  prev.disabled=first===0;
  next.disabled=last===pages.length-1;
}
function turn(delta){
  if(book&&!failed&&ready){delta>0?book.next():book.prev();return;}
  index=Math.max(0,Math.min(pages.length-1,index+delta));
  cover.src=pages[index].src;cover.alt=pages[index].alt;update();
}
prev.addEventListener('click',()=>turn(-1));
next.addEventListener('click',()=>turn(1));
async function start(){
  if(started)return;started=true;
  timer=setTimeout(()=>fallback('Loading timeout'),15000);
  try{
    const {LeafThrough}=await import('https://cdn.jsdelivr.net/npm/leafthrough@0.1.8/+esm');
    if(failed)return;
    const layout=matchMedia('(max-width:767px),(orientation:portrait)').matches?'single':'spread';
    book=new LeafThrough(mount,{pages,startPage:index,label:'Vedrushaa / The English Issue',layout,bleed:false,maxPixelRatio:layout==='spread'?3:1.5,preload:2,pageAspect:1.377,loop:false,paper:{showThrough:0.015,sheetGap:0.0005,wrinkles:0,bulge:0},interaction:{keyboard:true},onReady:showReady,onError:fallback,onPageChange:detail=>{if(!failed)update(detail.visiblePages)}});
    if(!failed)update(book.visiblePages);
    mount.addEventListener('webglcontextlost',fallback,true);
  }catch(error){fallback(error);}
}
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();start();}},{rootMargin:'300px'});
  observer.observe(host);
}else start();
