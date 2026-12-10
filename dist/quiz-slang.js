(()=>{'use strict';
const trigger=document.querySelector('#check .chip[data-answer="1"]');
const scene=document.getElementById('slang-scene');
if(!trigger||!scene)return;
const answers=[...scene.querySelectorAll('.slang-answer')], result=scene.querySelector('.slang-result'), close=scene.querySelector('.slang-close');
const root=document.documentElement;
scene.append(result);
let resultTimer=null;
function hideResult(){clearTimeout(resultTimer);resultTimer=null;result.hidden=true;result.removeAttribute('src');result.alt='';}
const assets=['quiz-slang-girl.png','quiz-slang-bubble.png','quiz-slang-true.png','quiz-slang-false.png'];
let warmed=false;
function warm(){if(warmed)return;warmed=true;assets.forEach(src=>{const img=new Image();img.src=src;});}
if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){warm();obs.disconnect();}},{rootMargin:'250px'});obs.observe(trigger);}
trigger.addEventListener('pointerenter',warm,{once:true});trigger.addEventListener('focus',warm,{once:true});
trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',scene.id);
function reset(){answers.forEach(a=>a.setAttribute('aria-pressed','false'));hideResult();}
trigger.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();if(scene.open)return;warm();reset();scene.querySelector('.slang-girl').src=assets[0];scene.querySelector('.slang-bubble').src=assets[1];if(!window.vedrushaaScenes?.go('check'))document.getElementById('check').scrollIntoView({block:'start',behavior:'instant'});root.classList.add('slang-open');trigger.setAttribute('aria-expanded','true');scene.showModal();scene.scrollTop=0;close.focus({preventScroll:true});},true);
answers.forEach((a,i)=>a.addEventListener('click',()=>{answers.forEach(b=>b.setAttribute('aria-pressed',String(b===a)));clearTimeout(resultTimer);result.src=assets[i===1?2:3];result.alt=i===1?'TRUE — правильный ответ':'FALSE — неправильный ответ';result.hidden=false;result.classList.remove('slang-result');void result.offsetWidth;result.classList.add('slang-result');resultTimer=setTimeout(hideResult,2000);}));
close.addEventListener('click',()=>scene.close());
scene.addEventListener('close',()=>{root.classList.remove('slang-open');trigger.setAttribute('aria-expanded','false');reset();trigger.focus({preventScroll:true});});
scene.addEventListener('click',e=>{if(e.target===scene||e.target.classList.contains('slang-space'))scene.close();});
})();