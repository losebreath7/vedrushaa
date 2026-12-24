const app=document.querySelector('#feedback-paper-scene');
async function load(){
  try{
    const r=await fetch('/api/content',{cache:'no-store',signal:AbortSignal.timeout(3500)});
    if(r.ok){
      const data=await r.json();
      if(Array.isArray(data.reviews))return data.reviews.filter(r=>r.visible!==false&&(r.image||r.text));
    }
  }catch{}
  return (await fetch('/feedback.json')).json();
}
export const reviews=await load();
for(let i=reviews.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [reviews[i],reviews[j]]=[reviews[j],reviews[i]];
}
const font=new FontFace('FeedbackNote','url(/feedback.ttf)');
document.fonts.add(font);
export const ready=font.load().catch(()=>null);
let current=0;
const button=document.createElement('button'),modal=document.createElement('dialog');
button.type='button';
button.style.cssText='position:absolute;bottom:max(18px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:5;white-space:nowrap;background:#141414;color:white;border:1px solid #fff9;border-radius:32px;padding:12px 21px;font:600 14px Arial;cursor:pointer';
button.textContent=reviews.length?'Все отзывы · '+reviews.length:'Отзывы скоро появятся';
button.disabled=!reviews.length;
app.append(button);
modal.style.cssText='position:fixed;inset:0;margin:auto;background:#111;color:white;border:0;padding:16px;border-radius:14px;width:min(94vw,680px);max-height:90dvh;overscroll-behavior:contain';
modal.setAttribute('aria-label','Отзывы учеников');
modal.innerHTML='<div style="position:sticky;top:0;background:#111;display:flex;align-items:center;justify-content:space-between;padding:6px 0"><button aria-label="Назад">←</button><output></output><button aria-label="Вперёд">→</button><button aria-label="Закрыть">×</button></div><img alt="Переписка с учеником" style="width:100%;display:block"><p style="font:clamp(22px,4vw,36px)/1.28 Arial;padding:16px;white-space:pre-wrap;overflow-wrap:anywhere"></p>';
document.body.append(modal);
const [prev,next,close]=modal.querySelectorAll('button');
for(const b of [prev,next,close])b.style.cssText='color:white;font:26px Arial;width:44px;height:44px;cursor:pointer';
function display(delta=0){
  current=(current+delta+reviews.length)%reviews.length;
  const r=reviews[current],img=modal.querySelector('img');
  modal.querySelector('output').textContent=(current+1)+' / '+reviews.length;
  img.style.display=r.image?'block':'none';
  if(r.image)img.src=r.image;
  modal.querySelector('p').textContent=[r.author,r.text].filter(Boolean).join('\n');
  modal.scrollTop=0;
}
export function selectReview(index){
  current=index??0;
  button.textContent=index==null?'Все отзывы · '+reviews.length:'Прочитать крупнее';
}
button.onclick=()=>{display();modal.showModal()};
prev.onclick=()=>display(-1);next.onclick=()=>display(1);close.onclick=()=>modal.close();
modal.onkeydown=e=>{if(e.key==='ArrowRight')display(1);if(e.key==='ArrowLeft')display(-1);e.stopPropagation()};
for(const type of ['wheel','touchmove'])modal.addEventListener(type,e=>e.stopPropagation());
